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

  async function encode(d) {
    if (!window.CompressionStream) throw new Error('이 브라우저는 .tadak 파일 만들기를 지원하지 않아요. 최신 크롬·엣지·사파리를 써 주세요.');
    const o = clean(d);
    const z = await pipe(new TextEncoder().encode(JSON.stringify(o)), CompressionStream);
    const c = crc32(z), body = scramble(z, c);
    const head = new Uint8Array(15);
    head.set(MAGIC, 0); head[5] = VER; head[6] = KINDS.indexOf(o.kind);
    const dv = new DataView(head.buffer); dv.setUint32(7, c); dv.setUint32(11, body.length);
    return new Blob([head, body], { type: 'application/x-tadak' });
  }

  async function decodeBin(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset), c = dv.getUint32(7), n = dv.getUint32(11);
    if (n !== u8.length - 15 || !u8[5]) throw new Error('파일이 잘렸거나 고쳐져서 열 수 없어요. 타닥 에디터에서 만든 파일만 열 수 있어요.');
    if (u8[5] > VER) throw new Error('더 새로운 판의 파일이에요. 사이트를 새로 고친 뒤 다시 열어 보세요.');
    const z = scramble(u8.subarray(15), c);
    if (crc32(z) !== c) throw new Error('파일 내용이 바뀌어 열 수 없어요. 타닥 에디터에서 만든 파일만 열 수 있어요.');
    if (!window.DecompressionStream) throw new Error('이 브라우저는 .tadak 파일 열기를 지원하지 않아요.');
    const raw = await pipe(z, DecompressionStream);
    if (raw.length > MAX * 4) throw new Error('파일이 너무 커요');
    const d = JSON.parse(new TextDecoder().decode(raw));
    if (d.app !== 'tadak') throw new Error('타닥 연습 파일이 아니에요');
    return clean(d);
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
  function practice(d, up = '') {
    sessionStorage.setItem('tadak-open', JSON.stringify(clean(d)));
    const p = PAGE[d.kind] + (d.lang === 'en' && d.kind !== 'pilsa' ? '-en' : '') + '.html?file=1';
    location.href = up + p;
  }
  function opened() {
    if (!new URLSearchParams(location.search).has('file')) return null;
    try { return clean(JSON.parse(sessionStorage.getItem('tadak-open'))); } catch (e) { return null; }
  }

  window.TDF = { encode, encodeX, toX, fromX, decode, clean, fname, practice, opened, KINDS, KNAME, crc32 };
})();
