/* 타닥 — 연습 파일(.tadak) 열기. 파일은 서버로 보내지 않고 이 브라우저 안에서만 읽어요. */
(function () {
  const { $, toast } = TD;
  const RK = 'tadak-recent';
  let cur = null;
  const LN = { ko: '한글', en: '영문' };

  function recent() { try { return JSON.parse(localStorage.getItem(RK)) || []; } catch (e) { return []; } }
  function remember(d) {
    let a = recent().filter(x => !(x.title === d.title && x.text === d.text));
    a.unshift(d); a = a.slice(0, 8);
    while (a.length && JSON.stringify(a).length > 1500000) a.pop();
    try { localStorage.setItem(RK, JSON.stringify(a)); } catch (e) { }
    list();
  }
  function show(d) {
    cur = d;
    const lines = d.text.split('\n').filter(x => x.trim());
    $('#f-card').hidden = false;
    $('#f-title').textContent = d.title;
    $('#f-meta').textContent = `${TDF.KNAME[d.kind]} · ${LN[d.lang]}${d.author ? ' · ' + d.author : ''} · ${[...d.text].length.toLocaleString()}자 · ${d.kind === 'word' ? '낱말 ' + new Set(d.text.split(/\s+/).filter(Boolean)).size + '개' : lines.length + '줄'}`;
    const pv = $('#f-prev'); pv.textContent = '';
    lines.slice(0, 5).forEach(x => { const li = document.createElement('li'); li.textContent = x; pv.append(li); });
    $('#f-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  async function read(file) {
    if (!file) return;
    if (!/\.tadak(x|t|r|p|ex)?$/i.test(file.name)) { toast('타닥 파일(.tadak·.tadakx·.tadakt·.tadakr·.tadakp·.tadakex)만 열 수 있어요'); return; }
    if (file.size > 8000000) { toast('파일이 너무 커요'); return; }
    try {
      const o = await TDF.openAny(await file.arrayBuffer());
      hideAll();
      if (o.type === 'doc') { show(o.d); remember(o.d); }
      else if (o.type === 'theme') showTheme(o.d);
      else if (o.type === 'rec') showRec(o.d);
      else if (o.type === 'exam') showExam(o.d);
      else showPack(o.d);
    }
    catch (e) { toast(e.message); $('#f-err').textContent = e.message; $('#f-err').hidden = false; setTimeout(() => $('#f-err').hidden = true, 6000); }
  }
  function hideAll() { ['#f-card', '#t-card', '#r-card', '#k-card', '#x-card'].forEach(s => $(s).hidden = true); }
  // 테마 파일
  let th = null;
  function showTheme(t) {
    th = t; const c = $('#t-card'); c.hidden = false;
    $('#t-name').textContent = t.name; $('#t-meta').textContent = `테마${t.author ? ' · ' + t.author : ''} · ${t.font === 'serif' ? '명조' : '고딕'}`;
    const pv = $('#t-prev'); TDTheme.paint(pv, t);
    c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('#t-use').addEventListener('click', () => {
    if (!th) return;
    let mine = []; try { mine = JSON.parse(localStorage.getItem('tadak-mythemes')) || []; } catch (e) { }
    mine = mine.filter(x => x.name !== th.name); mine.unshift(th); localStorage.setItem('tadak-mythemes', JSON.stringify(mine.slice(0, 20)));
    TDTheme.apply(th); toast(`「${th.name}」 테마를 입혔어요`);
  });
  // 기록 파일
  let rc = null;
  function showRec(r) {
    rc = r; $('#r-card').hidden = false;
    const d = new Date(r.date);
    $('#r-name').textContent = r.title;
    $('#r-meta').textContent = `기록 · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 · 평균 ${r.cpm}타 · 정확도 ${r.acc}% · ${r.lines.length}줄`;
    $('#r-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('#r-go').addEventListener('click', () => { if (!rc) return; sessionStorage.setItem('tadak-replay', JSON.stringify(rc)); location.href = 'replay.html?s=1'; });
  // 급수 시험
  let xm = null;
  function showExam(e) {
    xm = e; $('#x-card').hidden = false;
    const g = TD.gradeById(e.target);
    $('#x-name').textContent = e.title;
    $('#x-meta').textContent = `급수 시험 · ${e.lang === 'en' ? '영문' : '한글'}${e.author ? ' · 출제 ' + e.author : ''} · 합격 기준 ${TD.gname(g)} (${g.need.toLocaleString()}타 이상, 정확도 ${e.acc}% 이상) · ${e.time < 60 ? e.time + '초' : e.time / 60 + '분'}`;
    $('#x-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('#x-go').addEventListener('click', () => { if (!xm) return; sessionStorage.setItem('tadak-exam', JSON.stringify(xm)); location.href = (xm.lang === 'en' ? 'exam-en' : 'exam') + '.html?file=1'; });
  // 묶음 팩
  let pk = null;
  function showPack(p) {
    pk = p; $('#k-card').hidden = false;
    $('#k-name').textContent = p.title;
    const n = p.items.reduce((a, d) => a + [...d.text].length, 0);
    $('#k-meta').textContent = `묶음 팩${p.author ? ' · ' + p.author : ''} · 연습 ${p.items.length}개 · ${n.toLocaleString()}자`;
    $('#k-list').innerHTML = p.items.map((d, i) => `<li data-i="${i}"><span class="n">제${i + 1}번</span><span class="t"><b></b><span></span></span><span class="mut small">시작 ▶</span></li>`).join('');
    [...$('#k-list').children].forEach((li, i) => { const d = p.items[i]; li.querySelector('b').textContent = d.title; li.querySelector('.t span').textContent = `${TDF.KNAME[d.kind]} · ${LN[d.lang]} · ${[...d.text].length.toLocaleString()}자`; });
    try { sessionStorage.setItem('tadak-lastpack', JSON.stringify(p)); } catch (e) { }
    $('#k-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('#k-go').addEventListener('click', () => pk && TDF.playPack(pk, 0));
  $('#k-list').addEventListener('click', e => { const li = e.target.closest('li'); if (li && pk) TDF.playPack(pk, +li.dataset.i); });
  $('#k-edit').addEventListener('click', () => { if (!pk) return; localStorage.setItem('tadak-packdraft', JSON.stringify(pk)); location.href = 'editor.html#pack'; });
  function list() {
    const a = recent(), box = $('#f-recent');
    $('#f-recentw').hidden = !a.length;
    box.textContent = '';
    a.forEach((d, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'txt';
      b.innerHTML = '<b></b><span></span>'; b.querySelector('b').textContent = d.title; b.querySelector('span').textContent = TDF.KNAME[d.kind] + ' · ' + LN[d.lang];
      b.addEventListener('click', () => show(d));
      box.append(b);
    });
  }

  const drop = $('#f-drop'), inp = $('#f-file');
  drop.addEventListener('click', () => inp.click());
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
  inp.addEventListener('change', e => { read(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(n => document.addEventListener(n, e => { e.preventDefault(); drop.classList.add('on'); }));
  ['dragleave', 'drop'].forEach(n => document.addEventListener(n, () => drop.classList.remove('on')));
  document.addEventListener('drop', e => { e.preventDefault(); read(e.dataTransfer.files[0]); });
  $('#f-go').addEventListener('click', () => cur && TDF.practice(cur));
  $('#f-edit').addEventListener('click', () => { if (!cur) return; sessionStorage.setItem('tadak-edit', JSON.stringify(cur)); location.href = 'editor.html?edit=1'; });
  $('#f-clear').addEventListener('click', () => { if (confirm('최근 연 파일 목록을 지울까요? (파일 자체는 지워지지 않아요)')) { localStorage.removeItem(RK); list(); } });
  list();
  // 팩을 하다가 '팩 목록'으로 돌아왔으면 그 팩을 다시 보여 줘요
  try { const p = JSON.parse(sessionStorage.getItem('tadak-pack')) || JSON.parse(sessionStorage.getItem('tadak-lastpack')); if (p && p.items) showPack(TDF.cleanPack(p)); } catch (e) { }
})();
