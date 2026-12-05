/* 타닥 — 테마 고르기·만들기. 기본 테마는 최고 타수를 올리면 하나씩 열리고, 에디터로 내 테마를 만들어 .tadakt 파일로 주고받아요. */
(function () {
  const { $, toast, recs } = TD;
  const { BUILTIN, apply, now, paint, contrast } = TDTheme;
  const MK = 'tadak-mythemes';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 테마를 여는 타수: 타수 측정·짧은 글·긴 글 최고 기록
  const best = recs().filter(r => ['test', 'short', 'long'].includes(r.m)).reduce((b, r) => Math.max(b, r.cpm || 0), 0);
  const mine = () => { try { return JSON.parse(localStorage.getItem(MK)) || []; } catch (e) { return []; } };
  const setMine = a => { try { localStorage.setItem(MK, JSON.stringify(a.slice(0, 20))); } catch (e) { } };
  const same = (a, b) => !!a && !!b && a.c && b.c && JSON.stringify(a.c) === JSON.stringify(b.c) && (a.font || 'sans') === (b.font || 'sans');

  function head() {
    const nx = BUILTIN.find(t => t.need > best);
    $('#t-best').textContent = best + '타';
    $('#t-next').textContent = nx ? `「${nx.name}」 테마까지 ${nx.need - best}타 남았어요` : '모든 테마를 열었어요! 🎉';
    $('#t-meter').style.width = (nx ? Math.min(100, best / nx.need * 100) : 100) + '%';
  }
  function card(t, i, lock, kind) {
    return `<button type="button" class="tcard${lock ? ' lock' : ''}" data-k="${kind}" data-i="${i}" aria-pressed="false"${lock ? ' aria-disabled="true"' : ''}>
      <div class="tp"><div class="l"><span class="ok">타닥타닥 </span><span class="bad">틀</span><span class="at">린</span> 글자</div><i>시작하기</i></div>
      <div class="tn">${lock ? `<span class="tlock">🔒 ${t.need}타</span>` : ''}<b>${esc(t.name)}</b><span>${esc(t.desc || (t.author ? '만든 이 ' + t.author : '내가 만든 테마'))}</span></div></button>`;
  }
  function list() {
    const cur = now();
    $('#t-list').innerHTML = BUILTIN.map((t, i) => card(t, i, t.need > best, 'b')).join('');
    [...$('#t-list').children].forEach((b, i) => {
      const t = BUILTIN[i]; paint(b.querySelector('.tp'), t.c ? t : { c: TDF.TDEF });
      b.setAttribute('aria-pressed', t.c ? same(t, cur) : !cur);
    });
    const m = mine();
    $('#t-minew').hidden = !m.length;
    $('#t-mine').innerHTML = m.map((t, i) => card(t, i, false, 'm')).join('');
    [...$('#t-mine').children].forEach((b, i) => { paint(b.querySelector('.tp'), m[i]); b.setAttribute('aria-pressed', same(m[i], cur)); });
  }
  function pick(e) {
    const b = e.target.closest('.tcard'); if (!b) return;
    const t = b.dataset.k === 'b' ? BUILTIN[+b.dataset.i] : mine()[+b.dataset.i];
    if (b.dataset.k === 'b' && t.need > best) return toast(`🔒 최고 타수 ${t.need}타가 되면 열려요 (지금 ${best}타). 타수 측정에서 기록을 올려 보세요!`);
    apply(t.c ? t : null); list(); fill(t.c ? t : null);
    toast(`「${t.name}」 테마를 입혔어요`);
  }
  $('#t-list').addEventListener('click', pick);
  $('#t-mine').addEventListener('click', pick);

  // ── 테마 만들기
  const KEYS = ['bg', 'ink', 'card', 'acc', 'key', 'ok', 'bad'];
  const live = $('#tl');
  function data() {
    const c = {}; KEYS.forEach(k => c[k] = $('#c-' + k).value);
    return TDF.cleanTheme({ name: $('#tt-name').value, author: $('#tt-author').value, font: $('#tt-font').value, c });
  }
  function fill(t) {
    t = t || { name: '', c: TDF.TDEF, font: 'sans' };
    KEYS.forEach(k => $('#c-' + k).value = (t.c || TDF.TDEF)[k]);
    $('#tt-name').value = t.c ? (BUILTIN.some(b => b.name === t.name) ? t.name + ' 고침' : t.name) : '';
    $('#tt-author').value = t.author || ''; $('#tt-font').value = t.font || 'sans';
    upd();
  }
  function upd() {
    const t = data(); paint(live, t);
    const w = [];
    if (contrast(t.c.ink, t.c.bg) < 4.5) w.push('글자색과 바탕색이 너무 비슷해서 글이 잘 안 보여요.');
    if (contrast(t.c.ok, t.c.card) < 2.2) w.push('맞은 글자 색이 연습 칸 바탕과 비슷해요.');
    if (contrast(t.c.bad, t.c.card) < 2.2) w.push('틀린 글자 색이 연습 칸 바탕과 비슷해요.');
    if (t.c.ok === t.c.bad) w.push('맞음과 틀림 색이 같아요.');
    $('#tt-warn').innerHTML = w.map(x => '⚠️ ' + x).join('<br>');
  }
  KEYS.forEach(k => $('#c-' + k).addEventListener('input', upd));
  ['#tt-name', '#tt-author', '#tt-font'].forEach(s => $(s).addEventListener('input', upd));
  $('#tt-use').addEventListener('click', () => {
    const t = data(); const m = mine().filter(x => x.name !== t.name); m.unshift(t); setMine(m);
    apply(t); list(); toast(`「${t.name}」 테마를 입혔어요. 내 테마에 저장됐어요`);
  });
  $('#tt-save').addEventListener('click', async () => {
    try { const t = data(); TDF.download(await TDF.save('theme', t), TDF.fname({ title: t.name }, 'tadakt')); toast(`${t.name}.tadakt 파일로 저장했어요`); } catch (e) { toast(e.message); }
  });
  $('#tt-reset').addEventListener('click', () => fill(null));
  $('#tt-open').addEventListener('click', () => $('#tt-file').click());
  async function openFile(file) {
    if (!file) return;
    if (!/\.tadakt$/i.test(file.name)) return toast('.tadakt 테마 파일만 열 수 있어요');
    try {
      const o = await TDF.openAny(await file.arrayBuffer());
      if (o.type !== 'theme') throw new Error('테마 파일이 아니에요');
      const m = mine().filter(x => x.name !== o.d.name); m.unshift(o.d); setMine(m);
      fill(o.d); list(); toast(`「${o.d.name}」 테마를 내 테마에 넣었어요. 눌러서 입혀 보세요`);
    } catch (e) { toast(e.message); }
  }
  $('#tt-file').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); openFile(e.dataTransfer.files[0]); });
  $('#t-del').addEventListener('click', () => { if (confirm('내가 만든·받은 테마 목록을 지울까요? (지금 입힌 테마는 그대로예요)')) { setMine([]); list(); } });

  head(); list(); fill(now());
})();
