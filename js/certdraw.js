/* 타닥 — 급수 합격증 그리기 (금·검정·흰색, 명조, 운영자 도장). 모의시험(exam.html)과 진짜 증서(cert.html)가 같이 써요.
   TDC.draw({ lang, kind: 'mock'|'real', name, rows: [[라벨, 값]], grade, exam: {title,time,acc}, res: {cpm,acc,top,date}, hist: [줄마다 타수], serial }) → Promise<Blob> */
(function () {
  const { GRADES } = TD;
  const SERIF = '"Noto Serif KR", "HANBatang", "Batang", serif';
  function loadSerif() {
    if (!document.getElementById('serif-css')) { const l = document.createElement('link'); l.id = 'serif-css'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&display=swap'; document.head.append(l); }
    return Promise.race([new Promise(r => setTimeout(r, 4000)), Promise.all(['400 30px', '700 30px', '900 30px'].map(w => document.fonts.load(`${w} "Noto Serif KR"`, '타자급수합격증 Certificate')))]);
  }
  const seal = new Image(); seal.src = 'img/seal.png';
  const sealReady = new Promise(r => { if (seal.complete) r(); seal.onload = seal.onerror = r; });
  const GOLD = '#b38b2d', BLACK = '#111111', WHITE = '#ffffff';
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const tm = (s, EN) => EN ? (s < 60 ? `${s} sec` : `${s / 60} min`) : (s < 60 ? `${s}초` : `${s / 60}분`);

  async function draw(o) {
    await Promise.all([loadSerif(), sealReady]);
    const EN = o.lang === 'en', REAL = o.kind === 'real', g = o.grade, X = o.exam, R = o.res, d = new Date(R.date);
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
    const kick = REAL ? (EN ? 'TADAK · OFFICIAL EXAM PROGRAM' : 'TADAK · 타닥 시험 프로그램 발급') : (EN ? 'TADAK · PRACTICE EXAM' : 'TADAK · 타닥 모의 급수 시험');
    c.fillStyle = GOLD; c.font = F(700, 26); sp(12); c.fillText(kick, MID, 190);
    const title = REAL ? (EN ? 'Certificate of Typing Grade' : '타자 급수 합격증') : (EN ? 'Practice Exam Certificate' : '모의시험 합격증');
    c.fillStyle = BLACK; sp(EN ? 4 : 24); fit(title, 900, EN ? 76 : 96, Rr - L - 40); c.fillText(title, MID + (EN ? 2 : 12), 310); sp(0);
    c.fillStyle = GOLD; c.fillRect(MID - 160, 340, 320, 3); c.fillRect(MID - 60, 350, 120, 1.5);
    c.fillStyle = BLACK; c.font = F(400, 22); c.fillText(EN ? `No. ${o.serial}` : `제 ${o.serial} 호`, MID, 390);

    // 성명·소속·급수·시험
    c.textAlign = 'left';
    const rows = [[EN ? 'NAME' : '성 명', o.name, 54]].concat((o.rows || []).map(([a, b]) => [a, b, 34]),
      [[EN ? 'GRADE' : '급 수', EN ? g.en : g.ko, 44], [EN ? 'EXAM' : '시 험', EN ? `“${X.title}”` : `「${X.title}」`, 32]]);
    const step = rows.length > 5 ? 44 : rows.length > 4 ? 48 : rows.length > 3 ? 56 : 64, y0 = rows.length > 4 ? 464 : 466;
    rows.forEach(([lab, val, px], i) => {
      const y = y0 + i * step + (i ? 4 : 0);
      c.fillStyle = GOLD; c.font = F(700, EN ? 22 : 26); sp(EN ? 4 : 10); c.fillText(lab, L + 20, y); sp(0);
      c.fillStyle = BLACK; fit(String(val), 700, i ? Math.min(px, step - 14) : px, Rr - L - 230); c.fillText(String(val), L + 190, y);
    });
    const lineY = y0 + rows.length * step - step + 34;
    c.fillStyle = GOLD; c.fillRect(L + 20, lineY, Rr - L - 40, 1.5);
    const many = rows.length > 4; c.fillStyle = BLACK; c.font = F(400, many ? 24 : 27);
    const gn = EN ? g.en : g.ko;
    const body = EN
      ? `This is to certify that the above person typed ${R.cpm.toLocaleString()} characters per minute with ${R.acc}% accuracy over ${tm(X.time, EN)}, meeting the ${gn} standard (${g.need.toLocaleString()}+ CPM, ${X.acc}%+ accuracy), and has passed the exam.`
      : `위 사람은 ${tm(X.time)} 동안 평균 ${R.cpm.toLocaleString()}타, 정확도 ${R.acc}%를 기록하여 ${gn} 합격 기준(${g.need.toLocaleString()}타 이상, 정확도 ${X.acc}% 이상)을 넘었으므로 이 증서를 드립니다.`;
    const bl = wrapT(body, Rr - L - 60).slice(0, 3);
    bl.forEach((l, i) => c.fillText(l, L + 20, lineY + 46 + i * (many ? 34 : 42)));

    const boxes = EN ? [['AVG CPM', R.cpm.toLocaleString(), ''], ['TOP CPM', R.top.toLocaleString(), ''], ['ACCURACY', String(R.acc), '%'], ['TIME', tm(X.time, EN), '']]
      : [['평균 타수', R.cpm.toLocaleString(), '타'], ['최고 타수', R.top.toLocaleString(), '타'], ['정확도', String(R.acc), '%'], ['시험 시간', tm(X.time), '']];
    const bw = (Rr - L - 40 - 60) / 4;
    boxes.forEach(([lab, v, u], i) => {
      const x = L + 20 + i * (bw + 20), y = 856;
      c.fillStyle = WHITE; c.fillRect(x, y, bw, 116); c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(x, y, bw, 116);
      c.textAlign = 'center'; c.fillStyle = GOLD; c.font = F(700, 20); sp(5); c.fillText(lab, x + bw / 2, y + 34); sp(0);
      c.fillStyle = BLACK; const fs = fit(v, 900, 46, bw - 70); const vw = c.measureText(v).width; c.font = F(700, 22); const uw = u ? c.measureText(u).width + 4 : 0;
      c.textAlign = 'left'; c.font = F(900, fs); c.fillText(v, x + bw / 2 - (vw + uw) / 2, y + 94); c.font = F(700, 22); if (u) c.fillText(u, x + bw / 2 - (vw + uw) / 2 + vw + 4, y + 94);
    });

    // 타수 변화표 + 합격선
    const cx = L + 90, cy = 1030, cw = Rr - L - 130, ch = 140;
    c.textAlign = 'left'; c.fillStyle = GOLD; c.font = F(700, 20); sp(5); c.fillText(EN ? 'CPM PER LINE' : '타수 변화표', L + 20, cy - 12); sp(0);
    let pts = (o.hist || []).slice();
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
    const foot = REAL
      ? (EN ? 'Verify at ssayuz.github.io/tadak/cert.html with the certificate link or .tadakcert file. Tadak’s own exam, not a government-accredited qualification.'
        : '진위 확인: ssayuz.github.io/tadak/cert.html 에서 증서 링크나 증서 파일(.tadakcert)로 확인하세요. 타닥 자체 시험이며 국가공인 자격이 아닙니다.')
      : (EN ? 'Result of the web practice exam, which cannot be verified. Take the exam in the Tadak exam program for a real certificate.'
        : '웹 모의시험 결과라 진위 확인이 되지 않아요. 진짜 증서는 타닥 시험 프로그램으로 응시해 받으세요.');
    fit(foot, 400, 16, Rr - L - 20); c.fillText(foot, L + 20, 1306);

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
      if (me) { c.font = F(900, 18); sp(4); c.fillText(EN ? '◆ PASSED' : '◆ 합격', PX + 300, y + RH * .62); sp(0); }
      c.textAlign = 'right'; c.font = F(400, 18); c.fillText(`${q.need.toLocaleString()}${EN ? ' CPM' : '타'}`, PX + PW - 54, y + RH * .62);
      c.globalAlpha = 1; y += RH;
    });
    return new Promise(r => cv.toBlob(r));
  }
  window.TDC = { draw, tm };
})();
