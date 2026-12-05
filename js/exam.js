/* 타닥 — 타자 급수 시험 (.tadakex). 10급~1급, 전문가10급~전문가1급, 맨 위 전문가급(1500타).
   합격하면 합격증(PNG)과 리포트, 불합격이면 리포트만. 한글(exam.html)·영문(exam-en.html) 같이 써요. */
(function () {
  const { $, LANG, Liner, Session, addRec, store, cpmOf, fmtT, toast, GRADES, gradeById, gradeOf, gname } = TD;
  const EN = LANG === 'en';
  const S = EN ? {
    tier: { base: 'Standard', expert: 'Expert', master: 'Master' }, time: s => s < 60 ? `${s} sec` : `${s / 60} min`,
    rule: (g, e) => `${g.need.toLocaleString()}+ CPM · accuracy ${e.acc}%+ · ${S.time(e.time)}`, by: a => a ? `Set by ${a}` : 'Tadak official practice exam',
    lines: n => `${n} lines of text`, needName: 'Please enter your name. It goes on the certificate.',
    noType: 'Nothing was typed, so the exam was not graded.', submitQ: 'Submit now? The remaining time still counts as exam time.',
    pass: 'PASS', fail: 'FAIL', passMsg: g => `Congratulations! You passed the ${g.en} exam.`, failMsg: (g, why) => `Not this time. ${why} Try again!`,
    whyCpm: n => `You needed ${n} more CPM.`, whyAcc: n => `Accuracy was ${n}%p short.`, got: g => g ? g.en : 'Ungraded',
    crit: ['Speed', 'Accuracy'], made: n => `Saved ${n}`, wrongLang: 'This exam is in Korean. Opening the Korean exam page.',
    making: 'Drawing certificate…', reissue: 'Issue again', certFile: (n, g) => `PracticeCertificate_${n}_${g}`,
    rec: (t, p) => `${t} ${p ? 'PASS' : 'FAIL'}`, notExam: 'Not an exam file (.tadakex)', onlyEx: 'Only .tadakex exam files can be opened here',
  } : {
    tier: { base: '일반', expert: '전문가', master: '마스터' }, time: s => s < 60 ? `${s}초` : `${s / 60}분`,
    rule: (g, e) => `${g.need.toLocaleString()}타 이상 · 정확도 ${e.acc}% 이상 · ${S.time(e.time)}`, by: a => a ? `출제: ${a}` : '타닥 기본 시험',
    lines: n => `지문 ${n}줄`, needName: '응시자 이름을 적어 주세요. 합격증에 들어가요.',
    noType: '친 글자가 없어서 채점하지 않았어요.', submitQ: '지금 제출할까요? 남은 시간도 시험 시간에 들어가요.',
    pass: '합격', fail: '불합격', passMsg: g => `축하해요! ${g.ko} 시험에 합격했어요.`, failMsg: (g, why) => `아쉽게도 불합격이에요. ${why} 다시 도전해 보세요!`,
    whyCpm: n => `타수가 ${n}타 모자랐어요.`, whyAcc: n => `정확도가 ${n}%p 모자랐어요.`, got: g => gname(g),
    crit: ['타수', '정확도'], made: n => `${n} 파일로 저장했어요`, wrongLang: '영문 시험이에요. 영타 시험 화면으로 옮겨요.',
    making: '합격증 만드는 중…', reissue: '다시 발급', certFile: (n, g) => `타닥_모의합격증_${n}_${g}`,
    rec: (t, p) => `${t} ${p ? '합격' : '불합격'}`, notExam: '시험 파일(.tadakex)이 아니에요', onlyEx: '.tadakex 시험 파일만 열 수 있어요',
  };
  const PAGE = l => l === 'en' ? 'exam-en.html' : 'exam.html';

  const preset = g => TDX.preset(g, LANG), examLines = TDX.examLines;

  // ── 화면 바꾸기
  const secs = ['#pick', '#ready', '#run', '#res'];
  function view(s, still) { secs.forEach(x => $(x).hidden = x !== s); $('#make').hidden = s === '#run'; if (!still) window.scrollTo({ top: $(s).offsetTop - 80, behavior: 'smooth' }); }

  // ── 시험 고르기
  function ladder() {
    const box = $('#grades'); box.textContent = '';
    ['base', 'expert', 'master'].forEach(tier => {
      const h = document.createElement('h3'); h.textContent = S.tier[tier]; box.append(h);
      const row = document.createElement('div'); row.className = 'xgrid ' + tier; box.append(row);
      GRADES.filter(g => g.tier === tier).forEach(g => {
        const e = preset(g), b = document.createElement('button');
        b.type = 'button'; b.className = 'xg'; b.dataset.id = g.id;
        b.innerHTML = '<b></b><span></span>'; b.querySelector('b').textContent = EN ? g.en : g.ko;
        b.querySelector('span').textContent = `${g.need.toLocaleString()}${EN ? ' CPM' : '타'} · ${S.time(e.time)}`;
        b.addEventListener('click', () => ready(preset(g)));
        row.append(b);
      });
    });
  }

  // ── 응시 준비
  let ex = null;
  function ready(e) {
    ex = e; const g = gradeById(e.target);
    $('#x-title').textContent = e.title;
    $('#x-by').textContent = S.by(e.author);
    $('#x-grade').textContent = EN ? g.en : g.ko;
    $('#x-tier').textContent = S.tier[g.tier];
    $('#x-rule').textContent = S.rule(g, e);
    $('#x-lines').textContent = S.lines(examLines(e).length);
    $('#x-name').value = store('name') || '';
    $('#x-badge').className = 'xbadge ' + g.tier;
    view('#ready'); setTimeout(() => $('#x-name').focus(), 300);
  }

  // ── 시험 보기
  let lines = [], idx = 0, ses = null, recL = [], tStart = 0, limit = 0, tick = 0, ended = true, name = '', last = null;
  const keep = r => recL.push({ x: r.text, y: r.typed, ms: Math.round(r.ms), at: Math.max(0, Math.round(r.t0 - tStart)), st: r.st, ok: r.ok, bad: r.bad, cpm: r.cpm, ev: r.ev.slice() });
  const liner = Liner({
    input: $('#inp'), view: $('#tgt'), hint: $('#hint'),
    onStart() { if (!tStart) tStart = performance.now(); },
    onInput: stats,
    onLine(r) { if (ended) return; ses.add(r); keep(r); idx++; if (idx >= lines.length) return finish(true); show(); },
  });
  function show() {
    liner.set(lines[idx]);
    const nx = $('#nexts'); nx.textContent = '';
    for (let k = idx + 1; k < Math.min(lines.length, idx + 3); k++) { const li = document.createElement('li'); li.textContent = lines[k]; nx.append(li); }
    const dn = $('#done'); dn.textContent = '';
    if (idx) { const li = document.createElement('li'); li.textContent = lines[idx - 1]; dn.append(li); }
    stats(); $('#inp').focus();
  }
  const elapsed = () => tStart ? performance.now() - tStart : 0;
  function stats() {
    if (!ses) return;
    const cur = liner.started ? liner.result() : null;
    $('#s-left').textContent = fmtT(tStart ? limit - elapsed() : limit);
    $('#s-now').textContent = liner.live();
    $('#s-avg').textContent = tStart ? cpmOf(ses.st + (cur ? cur.st : 0), Math.max(elapsed(), 1)) : 0;
    const chars = ses.chars + (cur ? cur.chars : 0), ok = ses.ok + (cur ? cur.ok : 0);
    $('#s-acc').textContent = (chars ? Math.round(ok * 1000 / chars) / 10 : 100) + '%';
    $('#s-bar').style.width = (tStart ? Math.min(100, elapsed() / limit * 100) : 0) + '%';
  }
  function start() {
    name = $('#x-name').value.trim().replace(/\s+/g, ' ').slice(0, 20);
    if (!name) { toast(S.needName); $('#x-name').focus(); return; }
    store('name', name);
    lines = examLines(ex); idx = 0; ses = Session(); recL = []; tStart = 0; limit = ex.time * 1000; ended = false;
    const g = gradeById(ex.target);
    $('#s-goal').textContent = g.need.toLocaleString();
    $('#run-t').textContent = `${ex.title} · ${S.rule(g, ex)}`;
    view('#run'); show();
    clearInterval(tick);
    tick = setInterval(() => { if (ended) return; stats(); if (tStart && elapsed() >= limit) finish(false); }, 200);
  }
  function finish(allDone) {
    if (ended) return; ended = true; clearInterval(tick);
    if (liner.started && idx < lines.length) { const r = liner.result(); if (r.typed) { r.chars = Math.max(r.ok, [...r.typed].length); r.bad = r.chars - r.ok; ses.add(r); keep(r); } } // 시간이 끝나 못 친 나머지는 틀림으로 세지 않아요
    if (!ses.st) { toast(S.noType); return ready(ex); }
    const ms = allDone ? Math.min(limit, Math.max(elapsed(), 1000)) : limit;
    const cpm = cpmOf(ses.st, ms), acc = ses.acc(), g = gradeById(ex.target);
    const okC = cpm >= g.need, okA = acc >= ex.acc, pass = okC && okA;
    last = { app: 'tadak-rec', mode: 'exam', lang: LANG, title: ex.title, name, date: new Date().toISOString(), cpm, acc, top: ses.top, ms: Math.round(ms), bad: ses.bad, lines: recL,
      exam: { title: ex.title, target: ex.target, need: g.need, acc: ex.acc, time: ex.time, pass } };
    try { localStorage.setItem('tadak-lastrec', JSON.stringify(last)); } catch (e) { }
    addRec({ m: 'exam', l: LANG, cpm, acc, ms: Math.round(ms), n: S.rec(ex.title, pass) });
    // 결과 화면
    $('#res').className = 'xres ' + (pass ? 'pass' : 'fail');
    $('#r-stamp').textContent = pass ? S.pass : S.fail;
    const why = [!okC && S.whyCpm(g.need - cpm), !okA && S.whyAcc(Math.round((ex.acc - acc) * 10) / 10)].filter(Boolean).join(' ');
    $('#r-msg').textContent = pass ? S.passMsg(g) : S.failMsg(g, why);
    $('#r-cpm').textContent = cpm.toLocaleString();
    $('#r-acc').textContent = acc + '%';
    $('#r-time').textContent = fmtT(ms);
    $('#r-got').textContent = S.got(gradeOf(cpm));
    $('#r-crit').innerHTML = [[S.crit[0], `${cpm.toLocaleString()} / ${g.need.toLocaleString()}`, okC], [S.crit[1], `${acc}% / ${ex.acc}%`, okA]]
      .map(([a, b, ok]) => `<li class="${ok ? 'ok' : 'no'}">${ok ? '✔' : '✘'} <b>${a}</b> ${b}</li>`).join('');
    $('#r-cert').hidden = !pass; $('#c-img').hidden = true; $('#c-dl').hidden = true;
    $('#c-png').disabled = false; $('#c-png').textContent = $('#c-png').dataset.t;
    view('#res');
    if (window.TDF) TDF.packDone();
  }

  // ── 모의시험 합격증 (진짜 증서는 시험 프로그램에서)
  async function certPng() {
    if (!last || !last.exam.pass) return;
    $('#c-png').disabled = true; $('#c-png').textContent = S.making;
    const R = last, X = R.exam, g = gradeById(X.target), d = new Date(R.date);
    const serial = `M${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${TDF.crc32(new TextEncoder().encode(R.name + R.date + X.target + R.cpm)).toString(16).slice(0, 4).toUpperCase()}`;
    const b = await TDC.draw({ lang: LANG, kind: 'mock', name: R.name, grade: g, exam: X, res: R, hist: R.lines.map(l => l.cpm), serial });
    const url = URL.createObjectURL(b), fn = S.certFile(R.name, EN ? g.en : g.ko).replace(/[\\/:*?"<>|\s()]+/g, '_').replace(/_+$/, '') + '.png';
    $('#c-img').src = url; $('#c-img').hidden = false;
    const a = $('#c-dl'); a.href = url; a.download = fn; a.hidden = false;
    $('#c-png').disabled = false; $('#c-png').textContent = S.reissue;
    a.click();
  }

  // ── 시험 만들기 (.tadakex)
  const DK = 'tadak-examdraft';
  const mf = { title: $('#m-title'), author: $('#m-author'), lang: $('#m-lang'), target: $('#m-target'), time: $('#m-time'), acc: $('#m-acc'), text: $('#m-text') };
  mf.target.innerHTML = GRADES.map(g => `<option value="${g.id}">${EN ? g.en : g.ko} (${g.need.toLocaleString()}${EN ? ' CPM' : '타'})</option>`).join('');
  mf.time.innerHTML = TDF.ETIMES.map(s => `<option value="${s}">${S.time(s)}</option>`).join('');
  const mdata = () => ({ title: mf.title.value, author: mf.author.value, lang: mf.lang.value, target: mf.target.value, time: +mf.time.value, acc: +mf.acc.value, text: mf.text.value });
  function mfill(e) { for (const k in mf) if (e[k] !== undefined && e[k] !== '') mf[k].value = e[k]; }
  try { const dft = JSON.parse(localStorage.getItem(DK)); mfill(dft || { lang: LANG, target: 'g5', time: 60, acc: 90 }); } catch (e) { mfill({ lang: LANG, target: 'g5', time: 60, acc: 90 }); }
  Object.values(mf).forEach(el => el.addEventListener('input', () => { try { localStorage.setItem(DK, JSON.stringify(mdata())); } catch (e) { } }));
  Object.values(mf).forEach(el => el.addEventListener('change', () => { try { localStorage.setItem(DK, JSON.stringify(mdata())); } catch (e) { } }));
  $('#m-save').addEventListener('click', async () => {
    try { const e = TDF.cleanExam(mdata()), n = TDF.fname(e, 'tadakex'); TDF.download(await TDF.save('exam', e), n); toast(S.made(n)); } catch (err) { toast(err.message); }
  });
  $('#m-try').addEventListener('click', () => { try { go(TDF.cleanExam(mdata())); } catch (err) { toast(err.message); } });
  // 언어가 다르면 그 언어의 시험 화면으로
  function go(e) {
    if (e.lang !== LANG) { sessionStorage.setItem('tadak-exam', JSON.stringify(e)); toast(S.wrongLang); setTimeout(() => location.href = PAGE(e.lang) + '?file=1', 600); return; }
    ready(e);
  }
  async function openFile(file) {
    if (!file) return;
    if (!/\.tadakex$/i.test(file.name)) return toast(S.onlyEx);
    try { const o = await TDF.openAny(await file.arrayBuffer()); if (o.type !== 'exam') throw new Error(S.notExam); go(o.d); } catch (err) { toast(err.message); }
  }
  $('#x-open').addEventListener('click', () => $('#x-file').click());
  $('#x-file').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); if (ended) openFile(e.dataTransfer.files[0]); });

  // ── 단추들
  $('#x-start').addEventListener('click', start);
  $('#x-name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); start(); } });
  $('#x-back').addEventListener('click', () => view('#pick'));
  $('#x-submit').addEventListener('click', () => { if (!tStart) return view('#ready'); if (confirm(S.submitQ)) finish(false); });
  $('#r-again').addEventListener('click', () => ready(ex));
  $('#r-other').addEventListener('click', () => view('#pick'));
  $('#c-png').dataset.t = $('#c-png').textContent;
  $('#c-png').addEventListener('click', certPng);
  $('#r-report').addEventListener('click', () => { if (!last) return; sessionStorage.setItem('tadak-replay', JSON.stringify(last)); location.href = 'replay.html?s=1'; });
  $('#r-save').addEventListener('click', async () => {
    if (!last) return;
    try { TDF.download(await TDF.save('rec', last), TDF.fname({ title: `${EN ? 'Report' : '리포트'}_${last.title}_${last.cpm}` }, 'tadakr')); } catch (err) { toast(err.message); }
  });

  ladder();
  const q = new URLSearchParams(location.search);
  let opened = null;
  if (q.has('file')) { try { opened = TDF.cleanExam(JSON.parse(sessionStorage.getItem('tadak-exam'))); } catch (e) { } }
  if (opened) go(opened);
  else if (q.get('g') && gradeById(q.get('g'))) ready(preset(gradeById(q.get('g'))));
  else view('#pick', true);
})();
