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
    const d = new Date(st.done);
    $('#c-title').textContent = work.title;
    $('#c-body').textContent = `${work.author ? work.author + '의 ' : ''}「${work.title}」 ${chars.toLocaleString()}자를 처음부터 끝까지 한 자 한 자 따라 쳐서 필사를 마쳤음을 기록합니다.`;
    $('#c-meta').textContent = `줄 정확도 ${acc}% · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
    $('#desk').hidden = true; $('#cert').hidden = false;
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
  function certPng() {
    const cv = document.createElement('canvas'), W2 = 1200, H = 850; cv.width = W2; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W2, H);
    c.strokeStyle = '#1f3a93'; c.lineWidth = 14; c.strokeRect(30, 30, W2 - 60, H - 60);
    c.strokeStyle = '#ffd43b'; c.lineWidth = 4; c.strokeRect(56, 56, W2 - 112, H - 112);
    c.fillStyle = '#1f3a93'; c.textAlign = 'center';
    c.font = '900 64px "Noto Sans KR", sans-serif'; c.fillText('필사 완료 증서', W2 / 2, 190);
    c.fillStyle = '#151824'; c.font = '700 44px "Noto Sans KR", sans-serif'; c.fillText(`「${work.title}」`, W2 / 2, 300);
    c.font = '400 28px "Noto Sans KR", sans-serif';
    const txt = $('#c-body').textContent; let line = '', y = 400;
    for (const w of txt.split(' ')) { if (c.measureText(line + w).width > 900) { c.fillText(line, W2 / 2, y); y += 48; line = ''; } line += w + ' '; }
    c.fillText(line, W2 / 2, y);
    c.fillStyle = '#5c6275'; c.fillText($('#c-meta').textContent, W2 / 2, y + 90);
    c.fillStyle = '#1f3a93'; c.font = '900 34px "Noto Sans KR", sans-serif'; c.fillText('타닥', W2 / 2, H - 110);
    cv.toBlob(b => dl(b, `필사완료_${work.title.replace(/[\\/:*?"<>|\s]+/g, '_')}.png`));
  }

  // ── 고르기
  const F = window.TDF && TDF.opened();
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
