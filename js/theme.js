/* 타닥 — 테마 입히기. <head>에서 바로 읽어서 화면이 번쩍이지 않게 해요. 테마는 이 기기(localStorage)에만 저장돼요. */
(function () {
  const K = 'tadak-theme';
  // 타수를 올리면 열리는 기본 테마 (need = 최고 타수)
  const BUILTIN = [
    { id: 'base', name: '기본', need: 0, c: null, desc: '타닥 기본 색. 기기의 밝은·어두운 모드를 따라가요.' },
    { id: 'paper', name: '종이', need: 0, font: 'serif', c: { bg: '#f7f3ea', ink: '#2b2620', card: '#fffdf7', acc: '#8a5a2b', key: '#e0b04a', ok: '#3f7d3a', bad: '#c0392b' }, desc: '누런 종이에 명조체. 필사할 때 좋아요.' },
    { id: 'night', name: '밤', need: 0, c: { bg: '#0f1117', ink: '#e6e8ef', card: '#171a22', acc: '#5b7cfa', key: '#ffd43b', ok: '#4fd38c', bad: '#ff6b6b' }, desc: '눈이 편한 어두운 화면.' },
    { id: 'forest', name: '숲', need: 100, c: { bg: '#f1f6ef', ink: '#1d2b1f', card: '#ffffff', acc: '#2f6b3a', key: '#a3d977', ok: '#23843f', bad: '#c8412f' }, desc: '최고 100타가 되면 열려요.' },
    { id: 'sea', name: '바다', need: 200, c: { bg: '#eef6fb', ink: '#0f2a3d', card: '#ffffff', acc: '#0b6fa4', key: '#5ad1e6', ok: '#13805a', bad: '#d1453b' }, desc: '최고 200타가 되면 열려요.' },
    { id: 'sunset', name: '노을', need: 300, c: { bg: '#fff4ec', ink: '#3a1f17', card: '#ffffff', acc: '#c2452c', key: '#ffb347', ok: '#2e8b57', bad: '#a3122a' }, desc: '최고 300타가 되면 열려요.' },
    { id: 'gold', name: '금박', need: 400, font: 'serif', c: { bg: '#111111', ink: '#f5f1e6', card: '#1b1b1b', acc: '#b38b2d', key: '#e3c26b', ok: '#e3c26b', bad: '#ff6b6b' }, desc: '최고 400타가 되면 열려요. 필사 완료 증서와 같은 금·검정.' },
    { id: 'neon', name: '네온', need: 500, c: { bg: '#0b0820', ink: '#f1eaff', card: '#150f33', acc: '#d61fae', key: '#3ef7ff', ok: '#3effa0', bad: '#ff4d6d' }, desc: '최고 500타가 되면 열려요. 고수 전용.' },
  ];
  function lum(h) {
    const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255);
  }
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  // 테마 색 7개로 사이트 전체 색을 만들어요
  function vars(t) {
    const c = t.c, dark = lum(c.bg) < .18;
    const acc2 = contrast(c.acc, c.bg) >= 3 ? c.acc : `color-mix(in srgb, ${c.acc} 55%, ${c.ink})`;
    return {
      '--bg': c.bg, '--ink': c.ink, '--card': c.card, '--acc': c.acc, '--acc2': acc2, '--key': c.key, '--ok': c.ok, '--bad': c.bad,
      '--mut': `color-mix(in srgb, ${c.ink} 62%, ${c.bg})`, '--line': `color-mix(in srgb, ${c.ink} 15%, ${c.bg})`,
      '--soft': `color-mix(in srgb, ${c.acc} 11%, ${c.card})`, '--cur': `color-mix(in srgb, ${c.ink} 50%, ${c.bg})`,
      '--on': contrast(c.acc, '#111111') > contrast(c.acc, '#ffffff') ? '#111111' : '#ffffff', 'color-scheme': dark ? 'dark' : 'light',
      '--font': t.font === 'serif' ? '"Noto Serif KR", "Batang", serif' : '',
    };
  }
  function paint(el, t) {
    const v = vars(t);
    for (const k in v) v[k] ? el.style.setProperty(k, v[k]) : el.style.removeProperty(k);
    if (t.font === 'serif' && !document.getElementById('tdserif')) {
      const l = document.createElement('link'); l.id = 'tdserif'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&display=swap'; document.head.append(l);
    }
  }
  function unpaint(el) { ['--bg', '--ink', '--card', '--acc', '--acc2', '--key', '--ok', '--bad', '--mut', '--line', '--soft', '--cur', '--on', 'color-scheme', '--font'].forEach(k => el.style.removeProperty(k)); }
  function apply(t) {
    const el = document.documentElement;
    if (!t || !t.c) { unpaint(el); try { localStorage.removeItem(K); } catch (e) { } return; }
    paint(el, t);
    try { localStorage.setItem(K, JSON.stringify(t)); } catch (e) { }
  }
  function now() { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } }
  const t = now(); if (t && t.c) paint(document.documentElement, t);
  window.TDTheme = { BUILTIN, apply, now, paint, unpaint, vars, contrast };
})();
