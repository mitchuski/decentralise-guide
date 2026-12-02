// The hotbar: the trust tasks, docked at the bottom of every page. A thumbs up, a proverb, a promise, a voice note and
// a poem are one touch away wherever you are, with one switch for whether each becomes a public star or a private one.
// In the guide the keys that move it are buttons here too. The idea and the shape come from the trust-task hotbar on
// agentprivacy.ai: a row of round buttons, a card that opens just above it, and a fold to a small pill.
//
//   ⭐ public star   its hash joins the class star; a proverb or poem's text also goes to the gate desk to be read
//   🔒 private star  it stays in this browser and nothing is sent; you can make it public later
//
// What is sent is sealed with this device's own key first. A promise is only ever sent as its hash.
(function () {
  if (window.__hotbar) return; window.__hotbar = true;
  const boot = fn => { if (window.DP) return fn(); const s = document.createElement('script'); s.src = '/mark.js'; s.onload = fn; document.head.append(s); };
  boot(function () {
    const deck = !!document.getElementById('stage'), MAX_SECS = 45;
    const CH = ['You wrote a guide together', 'You asked an AI about it', 'You brought it home', 'Someone new wants to add to it', 'A machine wrote some of it', 'You wrote its rules', 'There is a guide next door'];
    const css = document.createElement('style');
    css.textContent = `#tu{display:none !important}
.hb{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:60;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:calc(100vw - 12px);font-family:"Space Grotesk",system-ui,sans-serif;color:#F6F1E6}
.hb-bar{display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;border:1px solid rgba(142,164,255,.45);background:rgba(11,11,13,.96);box-shadow:0 8px 26px rgba(0,0,0,.5);max-width:calc(100vw - 12px);overflow-x:auto}
.hb button,.hb a{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-decoration:none}
.hb-t{width:38px;height:38px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:19px;line-height:1;transition:background .15s,transform .15s}
.hb-t:hover{background:rgba(255,255,255,.1);transform:translateY(-2px)}.hb-t.on{background:rgba(31,75,255,.35);box-shadow:inset 0 0 0 1px #5B7BFF}
.hb-n{display:flex;align-items:center;gap:6px;height:38px;flex:none;padding:0 12px;border-radius:999px;font-family:"Space Mono",Consolas,monospace;font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.hb-n:hover,.hb-n.on{background:rgba(255,255,255,.1)}.hb-sep{width:1px;height:20px;flex:none;background:rgba(255,255,255,.16);margin:0 3px}
.hb-sw{display:flex;align-items:center;gap:7px;height:38px;flex:none;padding:0 10px;border-radius:999px;font-family:"Space Mono",Consolas,monospace;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;color:#B9B3A6}
.hb-sw:hover{background:rgba(255,255,255,.1)}.hb-sw i{position:relative;flex:none;width:26px;height:14px;border-radius:999px;background:rgba(255,255,255,.18)}
.hb-sw i::after{content:"";position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#B9B3A6;transition:transform .15s,background .15s}
.hb-sw.on{color:#e8c873}.hb-sw.on i{background:rgba(232,200,115,.35)}.hb-sw.on i::after{transform:translateX(12px);background:#e8c873}
.hb-pill{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;border:1px solid rgba(142,164,255,.5);background:rgba(11,11,13,.96);box-shadow:0 6px 22px rgba(0,0,0,.45);font-family:"Space Mono",Consolas,monospace;font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.hb-card{width:min(410px,calc(100vw - 20px));max-height:min(64vh,560px);overflow:auto;padding:14px 16px;border-radius:14px;border:1px solid rgba(142,164,255,.45);background:#0B0B0D;box-shadow:0 14px 40px rgba(0,0,0,.6);font-size:15px;line-height:1.4}
.hb-card h4{margin:0 0 8px;font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:22px;letter-spacing:.02em;display:flex;justify-content:space-between;align-items:center}
.hb-card h4 button{font-size:20px;opacity:.7}.hb-card p{margin:0 0 8px;color:#D8D2C4}
.hb-card textarea,.hb-card input[type=text],.hb-card select{width:100%;box-sizing:border-box;margin:0 0 8px;padding:9px 10px;font:inherit;color:#F6F1E6;background:transparent;border:1.5px solid rgba(246,241,230,.4);border-radius:5px}
.hb-card select option{color:#0D0D0F}.hb-card textarea{min-height:76px;resize:vertical}.hb-card label.ck{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;color:#D8D2C4;margin:0 0 10px}
.hb-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.hb-go{background:#1F4BFF !important;color:#fff !important;border-radius:30px;padding:9px 16px;font-family:Anton,Impact,sans-serif !important;text-transform:uppercase;letter-spacing:.03em}
.hb-go.alt{background:transparent !important;border:1.5px solid #5B7BFF !important}.hb-go[disabled]{opacity:.5;cursor:wait}.hb-x{padding:9px 6px;font-family:"Space Mono",Consolas,monospace !important;font-size:12.5px;text-transform:uppercase;opacity:.75}
.hb-cnt{margin-left:auto;font-family:"Space Mono",Consolas,monospace;font-size:12px;opacity:.7}.hb-cnt.over{color:#E0705F;opacity:1}
.hb-foot{margin:10px 0 0 !important;padding-top:8px;border-top:1px solid rgba(255,255,255,.12);font-size:12.5px;color:#B9B3A6 !important}
.hb-keys{display:grid;gap:4px}.hb-keys button,.hb-keys a{display:grid;grid-template-columns:54px 1fr;gap:10px;align-items:center;text-align:left;padding:6px 6px;border-radius:6px;font-size:14.5px}
.hb-keys button:hover,.hb-keys a:hover{background:rgba(255,255,255,.08)}.hb-keys kbd{font-family:"Space Mono",Consolas,monospace;font-size:12px;font-weight:700;text-align:center;border:1.5px solid rgba(142,164,255,.6);border-radius:5px;padding:3px 0;color:#8EA4FF}
.hb-keys .hd{font-family:"Space Mono",Consolas,monospace;font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;color:#8EA4FF;margin:8px 0 2px}
.hb-toast{padding:8px 14px;border-radius:999px;background:#1F4BFF;color:#fff;font-size:13.5px;box-shadow:0 6px 20px rgba(0,0,0,.4);max-width:min(410px,calc(100vw - 20px));text-align:center}
@media (max-width:640px){.hb{bottom:6px}.hb-t{width:33px;height:33px;font-size:17px}.hb-n{height:34px;padding:0 8px}.hb-sw{height:34px;padding:0 6px}.hb-sw span,.hb-sw i{display:none}.hb-sw{font-size:16px}.hb-bar a.hb-t{display:none}.hb-t{width:31px;height:31px}.hb-sep{margin:0 1px}.hb-n{padding:0 6px}}
.hb.deck .hb-t{width:32px;height:32px;font-size:16px}.hb.deck .hb-n,.hb.deck .hb-sw{height:32px}.hb.deck .hb-bar{padding:4px 5px}
body.hb-deck #starlink,body.hb-deck .foot a[href$="record/"]{display:none}
@media print{.hb{display:none}}`;
    document.head.append(css);
    const el = document.createElement('div'); el.className = 'hb'; document.body.append(el);
    const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
    const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
    let open = get('dc-hotbar', 'open') === 'open', sheet = null, toast = '', toastT = null, pending = null;
    const draft = {proverb: '', promise: '', poem: '', uses: '', title: ''}, rec = {on: false, secs: 0, media: null, chunks: [], timer: null, t0: 0};
    // public or private: asked once, the first time a star is made; kept on this device; one tap flips it afterwards
    const choice = () => get('dc-star', ''), isPublic = () => choice() === 'public';
    const held = () => { try { return JSON.parse(get('dc-held', '[]')); } catch (e) { return []; } }, setHeld = l => set('dc-held', JSON.stringify(l.slice(-200)));
    const mine = () => { try { return DP.mine().length; } catch (e) { return 0; } };
    // which chapter of the guide the reader is in: the scene on stage, or on a phone the scene nearest the top
    function sceneNow() { if (!deck) return null; if (document.body.classList.contains('reader')) { let best = null; document.querySelectorAll('.scene').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .5) best = s; }); return best; } return document.querySelector('.scene.on'); }
    function chapterNow() { const q = parseInt(new URLSearchParams(location.search).get('ch'), 10); if (q >= 1 && q <= 7) return q; const s = sceneNow(), m = s && /^(\d)\s/.exec(s.dataset.part || ''); return m ? +m[1] : 0; }
    const say = (t, ms) => { toast = t; clearTimeout(toastT); toastT = setTimeout(() => { toast = ''; render(); }, ms || 3800); render(); };
    const post = async (p, body) => { const r = await fetch(DP.u(p), {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)}), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'That did not go through.'); return d; };
    const words = t => (t.trim().match(/\S+/g) || []).length;
    const NAME = {thumb: '👍 Thumbs up', proverb: '🪶 Proverb', promise: '🤝 Promise', poem: '✎ Poem', voice: '🎙 Voice note'};

    // make one star public: send it to the node. Returns the chain link.
    async function publish(it) { const mark = await DP.mark();
      if (it.kind === 'thumb') return (await post('/api/thumb', {mark, sealed: await DP.seal({kind: 'thumb', at: it.at, scene: it.scene}), claim: await DP.claimHash(), w: it.w})).link;
      if (it.kind === 'promise') return (await post('/api/promise', {mark, promise: await hex('promise|' + it.text), sealed: await DP.seal({kind: 'promise', text: it.text, at: it.at})})).link; // only its hash is sent
      return (await post('/api/submit', {kind: it.kind, title: it.title || '', text: it.text, by: '', fm: !!it.fm, chapter: it.chapter || undefined, uses: it.uses, mark, sealed: await DP.seal({kind: it.kind, title: it.title, text: it.text, chapter: it.chapter})})).link; }
    // make a star, public or private by the switch. The first time, ask which.
    async function make(it) { if (!choice()) { pending = it; sheet = 'ask'; render(); return; }
      it.at = it.at || new Date().toISOString();
      if (!isPublic()) { const l = held(); l.push(it); setHeld(l); done(it); say('🔒 ' + NAME[it.kind].slice(2).trim() + ' kept as a private star, in this browser only.', 5200); return; }
      try { const link = await publish(it); DP.remember(link.hash); done(it); say('⭐ ' + NAME[it.kind] + ' · star #' + link.seq + (it.kind === 'proverb' ? ' · say that number in the circle' : ''), 6000); }
      catch (e) { const go = el.querySelector('.hb-go'); if (go) go.disabled = false; say(e.message || 'No connection. Try again in a moment.'); } }
    function done(it) { if (draft[it.kind] != null) draft[it.kind] = ''; if (it.kind === 'poem') { draft.uses = ''; draft.title = ''; } sheet = null; }
    async function release() { const l = held(); let sent = 0; const rest = [];
      for (const it of l) { if (it.kind === 'voice') { rest.push(it); continue; } try { const link = await publish(it); DP.remember(link.hash); sent++; } catch (e) { rest.push(it); } }
      setHeld(rest); say(sent ? '⭐ ' + sent + ' private star' + (sent === 1 ? '' : 's') + ' made public.' : 'Nothing could be sent just now.'); }

    function thumb() { const s = sceneNow(); if (sheet === 'keys') sheet = null; make({kind: 'thumb', scene: s ? s.dataset.sec : document.title, w: (new URLSearchParams(location.search).get('w') || '').toLowerCase() || undefined}); }
    function send(kind) { const $ = s => el.querySelector(s), text = $('.hb-text').value.trim(); if (text.length < 3) { say('Write it first.'); return; } $('.hb-go').disabled = true;
      if (kind === 'promise') return make({kind, text});
      make({kind, text, fm: $('.hb-fm') ? $('.hb-fm').checked : false, title: kind === 'poem' ? $('.hb-title').value : '', chapter: kind === 'proverb' ? (parseInt($('.hb-ch').value, 10) || 0) : 0, uses: kind === 'poem' ? ($('.hb-uses').value.match(/\d+/g) || []).map(Number) : undefined}); }
    // a voice note: recorded here, sealed on this device and kept on it. Public: its proof (a hash) joins the class star,
    // which the node only accepts once your terms allow recording. Private: nothing is sent at all.
    async function recStart() { try { const stream = await navigator.mediaDevices.getUserMedia({audio: true}), m = new MediaRecorder(stream); rec.media = m; rec.chunks = []; rec.t0 = Date.now();
        m.ondataavailable = e => e.data.size && rec.chunks.push(e.data);
        m.onstop = async () => { stream.getTracks().forEach(t => t.stop()); clearInterval(rec.timer); rec.on = false; const secs = Math.min(MAX_SECS, Math.round((Date.now() - rec.t0) / 1000));
          try { const blob = new Blob(rec.chunks, {type: m.mimeType || 'audio/webm'}), type = new TextEncoder().encode((blob.type || 'audio/webm') + '\n'), audio = new Uint8Array(await blob.arrayBuffer()), all = new Uint8Array(type.length + audio.length); all.set(type); all.set(audio, type.length);
            if (!choice()) { set('dc-star', 'private'); }
            if (isPublic()) { const d = await DP.sendVoice(all, {u: DP.u, secs, type: blob.type}); DP.remember(d.link.hash); sheet = null; say('⭐ 🎙 Voice note (' + secs + ' s) sealed and kept on this device · its proof is star #' + d.link.seq, 6000); }
            else { const box = await DP.sealBytes(all), id = await hex('voice|' + box.iv + '|' + box.ct); await DP.keepVoice(id, box); const l = held(); l.push({kind: 'voice', voice: id, secs, at: new Date().toISOString()}); setHeld(l); sheet = null; say('🔒 Voice note (' + secs + ' s) sealed and kept in this browser only.', 5200); }
          } catch (e) { say(/terms|chose/i.test(e.message || '') ? 'Set your terms first: recording is off until you turn it on. Open 🗝 in “keys”.' : (e.message || 'The note did not save.'), 7000); } };
        m.start(); rec.on = true; rec.secs = 0; rec.timer = setInterval(() => { rec.secs = Math.round((Date.now() - rec.t0) / 1000); const b = el.querySelector('.hb-stop'); if (b) b.textContent = '■ stop · ' + rec.secs + ' s'; if (rec.secs >= MAX_SECS) m.stop(); }, 250); render();
      } catch (e) { say('No microphone, or permission was not given.'); } }

    const toggle = x => { keep(); sheet = sheet === x ? null : x; if (!open) { open = true; set('dc-hotbar', 'open'); } render(); const t = el.querySelector('.hb-text'); if (t) t.focus(); };
    function keep() { const t = el.querySelector('.hb-text'); if (t && draft[sheet] != null) draft[sheet] = t.value; const u = el.querySelector('.hb-uses'); if (u) draft.uses = u.value; const ti = el.querySelector('.hb-title'); if (ti) draft.title = ti.value; }
    const click = id => { const b = document.getElementById(id); if (b) b.click(); };
    function flip() { if (!choice()) { sheet = 'ask'; render(); return; } set('dc-star', isPublic() ? 'private' : 'public'); say(isPublic() ? '⭐ From here, what you make becomes a public star: its hash joins the class star.' : '🔒 From here, what you make stays a private star, in this browser only.', 4600); }
    const foot = () => `<p class="hb-foot">${!choice() ? 'You will be asked once: a public star or a private one.' : isPublic() ? '⭐ Public star: its hash joins the class star.' : '🔒 Private star: it stays in this browser. Nothing is sent.'}</p>`;

    function card() {
      const head = (t) => `<h4>${t} <button data-x aria-label="Close">×</button></h4>`;
      if (sheet === 'proverb') { const ch = chapterNow();
        return head('🪶 A proverb') + `<p>Twelve words or fewer that carry what the chapter taught you.</p>
          <select class="hb-ch" aria-label="Which chapter"><option value="">Which chapter is it for? (optional)</option>${CH.map((c, i) => `<option value="${i + 1}"${ch === i + 1 ? ' selected' : ''}>${i + 1} · ${c}</option>`).join('')}</select>
          <textarea class="hb-text" maxlength="160" placeholder="Don't panic; …">${esc(draft.proverb)}</textarea>
          <label class="ck"><input type="checkbox" class="hb-fm"> Offer it to the gate desk: the facilitators may read it to the room</label>
          <div class="hb-row"><button class="hb-go">Make it a star</button><button class="hb-x" data-x>cancel</button><span class="hb-cnt"></span></div>` + foot(); }
      if (sheet === 'promise') return head('🤝 A promise') + `<p>Something you will do, or will not do, with what this group shares. Only its hash ever leaves this browser.</p>
          <textarea class="hb-text" maxlength="400" placeholder="I promise to…">${esc(draft.promise)}</textarea>
          <div class="hb-row"><button class="hb-go">Make it a star</button><button class="hb-x" data-x>cancel</button></div>` + foot();
      if (sheet === 'poem') return head('✎ A poem') + `<p>Made from proverbs: your own seven, or other people's by their star numbers.</p>
          <input type="text" class="hb-title" maxlength="40" placeholder="Its title (optional)" value="${esc(draft.title)}">
          <input type="text" class="hb-uses" maxlength="200" placeholder="Proverb stars used: 12 15 31" value="${esc(draft.uses)}">
          <textarea class="hb-text" maxlength="1500" style="min-height:150px" placeholder="Your poem: as many lines as it needs">${esc(draft.poem)}</textarea>
          <label class="ck"><input type="checkbox" class="hb-fm"> Offer it to the gate desk: the facilitators may read it to the room</label>
          <div class="hb-row"><button class="hb-go">Make it a star</button><button class="hb-x" data-x>cancel</button><a class="hb-x" href="/towel/">my proverbs and their numbers →</a></div>` + foot();
      if (sheet === 'voice') return head('🎙 A voice note') + `<p>Up to ${MAX_SECS} seconds. It is sealed on this device and stays on it; only you can play it back, on your towel. As a public star, only its proof is sent, and only once your terms allow recording.</p>
          <div class="hb-row">${rec.on ? `<button class="hb-go hb-stop">■ stop · ${rec.secs} s</button>` : '<button class="hb-go hb-rec">● record</button>'}<button class="hb-x" data-x>cancel</button><a class="hb-x" href="/ceremony/#terms">my terms →</a></div>` + foot();
      if (sheet === 'ask') return head('Public or private?') + `<p><b>⭐ A public star.</b> Its hash joins the class star, so you can later show it was yours and others can vouch for it. A proverb or poem's text also goes to the gate desk to be read.</p><p><b>🔒 A private star.</b> It stays in this browser. Nothing is sent, and you can make it public later.</p>
          <div class="hb-row"><button class="hb-go" data-pick="public">⭐ Public</button><button class="hb-go alt" data-pick="private">🔒 Private</button></div><p class="hb-foot">You can flip this at any time with the switch on the bar.</p>`;
      if (sheet === 'keys') { const h = held();
        return head('Yours to drive') + `<div class="hb-keys">
          ${deck ? `<div class="hd">Move through the guide</div><button data-do="b-next"><kbd>→</kbd>Next scene</button><button data-do="b-prev"><kbd>←</kbd>Back</button><button data-do="b-notes"><kbd>R</kbd>Read more about this scene</button><button data-do="b-ov"><kbd>O</kbd>See every scene</button><button data-do="b-fs"><kbd>F</kbd>Fullscreen</button>` : ''}
          <div class="hd">Add to the guide, from any page</div><button data-task="thumb"><kbd>${deck ? 'T' : '👍'}</kbd>Thumbs up: I was here</button><button data-task="proverb"><kbd>${deck ? 'P' : '🪶'}</kbd>Write a proverb for this chapter</button><button data-task="promise"><kbd>${deck ? 'I' : '🤝'}</kbd>Make a promise</button><button data-task="voice"><kbd>${deck ? 'V' : '🎙'}</kbd>Leave a voice note</button><button data-task="poem"><kbd>${deck ? 'M' : '✎'}</kbd>Make a poem from proverbs</button>
          <div class="hd">Public or private</div><button data-flip><kbd>${isPublic() ? '⭐' : '🔒'}</kbd>${!choice() ? 'Choose: public or private stars' : isPublic() ? 'Public stars: tap to keep the next ones private' : 'Private stars: tap to make the next ones public'}</button>${h.length ? `<button data-release><kbd>${h.length}</kbd>private star${h.length === 1 ? '' : 's'} kept here: make ${h.length === 1 ? 'it' : 'them'} public</button>` : ''}
          <div class="hd">What is yours</div><a href="/towel/"><kbd>🧣</kbd>My towel: my stars, proverbs and their numbers</a><a href="/chain/"><kbd>✦</kbd>The class star: tap a proverb to vouch for it</a><a href="/evidence/"><kbd>✓</kbd>Check my proof</a><a href="/references/"><kbd>§</kbd>References, set out as a paper</a><a href="/ceremony/"><kbd>🗝</kbd>Make my key, set my terms</a>${deck ? '' : '<a href="/guide/"><kbd>▶</kbd>The guide</a>'}</div>`; }
      return '';
    }
    function render() {
      const c = card(), n = mine(), h = held().length, pub = isPublic(), T = (task, e, label, key) => `<button class="hb-t${sheet === task ? ' on' : ''}" data-task="${task}" title="${label}${deck && key ? ' (' + key + ')' : ''}" aria-label="${label}">${e}</button>`;
      el.innerHTML = (c ? `<div class="hb-card" role="dialog">${c}</div>` : '') + (toast ? `<div class="hb-toast" role="status">${esc(toast)}</div>` : '')
        + (open ? `<div class="hb-bar" role="toolbar" aria-label="Trust tasks"><button class="hb-n${sheet === 'keys' ? ' on' : ''}" data-s="keys" title="Everything you can do here, and the keys for it">★ ${n}${h ? ' · 🔒 ' + h : ''}</button><span class="hb-sep"></span>
            ${T('thumb', '👍', 'Thumbs up: I was here', 'T')}${T('proverb', '🪶', 'Write a proverb', 'P')}${T('promise', '🤝', 'Make a promise', 'I')}${T('voice', '🎙', 'Leave a voice note', 'V')}${T('poem', '✎', 'Make a poem from proverbs', 'M')}
            <span class="hb-sep"></span><button class="hb-sw${pub ? ' on' : ''}" data-flip role="switch" aria-checked="${pub}" title="${!choice() ? 'Choose: public or private stars' : pub ? 'Public stars: each one joins the class star as a hash. Tap to keep the next ones private.' : 'Private stars: each one stays in this browser. Tap to make the next ones public.'}"><i></i>${pub ? '⭐' : '🔒'} <span>${!choice() ? 'choose' : pub ? 'public' : 'private'}</span></button>
            <span class="hb-sep"></span><a class="hb-t" href="/chain/" title="The class star" aria-label="The class star">✦</a><a class="hb-t" href="/towel/" title="My towel: my stars and proverbs" aria-label="My towel">🧣</a>
            <button class="hb-t" data-fold title="Fold the bar" aria-label="Fold the bar" style="font-size:13px;opacity:.7">▾</button></div>`
          : `<button class="hb-pill" data-unfold aria-label="Open the trust tasks">★ ${n} · ${pub ? '⭐' : '🔒'} 🪶 <span style="opacity:.7">▴</span></button>`);
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { if (rec.on && rec.media) rec.media.stop(); keep(); sheet = null; pending = null; render(); });
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => toggle(b.dataset.s));
      el.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { const t = b.dataset.task; if (t === 'thumb') thumb(); else toggle(t); });
      el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => click(b.dataset.do));
      el.querySelectorAll('[data-flip]').forEach(b => b.onclick = flip);
      el.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { set('dc-star', b.dataset.pick); sheet = null; const it = pending; pending = null; if (it) make(it); else say(isPublic() ? '⭐ Public stars from here.' : '🔒 Private stars from here.'); });
      const rl = el.querySelector('[data-release]'); if (rl) rl.onclick = () => { sheet = null; release(); };
      const f = el.querySelector('[data-fold]'); if (f) f.onclick = () => { keep(); open = false; sheet = null; set('dc-hotbar', 'folded'); render(); };
      const u = el.querySelector('[data-unfold]'); if (u) u.onclick = () => { open = true; set('dc-hotbar', 'open'); render(); };
      const go = el.querySelector('.hb-go:not([data-pick]):not(.hb-rec):not(.hb-stop)'); if (go) go.onclick = () => send(sheet);
      const rb = el.querySelector('.hb-rec'); if (rb) rb.onclick = recStart; const sb = el.querySelector('.hb-stop'); if (sb) sb.onclick = () => rec.media && rec.media.stop();
      const t = el.querySelector('.hb-text'), cnt = el.querySelector('.hb-cnt');
      if (t && cnt) { const upd = () => { const w = words(t.value); cnt.textContent = w + (w === 1 ? ' word' : ' words'); cnt.classList.toggle('over', w > 12); }; t.addEventListener('input', upd); upd(); }
      el.querySelectorAll('textarea,input,select').forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { keep(); sheet = null; render(); } }));
    }
    // in the guide the trust tasks have keys of their own, beside the ones that move the scenes
    if (deck) addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
      if (k === 't') thumb(); else if (k === 'p') { e.preventDefault(); toggle('proverb'); } else if (k === 'i') { e.preventDefault(); toggle('promise'); } else if (k === 'v') { e.preventDefault(); toggle('voice'); } else if (k === 'm') { e.preventDefault(); toggle('poem'); }
      else if (k === 'k' || k === '?') toggle('keys'); else if (k === 'escape' && sheet) { keep(); sheet = null; pending = null; render(); } });
    // in the guide the bar sits in the middle of the stage's own foot and grows and shrinks with the stage, so it reads as
    // part of the guide; the star and record links it replaces there are hidden. On a phone it docks at the bottom as elsewhere.
    function fit() { if (!deck) return; const reader = document.body.classList.contains('reader'); el.classList.toggle('deck', !reader); document.body.classList.toggle('hb-deck', !reader);
      if (reader) { el.style.zoom = ''; el.style.bottom = ''; return; }
      const k = Math.min(document.documentElement.clientWidth / 1600, innerHeight / 900); el.style.zoom = k; el.style.bottom = (((innerHeight - 900 * k) / 2) / k + 1) + 'px'; }
    if (deck) { addEventListener('resize', () => setTimeout(fit, 0)); setTimeout(fit, 0); setTimeout(fit, 400); }
    render();
  });
})();
