/* 타닥 시험 프로그램 화면. 채점·시간·서명은 프로그램(TadakExam.cs)이 다시 해요. */
(function () {
  const { $, Liner, Session, cpmOf, fmtT, toast, GRADES, gradeById } = TD;
  // 프로그램 부르기: exe(WebView2)면 메시지로, 개발 모드(python app/tadak_exam.py --dev)면 /api/<이름>
  const WV = window.chrome && window.chrome.webview, wait = {};
  let seq = 0;
  if (WV) WV.addEventListener('message', e => { const o = e.data, f = wait[o.id]; if (f) { delete wait[o.id]; f(o.r); } });
  const api = (m, ...a) => WV
    ? new Promise(r => { const id = ++seq; wait[id] = r; WV.postMessage({ id, m, a }); })
    : fetch('/api/' + m, { method: 'POST', body: JSON.stringify(a) }).then(r => r.json());
  const TIER = { base: '일반', expert: '전문가', master: '마스터' };
  const tm = s => s < 60 ? `${s}초` : `${s / 60}분`;
  const rule = (g, e) => e.lang === 'en' ? `${g.need.toLocaleString()} CPM 이상 · 정확도 ${e.acc}% 이상 · ${tm(e.time)}` : `${g.need.toLocaleString()}타 이상 · 정확도 ${e.acc}% 이상 · ${tm(e.time)}`;
  const SK = 'tadak-student';

  const secs = ['#who', '#pick', '#ready', '#run', '#res'];
  function view(s) {
    secs.forEach(x => $(x).hidden = x !== s);
    document.querySelectorAll('.steps li').forEach(li => li.classList.toggle('on', '#' + li.dataset.s === s));
    window.scrollTo(0, 0);
  }

  // ① 응시자 정보
  const W = { name: $('#w-name'), org: $('#w-org'), cls: $('#w-cls'), no: $('#w-no') };
  let stu = {};
  try { stu = JSON.parse(localStorage.getItem(SK)) || {}; } catch (e) { }
  for (const k in W) W[k].value = stu[k] || '';
  const stuText = () => [stu.name, stu.org, stu.cls, stu.no && `수험번호 ${stu.no}`].filter(Boolean).join(' · ');
  function next() {
    for (const k in W) stu[k] = W[k].value.trim().replace(/\s+/g, ' ');
    if (!stu.name) { toast('이름을 적어 주세요'); return W.name.focus(); }
    if (!stu.org) { toast('소속(학교·학원)을 적어 주세요'); return W.org.focus(); }
    try { localStorage.setItem(SK, JSON.stringify(stu)); } catch (e) { }
    $('#p-stu').textContent = '응시자: ' + stuText();
    view('#pick');
  }
  $('#w-next').addEventListener('click', next);
  Object.values(W).forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') next(); }));
  $('#p-back').addEventListener('click', () => view('#who'));

  // ② 시험 고르기
  let lang = 'ko';
  function ladder() {
    const box = $('#grades'); box.textContent = '';
    ['base', 'expert', 'master'].forEach(tier => {
      const h = document.createElement('h3'); h.textContent = TIER[tier]; box.append(h);
      const row = document.createElement('div'); row.className = 'xgrid ' + tier; box.append(row);
      GRADES.filter(g => g.tier === tier).forEach(g => {
        const e = TDX.preset(g, lang), b = document.createElement('button');
        b.type = 'button'; b.className = 'xg';
        b.innerHTML = '<b></b><span></span>'; b.querySelector('b').textContent = g.ko;
        b.querySelector('span').textContent = `${g.need.toLocaleString()}${lang === 'en' ? ' CPM' : '타'} · ${tm(e.time)}`;
        b.addEventListener('click', () => ready(e));
        row.append(b);
      });
    });
  }
  document.querySelectorAll('.seg a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); lang = a.dataset.l;
    document.querySelectorAll('.seg a').forEach(x => x.toggleAttribute('aria-current', x === a)); ladder();
  }));
  async function openFile(file) {
    if (!file) return;
    if (!/\.tadakex$/i.test(file.name)) return toast('.tadakex 시험 파일만 열 수 있어요');
    try { const o = await TDF.openAny(await file.arrayBuffer()); if (o.type !== 'exam') throw new Error('시험 파일(.tadakex)이 아니에요'); ready(o.d); } catch (err) { toast(err.message); }
  }
  $('#x-open').addEventListener('click', () => $('#x-file').click());
  $('#x-file').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); if (!$('#pick').hidden) openFile(e.dataTransfer.files[0]); });

  // ③ 확인
  let ex = null;
  function ready(e) {
    ex = e; const g = gradeById(e.target);
    $('#x-title').textContent = e.title;
    $('#x-by').textContent = e.builtin ? '타닥 기본 시험' : `출제: ${e.author || '(적지 않음)'}`;
    $('#x-grade').textContent = g.ko; $('#x-tier').textContent = TIER[g.tier];
    $('#x-rule').textContent = rule(g, e);
    $('#x-lines').textContent = `${e.lang === 'en' ? '영문' : '한글'} 지문 ${TDX.examLines(e).length}줄`;
    $('#x-stu').textContent = '응시자: ' + stuText();
    $('#x-badge').className = 'xbadge ' + g.tier;
    view('#ready');
  }
  $('#x-back').addEventListener('click', () => view('#pick'));

  // ④ 시험
  let lines = [], idx = 0, ses = null, typed = [], recL = [], tStart = 0, limit = 0, tick = 0, ended = true;
  const keep = r => recL.push({ x: r.text, y: r.typed, ms: Math.round(r.ms), at: Math.max(0, Math.round(r.t0 - tStart)), st: r.st, ok: r.ok, bad: r.bad, cpm: r.cpm, ev: r.ev.slice() });
  const liner = Liner({
    input: $('#inp'), view: $('#tgt'), hint: $('#hint'),
    onStart() { if (!tStart) { tStart = performance.now(); api('key'); } },
    onInput: stats,
    onLine(r) { if (ended) return; ses.add(r); keep(r); typed.push([r.typed, Math.round(r.ms)]); idx++; if (idx >= lines.length) return finish(true); show(); },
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
  async function start() {
    lines = TDX.examLines(ex);
    const r = await api('begin', stu, { title: ex.title, author: ex.author, lang: ex.lang, target: ex.target, time: ex.time, acc: ex.acc, builtin: !!ex.builtin }, lines);
    if (!r || !r.ok) return toast((r && r.err) || '시험을 시작하지 못했어요');
    ex.time = r.time; ex.acc = r.acc;
    idx = 0; ses = Session(); typed = []; recL = []; tStart = 0; limit = ex.time * 1000; ended = false;
    const g = gradeById(ex.target);
    $('#inp').lang = ex.lang;
    $('#s-goal').textContent = g.need.toLocaleString();
    $('#run-t').textContent = `${ex.title} · ${rule(g, ex)} · ${stu.name}`;
    view('#run'); show();
    clearInterval(tick);
    tick = setInterval(() => { if (ended) return; stats(); if (tStart && elapsed() >= limit) finish(false); }, 200);
  }
  $('#x-start').addEventListener('click', start);
  $('#x-submit').addEventListener('click', () => { if (!tStart) return view('#ready'); if (confirm('지금 제출할까요? 남은 시간도 시험 시간에 들어가요.')) finish(false); });

  // ⑤ 결과: Python이 다시 채점하고 서명한 값을 보여 줘요
  let last = null, rec = null;
  async function finish(allDone) {
    if (ended) return; ended = true; clearInterval(tick);
    if (liner.started && idx < lines.length) { const r = liner.result(); if (r.typed) { r.chars = Math.max(r.ok, [...r.typed].length); r.bad = r.chars - r.ok; ses.add(r); keep(r); typed.push([r.typed, Math.round(r.ms)]); } }
    if (!ses.st) { toast('친 글자가 없어서 채점하지 않았어요'); return ready(ex); }
    const r = await api('finish', typed, !!allDone);
    if (!r || !r.ok) { toast((r && r.err) || '채점하지 못했어요'); return ready(ex); }
    last = r;
    const g = gradeById(ex.target);
    rec = { app: 'tadak-rec', mode: 'exam', lang: ex.lang, title: ex.title, name: stu.name, date: new Date().toISOString(), cpm: r.cpm, acc: r.acc, top: ses.top, ms: r.ms, bad: ses.bad, lines: recL,
      exam: { title: ex.title, target: ex.target, need: g.need, acc: ex.acc, time: ex.time, pass: r.pass } };
    $('#res').className = 'xres ' + (r.pass ? 'pass' : 'fail');
    $('#r-stamp').textContent = r.pass ? '합격' : '불합격';
    const why = [r.cpm < r.need && `타수가 ${r.need - r.cpm}타 모자랐어요.`, r.acc < r.accNeed && `정확도가 ${Math.round((r.accNeed - r.acc) * 10) / 10}%p 모자랐어요.`].filter(Boolean).join(' ');
    $('#r-msg').textContent = r.pass ? `축하해요, ${stu.name}! ${g.ko} 시험에 합격했어요.` : `아쉽게도 불합격이에요. ${why}`;
    $('#r-cpm').textContent = r.cpm.toLocaleString(); $('#r-acc').textContent = r.acc + '%'; $('#r-time').textContent = fmtT(r.ms); $('#r-serial').textContent = r.serial;
    $('#r-crit').innerHTML = [['타수', `${r.cpm.toLocaleString()} / ${r.need.toLocaleString()}`, r.cpm >= r.need], ['정확도', `${r.acc}% / ${r.accNeed}%`, r.acc >= r.accNeed]]
      .map(([a, b, ok]) => `<li class="${ok ? 'ok' : 'no'}">${ok ? '✔' : '✘'} <b>${a}</b> ${b}</li>`).join('');
    $('#r-what').textContent = r.pass
      ? '전자서명한 증서를 만들었어요. 사이트에서 진짜 합격증(그림)과 리포트를 볼 수 있고, 링크나 증서 파일로 누구나 진위를 확인할 수 있어요.'
      : '전자서명한 결과를 만들었어요. 사이트에서 리포트를 볼 수 있어요. (불합격이라 합격증은 나오지 않아요)';
    $('#r-file').textContent = '저장한 증서 파일: ' + r.file;
    view('#res');
  }
  $('#r-open').addEventListener('click', () => last && api('open_url', last.url));
  $('#r-copy').addEventListener('click', async () => { if (!last) return; try { await navigator.clipboard.writeText(last.url); toast('증서 링크를 복사했어요'); } catch (e) { toast('복사하지 못했어요. 결과 폴더의 증서 파일을 쓰세요.'); } });
  $('#r-dir').addEventListener('click', () => api('open_dir'));
  $('#r-rec').addEventListener('click', async () => {
    if (!rec) return;
    try {
      const b = new Uint8Array(await (await TDF.save('rec', rec)).arrayBuffer());
      let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
      const p = await api('save_rec', `${last.serial}_${stu.name}_리포트.tadakr`, btoa(s));
      toast('저장했어요'); $('#r-file').textContent = '저장한 리포트: ' + p;
    } catch (err) { toast(err.message); }
  });
  $('#r-again').addEventListener('click', () => ready(ex));
  $('#r-other').addEventListener('click', () => view('#pick'));
  $('#r-next').addEventListener('click', () => { stu = {}; for (const k in W) W[k].value = ''; try { localStorage.removeItem(SK); } catch (e) { } view('#who'); W.name.focus(); });

  ladder();
  view('#who');
  api('info').then(i => { if (i) $('#ver').textContent = 'v' + i.version; }).catch(() => { });
})();
