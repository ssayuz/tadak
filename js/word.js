/* 타닥 — 낱말 연습. 낱말을 치고 Enter나 띄어쓰기로 넘겨요. */
(function () {
  const { $, LANG, Liner, addRec, best, shuffle, cpmOf, fmtT, toast } = TD;
  const F = window.TDF && TDF.opened();
  const W = F ? [...new Set(F.text.split(/\s+/).filter(Boolean))].slice(0, 2000) : TX[LANG].words;
  if (F && !TDF.packBar()) { const fb = $('#filebar'); fb.innerHTML = '📂 <b></b> · 낱말 ' + W.length + '개 <a href="file.html">다른 파일 열기</a>'; fb.querySelector('b').textContent = F.title; fb.hidden = false; }
  let list = [], idx = 0, ok = 0, st = 0, t0 = 0, done = true, miss = [];
  const liner = Liner({
    input: $('#inp'), view: $('#tgt'), hint: $('#hint'), spaceNext: true,
    onStart() { if (!t0) t0 = performance.now(); },
    onLine(r) {
      const right = r.typed.trim() === r.text;
      if (right) { ok++; st += r.st; } else miss.push(r.text);
      const li = document.createElement('li'); li.textContent = r.text; li.className = right ? 'ok' : 'bad';
      if (!right) li.title = '친 글자: ' + r.typed;
      $('#done').prepend(li); while ($('#done').children.length > 6) $('#done').lastChild.remove();
      idx++;
      if (idx >= list.length) return finish();
      show();
    },
  });
  function show() {
    liner.set(list[idx]);
    $('#nexts').innerHTML = list.slice(idx + 1, idx + 6).map(w => `<li>${w}</li>`).join('');
    stats(); $('#inp').focus();
  }
  function stats() {
    $('#s-now').textContent = t0 ? cpmOf(st, performance.now() - t0) : 0;
    $('#s-acc').textContent = (idx ? Math.round(ok * 1000 / idx) / 10 : 100) + '%';
    $('#s-prog').textContent = `${idx}/${list.length}`;
    $('#s-bar').style.width = idx / list.length * 100 + '%';
  }
  function start() {
    const n = +$('#cnt').value, lv = $('#len').value;
    let pool = W;
    if (lv === 's') pool = W.filter(w => [...w].length <= 2);
    if (lv === 'l') pool = W.filter(w => [...w].length >= 3);
    list = shuffle(pool).slice(0, n); idx = 0; ok = 0; st = 0; t0 = 0; done = false; miss = [];
    $('#done').textContent = '';
    $('#res').hidden = true; $('#pr').hidden = false;
    show();
  }
  function finish() {
    if (done) return; done = true;
    const ms = performance.now() - t0, cpm = cpmOf(st, ms), acc = Math.round(ok * 1000 / Math.max(1, idx)) / 10;
    const prev = best('word', LANG);
    addRec({ m: 'word', l: LANG, cpm, acc, ms: Math.round(ms), n: `${idx}낱말` });
    $('#r-cpm').textContent = cpm; $('#r-acc').textContent = acc + '%'; $('#r-time').textContent = fmtT(ms);
    $('#r-ok').textContent = `${ok}/${idx}`;
    $('#r-miss').textContent = miss.length ? '틀린 낱말: ' + [...new Set(miss)].join(', ') : '틀린 낱말이 없어요. 완벽해요! 👏';
    $('#r-msg').textContent = cpm > prev && prev ? `🎉 낱말 연습 최고 기록을 넘었어요! (이전 ${prev}타)` : prev ? `내 최고 기록 ${prev}타` : '첫 기록이 저장됐어요.';
    $('#pr').hidden = true; $('#res').hidden = false; $('#again').focus();
    if (window.TDF) TDF.packDone();
  }
  setInterval(() => { if (!done && t0) stats(); }, 300);
  ['#cnt', '#len'].forEach(s => $(s).addEventListener('change', start));
  $('#again').addEventListener('click', start);
  $('#retry').addEventListener('click', () => { if (!miss.length) return toast('틀린 낱말이 없어요'); list = shuffle([...new Set(miss)]); idx = 0; ok = 0; st = 0; t0 = 0; done = false; miss = []; $('#done').textContent = ''; $('#res').hidden = true; $('#pr').hidden = false; show(); });
  start();
})();
