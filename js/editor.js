/* 타닥 — 연습 파일 에디터. 글을 넣고 .tadak 파일로 저장하거나 바로 연습해요. 초안은 이 기기에만 저장돼요. */
(function () {
  const { $, toast, strokes } = TD;
  const DK = 'tadak-draft';
  const f = { title: $('#e-title'), author: $('#e-author'), lang: $('#e-lang'), kind: $('#e-kind'), text: $('#e-text') };
  const HELP = {
    long: '아무 글이나 붙여 넣으세요. 화면 폭에 맞게 줄을 나눠서 한 줄씩 연습해요.',
    short: '한 줄에 문장 하나씩 써 주세요. 줄 순서대로 연습해요.',
    word: '낱말을 띄어쓰기나 줄바꿈으로 나눠 써 주세요. 같은 낱말은 한 번만 들어가요.',
    pilsa: '필사할 글을 넣으세요. 줄 앞에 ## 를 붙이면 그 줄은 치지 않는 제목(목차)이 돼요. 예: ## 제1장',
  };

  function data() { return { title: f.title.value, author: f.author.value, lang: f.lang.value, kind: f.kind.value, text: f.text.value }; }
  function fill(d) {
    f.title.value = d.title || ''; f.author.value = d.author || ''; f.lang.value = d.lang || 'ko'; f.kind.value = d.kind || 'long'; f.text.value = d.text || '';
    update();
  }
  // 자판으로 치기 어려운 글자 찾기
  const ODD = /[^가-힣ㄱ-ㆎa-zA-Z0-9\s.,!?'"()\[\]{}<>:;\-_+=/\\@#$%^&*~`|·①-⑳]/g;
  function update() {
    const d = data(), t = d.text, k = d.kind;
    $('#e-help').textContent = HELP[k];
    const lines = t.split('\n').map(x => x.trim()).filter(Boolean);
    const words = [...new Set(t.split(/\s+/).filter(Boolean))];
    const body = k === 'pilsa' ? lines.filter(x => !x.startsWith('#')).join(' ') : t;
    const st = strokes(body.replace(/\s+/g, ' '));
    const min = Math.max(1, Math.round(st / 250));
    $('#e-info').textContent = `${[...t].length.toLocaleString()}자 · ${k === 'word' ? `낱말 ${words.length}개` : `${lines.length}줄`} · 분당 250타로 치면 약 ${min}분`;
    const odd = [...new Set(t.match(ODD) || [])];
    $('#e-odd').hidden = !odd.length;
    $('#e-oddl').textContent = odd.slice(0, 30).join(' ');
    // 미리보기
    const pv = $('#e-prev'); pv.textContent = '';
    const show = k === 'word' ? words.slice(0, 12).map(w => '· ' + w) : lines.slice(0, 6);
    show.forEach(x => { const li = document.createElement('li'); li.textContent = x; if (k === 'pilsa' && x.startsWith('#')) li.className = 'ph'; pv.append(li); });
    if (!show.length) pv.innerHTML = '<li class="mut">글을 넣으면 여기에 연습 화면처럼 보여 줘요.</li>';
    $('#e-len').textContent = `${[...t].length.toLocaleString()} / 200,000자`;
    try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) { }
  }
  function tidy() {
    let t = f.text.value;
    t = t.replace(/\([^)]*[一-鿿][^)]*\)/g, '')           // (漢字) 지우기
      .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/[—–]/g, '-')
      .replace(/[「『《〈]/g, '"').replace(/[」』》〉]/g, '"')
      .replace(/ |　/g, ' ').replace(/[ \t]+/g, ' ')
      .replace(/[​-‍﻿]/g, '');
    f.text.value = t.split('\n').map(x => x.trim()).join('\n').replace(/\n{3,}/g, '\n\n');
    update(); toast('자판에 없는 부호를 바꾸고 한자 괄호를 지웠어요');
  }
  function check() {
    const d = data();
    if (!d.text.trim()) { toast('연습할 글을 넣어 주세요'); f.text.focus(); return null; }
    if (!d.title.trim()) { f.title.value = d.text.trim().split('\n')[0].slice(0, 30); d.title = f.title.value; }
    return d;
  }

  Object.values(f).forEach(e => e.addEventListener('input', update));
  f.kind.addEventListener('change', update); f.lang.addEventListener('change', update);
  $('#e-tidy').addEventListener('click', tidy);
  async function save(ext) {
    const d = check(); if (!d) return;
    try {
      const b = ext === 'tadakx' ? await TDF.encodeX(d) : await TDF.encode(d), name = TDF.fname(d, ext);
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      toast(`${name} 파일로 저장했어요`);
    } catch (e) { toast(e.message); }
  }
  $('#e-save').addEventListener('click', () => save('tadak'));
  $('#e-savex').addEventListener('click', () => save('tadakx'));
  $('#e-try').addEventListener('click', () => { const d = check(); if (d) TDF.practice(d); });
  $('#e-open').addEventListener('click', () => $('#e-file').click());
  $('#e-file').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    try { fill(await TDF.decode(await file.arrayBuffer())); toast('파일을 불러왔어요. 고친 뒤 다시 저장하세요'); }
    catch (err) { toast(err.message); }
  });
  $('#e-new').addEventListener('click', () => { if (!f.text.value || confirm('지금 쓰던 글을 지우고 새로 만들까요?')) fill({ kind: f.kind.value, lang: f.lang.value }); });
  document.querySelectorAll('[data-sample]').forEach(b => b.addEventListener('click', () => {
    if (f.text.value && !confirm('지금 쓰던 글 대신 예시를 넣을까요?')) return;
    fill(SAMPLES[b.dataset.sample]);
  }));
  const SAMPLES = {
    word: { title: '우리 반 영어 단어 1단원', author: '', lang: 'en', kind: 'word', text: 'apple banana orange grape\nschool teacher student friend\nhappy sad angry tired' },
    short: { title: '받아쓰기 3회', author: '', lang: 'ko', kind: 'short', text: '아침에 일찍 일어났습니다.\n동생과 함께 학교에 갔습니다.\n선생님께 인사를 드렸습니다.' },
    pilsa: { title: '나의 필사 노트', author: '', lang: 'ko', kind: 'pilsa', text: '## 첫째 날\n오늘부터 하루에 한 쪽씩 좋아하는 글을 따라 써 보기로 했다.\n## 둘째 날\n천천히 쓰다 보면 글쓴이가 고른 낱말 하나하나가 눈에 들어온다.' },
  };

  // 다른 화면에서 '에디터에서 고치기'로 왔을 때
  let start = null;
  if (new URLSearchParams(location.search).has('edit')) { try { start = JSON.parse(sessionStorage.getItem('tadak-edit')); } catch (e) { } }
  if (!start) { try { start = JSON.parse(localStorage.getItem(DK)); } catch (e) { } }
  fill(start || { lang: 'ko', kind: 'long' });

  // .tadak 파일을 에디터 위로 끌어다 놓기
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', async e => {
    const file = e.dataTransfer.files[0]; if (!file) return; e.preventDefault();
    try { fill(await TDF.decode(await file.arrayBuffer())); toast('파일을 불러왔어요'); } catch (err) { toast(err.message); }
  });
  // ── 묶음 팩(.tadakp): 연습 여러 개를 묶어서 제1번, 제2번… 차례로
  const PD = 'tadak-packdraft';
  let pack = { title: '', author: '', items: [] };
  try { const p = JSON.parse(localStorage.getItem(PD)); if (p && Array.isArray(p.items)) pack = p; } catch (e) { }
  const pkSave = () => { pack.title = $('#p-title').value; pack.author = $('#p-author').value; try { localStorage.setItem(PD, JSON.stringify(pack)); } catch (e) { toast('팩이 너무 커서 이 기기에 임시 저장하지 못했어요'); } };
  function pkDraw() {
    $('#p-title').value = pack.title || ''; $('#p-author').value = pack.author || '';
    const ol = $('#p-list'); ol.textContent = '';
    pack.items.forEach((d, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="n"></span><span class="t"><b></b><span></span></span><button type="button" data-a="up" aria-label="위로">↑</button><button type="button" data-a="down" aria-label="아래로">↓</button><button type="button" data-a="edit">고치기</button><button type="button" data-a="del" aria-label="빼기">✕</button>';
      li.querySelector('.n').textContent = `제${i + 1}번`; li.querySelector('b').textContent = d.title;
      li.querySelector('.t span').textContent = `${TDF.KNAME[d.kind]} · ${d.lang === 'en' ? '영문' : '한글'} · ${[...d.text].length.toLocaleString()}자`;
      li.dataset.i = i; ol.append(li);
    });
    if (!pack.items.length) ol.innerHTML = '<li class="mut">아직 비어 있어요. 위에서 글을 쓰고 "지금 쓴 글을 팩에 넣기"를 누르거나, 파일을 넣으세요.</li>';
    $('#p-info').textContent = pack.items.length ? `연습 ${pack.items.length}개 · 팩을 열면 제1번부터 차례로 나와요` : '';
  }
  function pkAdd(d) {
    if (pack.items.length >= 50) { toast('팩에는 50개까지 넣을 수 있어요'); return false; }
    pack.items.push(TDF.clean(d)); return true;
  }
  $('#p-add').addEventListener('click', () => { const d = check(); if (!d) return; try { if (pkAdd(d)) { pkSave(); pkDraw(); toast(`제${pack.items.length}번으로 넣었어요. 에디터에서 다음 글을 쓰고 또 넣으세요`); } } catch (e) { toast(e.message); } });
  $('#p-addf').addEventListener('click', () => $('#p-file').click());
  $('#p-file').addEventListener('change', async e => {
    const fs = [...e.target.files]; e.target.value = ''; let n = 0;
    for (const f of fs) {
      try { const o = await TDF.openAny(await f.arrayBuffer());
        if (o.type === 'doc') n += pkAdd(o.d) ? 1 : 0;
        else if (o.type === 'pack') o.d.items.forEach(d => n += pkAdd(d) ? 1 : 0);
        else toast(`${f.name}: 연습 파일이 아니에요`);
      } catch (err) { toast(`${f.name}: ${err.message}`); }
    }
    pkSave(); pkDraw(); if (n) toast(`${n}개를 팩에 넣었어요`);
  });
  $('#p-list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.closest('li').dataset.i, a = b.dataset.a, it = pack.items;
    if (a === 'up' && i > 0) [it[i - 1], it[i]] = [it[i], it[i - 1]];
    if (a === 'down' && i < it.length - 1) [it[i + 1], it[i]] = [it[i], it[i + 1]];
    if (a === 'del') it.splice(i, 1);
    if (a === 'edit') { if (f.text.value && !confirm('에디터에 쓰던 글 대신 이 연습을 불러올까요? (팩에서는 빠져요. 고친 뒤 다시 넣으세요)')) return; fill(it[i]); it.splice(i, 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    pkSave(); pkDraw();
  });
  ['#p-title', '#p-author'].forEach(x => $(x).addEventListener('input', pkSave));
  const pkData = () => { pkSave(); return TDF.cleanPack(pack); };
  $('#p-save').addEventListener('click', async () => { try { const p = pkData(); TDF.download(await TDF.save('pack', p), TDF.fname(p, 'tadakp')); toast(`${TDF.fname(p, 'tadakp')} 파일로 저장했어요`); } catch (e) { toast(e.message); } });
  $('#p-try').addEventListener('click', () => { try { TDF.playPack(pkData(), 0); } catch (e) { toast(e.message); } });
  $('#p-clear').addEventListener('click', () => { if (pack.items.length && !confirm('팩에 넣은 연습을 모두 뺄까요?')) return; pack = { title: '', author: '', items: [] }; pkSave(); pkDraw(); });
  pkDraw();
})();
