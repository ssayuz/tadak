/* 타닥 연습 파일(.tadak) 읽기·쓰기
   구조:  'TADAK' 5바이트 | 판 1바이트 | 종류 1바이트 | 검사값(CRC32) 4바이트 | 길이 4바이트 | 본문
   본문:  JSON → deflate 압축 → 검사값으로 만든 수열과 XOR
   메모장으로 쓰거나 고치면 검사값이 맞지 않아 열리지 않아요. (비밀번호 같은 보안 암호화는 아니에요) */
(function () {
  const MAGIC = [84, 65, 68, 65, 75], VER = 1; // 'TADAK'
  const KINDS = ['long', 'short', 'word', 'pilsa'];
  const KNAME = { long: '긴 글', short: '문장 모음', word: '낱말 모음', pilsa: '필사' };
  const MAX = 200000;

  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  // 검사값으로 시작하는 xorshift 수열
  function scramble(u8, seed) {
    let x = (seed ^ 0x7A6B5C4D) >>> 0 || 1; const o = new Uint8Array(u8.length);
    for (let i = 0; i < u8.length; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; o[i] = u8[i] ^ (x & 255); }
    return o;
  }
  const pipe = async (u8, C) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new C('deflate-raw'))).arrayBuffer());

  function clean(d) {
    if (!d || typeof d !== 'object') throw new Error('내용이 비어 있어요');
    const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
    const o = {
      app: 'tadak', v: VER,
      title: s(d.title, 60).trim() || '이름 없는 연습',
      author: s(d.author, 40).trim(),
      lang: d.lang === 'en' ? 'en' : 'ko',
      kind: KINDS.includes(d.kind) ? d.kind : 'long',
      text: s(d.text, MAX).replace(/\r\n?/g, '\n'),
      created: s(d.created, 30) || new Date().toISOString(),
    };
    if (!o.text.trim()) throw new Error('연습할 글이 없어요');
    return o;
  }

  // 같은 'TADAK' 틀: 종류 바이트 0~3 = 연습 글, 16 = 테마(.tadakt), 17 = 기록(.tadakr), 18 = 묶음 팩(.tadakp)
  async function pack(kb, o) {
    if (!window.CompressionStream) throw new Error('이 브라우저는 타닥 파일 만들기를 지원하지 않아요. 최신 크롬·엣지·사파리를 써 주세요.');
    const z = await pipe(new TextEncoder().encode(JSON.stringify(o)), CompressionStream);
    const c = crc32(z), body = scramble(z, c);
    const head = new Uint8Array(15);
    head.set(MAGIC, 0); head[5] = VER; head[6] = kb;
    const dv = new DataView(head.buffer); dv.setUint32(7, c); dv.setUint32(11, body.length);
    return new Blob([head, body], { type: 'application/x-tadak' });
  }
  async function unpack(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset), c = dv.getUint32(7), n = dv.getUint32(11);
    if (n !== u8.length - 15 || !u8[5]) throw new Error('파일이 잘렸거나 고쳐져서 열 수 없어요. 타닥에서 만든 파일만 열 수 있어요.');
    if (u8[5] > VER) throw new Error('더 새로운 판의 파일이에요. 사이트를 새로 고친 뒤 다시 열어 보세요.');
    const z = scramble(u8.subarray(15), c);
    if (crc32(z) !== c) throw new Error('파일 내용이 바뀌어 열 수 없어요. 타닥에서 만든 파일만 열 수 있어요.');
    if (!window.DecompressionStream) throw new Error('이 브라우저는 타닥 파일 열기를 지원하지 않아요.');
    const raw = await pipe(z, DecompressionStream);
    if (raw.length > RAWMAX) throw new Error('파일이 너무 커요');
    return { kb: u8[6], d: JSON.parse(new TextDecoder().decode(raw)) };
  }
  const RAWMAX = 12000000;
  const encode = async d => { const o = clean(d); return pack(KINDS.indexOf(o.kind), o); };
  async function decodeBin(u8) {
    const { kb, d } = await unpack(u8);
    if (kb >= 16) throw new Error(`이 파일은 ${(TYPES[BYTE[kb]] || {}).name || '다른 종류의'} 파일이에요. 파일 열기 화면에서 열어 주세요.`);
    if (d.app !== 'tadak') throw new Error('타닥 연습 파일이 아니에요');
    return clean(d);
  }

  // ── 테마·기록·묶음 팩
  const TYPES = { theme: { b: 16, ext: 'tadakt', app: 'tadak-theme', name: '테마' }, rec: { b: 17, ext: 'tadakr', app: 'tadak-rec', name: '기록' }, pack: { b: 18, ext: 'tadakp', app: 'tadak-pack', name: '묶음 팩' }, exam: { b: 19, ext: 'tadakex', app: 'tadak-exam', name: '시험' } };
  const BYTE = { 16: 'theme', 17: 'rec', 18: 'pack', 19: 'exam' };
  const hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;
  const num = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : 0; };
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const TKEYS = ['bg', 'ink', 'card', 'acc', 'key', 'ok', 'bad'];
  const TDEF = { bg: '#fbfbfd', ink: '#151824', card: '#ffffff', acc: '#1f3a93', key: '#ffd43b', ok: '#11804a', bad: '#d42a2a' };
  function cleanTheme(t) {
    if (!t || typeof t !== 'object' || !t.c) throw new Error('테마 내용이 비어 있어요');
    const c = {}; TKEYS.forEach(k => c[k] = hex(t.c[k]) || TDEF[k]);
    return { app: 'tadak-theme', v: VER, name: str(t.name, 30).trim() || '내 테마', author: str(t.author, 40).trim(), c, font: t.font === 'serif' ? 'serif' : 'sans', created: str(t.created, 30) || new Date().toISOString() };
  }
  const RMODES = ['short', 'long', 'test', 'exam'];
  function cleanRec(r) {
    if (!r || typeof r !== 'object' || !Array.isArray(r.lines)) throw new Error('기록 내용이 비어 있어요');
    const lines = r.lines.slice(0, 3000).map(l => ({
      x: str(l.x, 400), y: str(l.y, 600), ms: num(l.ms, 0, 36e5), at: num(l.at, 0, 864e5), st: num(l.st, 0, 1e5), ok: num(l.ok, 0, 1e4), bad: num(l.bad, 0, 1e4), cpm: num(l.cpm, 0, 5000),
      ev: Array.isArray(l.ev) ? l.ev.slice(0, 5000).filter(e => Array.isArray(e)).map(e => [num(e[0], 0, 36e5), str(e[1], 600)]) : [],
    }));
    if (!lines.length) throw new Error('기록에 친 줄이 없어요');
    return { app: 'tadak-rec', v: VER, mode: RMODES.includes(r.mode) ? r.mode : 'short', lang: r.lang === 'en' ? 'en' : 'ko', title: str(r.title, 60) || '연습', name: str(r.name, 20),
      date: str(r.date, 30) || new Date().toISOString(), cpm: num(r.cpm, 0, 5000), acc: Math.min(100, Math.max(0, +r.acc || 0)), top: num(r.top, 0, 5000), ms: num(r.ms, 0, 864e5), bad: num(r.bad, 0, 1e6), lines,
      exam: r.exam && typeof r.exam === 'object' ? { title: str(r.exam.title, 60), target: str(r.exam.target, 4), need: num(r.exam.need, 0, 5000), acc: num(r.exam.acc, 0, 100), time: num(r.exam.time, 0, 3600), pass: !!r.exam.pass } : null };
  }
  function cleanPack(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.items)) throw new Error('묶음 팩 내용이 비어 있어요');
    const items = p.items.slice(0, 50).map(clean);
    if (!items.length) throw new Error('묶음 팩에 연습이 하나도 없어요');
    return { app: 'tadak-pack', v: VER, title: str(p.title, 60).trim() || '이름 없는 팩', author: str(p.author, 40).trim(), items, created: str(p.created, 30) || new Date().toISOString() };
  }
  // 시험(.tadakex): 목표 급수·시간·정확도 기준·지문. 메모장으로 기준을 바꿀 수 없어요
  const ETIMES = [30, 60, 120, 180, 300, 600];
  function cleanExam(e) {
    if (!e || typeof e !== 'object') throw new Error('시험 내용이 비어 있어요');
    const target = /^(g([1-9]|10)|e([1-9]|10)|m)$/.test(e.target) ? e.target : 'g5';
    const o = { app: 'tadak-exam', v: VER, title: str(e.title, 60).trim() || '타자 시험', author: str(e.author, 40).trim(), lang: e.lang === 'en' ? 'en' : 'ko', target,
      time: ETIMES.includes(+e.time) ? +e.time : 60, acc: Math.min(100, Math.max(50, num(e.acc, 50, 100) || 90)), text: str(e.text, 50000).replace(/\r\n?/g, '\n'), created: str(e.created, 30) || new Date().toISOString() };
    if (o.text.trim().length < 5) throw new Error('시험 지문이 너무 짧아요');
    return o;
  }
  const CLEAN = { theme: cleanTheme, rec: cleanRec, pack: cleanPack, exam: cleanExam };
  const save = (type, o) => pack(TYPES[type].b, CLEAN[type](o));
  // 어떤 타닥 파일이든 열기 → { type: 'doc'|'theme'|'rec'|'pack', d }
  async function openAny(buf) {
    const u8 = new Uint8Array(buf);
    if (u8.length >= 16 && MAGIC.every((b, i) => u8[i] === b)) {
      const { kb, d } = await unpack(u8);
      const type = BYTE[kb];
      if (type) { if (d.app !== TYPES[type].app) throw new Error('타닥 파일이 아니에요'); return { type, d: CLEAN[type](d) }; }
      if (d.app !== 'tadak') throw new Error('타닥 연습 파일이 아니에요');
      return { type: 'doc', d: clean(d) };
    }
    if (!/^\s*﻿?#\s*tadakx/i.test(new TextDecoder().decode(u8.subarray(0, 64)))) throw new Error('타닥 파일이 아니거나 망가진 파일이에요. 타닥에서 만든 파일인지 확인해 주세요.');
    return { type: 'doc', d: await decode(buf) };
  }
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // 파일 이름: 제목을 쓰되 파일 이름에 못 쓰는 글자는 빼요
  const fname = (d, ext = 'tadak') => (String(d.title || '연습').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || '연습') + '.' + ext;

  /* ── .tadakx: 누구나 메모장으로 읽고 쓸 수 있는 개방형 글 형식 (UTF-8)
     #tadakx 1
     title: 제목            (제목: 도 돼요)
     author: 지은이         (지은이: 도 돼요)
     lang: ko | en          (언어: 한글 | 영문)
     kind: long | short | word | pilsa   (종류: 긴 글 | 문장 | 낱말 | 필사)
     ---
     본문 */
  const KEY = { title: 'title', '제목': 'title', author: 'author', '지은이': 'author', '글쓴이': 'author', lang: 'lang', language: 'lang', '언어': 'lang', kind: 'kind', type: 'kind', '종류': 'kind', created: 'created', '만든날': 'created' };
  const VAL = { '한글': 'ko', '한국어': 'ko', korean: 'ko', '영문': 'en', '영어': 'en', english: 'en', '긴 글': 'long', '긴글': 'long', '문장': 'short', '문장 모음': 'short', '낱말': 'word', '낱말 모음': 'word', '단어': 'word', '필사': 'pilsa' };
  function toX(d) {
    const o = clean(d), one = v => String(v).replace(/[\r\n]+/g, ' ');
    return `#tadakx 1\ntitle: ${one(o.title)}\nauthor: ${one(o.author)}\nlang: ${o.lang}\nkind: ${o.kind}\ncreated: ${o.created}\n---\n${o.text}\n`;
  }
  function fromX(t) {
    t = t.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    const lines = t.split('\n');
    if (!/^#\s*tadakx\b/i.test(lines[0] || '')) throw new Error('.tadakx 파일은 첫 줄이 #tadakx 로 시작해야 해요');
    const ver = parseInt((lines[0].match(/tadakx\s+(\d+)/i) || [, '1'])[1], 10);
    if (ver > 1) throw new Error('더 새로운 판의 .tadakx 파일이에요. 사이트를 새로 고친 뒤 다시 열어 보세요.');
    const end = lines.findIndex((l, i) => i > 0 && l.trim() === '---');
    if (end < 0) throw new Error('.tadakx 파일에 머리말과 본문을 나누는 --- 줄이 없어요');
    const d = {};
    for (const l of lines.slice(1, end)) {
      if (!l.trim() || l.trim().startsWith('#')) continue;
      const m = l.match(/^\s*([^:：]+?)\s*[:：]\s*(.*)$/); if (!m) continue;
      const k = KEY[m[1].trim().toLowerCase()]; if (!k) continue;
      const v = m[2].trim(); d[k] = VAL[v.toLowerCase()] || v;
    }
    d.text = lines.slice(end + 1).join('\n').replace(/\n+$/, '');
    return clean(d);
  }
  async function decode(buf) {
    const u8 = new Uint8Array(buf);
    if (u8.length >= 16 && MAGIC.every((b, i) => u8[i] === b)) return decodeBin(u8);
    if (u8.length > MAX * 4) throw new Error('파일이 너무 커요');
    let t;
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (e) { throw new Error('타닥 연습 파일(.tadak·.tadakx)이 아니에요. .tadakx는 UTF-8로 저장해 주세요.'); }
    if (!/^﻿?#\s*tadakx/i.test(t)) throw new Error('타닥 연습 파일(.tadak·.tadakx)이 아니에요');
    return fromX(t);
  }
  const encodeX = async d => new Blob([toX(d)], { type: 'text/plain;charset=utf-8' });

  // 연습 화면으로 넘기기: 세션 저장소에 담고 모드 페이지로 이동
  const PAGE = { long: 'long', short: 'short', word: 'word', pilsa: 'pilsa' };
  const PK = 'tadak-pack';
  function practice(d, up = '', keepPack) {
    if (!keepPack) sessionStorage.removeItem(PK);
    sessionStorage.setItem('tadak-open', JSON.stringify(clean(d)));
    const p = PAGE[d.kind] + (d.lang === 'en' && d.kind !== 'pilsa' ? '-en' : '') + '.html?file=1';
    location.href = up + p;
  }
  function opened() {
    if (!new URLSearchParams(location.search).has('file')) return null;
    try { return clean(JSON.parse(sessionStorage.getItem('tadak-open'))); } catch (e) { return null; }
  }

  // ── 묶음 팩: 제1번을 마치면 제2번으로
  function playPack(p, i = 0, up = '') {
    p = cleanPack(p); i = Math.min(Math.max(0, i), p.items.length - 1);
    sessionStorage.setItem(PK, JSON.stringify({ title: p.title, author: p.author, items: p.items, i }));
    practice(p.items[i], up, true);
  }
  function packNow() {
    if (!opened()) return null;
    try { const s = JSON.parse(sessionStorage.getItem(PK)); return s && s.items && s.items[s.i] ? s : null; } catch (e) { return null; }
  }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 연습 화면 위에 '제N번' 띠를 달아요
  function packBar() {
    const s = packNow(), fb = document.getElementById('filebar'); if (!s || !fb) return null;
    const it = s.items[s.i];
    fb.innerHTML = `<span class="pkno">제${s.i + 1}번</span> <b>${esc(it.title)}</b> <span class="mut">📦 ${esc(s.title)} · ${s.i + 1} / ${s.items.length}</span> <a href="file.html">팩 목록</a>`;
    fb.classList.add('pk'); fb.hidden = false;
    return s;
  }
  // 한 연습을 마쳤을 때: 다음 번호 단추를 보여 줘요
  function packDone(where) {
    const s = packNow(); if (!s) return;
    const box = where || document.querySelector('#res .btns') || document.getElementById('filebar');
    if (!box || box.querySelector('.pknext')) return;
    const last = s.i >= s.items.length - 1;
    const w = document.createElement('div'); w.className = 'pknext';
    if (last) {
      w.innerHTML = `<p>🎉 묶음 팩 「${esc(s.title)}」의 ${s.items.length}개 연습을 모두 마쳤어요!</p><a class="btn" href="file.html">팩 목록으로</a>`;
    } else {
      const nx = s.items[s.i + 1];
      w.innerHTML = `<p>제${s.i + 1}번 끝! 다음은 <b>제${s.i + 2}번</b> 「${esc(nx.title)}」</p><button class="btn" type="button">▶ 제${s.i + 2}번 시작 (Enter)</button>`;
      const b = w.querySelector('button');
      b.addEventListener('click', () => playPack(s, s.i + 1));
      setTimeout(() => b.focus(), 50);
    }
    box.prepend(w);
  }

  window.TDF = { encode, encodeX, toX, fromX, decode, clean, fname, practice, opened, KINDS, KNAME, crc32, TYPES, save, openAny, download, cleanTheme, cleanRec, cleanPack, cleanExam, ETIMES, playPack, packNow, packBar, packDone, TDEF };
})();
