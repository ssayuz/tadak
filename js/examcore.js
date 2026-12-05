/* 타닥 — 시험 공통: 급수마다 기본 시험 조건, 지문 만들기. 웹 모의시험(exam.js)과 시험 프로그램(app)이 같이 써요. */
(function () {
  const { GRADES, gradeById, strokes } = TD;
  // 기본 시험: 급수마다 시간과 정확도 기준
  function preset(g, lang) {
    const time = g.tier === 'master' ? 300 : g.tier === 'expert' ? 180 : g.need >= 300 ? 120 : 60;
    const acc = g.tier === 'master' ? 97 : g.tier === 'expert' ? 95 : g.need >= 300 ? 90 : 85;
    return { title: lang === 'en' ? `Tadak ${g.en} Exam` : `타닥 ${g.ko} 시험`, author: '', lang, target: g.id, time, acc, text: '', builtin: true };
  }
  function wrap(text, lang) {
    const MAXC = lang === 'en' ? 62 : 34, out = [];
    for (const para of String(text).split(/\n/)) {
      const p = para.trim(); if (!p || p.startsWith('##')) continue;
      let cur = '';
      for (const w of p.split(/\s+/)) { if (cur && [...(cur + ' ' + w)].length > MAXC) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
      if (cur) out.push(cur);
    }
    return out;
  }
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // 기본 시험은 급수마다 정해진 순서(씨앗값으로 섞기), 만든 시험은 그 글 그대로
  function examLines(ex) {
    const lang = ex.lang === 'en' ? 'en' : 'ko';
    if (!ex.builtin) return wrap(ex.text, lang);
    const T = TX[lang], g = gradeById(ex.target), r = rng(GRADES.indexOf(g) * 7919 + (lang === 'en' ? 17 : 3));
    const want = Math.max(g.need, 300) * ex.time / 60 * 1.6;
    const src = mix(T.sents.concat(T.proverbs), r).concat(T.long.filter(x => !x.poem).flatMap(x => wrap(x.text, lang)));
    const out = []; let st = 0;
    for (let i = 0; st < want && out.length < 4000; i++) { const l = src[i % src.length]; out.push(l); st += strokes(l); }
    return out;
  }
  window.TDX = { preset, wrap, examLines };
})();
