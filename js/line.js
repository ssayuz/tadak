/* 타닥 — 짧은 글·긴 글·타수 측정·받아쓰기·코딩·약점 글쇠 (body data-mode = short | long | test | dict | code | weak) */
(function () {
  const { $, LANG, Liner, Session, addRec, best, store, fmtT, shuffle, toast, grade, cpmOf, keys, weakKeys, resetMiss } = TD;
  const MODE = document.body.dataset.mode;
  const T = TX[LANG];
  const NAME = { short: '짧은 글', long: '긴 글', test: '타수 측정', dict: '받아쓰기', code: '코딩 타자', weak: '약점 글쇠' }[MODE];
  const unit = LANG === 'en' ? '타' : '타';
  const pr = $('#pr'), res = $('#res'), tgt = $('#tgt'), inp = $('#inp');

  let lines = [], idx = 0, ses = null, ended = true, limit = 0, tStart = 0, tick = 0, info = {}, recL = [], lastRec = null;
  // 다시 보기·리포트용으로 줄마다 친 과정을 모아요
  const keep = r => recL.push({ x: r.text, y: r.typed, ms: Math.round(r.ms), at: Math.max(0, Math.round(r.t0 - tStart)), st: r.st, ok: r.ok, bad: r.bad, cpm: r.cpm, ev: r.ev.slice() });

  const liner = Liner({
    input: inp, view: tgt, hint: $('#hint'),
    onStart() { if (!tStart) { tStart = performance.now(); } },
    onInput: stats,
    onLine(r) {
      ses.add(r); keep(r);
      idx++;
      if (MODE === 'long' && info.id) store('long-' + info.id, idx);
      if (idx >= lines.length && MODE !== 'test') return finish();
      if (MODE === 'test' && idx >= lines.length) lines.push(...shuffle(T.sents));
      show();
    },
  });

  function show() {
    liner.set(lines[idx]);
    const done = $('#done'), nx = $('#nexts');
    done.textContent = '';
    for (let k = Math.max(0, idx - 2); k < idx; k++) { const li = document.createElement('li'); li.textContent = lines[k]; done.append(li); }
    nx.textContent = '';
    if (MODE !== 'dict') for (let k = idx + 1; k < Math.min(lines.length, idx + 4); k++) { const li = document.createElement('li'); li.textContent = lines[k]; nx.append(li); }
    stats();
    inp.focus();
    if (MODE === 'dict') setTimeout(say, 250);
  }

  // ── 받아쓰기: 문장을 소리로 읽어 줘요 (브라우저 음성 읽기)
  let voiceWarned = false;
  function say() {
    if (MODE !== 'dict' || ended || !lines[idx]) return;
    const sp = window.speechSynthesis;
    if (!sp) { if (!voiceWarned) { voiceWarned = true; toast('이 브라우저는 음성 읽기를 지원하지 않아요. 크롬·엣지를 써 보세요.'); } return; }
    sp.cancel();
    const u = new SpeechSynthesisUtterance(lines[idx]), code = LANG === 'en' ? 'en' : 'ko';
    u.lang = LANG === 'en' ? 'en-US' : 'ko-KR';
    const v = sp.getVoices().find(x => x.lang.toLowerCase().startsWith(code));
    if (v) u.voice = v; else if (sp.getVoices().length && !voiceWarned) { voiceWarned = true; toast(LANG === 'en' ? '영어 음성이 없어서 기본 음성으로 읽어요' : '한국어 음성이 없어서 기본 음성으로 읽어요. 윈도우 설정 → 음성에서 한국어를 추가해 보세요.'); }
    u.rate = $('#rate') ? +$('#rate').value : 1;
    sp.speak(u);
  }
  if (MODE === 'dict') {
    $('#say').addEventListener('click', () => { say(); inp.focus(); });
    // Ctrl 글쇠만 눌렀다 떼면 다시 들려줘요
    let ctrlOnly = false;
    inp.addEventListener('keydown', e => { ctrlOnly = e.key === 'Control'; });
    inp.addEventListener('keyup', e => { if (e.key === 'Control' && ctrlOnly) say(); ctrlOnly = false; });
    if (window.speechSynthesis) speechSynthesis.getVoices();
  }
  function elapsed() { return tStart ? performance.now() - tStart : 0; }
  function stats() {
    if (!ses) return;
    const now = liner.live();
    $('#s-now').textContent = now;
    // 평균: 끝낸 줄 + 지금 치는 줄
    const cur = liner.started ? liner.result() : null;
    const avg = cur ? cpmOf(ses.st + cur.st, ses.ms + cur.ms) : ses.cpm();
    $('#s-avg').textContent = avg;
    const chars = ses.chars + (cur ? cur.chars : 0), ok = ses.ok + (cur ? cur.ok : 0);
    $('#s-acc').textContent = (chars ? Math.round(ok * 1000 / chars) / 10 : 100) + '%';
    if (MODE === 'test') {
      const left = limit - elapsed();
      $('#s-prog').textContent = fmtT(tStart ? left : limit);
      $('#s-bar').style.width = (tStart ? Math.min(100, elapsed() / limit * 100) : 0) + '%';
    } else {
      $('#s-prog').textContent = `${idx}/${lines.length}`;
      $('#s-bar').style.width = (idx / lines.length * 100) + '%';
    }
  }

  function start(ls, inf = {}) {
    lines = ls; info = inf; idx = inf.from || 0; ses = Session(); ended = false; tStart = 0; recL = [];
    if (idx >= lines.length) idx = 0;
    res.hidden = true; pr.hidden = false;
    clearInterval(tick);
    tick = setInterval(() => {
      if (ended) return;
      stats();
      if (MODE === 'test' && tStart && elapsed() >= limit) finish();
    }, 200);
    show();
  }

  function finish() {
    if (ended) return; ended = true; clearInterval(tick);
    if (liner.started && idx < lines.length) { const r = liner.result(); if (r.ok || r.typed) { if (MODE === 'test') { r.chars = Math.max(r.ok, [...r.typed].length); r.bad = r.chars - r.ok; } ses.add(r); keep(r); } }
    if (MODE === 'test') ses.ms = Math.max(ses.ms, limit); // 정해진 시간 전체로 나눠요
    const cpm = ses.cpm(), acc = ses.acc();
    if (!ses.st) { toast('친 글자가 없어서 기록하지 않았어요'); res.hidden = true; pr.hidden = false; return restart(); }
    const prev = best(MODE, LANG);
    addRec({ m: MODE, l: LANG, cpm, acc, top: ses.top, ms: Math.round(ses.ms), n: info.title || (MODE === 'test' ? `${limit / 60000}분` : `${ses.lines}문장`) });
    const g = grade(cpm, LANG);
    $('#r-cpm').textContent = cpm;
    $('#r-wpm').textContent = LANG === 'en' ? `${Math.round(cpm / 5)} WPM · ` : '';
    $('#r-acc').textContent = acc + '%';
    $('#r-top').textContent = ses.top;
    $('#r-time').textContent = fmtT(ses.ms);
    $('#r-bad').textContent = ses.bad;
    $('#r-grade').textContent = g.name;
    $('#r-msg').textContent = g.msg + (cpm > prev && prev ? ` 🎉 최고 기록을 ${cpm - prev}${unit} 넘었어요!` : !prev ? ' 첫 기록이 저장됐어요.' : ` (내 최고 ${prev}${unit})`);
    lastRec = { app: 'tadak-rec', mode: MODE, lang: LANG, title: info.title || (MODE === 'test' ? `${NAME} ${limit / 60000}분` : NAME), date: new Date().toISOString(), cpm, acc, top: ses.top, ms: Math.round(ses.ms), bad: ses.bad, lines: recL };
    try { localStorage.setItem('tadak-lastrec', JSON.stringify(lastRec)); } catch (e) { }
    pr.hidden = true; res.hidden = false;
    $('#again').focus();
    if (window.TDF) TDF.packDone();
  }

  // ── 모드별 준비
  let fileLines = null;
  function restart() {
    if (MODE === 'short' && fileLines) return start(fileLines.slice());
    if (MODE === 'short') {
      const cat = $('#cat') ? $('#cat').value : 'all';
      const pool = cat === 'all' ? T.sents.concat(T.proverbs) : cat === 'p' ? T.proverbs : T.sents;
      start(shuffle(pool).slice(0, +($('#cnt') ? $('#cnt').value : 10)));
    } else if (MODE === 'test') {
      limit = +($('#tm') ? $('#tm').value : 60) * 1000;
      start(shuffle(T.sents.concat(T.proverbs)));
    } else if (MODE === 'dict') {
      start(shuffle(T.sents.concat(T.proverbs)).slice(0, +($('#cnt') ? $('#cnt').value : 10)));
    } else if (MODE === 'code') {
      const c = CODE[$('#cl').value] || CODE.python;
      const ls = c.lines.map(x => x.trim()).filter(Boolean);
      start(ls, { title: `${c.name} 코드` });
    } else if (MODE === 'weak') {
      start(weakLines(), { title: '약점 글쇠' });
    } else if (MODE === 'long') {
      if (info.custom) return start(info.lines, info);
      openText(info.id || (T.long[0] && T.long[0].id), 0);
    }
  }

  // ── 약점 글쇠: 틀린 비율이 높은 글쇠가 많이 든 문장을 골라요
  function weakLines() {
    const wk = weakKeys(), box = $('#weak'), cnt = +($('#cnt') ? $('#cnt').value : 10);
    const pool = T.sents.concat(T.proverbs);
    box.textContent = '';
    if (!wk.length) {
      box.innerHTML = '<p class="mut">아직 약점 글쇠를 찾을 만큼 기록이 모이지 않았어요. 짧은 글·긴 글·타수 측정을 몇 번 하면 자주 틀리는 글쇠가 여기에 모여요. 지금은 골고루 섞은 문장으로 연습해요.</p>';
      return shuffle(pool).slice(0, cnt);
    }
    const h = document.createElement('p'); h.className = 'mut small'; h.textContent = '자주 틀리는 글쇠 (틀린 비율):'; box.append(h);
    const row = document.createElement('div'); row.className = 'wkeys'; box.append(row);
    wk.forEach(w => { const b = document.createElement('span'); b.className = 'wkey'; b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = w.k; b.lastChild.textContent = Math.round(w.r * 100) + '%'; row.append(b); });
    const W = {}; wk.forEach(w => W[w.k] = w.r);
    const scored = pool.map(s => { const k = [...keys(s)].filter(x => x.trim()); return { s, v: k.reduce((a, x) => a + (W[x] || 0), 0) / Math.max(1, k.length) }; })
      .sort((a, b) => b.v - a.v).slice(0, Math.max(cnt * 3, 30));
    return shuffle(scored.map(x => x.s)).slice(0, cnt);
  }
  if (MODE === 'weak') $('#wreset').addEventListener('click', () => { if (confirm('모아 둔 약점 글쇠 기록을 지울까요?')) { resetMiss(); restart(); } });

  // 긴 글: 글을 화면 너비에 맞는 줄로 나눠요
  const MAXC = LANG === 'en' ? 62 : 34;
  function wrap(text, poem) {
    const out = [];
    for (const para of text.split(/\n/)) {
      const p = para.trim(); if (!p) continue;
      if (poem && [...p].length <= MAXC + 8) { out.push(p); continue; }
      let cur = '';
      for (const w of p.split(/\s+/)) {
        if (cur && [...(cur + ' ' + w)].length > MAXC) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
      }
      if (cur) out.push(cur);
    }
    return out;
  }
  function openText(id, from) {
    const t = T.long.find(x => x.id === id) || T.long[0];
    const ls = wrap(t.text, t.poem);
    const saved = from === undefined ? (store('long-' + t.id) || 0) : from;
    store('long-last', t.id);
    document.querySelectorAll('#texts button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === t.id));
    $('#nowt').textContent = `${t.title} — ${t.author}${t.year ? ` (${t.year})` : ''} · ${ls.length}줄`;
    start(ls, { id: t.id, title: t.title, from: saved >= ls.length ? 0 : saved });
    if (saved && saved < ls.length) toast(`지난번에 멈춘 ${saved + 1}번째 줄부터 이어서 쳐요`);
  }

  if (MODE === 'long') {
    const box = $('#texts');
    box.innerHTML = T.long.map(t => `<button type="button" class="txt" data-id="${t.id}"><b>${t.title}</b><span>${t.author}${t.kind ? ' · ' + t.kind : ''}</span></button>`).join('');
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openText(b.dataset.id); });
    $('#mine').addEventListener('click', () => {
      const v = $('#own').value.trim();
      if (v.length < 5) return toast('연습할 글을 붙여 넣어 주세요');
      const ls = wrap(v.slice(0, 20000), false);
      document.querySelectorAll('#texts button').forEach(b => b.setAttribute('aria-pressed', false));
      $('#nowt').textContent = `내 글 · ${ls.length}줄`;
      info = { custom: true, lines: ls, title: '내 글' };
      start(ls, info);
    });
    $('#restartT').addEventListener('click', () => { if (info.custom) start(info.lines, info); else openText(info.id, 0); });
  }
  ['#cat', '#cnt', '#tm', '#cl'].forEach(s => $(s) && $(s).addEventListener('change', restart));
  $('#again').addEventListener('click', restart);
  $('#r-replay').addEventListener('click', () => { if (!lastRec) return; sessionStorage.setItem('tadak-replay', JSON.stringify(lastRec)); location.href = 'replay.html?s=1'; });
  $('#r-save').addEventListener('click', async () => {
    if (!lastRec) return;
    try { const d = new Date(lastRec.date); TDF.download(await TDF.save('rec', lastRec), TDF.fname({ title: `기록_${lastRec.title}_${d.getMonth() + 1}월${d.getDate()}일_${lastRec.cpm}타` }, 'tadakr')); toast('.tadakr 기록 파일로 저장했어요'); }
    catch (e) { toast(e.message); }
  });
  $('#stop') && $('#stop').addEventListener('click', () => { if (ses && ses.lines + (liner.started ? 1 : 0)) finish(); else toast('먼저 몇 줄 쳐 보세요'); });

  // .tadak 파일로 들어왔으면 그 글로 연습
  const F = ['short', 'long'].includes(MODE) && window.TDF && TDF.opened();
  if (F) {
    const fb = $('#filebar');
    if (!TDF.packBar()) {
      fb.innerHTML = `📂 <b></b> <span class="mut"></span> <a href="file.html">다른 파일 열기</a>`;
      fb.querySelector('b').textContent = F.title; fb.querySelector('.mut').textContent = F.author ? '· ' + F.author : '';
      fb.hidden = false;
    }
    if (MODE === 'short') {
      fileLines = F.text.split(/\n/).map(x => x.trim()).filter(Boolean).slice(0, 300);
      ['#cat', '#cnt'].forEach(s => $(s) && ($(s).closest('label').hidden = true));
      restart();
    } else {
      const ls = wrap(F.text, false);
      info = { custom: true, lines: ls, title: F.title };
      $('#nowt').textContent = `${F.title} · ${ls.length}줄`;
      start(ls, info);
    }
  } else {
    // 주소에 ?t=글번호 가 있으면 그 글로 시작
    const q = new URLSearchParams(location.search).get('t');
    if (MODE === 'long') openText(q && T.long.some(x => x.id === q) ? q : (store('long-last') || T.long[0].id));
    else restart();
  }
})();
