// Your mark: a secret kept on this device; the chain only ever sees its hash. From any hash come a sigil (four
// glyphs) and a spell (three words), so links in the evidence chain read in the language, not as bare hex.
// Later, when a community launches, showing the secret proves these links were yours: trust you arrive with.
(function () {
  const GLYPHS = ['🐬', '🧭', '🌌', '🧣', '🛸', '🐭', '🌍', '⭐', '🌀', '🔭', '🗝️', '🕯️', '🪐', '🌙', '🔥', '🌊'];
  const WORDS = ['towel', 'thumb', 'compass', 'lantern', 'kettle', 'comet', 'harbour', 'map', 'satchel', 'pebble', 'moth', 'orbit', 'tide', 'ember', 'meadow', 'signal',
    'quiet', 'bright', 'patient', 'curious', 'kind', 'steady', 'wandering', 'brave', 'gentle', 'hoopy', 'open', 'far', 'small', 'true', 'shared', 'local',
    'road', 'gate', 'guide', 'node', 'star', 'river', 'bridge', 'door', 'seed', 'fork', 'circle', 'spell', 'proverb', 'promise', 'witness', 'keeper',
    'panic', 'calm', 'question', 'answer', 'story', 'thread', 'shelter', 'journey', 'pilot', 'mouse', 'fish', 'whale', 'tea', 'dawn', 'dusk', 'forty-two'];
  const KEY = 'dp-secret', MINE = 'dp-mine';
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  function secret() { let s = get(KEY, ''); if (!s) { s = [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join(''); set(KEY, s); } return s; }
  const sigil = h => [0, 1, 2, 3].map(i => GLYPHS[parseInt(h[i], 16)]).join('');
  const spell = h => [0, 1, 2].map(i => WORDS[parseInt(h.slice(4 + i * 2, 6 + i * 2), 16) % WORDS.length]).join(' ');
  const mine = () => { try { return JSON.parse(get(MINE, '[]')); } catch (e) { return []; } };
  // what's behind a star: sealed with a key only this device can derive from its secret
  const key = async () => crypto.subtle.importKey('raw', new Uint8Array((await hex('seal|' + secret())).match(/../g).map(x => parseInt(x, 16))), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function seal(obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await key(), new TextEncoder().encode(JSON.stringify(obj)))); return {iv: b64(iv), ct: b64(ct)}; }
  async function sealBytes(u8) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await key(), u8)); let s = ''; for (let i = 0; i < ct.length; i += 8192) s += String.fromCharCode(...ct.subarray(i, i + 8192)); return {iv: b64(iv), ct: btoa(s)}; }
  async function openBytes(box) { try { return new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(box.iv)}, await key(), unb64(box.ct))); } catch (e) { return null; } }
  async function open(box) { try { const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(box.iv)}, await key(), unb64(box.ct)); return JSON.parse(new TextDecoder().decode(pt)); } catch (e) { return null; } }
  // the claim code: four words drawn from the secret; only its hash is committed with the thumbs up
  const claimWords = async () => { const h = await hex('claim|' + secret()); return [0, 1, 2, 3].map(i => WORDS[parseInt(h.slice(i * 2, i * 2 + 2), 16) % WORDS.length]).join(' '); };
  const claimCode = async () => { const w = await claimWords(), h = await hex('claim|' + secret()); return {sigil: sigil(h), words: w}; };
  const claimHash = async () => hex('claimcode|' + await claimWords());
  // which night's guide: ?event= in the address (remembered on this device), or the site's default
  // remembered for the day only, so a phone used at one session adds to the next day's session, not the last one
  const EV = (() => { const day = new Date().toISOString().slice(0, 10), q = (new URLSearchParams(location.search).get('event') || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); if (q) set('dp-event', q + '|' + day); const [e, d] = get('dp-event', '').split('|'); return q || (d === day ? e : ''); })();
  const base = location.protocol.startsWith('http') ? '' : 'https://decentralise.mages.city';
  // ---- voice notes: proof by default, audio only when shared ----
  // A note is sealed on this phone and KEPT HERE (IndexedDB); the Pi gets only its proof (the hash of the sealed box)
  // on the chain. The audio goes to the Pi only when shared: offered to the gate desk, or shared with the keeper.
  const vdb = () => new Promise((res, rej) => { const r = indexedDB.open('dp-voices', 1); r.onupgradeneeded = () => r.result.createObjectStore('v'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  async function keepVoice(id, box) { try { const d = await vdb(); await new Promise((res, rej) => { const t = d.transaction('v', 'readwrite'); t.objectStore('v').put(box, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); } catch (e) {} }
  async function localVoice(id) { try { const d = await vdb(); return await new Promise(res => { const q = d.transaction('v').objectStore('v').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } }
  // the sealed box of a note: this phone first; then the Pi (notes stored before the change, or shared ones)
  async function voiceBox(id, api) { const l = await localVoice(id); if (l) return l; const r = await fetch((api || base) + '/api/voice?id=' + id); return r.ok ? r.json() : null; }
  // send a recorded note: seal it, keep it here, put its proof on the chain; with fm, the audio goes too
  async function sendVoice(all, opts) {
    const o = opts || {}, box = await sealBytes(all), id = await hex('voice|' + box.iv + '|' + box.ct);
    await keepVoice(id, box);
    const body = { mark: await hex('mark|' + secret()), voice: id, secs: o.secs, type: o.type, as: o.as || undefined, where: o.where || undefined };
    if (o.fm) Object.assign(body, { iv: box.iv, ct: box.ct, fm: true, open: o.open });
    const r = await fetch((o.u || (p => base + p))('/api/voice'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'That did not go through.');
    return d;
  }
  window.DP = {
    adopt: s => { s = String(s || '').trim().toLowerCase(); if (!/^[0-9a-f]{48}$/.test(s)) return false; set(KEY, s); set(MINE, '[]'); return true; },
    mark: () => hex('mark|' + secret()), sigil, spell, mine, seal, open, sealBytes, openBytes, claimCode, claimHash, event: EV, sendVoice, voiceBox, keepVoice,
    u: p => base + p + (EV ? (p.includes('?') ? '&' : '?') + 'event=' + EV : ''),
    remember: hash => { const m = mine(); if (!m.includes(hash)) { m.push(hash); set(MINE, JSON.stringify(m.slice(-200))); } },
    api: base
  };
})();
