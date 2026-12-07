/* 타닥 — 증서 서명 확인 (cert.html·class.html이 같이 써요). TDV.check(링크·토큰·파일 내용) → { ok: true, d } | { ok: false, why } */
(function () {
  const KEYS = { 1: { kty: 'EC', crv: 'P-256', x: 'jdKAxUsBp-RedSsi_eprjh1Iu8CSFHrE9X5zv7_CZs4', y: 'QibU2sqDAZMY1iUMIy8sVBgXgowDqTSNWdiX8_ooCus' } };

  const unb64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function inflate(u8) { const ds = new DecompressionStream('deflate-raw'); const w = ds.writable.getWriter(); w.write(u8); w.close(); return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer()); }
  // 토큰 → { ok: true, d } | { ok: false, why }
  async function check(raw) {
    const tok = String(raw || '').trim().split('#').pop().replace(/\s+/g, '');
    if (!tok) return { ok: false, why: 'empty' };
    let u;
    try { u = unb64(tok); } catch (e) { return { ok: false, why: 'bad' }; }
    if (u.length < 70 || u[0] !== 84 || u[1] !== 1 || !KEYS[u[2]]) return { ok: false, why: 'bad' };
    const body = u.subarray(0, u.length - 64), sig = u.subarray(u.length - 64);
    const key = await crypto.subtle.importKey('jwk', KEYS[u[2]], { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const good = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, body);
    if (!good) return { ok: false, why: 'sig' };
    try { const d = JSON.parse(await inflate(body.subarray(3))); if (!TD.gradeById(d.g)) throw 0; return { ok: true, d }; } catch (e) { return { ok: false, why: 'bad' }; }
  }

  window.TDV = { check };
})();
