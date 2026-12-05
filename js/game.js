/* 타닥 — 낱말 받기 게임. 떨어지는 낱말이 바닥에 닿기 전에 쳐서 없애요. */
(function () {
  const { $, LANG, addRec, recs, shuffle, strokes, toast } = TD;
  const W = TX[LANG].words;
  const field = $('#field'), inp = $('#inp');
  let words = [], pool = [], score = 0, life = 5, level = 1, hits = 0, misses = 0, last = 0, spawnT = 0, run = false, comp = false, want = false, raf = 0;

  function bestScore() { return recs().filter(r => r.m === 'game' && r.l === LANG).reduce((b, r) => Math.max(b, r.score || 0), 0); }
  function hud() {
    $('#g-score').textContent = score.toLocaleString();
    $('#g-life').textContent = '❤️'.repeat(life) + '🤍'.repeat(Math.max(0, 5 - life));
    $('#g-level').textContent = level;
  }
  function next() { if (!pool.length) pool = shuffle(W); return pool.pop(); }
  function spawn() {
    const w = next(), el = document.createElement('span');
    el.className = 'fw'; el.textContent = w;
    field.append(el);
    const fw = field.clientWidth, ew = el.offsetWidth;
    const o = { w, el, x: Math.random() * Math.max(1, fw - ew - 8) + 4, y: -30, v: 26 + level * 7 + Math.random() * 10 };
    el.style.transform = `translate(${o.x}px,${o.y}px)`;
    words.push(o);
  }
  function loop(t) {
    if (!run) return;
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    spawnT -= dt;
    if (spawnT <= 0) { spawn(); spawnT = Math.max(.9, 2.6 - level * .17); }
    const H = field.clientHeight - 24;
    for (const o of words.slice()) {
      o.y += o.v * dt;
      if (o.y >= H) {
        words.splice(words.indexOf(o), 1); o.el.classList.add('lost'); setTimeout(() => o.el.remove(), 400);
        life--; misses++; hud();
        if (life <= 0) return over();
      } else {
        o.el.style.transform = `translate(${o.x}px,${o.y}px)`;
        o.el.classList.toggle('near', o.y > H * .75);
      }
    }
    raf = requestAnimationFrame(loop);
  }
  function check() {
    const v = inp.value.trim(); inp.value = '';
    if (!v || !run) return;
    // 같은 낱말이 여럿이면 가장 아래 것부터
    const m = words.filter(o => o.w === v).sort((a, b) => b.y - a.y)[0];
    if (m) {
      words.splice(words.indexOf(m), 1);
      m.el.classList.add('pop'); setTimeout(() => m.el.remove(), 350);
      hits++; score += strokes(v) * 10 * level;
      if (hits % 10 === 0) { level++; toast(`단계 ${level}! 더 빨라져요`); }
      hud();
    } else { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); }
  }
  inp.addEventListener('compositionstart', () => comp = true);
  inp.addEventListener('compositionend', () => { comp = false; if (want) { want = false; setTimeout(check, 0); } });
  inp.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return; e.preventDefault();
    if (!run) return start();
    if (e.isComposing || e.keyCode === 229 || comp) want = true; else check();
  });
  inp.addEventListener('input', () => {
    if (inp.value.endsWith(' ') && !comp) check();
    if (TD.langHint) TD.langHint($('#hint'), inp.value, W[0]);
  });
  inp.addEventListener('paste', e => e.preventDefault());

  function start() {
    words.forEach(o => o.el.remove()); words = []; pool = shuffle(W);
    score = 0; life = 5; level = 1; hits = 0; misses = 0; last = 0; spawnT = 0; run = true;
    $('#cover').hidden = true; inp.value = ''; inp.focus(); hud();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function over() {
    run = false; cancelAnimationFrame(raf);
    const prev = bestScore();
    addRec({ m: 'game', l: LANG, score, cpm: 0, acc: Math.round(hits * 1000 / Math.max(1, hits + misses)) / 10, n: `${level}단계` });
    $('#cover').hidden = false;
    $('#cover-t').textContent = score > prev ? '🏆 새 최고 점수!' : '게임 끝';
    $('#cover-s').innerHTML = `점수 <b>${score.toLocaleString()}</b> · ${level}단계 · 받은 낱말 ${hits}개<br><span class="mut">내 최고 점수 ${Math.max(prev, score).toLocaleString()}</span>`;
    $('#go').textContent = '다시 하기';
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && run) { run = false; cancelAnimationFrame(raf); $('#cover').hidden = false; $('#cover-t').textContent = '잠깐 멈췄어요'; $('#cover-s').textContent = '다른 창을 보는 동안 멈췄어요.'; $('#go').textContent = '이어서 하기'; $('#go').dataset.resume = 1; } });
  $('#go').addEventListener('click', () => {
    if ($('#go').dataset.resume && life > 0 && words.length) { delete $('#go').dataset.resume; run = true; last = 0; $('#cover').hidden = true; inp.focus(); raf = requestAnimationFrame(loop); return; }
    delete $('#go').dataset.resume; start();
  });
  $('#cover-s').innerHTML = `떨어지는 낱말을 바닥에 닿기 전에 치고 <b>Enter</b>(또는 띄어쓰기)를 누르세요.<br>10개를 받을 때마다 빨라져요. 목숨은 5개.<br><span class="mut">내 최고 점수 ${bestScore().toLocaleString()}</span>`;
  hud();
})();
