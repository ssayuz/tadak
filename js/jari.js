/* 타닥 — 자리 연습. 실물 키보드의 '자리'(event.code)를 읽으니 한/영 상태와 상관없이 돼요. */
(function () {
  const { $, LANG, addRec, best, toast, cpmOf, grade } = TD;
  const KO = { KeyQ: 'ㅂㅃ', KeyW: 'ㅈㅉ', KeyE: 'ㄷㄸ', KeyR: 'ㄱㄲ', KeyT: 'ㅅㅆ', KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyO: 'ㅐㅒ', KeyP: 'ㅔㅖ', KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ', KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ', KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ', KeyN: 'ㅜ', KeyM: 'ㅡ' };
  const ROWS = [
    ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
    ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'],
    ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'],
    ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'],
  ];
  const PUN = { Backquote: '`~', Minus: '-_', Equal: '=+', BracketLeft: '[{', BracketRight: ']}', Semicolon: ';:', Quote: "'\"", Comma: ',<', Period: '.>', Slash: '/?' };
  const NUMS = '1!2@3#4$5%6^7&8*9(0)';
  for (let i = 0; i < 10; i++) PUN['Digit' + NUMS[i * 2]] = NUMS.substr(i * 2, 2);
  // 손가락: 0 왼새끼 1 왼약지 2 왼중지 3 왼검지 4 오른검지 5 오른중지 6 오른약지 7 오른새끼
  const FING = {};
  ROWS.forEach(r => r.forEach((c, i) => {
    const col = r === ROWS[0] ? i - 1 : i;
    FING[c] = col <= 0 ? 0 : col <= 3 ? col : col === 4 ? 3 : col <= 6 ? 4 : col === 7 ? 5 : col === 8 ? 6 : 7;
  }));
  FING.Backquote = 0;
  const FNAME = ['왼손 새끼', '왼손 약지', '왼손 중지', '왼손 검지', '오른손 검지', '오른손 중지', '오른손 약지', '오른손 새끼'];

  // 글자 (code, shift) → 화면에 보일 글자
  function label(code, sh) {
    if (KO[code] || /^Key/.test(code)) {
      if (LANG === 'ko') { const k = KO[code]; return sh && k[1] ? k[1] : k[0]; }
      const c = code.slice(3).toLowerCase(); return sh ? c.toUpperCase() : c;
    }
    const p = PUN[code]; return p ? (sh ? p[1] : p[0]) : '';
  }
  const L = s => s.split(' ').map(x => 'Key' + x);
  const LEVELS = LANG === 'ko' ? [
    ['home', '기본 자리 (ㅁㄴㅇㄹ ㅓㅏㅣ)', L('A S D F J K L')],
    ['mid', '가운데 (ㅎㅗ 더하기)', L('A S D F G H J K L')],
    ['top', '윗줄 (ㅂㅈㄷㄱㅅ ㅛㅕㅑㅐㅔ)', L('Q W E R T Y U I O P')],
    ['bot', '아랫줄 (ㅋㅌㅊㅍ ㅠㅜㅡ)', L('Z X C V B N M')],
    ['shift', '쌍자음·ㅒㅖ (Shift)', L('Q W E R T O P').map(c => c + '+')],
    ['num', '숫자 줄', '1234567890'.split('').map(d => 'Digit' + d)],
    ['all', '전체 섞어서', Object.keys(KO).concat(L('Q W E R T O P').map(c => c + '+'))],
  ] : [
    ['home', 'Home row (asdf jkl;)', L('A S D F J K L').concat('Semicolon')],
    ['mid', 'Home + g h', L('A S D F G H J K L').concat('Semicolon')],
    ['top', 'Top row (qwertyuiop)', L('Q W E R T Y U I O P')],
    ['bot', 'Bottom row (zxcvbnm,./)', L('Z X C V B N M').concat('Comma', 'Period', 'Slash')],
    ['shift', '대문자 (Shift)', Object.keys(KO).map(c => c + '+')],
    ['num', '숫자 줄', '1234567890'.split('').map(d => 'Digit' + d)],
    ['all', '전체 섞어서', Object.keys(KO).concat('Comma', 'Period')],
  ];
  const N = 60;
  let lv = LEVELS[0], seq = [], pos = 0, t0 = 0, ok = 0, bad = 0, done = false;

  // ── 키보드 그리기
  const kb = $('#kb');
  kb.innerHTML = ROWS.map((r, ri) => `<div class="kr r${ri}">` + r.map(c => {
    const a = label(c, false), b = label(c, true);
    return `<span class="k f${FING[c]}" data-c="${c}">${b && b !== a ? `<small>${b}</small>` : ''}${LANG === 'en' && /^Key/.test(c) ? a.toUpperCase() : a}</span>`;
  }).join('') + '</div>').join('')
    + '<div class="kr r4"><span class="k sp" data-c="Space">Space</span></div>';
  kb.querySelector('.r3').insertAdjacentHTML('afterbegin', '<span class="k sh f0" data-c="ShiftLeft">Shift</span>');
  kb.querySelector('.r3').insertAdjacentHTML('beforeend', '<span class="k sh f7" data-c="ShiftRight">Shift</span>');

  $('#lv').innerHTML = LEVELS.map((l, i) => `<option value="${i}">${l[1]}</option>`).join('');
  const sv = TD.store('jari-lv-' + LANG); if (sv != null && LEVELS[sv]) $('#lv').value = sv;

  function make() {
    const keys = lv[2], out = [];
    while (out.length < N) {
      const k = keys[Math.floor(Math.random() * keys.length)];
      if (out.length >= 2 && out[out.length - 1] === k && out[out.length - 2] === k) continue;
      // '전체'에서 Shift 글자는 가끔만
      if (lv[0] === 'all' && k.endsWith('+') && Math.random() < .7) continue;
      out.push(k);
    }
    return out;
  }
  const parse = k => ({ code: k.replace('+', ''), sh: k.endsWith('+') });

  function start() {
    lv = LEVELS[+$('#lv').value]; TD.store('jari-lv-' + LANG, +$('#lv').value);
    seq = make(); pos = 0; t0 = 0; ok = 0; bad = 0; done = false;
    $('#res').hidden = true; $('#pr').hidden = false;
    draw();
  }
  function draw() {
    const strip = $('#strip');
    strip.innerHTML = seq.slice(pos, pos + 14).map((k, i) => { const p = parse(k); return `<span class="${i === 0 ? 'now' : ''}">${label(p.code, p.sh)}</span>`; }).join('');
    kb.querySelectorAll('.tg').forEach(e => e.classList.remove('tg'));
    if (pos >= seq.length) return;
    const p = parse(seq[pos]);
    const key = kb.querySelector(`[data-c="${p.code}"]`); key && key.classList.add('tg');
    if (p.sh) {
      const side = FING[p.code] <= 3 ? 'Right' : 'Left';
      kb.querySelector(`[data-c="Shift${side}"]`).classList.add('tg');
    }
    $('#finger').textContent = `${FNAME[FING[p.code]]}${p.sh ? ` + ${FING[p.code] <= 3 ? '오른손' : '왼손'} 새끼(Shift)` : ''}`;
    $('#s-prog').textContent = `${pos}/${N}`;
    $('#s-bar').style.width = pos / N * 100 + '%';
    $('#s-acc').textContent = (ok + bad ? Math.round(ok * 1000 / (ok + bad)) / 10 : 100) + '%';
    $('#s-now').textContent = t0 ? cpmOf(ok, performance.now() - t0) : 0;
  }
  function flash(code, cls) {
    const e = kb.querySelector(`[data-c="${code}"]`); if (!e) return;
    e.classList.remove('hit', 'miss'); void e.offsetWidth; e.classList.add(cls);
  }
  function finish() {
    done = true;
    const ms = performance.now() - t0, cpm = cpmOf(ok, ms), acc = Math.round(ok * 1000 / Math.max(1, ok + bad)) / 10;
    const prev = best('jari', LANG);
    addRec({ m: 'jari', l: LANG, cpm, acc, ms: Math.round(ms), n: lv[1] });
    $('#r-cpm').textContent = cpm; $('#r-acc').textContent = acc + '%'; $('#r-bad').textContent = bad;
    $('#r-time').textContent = TD.fmtT(ms); $('#r-lv').textContent = lv[1];
    $('#r-msg').textContent = acc < 90 ? '정확도가 90%가 안 돼요. 속도보다 손가락 위치를 먼저 지켜 보세요.'
      : cpm > prev && prev ? `🎉 이 연습의 최고 기록을 넘었어요! (이전 ${prev}타)` : '좋아요. 정확도 95% 이상이면 다음 단계로 넘어가 보세요.';
    $('#pr').hidden = true; $('#res').hidden = false; $('#again').focus();
  }

  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,select,textarea,button')) { if (e.target.id !== 'again') return; }
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (/^Shift/.test(e.code)) { flash(e.code, 'hit'); return; }
    if (!(e.code in FING)) return;
    e.preventDefault();
    if (done || $('#pr').hidden) return;
    if (!t0) t0 = performance.now();
    const p = parse(seq[pos]);
    const hasShiftForm = label(e.code, true) !== label(e.code, false);
    const right = e.code === p.code && (p.sh ? e.shiftKey : !(e.shiftKey && hasShiftForm));
    if (right) { ok++; pos++; flash(e.code, 'hit'); if (pos >= seq.length) return finish(); }
    else { bad++; flash(e.code, 'miss'); $('#strip').classList.remove('shake'); void $('#strip').offsetWidth; $('#strip').classList.add('shake'); }
    draw();
  });
  $('#lv').addEventListener('change', () => { start(); $('#lv').blur(); });
  $('#again').addEventListener('click', start);
  $('#again').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); start(); } }, true);
  setInterval(() => { if (t0 && !done) $('#s-now').textContent = cpmOf(ok, performance.now() - t0); }, 500);
  if (matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches) $('#touch').hidden = false;
  start();
})();
