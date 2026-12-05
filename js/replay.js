/* 타닥 — 기록(.tadakr) 다시 보기와 상세 리포트. 파일은 서버로 보내지 않고 이 브라우저 안에서만 읽어요. */
(function () {
  const { $, toast, same, keys, strokes, cpmOf, fmtT, kyu, grade } = TD;
  const MN = { short: '짧은 글', long: '긴 글', test: '타수 측정', exam: '급수 시험' };
  let R = null, T = 0, total = 0, playing = false, speed = 1, last = 0, cur = -1, spans = [];

  // ── 불러오기
  async function readFile(file) {
    if (!file) return;
    if (!/\.tadakr$/i.test(file.name)) return toast('.tadakr 기록 파일만 열 수 있어요');
    try {
      const o = await TDF.openAny(await file.arrayBuffer());
      if (o.type !== 'rec') throw new Error(`이 파일은 ${o.type === 'doc' ? '연습' : TDF.TYPES[o.type].name} 파일이에요. 파일 열기 화면에서 열어 주세요.`);
      load(o.d, true);
    } catch (e) { toast(e.message); }
  }
  function load(r, fromFile) {
    try { R = TDF.cleanRec(r); } catch (e) { return toast(e.message); }
    total = Math.max(1, ...R.lines.map(l => l.at + l.ms));
    $('#rp').hidden = false; $('#r-save').hidden = !!fromFile;
    report(); seek(0); pause();
    $('#rp').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ── 상세 리포트
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  function marked(x, y) {
    const a = [...y], b = [...x];
    let o = a.map((ch, i) => i < b.length && same(ch, b[i]) ? esc(ch) : `<span class="x" title="원문: ${esc(b[i] || '(없음)')}">${esc(ch === ' ' ? '␣' : ch)}</span>`).join('');
    if (a.length < b.length) o += `<span class="x" title="못 친 글자">${esc(b.slice(a.length).join(''))}</span>`;
    return o || '<span class="mut">(치지 않음)</span>';
  }
  function report() {
    const d = new Date(R.date), L = R.lines;
    $('#r-title').textContent = R.title;
    $('#r-sub').textContent = `${MN[R.mode]} · ${R.lang === 'en' ? '영문' : '한글'} · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}${R.name ? ' · ' + R.name : ''}`;
    const chars = L.reduce((a, l) => a + Math.max([...l.x].length, [...l.y].length), 0), ok = L.reduce((a, l) => a + l.ok, 0);
    const g = TD.gname(kyu(R.cpm, R.acc), R.lang);
    const slow = L.reduce((m, l, i) => l.cpm && (m < 0 || l.cpm < L[m].cpm) ? i : m, -1);
    const X = R.exam, XG = X && TD.gradeById(X.target);
    $('#r-exam').hidden = !X;
    if (X) { $('#r-exam').className = 'xexam ' + (X.pass ? 'pass' : 'fail'); $('#r-exam').innerHTML = `<b>${X.pass ? '합격' : '불합격'}</b> ${esc(X.title)} · 기준 ${TD.gname(XG, R.lang)} ${X.need.toLocaleString()}타 이상, 정확도 ${X.acc}% 이상${R.name ? ' · 응시자 ' + esc(R.name) : ''}`; }
    $('#r-grid').innerHTML = [['평균 타수', R.cpm + '타'], ['가장 빠른 줄', R.top + '타'], ['정확도', R.acc + '%'], ['걸린 시간', fmtT(R.ms)], ['친 줄', L.length + '줄'], ['틀린 글자', R.bad + '자'], ['급수', g], ['가장 느린 줄', slow < 0 ? '-' : `${slow + 1}번째 (${L[slow].cpm}타)`]]
      .map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
    // 줄마다 타수 그래프
    chart(L.map(l => l.cpm), R.cpm);
    // 줄별 표
    $('#r-rows').innerHTML = L.map((l, i) => {
      const n = [...l.x].length, acc = n ? Math.round(Math.min(l.ok, n) * 1000 / Math.max(n, [...l.y].length)) / 10 : 100;
      return `<tr data-i="${i}"><td class="num">${i + 1}</td><td>${marked(l.x, l.y)}</td><td class="num">${l.cpm}</td><td class="num">${acc}%</td><td class="num">${(l.ms / 1000).toFixed(1)}초</td></tr>`;
    }).join('');
    // 자주 틀린 글자: 원문 글자 → 친 글자
    const miss = {};
    L.forEach(l => { const a = [...l.y], b = [...l.x]; b.forEach((ch, i) => { if (i < a.length && !same(a[i], ch)) { const k = `${ch}→${a[i]}`; miss[k] = (miss[k] || 0) + 1; } }); });
    const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 14);
    $('#r-miss').innerHTML = top.length ? top.map(([k, n]) => { const [a, b] = k.split('→'); return `<span>「${esc(a === ' ' ? '␣' : a)}」 대신 <b>${esc(b === ' ' ? '␣' : b)}</b> · ${n}번</span>`; }).join('') : '<span>틀린 글자가 없어요. 완벽해요! 👏</span>';
    // 오래 멈춘 곳: 글쇠 사이가 가장 길었던 곳 5군데
    const gaps = [];
    L.forEach((l, i) => { for (let k = 1; k < l.ev.length; k++) { const g = l.ev[k][0] - l.ev[k - 1][0]; if (g > 700) gaps.push({ i, g, at: [...l.ev[k - 1][1]].length, x: l.x }); } });
    gaps.sort((a, b) => b.g - a.g);
    $('#r-gap').innerHTML = gaps.length ? gaps.slice(0, 5).map(p => { const c = [...p.x]; return `<li><b>${(p.g / 1000).toFixed(1)}초</b> · ${p.i + 1}번째 줄 「${esc(c.slice(Math.max(0, p.at - 6), p.at).join(''))}<u>${esc(c[p.at] || '')}</u>${esc(c.slice(p.at + 1, p.at + 6).join(''))}」 앞에서</li>`; }).join('') : '<li>0.7초 넘게 멈춘 곳이 없어요. 리듬이 아주 고르네요.</li>';
    const tips = [];
    if (R.acc < 95) tips.push('정확도가 95%보다 낮아요. 속도를 조금 늦추고 정확하게 치는 연습부터 해 보세요. 틀린 글자를 고치는 시간이 타수를 더 많이 깎아요.');
    if (gaps.length > L.length) tips.push('멈춘 곳이 많아요. 다음 글자를 미리 보면서 치는 연습(눈은 한두 글자 앞)을 해 보세요.');
    if (top.length && top[0][1] >= 3) tips.push(`「${top[0][0].split('→')[0]}」 글자를 자주 틀렸어요. 자리 연습에서 그 글쇠를 집중해서 익혀 보세요.`);
    if (!tips.length) tips.push('고르게 잘 쳤어요. 같은 글로 한 번 더 쳐서 타수를 올려 보세요.');
    $('#r-tips').innerHTML = tips.map(t => `<li>${t}</li>`).join('');
  }
  function chart(v, avg) {
    const W = 720, H = 200, P = 34, mx = Math.max(100, ...v) * 1.1, n = v.length;
    const x = i => P + (n < 2 ? (W - P - 8) / 2 : i * (W - P - 8) / (n - 1)), y = c => H - 22 - c / mx * (H - 36);
    const pts = v.map((c, i) => `${x(i).toFixed(1)},${y(c).toFixed(1)}`).join(' ');
    let g = '';
    for (let k = 0; k <= 4; k++) { const c = Math.round(mx * k / 4), yy = y(c).toFixed(1); g += `<line x1="${P}" x2="${W - 8}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="${P - 6}" y="${+yy + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${c}</text>`; }
    $('#r-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="줄마다 타수 그래프">${g}
      <line x1="${P}" x2="${W - 8}" y1="${y(avg)}" y2="${y(avg)}" stroke="var(--ink)" stroke-dasharray="5 5" opacity=".6"/><text x="${W - 10}" y="${y(avg) - 6}" text-anchor="end" font-size="12" fill="var(--ink)">평균 ${avg}타</text>
      <polyline points="${P},${H - 22} ${pts} ${x(n - 1)},${H - 22}" fill="color-mix(in srgb, var(--acc2) 16%, transparent)" stroke="none"/>
      <polyline points="${pts}" fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-linejoin="round"/>
      ${v.map((c, i) => `<circle cx="${x(i)}" cy="${y(c)}" r="3.5" fill="var(--acc2)"><title>${i + 1}번째 줄 · ${c}타</title></circle>`).join('')}
      <text x="${P}" y="${H - 4}" font-size="11" fill="var(--mut)">첫 줄</text><text x="${W - 8}" y="${H - 4}" text-anchor="end" font-size="11" fill="var(--mut)">${n}번째 줄</text></svg>`;
  }

  // ── 다시 보기
  function lineAt(t) { let i = 0; for (let k = 0; k < R.lines.length; k++) if (R.lines[k].at <= t) i = k; return i; }
  function valueAt(l, dt) { let v = ''; for (const e of l.ev) { if (e[0] > dt) break; v = e[1]; } return dt >= l.ms ? l.y : v; }
  function draw() {
    const i = lineAt(T), l = R.lines[i];
    if (i !== cur) {
      cur = i; const tg = $('#p-tgt'); tg.textContent = '';
      spans = [...l.x].map(ch => { const s = document.createElement('span'); s.textContent = ch; tg.append(s); return s; });
      $('#p-prev').textContent = i ? R.lines[i - 1].y : '';
      $('#p-next').textContent = R.lines[i + 1] ? R.lines[i + 1].x : '';
      document.querySelectorAll('#r-rows tr').forEach(tr => tr.classList.toggle('now', +tr.dataset.i === i));
    }
    const dt = T - l.at, v = valueAt(l, dt), a = [...v], b = [...l.x];
    let okSt = 0;
    spans.forEach((s, k) => {
      let c = '';
      if (k < a.length) {
        if (same(a[k], b[k])) { c = 'ok'; okSt += strokes(b[k]); }
        else if (k === a.length - 1 && dt < l.ms && keys(b.slice(k, k + 2).join('')).startsWith(keys(a[k]))) c = 'cur';
        else c = 'bad';
      }
      s.className = c;
    });
    if (spans[a.length] && dt < l.ms) spans[a.length].classList.add('at');
    $('#p-typed').textContent = v;
    $('#p-line').textContent = `${i + 1} / ${R.lines.length}줄`;
    $('#p-now').textContent = dt < l.ms ? cpmOf(okSt, Math.max(1, dt)) : l.cpm;
    $('#p-time').textContent = `${fmtT(T)} / ${fmtT(total)}`;
    $('#p-seek').value = Math.round(T / total * 1000);
  }
  function frame(ts) {
    if (!playing) return;
    T += (ts - last) * speed; last = ts;
    if (T >= total) { T = total; draw(); pause(); return; }
    draw(); requestAnimationFrame(frame);
  }
  function play() { if (T >= total) T = 0; playing = true; last = performance.now(); $('#p-play').textContent = '⏸ 멈춤'; requestAnimationFrame(frame); }
  function pause() { playing = false; $('#p-play').textContent = '▶ 재생'; }
  function seek(t) { T = Math.min(total, Math.max(0, t)); draw(); }

  $('#p-play').addEventListener('click', () => playing ? pause() : play());
  $('#p-speed').addEventListener('change', e => speed = +e.target.value);
  $('#p-seek').addEventListener('input', e => seek(e.target.value / 1000 * total));
  $('#p-back').addEventListener('click', () => { const i = lineAt(T); seek(R.lines[Math.max(0, T - R.lines[i].at < 400 ? i - 1 : i)].at); });
  $('#p-fwd').addEventListener('click', () => { const i = lineAt(T); if (R.lines[i + 1]) seek(R.lines[i + 1].at); });
  $('#r-rows').addEventListener('click', e => { const tr = e.target.closest('tr'); if (!tr) return; seek(R.lines[+tr.dataset.i].at); $('.player').scrollIntoView({ behavior: 'smooth', block: 'center' }); play(); });
  document.addEventListener('keydown', e => { if (!R || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); } });
  $('#r-save').addEventListener('click', async () => {
    try { const d = new Date(R.date); TDF.download(await TDF.save('rec', R), TDF.fname({ title: `기록_${R.title}_${d.getMonth() + 1}월${d.getDate()}일_${R.cpm}타` }, 'tadakr')); toast('.tadakr 기록 파일로 저장했어요'); } catch (e) { toast(e.message); }
  });
  $('#r-print').addEventListener('click', () => window.print());

  const drop = $('#r-drop'), inp = $('#r-file');
  drop.addEventListener('click', () => inp.click());
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
  inp.addEventListener('change', e => { readFile(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(n => document.addEventListener(n, e => { e.preventDefault(); drop.classList.add('on'); }));
  ['dragleave', 'drop'].forEach(n => document.addEventListener(n, () => drop.classList.remove('on')));
  document.addEventListener('drop', e => { e.preventDefault(); readFile(e.dataTransfer.files[0]); });

  let lastRec = null; try { lastRec = JSON.parse(localStorage.getItem('tadak-lastrec')); } catch (e) { }
  $('#r-last').hidden = !lastRec;
  $('#r-last').addEventListener('click', () => load(lastRec));
  let start = null;
  if (new URLSearchParams(location.search).has('s')) { try { start = JSON.parse(sessionStorage.getItem('tadak-replay')); } catch (e) { } }
  if (start) load(start);
})();
