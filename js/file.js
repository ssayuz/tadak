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
    if (!/\.tadakx?$/i.test(file.name)) { toast('.tadak·.tadakx 파일만 열 수 있어요'); return; }
    if (file.size > 2000000) { toast('파일이 너무 커요'); return; }
    try { const d = await TDF.decode(await file.arrayBuffer()); show(d); remember(d); }
    catch (e) { toast(e.message); $('#f-err').textContent = e.message; $('#f-err').hidden = false; setTimeout(() => $('#f-err').hidden = true, 6000); }
  }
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
})();
