// End-to-end check of the class guide API against a local node.
const B = process.argv[2] || 'http://127.0.0.1:8790';
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const post = async (p, body) => { const r = await fetch(B + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, d: await r.json() }; };
const get = async p => (await fetch(B + p)).json();
let pass = 0, fail = 0; const t = (name, ok, extra) => { ok ? pass++ : fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };
const climb = async (h, path) => { let x = await hex('leaf|' + h); for (const s of path) x = s.side === 'L' ? await hex('node|' + s.hash + '|' + x) : await hex('node|' + x + '|' + s.hash); return x; };
const levels = async hs => { let l = []; for (const h of hs) l.push(await hex('leaf|' + h)); while (l.length > 1) { const n = []; for (let i = 0; i < l.length; i += 2) n.push(i + 1 < l.length ? await hex('node|' + l[i] + '|' + l[i + 1]) : l[i]); l = n; } return l[0]; };

const mark = await hex('mark|test-' + Math.random()), other = await hex('mark|other-' + Math.random());
// 1 thumb
let r = await post('/api/thumb', { mark }); t('thumbs up adds a star', r.status === 200 && r.d.link.kind === 'thumb');
// 2 voice refused before terms
const voice = await hex('voice|x');
r = await post('/api/voice', { mark, voice, secs: 5 }); t('voice note refused with no terms', r.status === 403, r.d.error);
// 3 terms all off -> still refused
r = await post('/api/terms', { mark, terms: {} }); t('terms recorded (all off)', r.status === 200 && Object.values(r.d.terms).every(v => v === false));
r = await post('/api/voice', { mark, voice, secs: 5 }); t('voice note refused with terms all off', r.status === 403);
// 4 terms record on -> accepted; "truthy" strings must not count as yes
r = await post('/api/terms', { mark, terms: { record: 'yes' } }); t('a non-boolean "yes" is not consent', r.d.terms.record === false);
r = await post('/api/terms', { mark, terms: { record: true } }); t('terms recorded (record on)', r.d.terms.record === true && r.d.terms.retain === false);
r = await post('/api/voice', { mark, voice, secs: 5 }); t('voice note proof accepted after consent', r.status === 200 && r.d.link.kind === 'voice');
// 5 sharing (keeping on the node) refused without retain
r = await post('/api/voice', { mark, voice: undefined, iv: 'AAAA', ct: 'AAAA', fm: true, secs: 5 }); t('keeping a note on the node refused without "retain"', r.status === 403, r.d.error);
// 6 withdrawal: latest terms govern
r = await post('/api/terms', { mark, terms: {} }); r = await post('/api/voice', { mark, voice: await hex('voice|y'), secs: 5 }); t('withdrawing consent stops recording', r.status === 403);
// 7 another mark is unaffected by this mark's terms
r = await post('/api/voice', { mark: other, voice, secs: 5 }); t("another person's terms do not carry over", r.status === 403);
// 8 signed first note
const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey), pub = { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y };
const noteHash = await hex('my first note');
const sign = async msg => Buffer.from(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, new TextEncoder().encode(msg))).toString('base64');
r = await post('/api/note', { mark, noteHash, pub, sig: await sign('note|' + noteHash + '|' + mark) }); t('signed note accepted', r.status === 200 && r.d.link.kind === 'note', 'star #' + (r.d.link || {}).seq);
r = await post('/api/note', { mark, noteHash: await hex('a different note'), pub, sig: await sign('note|' + noteHash + '|' + mark) }); t('signature over a different note refused', r.status === 400, r.d.error);
r = await post('/api/note', { mark: other, noteHash, pub, sig: await sign('note|' + noteHash + '|' + mark) }); t('signature replayed under another mark refused', r.status === 400);
// 9 merkle: root recomputes, proofs verify, tampering fails
const m = await get('/api/merkle?mark=' + mark);
t('root recomputes from the published hashes', (await levels(m.hashes)) === m.root, m.count + ' leaves');
let all = true; for (const p of m.proofs) all = all && (await climb(p.hash, p.path)) === m.root; t('every proof reaches the root', all && m.proofs.length >= 5, m.proofs.length + ' proofs');
t('a proof for a changed star fails', (await climb(await hex('forged'), m.proofs[0].path)) !== m.root);
const dropped = m.hashes.filter((_, i) => i !== m.proofs[0].seq); t('dropping a leaf changes the root', (await levels(dropped)) !== m.root);
// 10 chain integrity
const c = await get('/api/chain'); let ok = true, prev = '0'.repeat(64);
for (const l of c.links) { if (l.prev !== prev || l.hash !== await hex([l.prev, l.leaf, l.mark, l.seq].join('|'))) ok = false; prev = l.hash; } t('chain links verify in order', ok, c.length + ' links');
t('no content in the chain', !JSON.stringify(c.links).includes('my first note'));
// 10b a vouch: a proverb with its chapter, given a thumbs up by someone else
r = await post('/api/submit', { kind: 'proverb', text: 'Keep the discard pile, test ' + Math.random(), mark, chapter: 2 }); const pv = r.d.link; t('a proverb carries its chapter', r.status === 200 && pv.kind === 'proverb' && pv.chapter === 2);
r = await post('/api/vouch', { mark: other, seq: pv.seq }); t('someone else can vouch with only a mark', r.status === 200 && r.d.link.kind === 'vouch' && r.d.link.of === pv.seq && r.d.signed === false);
r = await post('/api/vouch', { mark: other, seq: pv.seq }); t('vouching twice for the same star adds nothing', r.d.already === true);
r = await post('/api/vouch', { mark, seq: pv.seq }); t('nobody can vouch for their own proverb', r.status === 400, r.d.error);
const third = await hex('mark|third-' + Math.random()), fourth = await hex('mark|fourth-' + Math.random());
r = await post('/api/vouch', { mark: third, seq: pv.seq, pub, sig: await sign('vouch|' + pv.hash + '|' + third) }); t('a vouch signed with a ceremony key is checked and marked signed', r.status === 200 && r.d.signed === true);
r = await post('/api/vouch', { mark: fourth, seq: pv.seq, pub, sig: await sign('vouch|' + pv.hash + '|' + third) }); t('a signature made for another mark is refused', r.status === 400);
r = await post('/api/vouch', { mark: fourth, seq: 0 }); t('the genesis cannot be vouched for', r.status === 404);
const evd = await get('/api/evidence?mark=' + mark); t("vouches show in the speaker's evidence", evd.links.filter(l => l.kind === 'vouch' && l.of === pv.seq && l.by === 'other').length === 2);
const vq = await get('/api/vouch?seq=' + pv.seq); t('a star reports its vouches, without its text', vq.vouches === 2 && vq.signed === 1 && !JSON.stringify(vq).includes('discard'));
// 10c the poem: made from proverbs, its star says which
r = await post('/api/submit', { kind: 'poem', text: 'Keep the pile\nand keep the key', mark: third, uses: [pv.seq, 0, 999999, pv.seq] }); t('a poem records the proverb stars it used, and only real ones', r.status === 200 && JSON.stringify(r.d.link.uses) === JSON.stringify([pv.seq]));
const evp = await get('/api/evidence?mark=' + mark); t("a poem built with someone's proverb shows in their evidence", evp.links.some(l => l.kind === 'poem' && (l.uses || []).includes(pv.seq)));
const vq2 = await get('/api/vouch?seq=' + pv.seq); t('a proverb star reports the poems made with it', vq2.usedInPoems === 1);
// 10d a promise: only its hash
r = await post('/api/promise', { mark, promise: await hex('promise|I will keep the node patched') }); t('a promise joins the chain as a hash', r.status === 200 && r.d.link.kind === 'promise');
r = await post('/api/promise', { mark, promise: 'I will keep the node patched' }); t('a promise sent as words is refused', r.status === 400);
const c2 = await get('/api/chain'); t('no promise words in the chain', !JSON.stringify(c2.links).includes('patched'));
// 11 keeper needs the key
r = await post('/api/keeper/state', {}); t('gate desk refuses without the key', r.status === 401);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
