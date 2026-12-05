/* 타닥 — 증서 진위 확인. 시험 프로그램(TadakExam.exe)이 전자서명한 결과를 공개키로 확인해요.
   진짜이고 합격이면 합격증과 리포트, 진짜이고 불합격이면 리포트만, 서명이 맞지 않으면 위조·손상으로 알려요. 서버로 아무것도 보내지 않아요. */
(function () {
  const { $, toast, gradeById, fmtT } = TD;
  const KEYS = { 1: { kty: 'EC', crv: 'P-256', x: 'jdKAxUsBp-RedSsi_eprjh1Iu8CSFHrE9X5zv7_CZs4', y: 'QibU2sqDAZMY1iUMIy8sVBgXgowDqTSNWdiX8_ooCus' } };
  const tm = TDC.tm;

  const unb64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function inflate(u8) { const ds = new DecompressionStream('deflate-raw'); const w = ds.writable.getWriter(); w.write(u8); w.close(); return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer()); }
  // 토큰 → { ok: true, d } | { ok: false, why }
  async function check(raw) {
    const tok = String(raw || '').trim().split('#').pop().replace(/\s+/g, '');
    if (!tok) return { ok: false, why: 'empty' };
    let u;
    try { u = unb64(tok); } catch (e) { return { ok: false, why: 'bad' }; }
    if (u.length < 70 || u[0] !== 84 || u[1] !== 1 || !KEYS[u[2]]) return { ok: false, why: 'bad' };
    const body = u.subarray(0, u.length - 64), sig = u.subarray(u.length - 64);
    const key = await crypto.subtle.importKey('jwk', KEYS[u[2]], { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const good = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, body);
    if (!good) return { ok: false, why: 'sig' };
    try { const d = JSON.parse(await inflate(body.subarray(3))); if (!gradeById(d.g)) throw 0; return { ok: true, d }; } catch (e) { return { ok: false, why: 'bad' }; }
  }

  let D = null;
  async function show(raw) {
    $('#c-out').hidden = false; $('#c-img').hidden = true; $('#c-dl').hidden = true;
    const r = await check(raw);
    const st = $('#c-status');
    if (!r.ok) {
      D = null; st.className = 'cst bad';
      st.innerHTML = r.why === 'empty' ? '<b>확인할 증서가 없어요.</b> 증서 링크나 .tadakcert 파일을 넣어 주세요.' : '<b>✘ 위조되었거나 손상된 증서예요.</b> 전자서명이 맞지 않아요. 시험 프로그램이 만든 링크·파일을 그대로 넣었는지 확인해 주세요.';
      $('#c-body').hidden = true; return;
    }
    D = r.d; const d = D, g = gradeById(d.g), EN = d.l === 'en';
    st.className = 'cst ' + (d.p ? 'ok' : 'okfail');
    st.innerHTML = `<b>✔ 진짜 증서예요.</b> 타닥 시험 프로그램이 발급하고 전자서명한 결과예요. 결과: <b>${d.p ? '합격' : '불합격'}</b>`;
    $('#c-body').hidden = false;
    const rows = [['성명', d.n], ['소속', d.o], ['학년·반', d.c], ['수험번호', d.i], ['시험', `${d.t}${d.b ? ' (타닥 기본 시험)' : d.a ? ` (출제: ${d.a})` : ''}`],
      ['급수', `${g.ko} — ${g.need.toLocaleString()}${EN ? ' CPM' : '타'} 이상, 정확도 ${d.ac}% 이상, ${tm(d.tm)}`], ['언어', EN ? '영문' : '한글'],
      ['일련번호', d.s], ['응시 일시', new Date(d.d).toLocaleString('ko-KR')]].filter(x => x[1]);
    $('#c-info').innerHTML = ''; rows.forEach(([a, b]) => { const tr = document.createElement('tr'); tr.innerHTML = '<th></th><td></td>'; tr.firstChild.textContent = a; tr.lastChild.textContent = b; $('#c-info').append(tr); });
    $('#c-cpm').textContent = d.cpm.toLocaleString(); $('#c-acc').textContent = d.acc + '%'; $('#c-time').textContent = fmtT(d.ms); $('#c-top').textContent = (d.top || 0).toLocaleString();
    const okC = d.cpm >= g.need, okA = d.acc >= d.ac;
    $('#c-crit').innerHTML = [['타수', `${d.cpm.toLocaleString()} / ${g.need.toLocaleString()}`, okC], ['정확도', `${d.acc}% / ${d.ac}%`, okA]]
      .map(([a, b, ok]) => `<li class="${ok ? 'ok' : 'no'}">${ok ? '✔' : '✘'} <b>${a}</b> ${b}</li>`).join('');
    chart(d.h || [], g.need);
    $('#c-cert').hidden = !d.p;
    $('#c-why').textContent = d.p ? '' : '불합격 결과라 합격증은 발급되지 않고 리포트만 볼 수 있어요.';
    if (d.p) make(EN ? 'en' : 'ko');
  }
  // 줄마다 타수 (막대) + 합격선
  function chart(h, need) {
    const W = 640, H = 180, top = Math.max(200, Math.ceil(Math.max(...h, need) * 1.15 / 100) * 100), n = Math.max(1, h.length), bw = W / n;
    const y = v => H - H * Math.min(v, top) / top;
    $('#c-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="줄마다 타수">${h.map((v, i) => `<rect x="${i * bw + 1}" y="${y(v)}" width="${Math.max(1, bw - 2)}" height="${H - y(v)}" fill="${v >= need ? '#b38b2d' : '#999'}"/>`).join('')}
<line x1="0" x2="${W}" y1="${y(need)}" y2="${y(need)}" stroke="#111" stroke-dasharray="6 5"/><text x="${W - 4}" y="${y(need) - 5}" text-anchor="end" font-size="13">합격선 ${need}</text><line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="#111"/></svg>`;
  }
  async function make(lang) {
    if (!D || !D.p) return;
    const d = D, g = gradeById(d.g), EN = lang === 'en';
    const rows = (EN ? [['ORG', d.o], ['CLASS', d.c], ['EXAM NO.', d.i]] : [['소 속', d.o], ['학년·반', d.c], ['수험번호', d.i]]).filter(x => x[1]);
    const b = await TDC.draw({ lang, kind: 'real', name: d.n, rows, grade: g, exam: { title: d.t, time: d.tm, acc: d.ac }, res: { cpm: d.cpm, acc: d.acc, top: d.top || d.cpm, date: d.d }, hist: d.h || [], serial: d.s });
    const url = URL.createObjectURL(b);
    $('#c-img').src = url; $('#c-img').hidden = false;
    const a = $('#c-dl'); a.href = url; a.hidden = false;
    a.download = `${EN ? 'TadakCertificate' : '타닥_급수합격증'}_${d.n}_${EN ? g.en : g.ko}_${d.s}`.replace(/[\\/:*?"<>|\s()]+/g, '_') + '.png';
  }

  $('#c-go').addEventListener('click', () => show($('#c-paste').value));
  $('#c-open').addEventListener('click', () => $('#c-file').click());
  $('#c-file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) show(await f.text()); });
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) show(await f.text()); });
  $('#c-ko').addEventListener('click', () => make('ko'));
  $('#c-en').addEventListener('click', () => make('en'));
  window.addEventListener('hashchange', () => show(location.hash));
  if (location.hash.length > 10) show(location.hash);
})();
