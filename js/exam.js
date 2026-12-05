/* 타닥 — 타자 급수 시험 (.tadakex). 10급~1급, 전문가10급~전문가1급, 마스터(쀏쮋급).
   합격하면 합격증(PNG)과 리포트, 불합격이면 리포트만. 한글(exam.html)·영문(exam-en.html) 같이 써요. */
(function () {
  const { $, LANG, Liner, Session, addRec, store, cpmOf, fmtT, toast, GRADES, gradeById, gradeOf, gname, strokes } = TD;
  const EN = LANG === 'en';
  const S = EN ? {
    tier: { base: 'Standard', expert: 'Expert', master: 'Master' }, time: s => s < 60 ? `${s} sec` : `${s / 60} min`,
    rule: (g, e) => `${g.need.toLocaleString()}+ CPM · accuracy ${e.acc}%+ · ${S.time(e.time)}`, by: a => a ? `Set by ${a}` : 'Tadak official practice exam',
    title: g => `Tadak ${g.en} Exam`, lines: n => `${n} lines of text`, needName: 'Please enter your name. It goes on the certificate.',
    noType: 'Nothing was typed, so the exam was not graded.', submitQ: 'Submit now? The remaining time still counts as exam time.',
    pass: 'PASS', fail: 'FAIL', passMsg: g => `Congratulations! You passed the ${g.en} exam.`, failMsg: (g, why) => `Not this time. ${why} Try again!`,
    whyCpm: n => `You needed ${n} more CPM.`, whyAcc: n => `Accuracy was ${n}%p short.`, got: g => g ? g.en : 'Ungraded',
    crit: ['Speed', 'Accuracy'], made: n => `Saved ${n}`, wrongLang: 'This exam is in Korean. Opening the Korean exam page.',
    making: 'Drawing certificate…', reissue: 'Issue again', certFile: (n, g) => `TypingCertificate_${n}_${g}`,
    rec: (t, p) => `${t} ${p ? 'PASS' : 'FAIL'}`, notExam: 'Not an exam file (.tadakex)', onlyEx: 'Only .tadakex exam files can be opened here',
  } : {
    tier: { base: '일반', expert: '전문가', master: '마스터' }, time: s => s < 60 ? `${s}초` : `${s / 60}분`,
    rule: (g, e) => `${g.need.toLocaleString()}타 이상 · 정확도 ${e.acc}% 이상 · ${S.time(e.time)}`, by: a => a ? `출제: ${a}` : '타닥 기본 시험',
    title: g => `타닥 ${g.ko} 시험`, lines: n => `지문 ${n}줄`, needName: '응시자 이름을 적어 주세요. 합격증에 들어가요.',
    noType: '친 글자가 없어서 채점하지 않았어요.', submitQ: '지금 제출할까요? 남은 시간도 시험 시간에 들어가요.',
    pass: '합격', fail: '불합격', passMsg: g => `축하해요! ${g.ko} 시험에 합격했어요.`, failMsg: (g, why) => `아쉽게도 불합격이에요. ${why} 다시 도전해 보세요!`,
    whyCpm: n => `타수가 ${n}타 모자랐어요.`, whyAcc: n => `정확도가 ${n}%p 모자랐어요.`, got: g => gname(g),
    crit: ['타수', '정확도'], made: n => `${n} 파일로 저장했어요`, wrongLang: '영문 시험이에요. 영타 시험 화면으로 옮겨요.',
    making: '합격증 만드는 중…', reissue: '다시 발급', certFile: (n, g) => `타닥_급수합격증_${n}_${g}`,
    rec: (t, p) => `${t} ${p ? '합격' : '불합격'}`, notExam: '시험 파일(.tadakex)이 아니에요', onlyEx: '.tadakex 시험 파일만 열 수 있어요',
  };
  const PAGE = l => l === 'en' ? 'exam-en.html' : 'exam.html';

  // 기본 시험: 급수마다 시간과 정확도 기준
  function preset(g) {
    const time = g.tier === 'master' ? 300 : g.tier === 'expert' ? 180 : g.need >= 300 ? 120 : 60;
    const acc = g.tier === 'master' ? 97 : g.tier === 'expert' ? 95 : g.need >= 300 ? 90 : 85;
    return { title: S.title(g), author: '', lang: LANG, target: g.id, time, acc, text: '', builtin: true };
  }
  // 지문: 기본 시험은 급수마다 정해진 순서(씨앗값으로 섞기), 만든 시험은 그 글 그대로
  const MAXC = EN ? 62 : 34;
  function wrap(text) {
    const out = [];
    for (const para of String(text).split(/\n/)) {
      const p = para.trim(); if (!p || p.startsWith('##')) continue;
      let cur = '';
      for (const w of p.split(/\s+/)) { if (cur && [...(cur + ' ' + w)].length > MAXC) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
      if (cur) out.push(cur);
    }
    return out;
  }
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function examLines(ex) {
    if (!ex.builtin) return wrap(ex.text);
    const T = TX[LANG], g = gradeById(ex.target), r = rng(GRADES.indexOf(g) * 7919 + (EN ? 17 : 3));
    const want = Math.max(g.need, 300) * ex.time / 60 * 1.6;
    const src = mix(T.sents.concat(T.proverbs), r).concat(T.long.filter(x => !x.poem).flatMap(x => wrap(x.text)));
    const out = []; let st = 0;
    for (let i = 0; st < want && out.length < 4000; i++) { const l = src[i % src.length]; out.push(l); st += strokes(l); }
    return out;
  }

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

  // ── 합격증 (금·검정·흰색, 명조, 운영자 도장)
  const SERIF = '"Noto Serif KR", "HANBatang", "Batang", serif';
  function loadSerif() {
    if (!document.getElementById('serif-css')) { const l = document.createElement('link'); l.id = 'serif-css'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&display=swap'; document.head.append(l); }
    return Promise.race([new Promise(r => setTimeout(r, 4000)), Promise.all(['400 30px', '700 30px', '900 30px'].map(w => document.fonts.load(`${w} "Noto Serif KR"`, '타자급수합격증 Certificate 쀏쮋')))]);
  }
  const seal = new Image(); seal.src = 'img/seal.png';
  const sealReady = new Promise(r => { if (seal.complete) r(); seal.onload = seal.onerror = r; });
  const GOLD = '#b38b2d', BLACK = '#111111', WHITE = '#ffffff';
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  async function certPng() {
    if (!last || !last.exam.pass) return;
    $('#c-png').disabled = true; $('#c-png').textContent = S.making;
    await Promise.all([loadSerif(), sealReady]);
    const R = last, X = R.exam, g = gradeById(X.target), d = new Date(R.date);
    const W = 2000, H = 1414, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const F = (w, px) => `${w} ${px}px ${SERIF}`;
    const sp = px => { try { c.letterSpacing = px + 'px'; } catch (e) { } };
    const fit = (txt, w, px, max) => { let p = px; c.font = F(w, p); while (p > 14 && c.measureText(txt).width > max) { p -= 2; c.font = F(w, p); } return p; };
    const wrapT = (txt, maxW) => { const out = []; let line = ''; for (const w of txt.split(/(\s+)/)) { if (c.measureText(line + w).width > maxW && line.trim()) { out.push(line.trim()); line = w.trimStart(); } else line += w; } if (line.trim()) out.push(line.trim()); return out; };

    c.fillStyle = WHITE; c.fillRect(0, 0, W, H);
    c.strokeStyle = BLACK; c.lineWidth = 18; c.strokeRect(40, 40, W - 80, H - 80);
    c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(74, 74, W - 148, H - 148);
    c.lineWidth = 1.5; c.strokeRect(86, 86, W - 172, H - 172);
    c.fillStyle = GOLD;
    [[86, 86], [W - 86, 86], [86, H - 86], [W - 86, H - 86]].forEach(([x, y]) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-12, -12, 24, 24); c.restore(); });

    // 왼쪽 본문
    const L = 150, Rr = 1160, MID = (L + Rr) / 2;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = GOLD; c.font = F(700, 26); sp(12); c.fillText(EN ? 'TADAK · TYPING GRADE EXAM' : 'TADAK · 타닥 타자 급수 시험', MID, 190);
    c.fillStyle = BLACK; sp(EN ? 4 : 24); fit(EN ? 'Certificate of Typing Grade' : '타자 급수 합격증', 900, EN ? 76 : 96, Rr - L - 40); c.fillText(EN ? 'Certificate of Typing Grade' : '타자 급수 합격증', MID + (EN ? 2 : 12), 310); sp(0);
    c.fillStyle = GOLD; c.fillRect(MID - 160, 340, 320, 3); c.fillRect(MID - 60, 350, 120, 1.5);
    const no = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${TDF.crc32(new TextEncoder().encode(R.name + R.date + X.target + R.cpm)).toString(16).slice(0, 4).toUpperCase()}`;
    c.fillStyle = BLACK; c.font = F(400, 24); c.fillText(EN ? `No. ${no}` : `제 ${no} 호`, MID, 400);
    c.textAlign = 'left';
    const LBL = EN ? ['NAME', 'GRADE', 'EXAM'] : ['성 명', '급 수', '시 험'];
    const row = (k, val, y, px) => { c.fillStyle = GOLD; c.font = F(700, EN ? 24 : 28); sp(EN ? 4 : 10); c.fillText(LBL[k], L + 20, y); sp(0); c.fillStyle = BLACK; fit(val, 700, px, Rr - L - 230); c.fillText(val, L + 190, y); };
    row(0, R.name, 470, 54);
    row(1, `${EN ? g.en : g.ko}${g.tier === 'master' ? (EN ? '' : ' (마스터)') : ''}`, 540, 44);
    row(2, EN ? `“${X.title}”` : `「${X.title}」`, 600, 34);
    c.fillStyle = GOLD; c.fillRect(L + 20, 632, Rr - L - 40, 1.5);
    c.fillStyle = BLACK; c.font = F(400, 28);
    const gn = EN ? g.en : g.ko;
    const body = EN
      ? `This is to certify that the above person typed ${R.cpm.toLocaleString()} characters per minute with ${R.acc}% accuracy over ${S.time(X.time)}, meeting the ${gn} standard (${g.need.toLocaleString()}+ CPM, ${X.acc}%+ accuracy), and has passed the exam.`
      : `위 사람은 ${S.time(X.time)} 동안 평균 ${R.cpm.toLocaleString()}타, 정확도 ${R.acc}%를 기록하여 ${gn} 합격 기준(${g.need.toLocaleString()}타 이상, 정확도 ${X.acc}% 이상)을 넘었으므로 이 증서를 드립니다.`;
    wrapT(body, Rr - L - 60).slice(0, 3).forEach((l, i) => c.fillText(l, L + 20, 690 + i * 46));

    const boxes = EN ? [['AVG CPM', R.cpm.toLocaleString(), ''], ['TOP CPM', R.top.toLocaleString(), ''], ['ACCURACY', String(R.acc), '%'], ['TIME', S.time(X.time), '']]
      : [['평균 타수', R.cpm.toLocaleString(), '타'], ['최고 타수', R.top.toLocaleString(), '타'], ['정확도', String(R.acc), '%'], ['시험 시간', S.time(X.time), '']];
    const bw = (Rr - L - 40 - 60) / 4;
    boxes.forEach(([lab, v, u], i) => {
      const x = L + 20 + i * (bw + 20), y = 840;
      c.fillStyle = WHITE; c.fillRect(x, y, bw, 120); c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(x, y, bw, 120);
      c.textAlign = 'center'; c.fillStyle = GOLD; c.font = F(700, 20); sp(5); c.fillText(lab, x + bw / 2, y + 36); sp(0);
      c.fillStyle = BLACK; const fs = fit(v, 900, 48, bw - 70); const vw = c.measureText(v).width; c.font = F(700, 22); const uw = u ? c.measureText(u).width + 4 : 0;
      c.textAlign = 'left'; c.font = F(900, fs); c.fillText(v, x + bw / 2 - (vw + uw) / 2, y + 98); c.font = F(700, 22); if (u) c.fillText(u, x + bw / 2 - (vw + uw) / 2 + vw + 4, y + 98);
    });

    // 타수 변화표 + 합격선
    const cx = L + 90, cy = 1020, cw = Rr - L - 130, ch = 160;
    c.textAlign = 'left'; c.fillStyle = GOLD; c.font = F(700, 20); sp(5); c.fillText(EN ? 'CPM PER LINE' : '타수 변화표', L + 20, cy - 12); sp(0);
    let pts = R.lines.map(l => l.cpm);
    if (pts.length > 120) { const k = pts.length / 120; pts = Array.from({ length: 120 }, (_, i) => { const a = pts.slice(Math.floor(i * k), Math.floor((i + 1) * k)); return a.reduce((x, y) => x + y, 0) / a.length; }); }
    const top = Math.max(200, Math.ceil(Math.max(...pts, g.need, R.cpm) * 1.15 / 200) * 200);
    c.strokeStyle = GOLD; c.lineWidth = 1; c.fillStyle = BLACK; c.font = F(400, 17); c.textAlign = 'right';
    for (let k = 0; k <= 4; k++) { const v = Math.round(top * k / 4), y = cy + ch - ch * k / 4; c.globalAlpha = .45; c.beginPath(); c.moveTo(cx, y); c.lineTo(cx + cw, y); c.stroke(); c.globalAlpha = 1; c.fillText(v, cx - 10, y + 6); }
    c.strokeStyle = BLACK; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + ch); c.lineTo(cx + cw, cy + ch); c.stroke();
    const Xp = i => cx + (pts.length < 2 ? cw / 2 : cw * i / (pts.length - 1)), Yp = v => cy + ch - ch * Math.min(v, top) / top;
    if (pts.length > 1) {
      c.beginPath(); pts.forEach((v, i) => i ? c.lineTo(Xp(i), Yp(v)) : c.moveTo(Xp(i), Yp(v))); c.lineTo(cx + cw, cy + ch); c.lineTo(cx, cy + ch); c.closePath();
      c.fillStyle = GOLD; c.globalAlpha = .18; c.fill(); c.globalAlpha = 1;
      c.beginPath(); pts.forEach((v, i) => i ? c.lineTo(Xp(i), Yp(v)) : c.moveTo(Xp(i), Yp(v))); c.strokeStyle = GOLD; c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke();
    }
    c.setLineDash([10, 8]); c.strokeStyle = BLACK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, Yp(g.need)); c.lineTo(cx + cw, Yp(g.need)); c.stroke(); c.setLineDash([]);
    c.fillStyle = BLACK; c.textAlign = 'right'; c.font = F(700, 17); c.fillText(EN ? `Pass line ${g.need}` : `합격선 ${g.need}타`, cx + cw - 6, Yp(g.need) - 8);

    // 날짜·서명·도장·알림
    c.textAlign = 'left'; c.fillStyle = BLACK; c.font = F(400, 28);
    c.fillText(EN ? `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`, L + 20, 1262);
    c.textAlign = 'right'; c.font = F(700, 28); sp(4); c.fillText(EN ? 'Tadak Operator' : '타닥 운영자', Rr - 330, 1262); sp(0);
    c.font = F(900, 44); sp(18); c.fillText('이윤재', Rr - 100, 1264); sp(0);
    if (seal.naturalWidth) c.drawImage(seal, Rr - 105, 1170, 135, 135);
    c.textAlign = 'left'; c.fillStyle = GOLD; c.font = F(400, 16);
    c.fillText(EN ? 'Issued by Tadak’s own typing grade exam. This is not a government-accredited qualification.' : '이 증서는 타닥 자체 타자 급수 시험의 결과이며 국가공인 자격이 아닙니다.', L + 20, 1306);

    // 오른쪽: 급수표 (합격한 급수에 금색 띠)
    const PX = 1240, PY = 130, PW = W - 120 - PX, PH = H - 130 - PY;
    c.fillStyle = BLACK; c.fillRect(PX, PY, PW, PH);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(PX + 14, PY + 14, PW - 28, PH - 28);
    c.textAlign = 'center'; c.fillStyle = GOLD; c.font = F(700, 26); sp(EN ? 4 : 10); c.fillText(EN ? 'GRADE LADDER' : '타닥 급수표', PX + PW / 2, PY + 66); sp(0);
    c.fillRect(PX + PW / 2 - 70, PY + 84, 140, 1.5);
    const list = GRADES.slice().reverse(), top0 = PY + 128, gap = 18, RH = (PH - 128 - 40 - gap * 2) / list.length;
    const gi = GRADES.indexOf(g);
    let y = top0;
    list.forEach((q, k) => {
      if (k && list[k - 1].tier !== q.tier) y += gap;
      const qi = GRADES.indexOf(q), me = q === g, below = qi <= gi;
      if (me) { c.fillStyle = GOLD; c.fillRect(PX + 34, y - 4, PW - 68, RH); }
      c.globalAlpha = me || below ? 1 : .42;
      c.fillStyle = me ? BLACK : below ? GOLD : WHITE; c.font = F(me ? 900 : 700, me ? 22 : 19); c.textAlign = 'left';
      c.fillText(EN ? q.en : q.ko, PX + 54, y + RH * .62);
      if (me) { c.font = F(900, 18); sp(4); c.fillText(EN ? '◆ PASSED' : '◆ 합격', PX + 300, y + RH * .62); sp(0); c.font = F(900, 22); }
      c.textAlign = 'right'; c.font = F(400, 18); c.fillText(`${q.need.toLocaleString()}${EN ? ' CPM' : '타'}`, PX + PW - 54, y + RH * .62);
      c.globalAlpha = 1; y += RH;
    });

    cv.toBlob(b => {
      const url = URL.createObjectURL(b), fn = S.certFile(R.name, EN ? g.en : g.ko).replace(/[\\/:*?"<>|\s()]+/g, '_').replace(/_+$/, '') + '.png';
      $('#c-img').src = url; $('#c-img').hidden = false;
      const a = $('#c-dl'); a.href = url; a.download = fn; a.hidden = false;
      $('#c-png').disabled = false; $('#c-png').textContent = S.reissue;
      a.click();
    });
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
