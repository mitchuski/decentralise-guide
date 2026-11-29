// Your key: made on this machine by this browser, and kept here. An ECDSA P-256 pair whose private half is created
// non-extractable, so no page (this one included) can read it out or send it anywhere; it can only be asked to sign.
// It lives in this browser's own storage (IndexedDB). Clear the site's data and it is gone, for real: nobody can reissue it.
(function () {
  const db = () => new Promise((res, rej) => { const r = indexedDB.open('class-key', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const get = async k => { const d = await db(); return new Promise(res => { const q = d.transaction('k').objectStore('k').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); };
  const put = async (k, v) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  const del = async k => { const d = await db(); return new Promise(res => { const t = d.transaction('k', 'readwrite'); t.objectStore('k').delete(k); t.oncomplete = res; t.onerror = res; }); };
  const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
  async function have() { return !!(await get('pair')); }
  async function make() {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']); // false: the private key cannot be exported
    const pub = await crypto.subtle.exportKey('jwk', pair.publicKey);
    await put('pair', { priv: pair.privateKey, pub: { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y }, made: new Date().toISOString() });
    return info();
  }
  async function info() { const p = await get('pair'); if (!p) return null; return { pub: p.pub, made: p.made, id: await hex('key|' + p.pub.x + '|' + p.pub.y) }; }
  async function sign(text) { const p = await get('pair'); if (!p) throw new Error('Make your key first.');
    return b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, p.priv, new TextEncoder().encode(text))); }
  async function verify(pub, sig, text) { const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, Uint8Array.from(atob(sig), c => c.charCodeAt(0)), new TextEncoder().encode(text)); }
  const destroy = () => del('pair');
  window.ClassKey = { have, make, info, sign, verify, destroy, hex };
})();
