/* 타닥 — 필사. 긴 글을 처음부터 끝까지 따라 써요. 진도와 내가 친 글(필사본)은 이 기기에만 저장돼요. */
(function () {
  const { $, Liner, strokes, toast, store, addRec, cpmOf } = TD;
  const W = window.PILSA || [];
  const MAXC = 34;
  const eqL = (t, c) => { const a = [...(t || '')], b = [...c]; return a.length === b.length && a.every((x, i) => TD.same(x, b[i])); };
  let work = null, items = [], chunks = [], st = null, today = 0, t0 = 0, tSt = 0;

  // 본문 → [{h}, {p, chunks:[...]}] (## 는 제목, 나머지는 문단)
  const circ = s => s.replace(/([①-⑳])\s*/g, (m, c) => `(${c.charCodeAt(0) - 0x245F}) `);
  function parse(body) {
    const out = [];
    for (const raw of body.split('\n')) {
      const l = raw.trim(); if (!l) continue;
      const m = l.match(/^(#{1,4})\s*(.*)$/);
      if (m) { out.push({ h: m[2], lv: m[1].length }); continue; }
      const p = circ(l), cs = []; let cur = '';
      for (const w of p.split(/\s+/)) {
        if (cur && [...(cur + ' ' + w)].length > MAXC) { cs.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
      }
      if (cur) cs.push(cur);
      out.push({ p, cs });
    }
    return out;
  }
  function save() { store('pilsa-' + work.id, st); }
  const pct = () => chunks.length ? Math.floor(st.i / chunks.length * 1000) / 10 : 0;

  const liner = Liner({
    input: $('#inp'), view: $('#tgt'), hint: $('#hint'),
    onStart() { if (!t0) t0 = performance.now(); },
    onLine(r) {
      st.t[st.i] = r.typed; st.i++; today += [...r.text].length; tSt += r.st;
      // 증서용 기록: 줄마다 타수, 누적 글쇠·시간·맞은 글자
      st.h = st.h || []; if (r.cpm) st.h.push(r.cpm);
      st.ks = (st.ks || 0) + r.st; st.ms = (st.ms || 0) + r.ms; st.ok = (st.ok || 0) + r.ok; st.ch = (st.ch || 0) + r.chars;
      save(); draw();
      if (st.i >= chunks.length) finish();
    },
  });

  function open(w) {
    work = w; items = parse(w.body);
    chunks = [];
    items.forEach((it, k) => { if (it.cs) it.cs.forEach((c, j) => chunks.push({ c, k, j })); });
    st = store('pilsa-' + w.id) || { i: 0, t: [], s: Date.now() };
    if (st.i > chunks.length) st.i = 0;
    store('pilsa-last', w.id);
    document.querySelectorAll('#works button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === w.id));
    $('#wtitle').textContent = w.title; $('#wsub').textContent = `${w.author ? w.author + ' · ' : ''}${chunks.length}줄 · ${chunks.reduce((a, x) => a + [...x.c].length, 0).toLocaleString()}자`;
    const heads = items.map((it, k) => it.h ? `<option value="${k}">${'　'.repeat(Math.max(0, it.lv - 2))}${it.h.replace(/</g, '')}</option>` : '').join('');
    $('#toc').innerHTML = heads; $('#tocw').hidden = !heads;
    $('#cert').hidden = true; $('#desk').hidden = false;
    draw();
    if (st.done && st.i >= chunks.length) { finish(); return; }
    if (st.i && st.i < chunks.length) toast(`${pct()}%까지 썼어요. 이어서 써요`);
  }

  // 원고 보기: 지금 문단 앞뒤를 보여 주고, 친 부분은 내가 친 글로 바꿔 보여 줘요
  function draw() {
    const pg = $('#page'); pg.textContent = '';
    if (st.i >= chunks.length) { $('#line').hidden = true; } else $('#line').hidden = false;
    const ck = chunks[Math.min(st.i, chunks.length - 1)];
    const kNow = ck ? ck.k : 0;
    // 지금 문단이 속한 제목 찾기
    let head = ''; for (let k = kNow; k >= 0; k--) if (items[k].h) { head = items[k].h; break; }
    $('#sec').textContent = head;
    let from = kNow; for (let n = 0; n < 2 && from > 0; ) { from--; if (items[from].cs) n++; }
    let base = chunks.findIndex(x => x.k === from);
    for (let k = from; k < Math.min(items.length, kNow + 4); k++) {
      const it = items[k];
      if (it.h) { const h = document.createElement('p'); h.className = 'ph'; h.textContent = it.h; pg.append(h); continue; }
      const p = document.createElement('p'); p.className = 'pp';
      it.cs.forEach((c, j) => {
        const gi = chunks.findIndex(x => x.k === k && x.j === j);
        const s = document.createElement('span');
        if (gi < st.i) { const typed = st.t[gi] || ''; s.className = eqL(typed, c) ? 'pd' : 'pd px'; s.textContent = (typed || c) + ' '; if (!eqL(typed, c)) s.title = '원문: ' + c; }
        else if (gi === st.i) { s.className = 'pn'; s.textContent = c + ' '; }
        else { s.textContent = c + ' '; }
        p.append(s);
      });
      pg.append(p);
    }
    $('#sec').hidden = !!(pg.firstChild && pg.firstChild.className === 'ph' && pg.firstChild.textContent === head);
    if (st.i < chunks.length) liner.set(chunks[st.i].c);
    const ok = st.t.slice(0, st.i).reduce((a, t, i) => a + (eqL(t, chunks[i].c) ? 1 : 0), 0);
    $('#p-pct').textContent = pct() + '%';
    $('#p-bar').style.width = pct() + '%';
    $('#p-line').textContent = `${st.i}/${chunks.length}`;
    $('#p-acc').textContent = st.i ? Math.round(ok * 1000 / st.i) / 10 + '%' : '–';
    $('#p-today').textContent = today.toLocaleString() + '자';
    const sel = $('#toc'); if (!$('#tocw').hidden) { let hk = 0; for (let k = kNow; k >= 0; k--) if (items[k].h) { hk = k; break; } sel.value = hk; }
    $('#inp').focus({ preventScroll: true });
  }

  function finish() {
    const chars = chunks.reduce((a, x) => a + [...x.c].length, 0);
    const ok = st.t.reduce((a, t, i) => a + (eqL(t, chunks[i].c) ? 1 : 0), 0);
    const acc = Math.round(ok * 1000 / chunks.length) / 10;
    if (!st.done) { st.done = Date.now(); save(); addRec({ m: 'pilsa', l: 'ko', cpm: t0 ? cpmOf(tSt, performance.now() - t0) : 0, acc, n: work.title }); }
    const d = new Date(st.done), s = stats();
    $('#c-title').textContent = work.title;
    $('#c-body').textContent = `${work.author ? work.author + '의 ' : ''}「${work.title}」 ${chars.toLocaleString()}자를 처음부터 끝까지 한 자 한 자 따라 쳐서 필사를 마쳤어요.`;
    $('#c-meta').textContent = `평균 ${s.avg}타 · 최고 ${s.top}타 · 정확도 ${s.acc}% · ${TD.gname(s.kyu)} · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
    $('#c-name').value = store('name') || '';
    $('#c-img').hidden = true; $('#c-dl').hidden = true;
    $('#desk').hidden = true; $('#cert').hidden = false;
    if (window.TDF) TDF.packDone($('#cert'));
  }

  // ── 급수: 사이트 공통 급수(TD.kyu), 정확도가 낮으면 내려가요
  const kyuOf = TD.kyu;
  function stats() {
    const chars = chunks.reduce((a, x) => a + [...x.c].length, 0);
    const avg = st.ms > 1000 ? Math.round(st.ks * 60000 / st.ms) : 0;
    const top = (st.h || []).reduce((a, x) => Math.max(a, x), 0);
    const lineOk = st.t.reduce((a, t, i) => a + (eqL(t, chunks[i].c) ? 1 : 0), 0);
    const acc = st.ch ? Math.round(st.ok * 1000 / st.ch) / 10 : Math.round(lineOk * 1000 / Math.max(1, chunks.length)) / 10;
    return { chars, avg, top, acc, kyu: kyuOf(avg, acc), hist: (st.h || []).slice() };
  }

  // 필사본 내려받기 (내가 친 글 그대로)
  function copyText() {
    const out = [work.title + (work.author ? ' — ' + work.author : ''), ''];
    items.forEach((it, k) => {
      if (it.h) { out.push('', it.h); return; }
      const parts = it.cs.map((c, j) => { const gi = chunks.findIndex(x => x.k === k && x.j === j); return gi < st.i ? (st.t[gi] || '') : null; }).filter(x => x !== null);
      if (parts.length) out.push(parts.join(' '));
    });
    out.push('', `— 타닥에서 필사함 (${pct()}%)`);
    return out.join('\n');
  }
  function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }

  // 완료 증서 그림
  // 명조(Noto Serif KR)와 운영자 도장을 미리 불러와요
  const SERIF = '"Noto Serif KR", "HANBatang", "Batang", serif';
  function loadSerif() {
    if (!document.getElementById('serif-css')) {
      const l = document.createElement('link'); l.id = 'serif-css'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&display=swap'; document.head.append(l);
    }
    const t = new Promise(r => setTimeout(r, 4000));
    return Promise.race([t, Promise.all(['400 30px', '700 30px', '900 30px'].map(w => document.fonts.load(`${w} "Noto Serif KR"`, '필사완료증서')))]);
  }
  const seal = new Image(); seal.src = 'img/seal.png';
  const sealReady = new Promise(r => { if (seal.complete) r(); seal.onload = seal.onerror = r; });

  // 완료 증서 그림 (금·검정·흰색만)
  const GOLD = '#b38b2d', BLACK = '#111111', WHITE = '#ffffff';
  async function certPng() {
    const name = $('#c-name').value.trim().replace(/\s+/g, ' ');
    if (!name) { toast('증서에 넣을 이름을 적어 주세요'); $('#c-name').focus(); return; }
    store('name', name);
    $('#c-png').disabled = true; $('#c-png').textContent = '증서 만드는 중…';
    await Promise.all([loadSerif(), sealReady]);
    const s = stats(), d = new Date(st.done || Date.now());
    const W2 = 2000, H = 1414, cv = document.createElement('canvas'); cv.width = W2; cv.height = H;
    const c = cv.getContext('2d');
    const F = (w, px) => `${w} ${px}px ${SERIF}`;
    const sp = (px) => { try { c.letterSpacing = px + 'px'; } catch (e) { } };
    const wrapText = (txt, maxW) => { const out = []; let line = ''; for (const ch of [...txt]) { if (c.measureText(line + ch).width > maxW && line) { out.push(line); line = ch.trimStart(); } else line += ch; } if (line) out.push(line); return out; };

    // 바탕과 테두리
    c.fillStyle = WHITE; c.fillRect(0, 0, W2, H);
    c.strokeStyle = BLACK; c.lineWidth = 18; c.strokeRect(40, 40, W2 - 80, H - 80);
    c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(74, 74, W2 - 148, H - 148);
    c.lineWidth = 1.5; c.strokeRect(86, 86, W2 - 172, H - 172);
    // 네 귀퉁이 금색 장식
    c.fillStyle = GOLD;
    [[86, 86], [W2 - 86, 86], [86, H - 86], [W2 - 86, H - 86]].forEach(([x, y]) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-12, -12, 24, 24); c.restore(); });

    // ── 왼쪽: 증서 본문
    const L = 150, R = 1160, MID = (L + R) / 2;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = GOLD; c.font = F(700, 26); sp(12); c.fillText('TADAK · 타닥', MID, 190);
    c.fillStyle = BLACK; c.font = F(900, 96); sp(24); c.fillText('필사 완료 증서', MID + 12, 310); sp(0);
    c.fillStyle = GOLD; c.fillRect(MID - 160, 340, 320, 3); c.fillRect(MID - 60, 350, 120, 1.5);
    const no = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${TDF.crc32(new TextEncoder().encode(work.id + name + st.done)).toString(16).slice(0, 4).toUpperCase()}`;
    c.fillStyle = BLACK; c.font = F(400, 24); c.fillText(`제 ${no} 호`, MID, 400);

    c.textAlign = 'left';
    const row = (label, val, y, px) => { c.fillStyle = GOLD; c.font = F(700, 28); sp(10); c.fillText(label, L + 20, y); sp(0); c.fillStyle = BLACK; c.font = F(700, px); c.fillText(val, L + 190, y); };
    row('성 명', name, 490, 54);
    c.font = F(700, 40); let ttl = `「${work.title}」`; while (c.measureText(ttl).width > R - L - 210 && ttl.length > 6) ttl = ttl.slice(0, -3) + '…」';
    row('작 품', ttl, 570, 40);
    c.fillStyle = GOLD; c.fillRect(L + 20, 610, R - L - 40, 1.5);
    c.fillStyle = BLACK; c.font = F(400, 30);
    const body = `위 사람은 ${work.author ? work.author + '의 ' : ''}「${work.title}」 ${s.chars.toLocaleString()}자를 처음부터 끝까지 한 자 한 자 타자로 따라 써서 필사를 마쳤으므로 이 증서를 드립니다.`;
    wrapText(body, R - L - 60).slice(0, 3).forEach((l, i) => c.fillText(l, L + 20, 670 + i * 50));

    // 기록 칸 4개 (마지막은 급수, 검정 바탕에 금색)
    const boxes = [['평균 타수', s.avg.toLocaleString(), '타'], ['최고 타수', s.top.toLocaleString(), '타'], ['정확도', String(s.acc), '%'], ['급 수', s.kyu ? s.kyu.short : '급외', s.kyu ? '급' : '']];
    const bw = (R - L - 40 - 3 * 20) / 4;
    boxes.forEach(([lab, v, u], i) => {
      const x = L + 20 + i * (bw + 20), y = 830, last = i === 3;
      c.fillStyle = last ? BLACK : WHITE; c.fillRect(x, y, bw, 130);
      c.strokeStyle = last ? BLACK : GOLD; c.lineWidth = 2; c.strokeRect(x, y, bw, 130);
      c.textAlign = 'center';
      c.fillStyle = GOLD; c.font = F(700, 22); sp(6); c.fillText(lab, x + bw / 2, y + 40); sp(0);
      let fs = last ? 62 : 50; c.font = F(900, fs); while (fs > 26 && c.measureText(v).width > bw - 60) { fs -= 4; c.font = F(900, fs); }
      c.fillStyle = last ? GOLD : BLACK;
      const vw = c.measureText(v).width; c.font = F(700, 24); const uw = c.measureText(u).width;
      c.font = F(900, fs); c.textAlign = 'left'; c.fillText(v, x + bw / 2 - (vw + uw + 4) / 2, y + 108);
      c.font = F(700, 24); c.fillText(u, x + bw / 2 - (vw + uw + 4) / 2 + vw + 4, y + 108);
    });

    // 타수 변화표
    const cx = L + 90, cy = 1010, cw = R - L - 130, ch = 170;
    c.textAlign = 'left'; c.fillStyle = GOLD; c.font = F(700, 22); sp(6); c.fillText('타수 변화표', L + 20, cy - 12); sp(0);
    const hist = s.hist.length > 1 ? s.hist : null;
    // 너무 많으면 구간 평균으로 줄여요
    let pts = hist || [];
    if (pts.length > 120) { const k = pts.length / 120; pts = Array.from({ length: 120 }, (_, i) => { const a = pts.slice(Math.floor(i * k), Math.floor((i + 1) * k)); return a.reduce((x, y) => x + y, 0) / a.length; }); }
    const top = Math.max(100, Math.ceil(Math.max(...pts, s.avg, 1) * 1.15 / 50) * 50);
    c.strokeStyle = GOLD; c.lineWidth = 1; c.fillStyle = BLACK; c.font = F(400, 18); c.textAlign = 'right';
    for (let k = 0; k <= 4; k++) { const v = Math.round(top * k / 4), y = cy + ch - ch * k / 4; c.globalAlpha = .45; c.beginPath(); c.moveTo(cx, y); c.lineTo(cx + cw, y); c.stroke(); c.globalAlpha = 1; c.fillText(v, cx - 10, y + 6); }
    c.strokeStyle = BLACK; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + ch); c.lineTo(cx + cw, cy + ch); c.stroke();
    c.textAlign = 'left'; c.fillText('시작', cx, cy + ch + 28); c.textAlign = 'right'; c.fillText('끝', cx + cw, cy + ch + 28);
    if (pts.length > 1) {
      const X = i => cx + cw * i / (pts.length - 1), Y = v => cy + ch - ch * Math.min(v, top) / top;
      c.beginPath(); pts.forEach((v, i) => i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v))); c.lineTo(cx + cw, cy + ch); c.lineTo(cx, cy + ch); c.closePath();
      c.fillStyle = GOLD; c.globalAlpha = .18; c.fill(); c.globalAlpha = 1;
      c.beginPath(); pts.forEach((v, i) => i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v))); c.strokeStyle = GOLD; c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke();
      // 평균선
      c.setLineDash([10, 8]); c.strokeStyle = BLACK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, Y(s.avg)); c.lineTo(cx + cw, Y(s.avg)); c.stroke(); c.setLineDash([]);
      c.fillStyle = BLACK; c.textAlign = 'right'; c.font = F(700, 18); c.fillText(`평균 ${s.avg}타`, cx + cw - 6, Y(s.avg) - 8);
    } else { c.textAlign = 'center'; c.fillStyle = BLACK; c.font = F(400, 20); c.fillText('줄마다 기록된 타수가 없어요', cx + cw / 2, cy + ch / 2); }

    // 날짜와 서명·도장
    c.textAlign = 'left'; c.fillStyle = BLACK; c.font = F(400, 30);
    c.fillText(`${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`, L + 20, 1300);
    c.textAlign = 'right'; c.font = F(700, 30); sp(4); c.fillText('타닥 운영자', R - 330, 1300); sp(0);
    c.font = F(900, 44); sp(18); c.fillText('이윤재', R - 100, 1302); sp(0);
    if (seal.naturalWidth) c.drawImage(seal, R - 105, 1205, 135, 135);

    // ── 오른쪽: 내가 쓴 필사본
    const PX = 1240, PY = 130, PW = W2 - 120 - PX, PH = H - 130 - PY;
    c.fillStyle = BLACK; c.fillRect(PX, PY, PW, PH);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(PX + 14, PY + 14, PW - 28, PH - 28);
    c.textAlign = 'center'; c.fillStyle = GOLD; c.font = F(700, 26); sp(10); c.fillText('내가 쓴 필사본', PX + PW / 2, PY + 70); sp(0);
    c.fillRect(PX + PW / 2 - 70, PY + 88, 140, 1.5);
    c.textAlign = 'left'; c.font = F(400, 21);
    const lines = [], LH = 34, maxL = Math.floor((PH - 150) / LH);
    items.forEach((it, k) => {
      if (it.h) { lines.push({ t: it.h, h: true }); return; }
      const typed = it.cs.map((cc, j) => { const gi = chunks.findIndex(x => x.k === k && x.j === j); return gi >= 0 && gi < st.i ? (st.t[gi] || '') : ''; }).join(' ').trim();
      if (typed) wrapText(typed, PW - 90).forEach(t => lines.push({ t }));
    });
    let shown = lines;
    if (lines.length > maxL) { shown = lines.slice(0, maxL - 1); shown.push({ t: `… 이하 생략 (전체 ${s.chars.toLocaleString()}자)`, h: true }); }
    shown.forEach((l, i) => { c.fillStyle = l.h ? GOLD : WHITE; c.font = F(l.h ? 700 : 400, 21); c.fillText(l.t, PX + 45, PY + 140 + i * LH); });

    cv.toBlob(b => {
      const url = URL.createObjectURL(b), fn = `필사완료증서_${name}_${work.title}`.replace(/[\\/:*?"<>|\s]+/g, '_') + '.png';
      $('#c-img').src = url; $('#c-img').hidden = false;
      const a = $('#c-dl'); a.href = url; a.download = fn; a.hidden = false;
      $('#c-png').disabled = false; $('#c-png').textContent = '다시 발급';
      a.click();
    });
  }

  // ── 고르기
  const F = window.TDF && TDF.opened();
  if (F && TDF.packBar()) $('#works').hidden = true;
  if (F) W.unshift({ id: 'file-' + TDF.crc32(new TextEncoder().encode(F.text)).toString(16), title: F.title, author: F.author, desc: '내 연습 파일', body: F.text });
  $('#works').innerHTML = W.map(w => `<button type="button" class="txt" data-id="${w.id}"><b></b><span></span></button>`).join('');
  [...$('#works').children].forEach((b, i) => { b.querySelector('b').textContent = W[i].title; b.querySelector('span').textContent = W[i].desc || W[i].author || ''; });
  $('#works').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(W.find(w => w.id === b.dataset.id)); });
  $('#toc').addEventListener('change', () => {
    const k = +$('#toc').value, gi = chunks.findIndex(x => x.k > k);
    if (gi < 0) return;
    if (gi > st.i && !confirm('아직 쓰지 않은 부분으로 건너뛸까요? 건너뛴 부분은 빈칸으로 남아요.')) { draw(); return; }
    st.i = gi; save(); draw();
  });
  $('#reset').addEventListener('click', () => { if (confirm(`「${work.title}」 필사를 처음부터 다시 할까요? 지금까지 친 필사본이 지워져요.`)) { st = { i: 0, t: [], s: Date.now() }; save(); $('#cert').hidden = true; $('#desk').hidden = false; draw(); } });
  $('#copy').addEventListener('click', () => dl(new Blob(['﻿' + copyText()], { type: 'text/plain' }), `필사본_${work.title.replace(/[\\/:*?"<>|\s]+/g, '_')}.txt`));
  $('#c-copy').addEventListener('click', () => $('#copy').click());
  $('#c-png').addEventListener('click', certPng);
  $('#c-again').addEventListener('click', () => $('#reset').click());
  const q = new URLSearchParams(location.search).get('t');
  open(F ? W[0] : W.find(w => w.id === q) || W.find(w => w.id === store('pilsa-last')) || W[0]);
})();
