/* 타닥 — 공용 코드. 타수 계산, 한 줄 입력 판정, 기록 저장. 모든 기록은 이 기기(localStorage)에만 저장돼요. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const LANG = document.body.dataset.lang || 'ko';

  // ── 한글 자모 (두벌식 기준 타수)
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ'];
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const CJ = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ', 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
  // 글자 → 누르는 자판 순서 (예: '값' → 'ㄱㅏㅂㅅ')
  function keys(s) {
    let o = '';
    for (const ch of String(s)) {
      const c = ch.codePointAt(0);
      if (c >= 0xAC00 && c <= 0xD7A3) {
        const i = c - 0xAC00, jo = i % 28, ju = ((i - jo) / 28) % 21, ch0 = Math.floor(i / 588);
        o += CHO[ch0] + JUNG[ju] + JONG[jo];
      } else o += CJ[ch] || ch;
    }
    return o;
  }
  const strokes = s => [...keys(s)].length;
  const isHan = ch => /[가-힣ㄱ-ㆎ]/.test(ch);
  // 자판에 없는 부호는 비슷한 글자로 쳐도 맞게 봐요 (예: 가운뎃점 · 은 . , 로)
  const ALT = { '·': '.,ㆍ·', 'ㆍ': '.,ㆍ·', '「': `"'「`, '」': `"'」`, '『': `"'『`, '』': `"'』`, '“': '"', '”': '"', '‘': "'", '’': "'", '…': '.', '〈': '<', '〉': '>', '《': '<', '》': '>' };
  const same = (a, b) => a === b || (ALT[b] || '').includes(a);

  // ── 기록 (이 기기에만)
  const RK = 'tadak-rec';
  function recs() { try { const a = JSON.parse(localStorage.getItem(RK)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function addRec(r) {
    const a = recs(); r.t = Date.now(); a.push(r);
    while (a.length > 800) a.shift();
    try { localStorage.setItem(RK, JSON.stringify(a)); } catch (e) { }
    return r;
  }
  function best(mode, lang) { return recs().filter(r => r.m === mode && r.l === lang).reduce((b, r) => Math.max(b, r.cpm || 0), 0); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('tadak-' + k)); localStorage.setItem('tadak-' + k, JSON.stringify(v)); } catch (e) { return null; } }

  const cpmOf = (st, ms) => ms > 400 ? Math.round(st * 60000 / ms) : 0;
  const fmtT = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function toast(m) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
  }

  // 한/영 상태 안내: 한글 연습에서 영문이 들어오면(또는 반대) 알려 줘요
  function langHint(el, typed, target) {
    if (!el) return;
    const last = typed.slice(-1);
    let m = '';
    if (last && /[a-zA-Z]/.test(last) && isHan(target)) m = '⌨️ 영문으로 입력되고 있어요. <b>한/영</b> 키를 눌러 한글로 바꾸세요.';
    else if (last && isHan(last) && !isHan(target)) m = '⌨️ 한글로 입력되고 있어요. <b>한/영</b> 키를 눌러 영문으로 바꾸세요.';
    el.innerHTML = m; el.hidden = !m;
  }

  // ── 약점 글쇠: 줄을 마칠 때마다 글쇠(자모·영문자)별로 친 횟수와 틀린 횟수를 이 기기에 모아요
  const MK = () => 'tadak-miss-' + LANG;
  function missData() { try { const d = JSON.parse(localStorage.getItem(MK())); if (d && d.s && d.m) return d; } catch (e) { } return { s: {}, m: {} }; }
  function noteMiss(text, typed) {
    const tt = [...text], tv = [...typed], d = missData();
    for (let i = 0; i < Math.min(tt.length, tv.length); i++) {
      if (/\s/.test(tt[i])) continue;
      const tk = [...keys(tt[i])], vk = same(tv[i], tt[i]) ? tk : [...keys(tv[i])];
      tk.forEach((k, j) => { d.s[k] = (d.s[k] || 0) + 1; if (vk[j] !== k) d.m[k] = (d.m[k] || 0) + 1; });
    }
    try { localStorage.setItem(MK(), JSON.stringify(d)); } catch (e) { }
  }
  // 틀린 비율이 높은 글쇠 (적어도 2번 틀리고 8번 넘게 친 것)
  function weakKeys(n = 8) {
    const d = missData();
    return Object.keys(d.m).filter(k => d.m[k] >= 2 && d.s[k] >= 8).map(k => ({ k, m: d.m[k], s: d.s[k], r: d.m[k] / d.s[k] }))
      .sort((a, b) => b.r - a.r || b.m - a.m).slice(0, n);
  }
  const resetMiss = () => { try { localStorage.removeItem(MK()); } catch (e) { } };

  /* ── 한 줄 입력기
     target 글자마다 맞음/틀림을 칠하고, Enter(또는 끝까지 친 뒤 띄어쓰기)로 줄을 넘겨요.
     한글 조합 중인 마지막 글자는 '아직 치는 중'으로 보고 틀림으로 칠하지 않아요. */
  function Liner(o) {
    const inp = o.input, view = o.view;
    let target = '', spans = [], t0 = 0, comp = false, wantEnter = false, busy = false, log = [];
    // 다시 보기용: [첫 글자부터 지난 ms, 입력 칸 내용]
    function rec() { if (!t0 || log.length > 4000) return; const v = inp.value; if (log.length && log[log.length - 1][1] === v) return; log.push([Math.round(performance.now() - t0), v]); }
    inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('autocapitalize', 'off'); inp.spellcheck = false;

    function set(t) {
      target = t; t0 = 0; busy = false; wantEnter = false; log = [];
      view.textContent = '';
      spans = [...t].map(ch => { const s = document.createElement('span'); s.textContent = ch; view.append(s); return s; });
      inp.value = '';
      paint();
    }
    // 조합 중인 글자가 목표 글자(다음 글자까지 포함)로 이어질 수 있는지
    function canBecome(typed, i) {
      const tk = keys(target.slice(i, i + 2)), k = keys(typed);
      return tk.startsWith(k);
    }
    function judge(v) {
      const tv = [...v], tt = [...target];
      let ok = 0, st = 0, bad = 0;
      const cls = tt.map((ch, i) => {
        if (i >= tv.length) return '';
        const last = i === tv.length - 1;
        if (same(tv[i], ch)) { ok++; st += strokes(ch); return 'ok'; }
        if (last && (comp || o.lenient) && canBecome(tv[i], i)) return 'cur';
        bad++; return 'bad';
      });
      const extra = Math.max(0, tv.length - tt.length);
      return { cls, ok, st, bad: bad + extra, n: tv.length };
    }
    function paint() {
      const v = inp.value, j = judge(v);
      spans.forEach((s, i) => { s.className = j.cls[i] || ''; });
      const at = Math.min(spans.length - 1, comp ? Math.max(0, [...v].length - 1) : [...v].length);
      if (spans[at] && !j.cls[at]) spans[at].classList.add('at');
      if (o.hint) langHint(o.hint, v, target);
      return j;
    }
    function live() {
      if (!t0) return 0;
      const j = judge(inp.value);
      return cpmOf(j.st, performance.now() - t0);
    }
    function result() {
      const v = inp.value, j = judge(v), tl = [...target].length;
      const ms = t0 ? performance.now() - t0 : 0;
      return { text: target, typed: v, ok: j.ok, chars: Math.max(tl, j.n), st: j.st, ms, bad: j.bad + Math.max(0, tl - j.n), cpm: cpmOf(j.st, ms), t0, ev: log };
    }
    // 결과는 누른 그 순간의 값으로 정하고, 화면 바꾸기만 조합이 끝난 뒤로 미뤄요
    function submit(defer) {
      if (busy) return;
      if (!t0 && !inp.value) return; // 아무것도 안 쳤으면 넘기지 않음
      busy = true;
      const r = result();
      noteMiss(r.text, r.typed);
      if (defer) setTimeout(() => o.onLine && o.onLine(r), 0); else o.onLine && o.onLine(r);
    }
    inp.addEventListener('compositionstart', () => { comp = true; });
    inp.addEventListener('compositionend', () => {
      comp = false; rec();
      if (wantEnter) { wantEnter = false; submit(true); }
      else paint();
    });
    inp.addEventListener('input', () => {
      if (!t0 && inp.value) { t0 = performance.now(); o.onStart && o.onStart(); }
      rec();
      const v = inp.value;
      // 끝까지 친 뒤 띄어쓰기를 누르면 다음 줄로 (낱말 연습은 띄어쓰기로 바로 넘김)
      if (v.endsWith(' ') && !comp && ([...v].length > [...target].length || (o.spaceNext && v.trim()))) {
        inp.value = v.replace(/\s+$/, ''); submit(); return;
      }
      paint();
      o.onInput && o.onInput();
    });
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (e.isComposing || e.keyCode === 229 || comp) wantEnter = true; else submit();
    });
    inp.addEventListener('paste', e => { e.preventDefault(); toast('연습 중에는 붙여넣기를 쓸 수 없어요'); });
    inp.addEventListener('drop', e => e.preventDefault());
    return { set, live, result, submit, get target() { return target; }, get started() { return !!t0; } };
  }

  // ── 연습 묶음 (짧은 글·긴 글·타수 측정이 같이 씀)
  function Session() {
    const s = { st: 0, ms: 0, ok: 0, chars: 0, bad: 0, lines: 0, top: 0 };
    s.add = r => { s.st += r.st; s.ms += r.ms; s.ok += r.ok; s.chars += r.chars; s.bad += r.bad; s.lines++; s.top = Math.max(s.top, r.cpm); };
    s.cpm = () => cpmOf(s.st, s.ms);
    s.acc = () => s.chars ? Math.round(s.ok * 1000 / s.chars) / 10 : 100;
    return s;
  }

  // 등급 (한글 타수 / 영문 타수 기준 대략)
  function grade(cpm, lang) {
    const T = lang === 'en'
      ? [[60, '첫걸음', '자판 위치를 익히는 단계예요. 자리 연습부터 꾸준히!'], [150, '연습 중', '자판이 손에 붙기 시작했어요.'], [250, '보통', '사무 업무에 충분한 속도예요.'], [350, '빠름', '영문 문서를 막힘없이 칠 수 있어요.'], [Infinity, '고수', '프로그래머·번역가 수준의 속도예요.']]
      : [[100, '첫걸음', '자판 위치를 익히는 단계예요. 자리 연습부터 차근차근!'], [200, '연습 중', '손이 자판을 기억하기 시작했어요.'], [300, '보통', '일상 업무와 과제에 충분한 속도예요.'], [400, '빠름', '회의록·속기에 가까운 빠른 속도예요.'], [Infinity, '고수', '상위권 타자 실력이에요.']];
    const g = T.find(x => cpm < x[0]);
    return { name: g[1], msg: g[2] };
  }

  /* ── 타닥 급수 (사이트 전체 공통)
     10급 50타 → 1급 500타 (50타마다 한 급)
     전문가10급 1000타 → 전문가1급 1450타 (50타마다 한 급)
     1500타 이상 = 맨 위 '전문가급' (마스터) */
  const GRADES = [];
  for (let n = 10; n >= 1; n--) GRADES.push({ id: 'g' + n, need: (11 - n) * 50, ko: n + '급', en: 'Grade ' + n, short: String(n), tier: 'base' });
  for (let n = 10; n >= 1; n--) GRADES.push({ id: 'e' + n, need: 1000 + (10 - n) * 50, ko: '전문가' + n + '급', en: 'Expert ' + n, short: '전문가' + n, tier: 'expert' });
  GRADES.push({ id: 'm', need: 1500, ko: '전문가급', en: 'Master Expert', short: '전문가', tier: 'master' });
  const gradeById = id => GRADES.find(g => g.id === id) || null;
  const gradeIdx = cpm => { let i = -1; GRADES.forEach((g, k) => { if (cpm >= g.need) i = k; }); return i; };
  const gradeOf = cpm => GRADES[gradeIdx(cpm)] || null;
  const gname = (g, lang = 'ko') => g ? g[lang] : (lang === 'en' ? 'Ungraded' : '급외');
  // 증서·리포트용: 정확도가 95% 아래면 한 급, 85% 아래면 두 급 내려가요
  function kyu(cpm, acc) { let i = gradeIdx(cpm); if (acc < 95) i--; if (acc < 85) i--; return GRADES[i] || null; }

  window.TD = { kyu, GRADES, gradeById, gradeIdx, gradeOf, gname, same, $, LANG, keys, strokes, isHan, recs, addRec, best, store, cpmOf, fmtT, shuffle, toast, Liner, Session, grade, langHint, weakKeys, resetMiss, missData };
})();
