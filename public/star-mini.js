// The class star, small: the same star as /chain/ (two tetrahedra, the 64 states, a glass shell), with every link on
// the class chain placed where its own hash puts it. Mount with <canvas data-star></canvas>; it draws only while visible.
// Options (attributes): data-star="dark|light" (ink colours for a cream page), data-count="#id" (an element to fill with the count).
(function () {
  const bits = (hx, from, n) => { let v = 0; for (let i = 0; i < n; i++) { const c = parseInt(hx[(from + i) >> 2], 16), b = (c >> (3 - ((from + i) & 3))) & 1; v = v * 2 + b; } return v; };
  const CV = b => [(b & 1) ? 1 : -1, (b & 2) ? 1 : -1, (b & 4) ? 1 : -1], par = h => (h ^ (h >> 1) ^ (h >> 2)) & 1;
  const xyz = hx => { const Hh = CV(bits(hx, 0, 3)), Sv = CV(bits(hx, 3, 3)), j = [bits(hx, 6, 3), bits(hx, 9, 3), bits(hx, 12, 3)]; return [0, 1, 2].map(i => Hh[i] + Sv[i] * .3 + (j[i] - 3.5) * .02); };
  const STELLA = [[0, 3], [0, 5], [0, 6], [3, 5], [3, 6], [5, 6], [1, 2], [1, 4], [1, 7], [2, 4], [2, 7], [4, 7]];
  const STATES = []; for (let h = 0; h < 8; h++) for (let k = 0; k < 8; k++) { const Hh = CV(h), Sv = CV(k); STATES.push([0, 1, 2].map(i => Hh[i] + Sv[i] * .3)); }
  const COLOR = { prep: '142,164,255', thumb: '246,241,230', witness: '255,160,90', proverb: '142,164,255', poem: '196,150,255', guide: '31,75,255', voice: '120,220,190', share: '120,220,190', terms: '120,220,190', note: '255,214,120', genesis: '255,214,120', claim: '232,200,115' };
  let links = [], mine = new Set(), loaded = false; const born = new Map(), subs = [];
  async function poll() { try { const base = (window.DP && DP.api) || '', r = await fetch(base + '/api/chain?since=' + links.length, { cache: 'no-store' }); if (!r.ok) return; const d = await r.json();
      d.links.forEach(l => { links.push(l); if (loaded) born.set(l.hash, performance.now()); }); loaded = true; mine = new Set(window.DP ? DP.mine() : []); subs.forEach(f => f(links)); } catch (e) {} }
  function mount(cv) {
    const g = cv.getContext('2d'), light = cv.dataset.star === 'light'; let W = 0, H = 0, D = 1, yaw = .6, vis = true, drag = null, vy = .0022;
    const ink = light ? '13,13,15' : '246,241,230';
    const size = () => { D = Math.min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = cv.width = Math.max(10, r.width * D); H = cv.height = Math.max(10, r.height * D); };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(cv);
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag != null) { yaw += (e.clientX - drag) * .008; drag = e.clientX; } }); cv.addEventListener('pointerup', () => drag = null);
    const FACES = [[0, 3, 5], [0, 3, 6], [0, 5, 6], [3, 5, 6], [1, 2, 4], [1, 2, 7], [1, 4, 7], [2, 4, 7]];
    function frame(now) { requestAnimationFrame(frame); if (!vis || cv.offsetParent === null) return;
      const t = now / 1000, cy = Math.cos(yaw), sy = Math.sin(yaw), S = Math.min(W, H) * .27, pitch = -.42 + .16 * Math.sin(t * .35), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const proj = p => { const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy, y = p[1] * cp - z0 * sp, z = p[1] * sp + z0 * cp, sc = S / (1 + z * .12); return { x: W / 2 + x * sc, y: H / 2 + y * sc, z }; };
      g.clearRect(0, 0, W, H);
      const R = Math.min(W, H) * (.455 + .004 * Math.sin(t * .6)), sh = g.createRadialGradient(W / 2 - R * .32, H / 2 - R * .38, R * .05, W / 2, H / 2, R);
      sh.addColorStop(0, light ? 'rgba(31,75,255,.10)' : 'rgba(190,205,255,.10)'); sh.addColorStop(.72, 'rgba(61,99,255,.03)'); sh.addColorStop(.97, light ? 'rgba(31,75,255,.16)' : 'rgba(142,164,255,.2)'); sh.addColorStop(1, 'rgba(142,164,255,0)');
      g.fillStyle = sh; g.beginPath(); g.arc(W / 2, H / 2, R, 0, 6.283); g.fill();
      g.strokeStyle = `rgba(${ink},.2)`; g.lineWidth = D; g.beginPath(); g.arc(W / 2, H / 2, R, 0, 6.283); g.stroke();
      g.strokeStyle = `rgba(${ink},.3)`; g.lineWidth = 2 * D; g.beginPath(); g.arc(W / 2, H / 2, R * .93, -2.5, -1.9); g.stroke();
      // the faces, far ones first: two solids passing through each other, not a flat figure
      FACES.map(f => { const q = f.map(i => proj(CV(i))); return { q, z: (q[0].z + q[1].z + q[2].z) / 3, odd: par(f[0]) }; }).sort((a, b) => b.z - a.z).forEach(({ q, z, odd }) => { const near = Math.max(0, Math.min(1, .5 - z * .5));
        g.fillStyle = odd ? `rgba(${ink},${.03 + .07 * near})` : `rgba(31,75,255,${.06 + .16 * near})`; g.beginPath(); g.moveTo(q[0].x, q[0].y); g.lineTo(q[1].x, q[1].y); g.lineTo(q[2].x, q[2].y); g.closePath(); g.fill(); });
      g.lineWidth = 1.3 * D; for (const [u, v] of STELLA) { const a = proj(CV(u)), b = proj(CV(v)); g.strokeStyle = par(u) ? `rgba(${ink},.4)` : 'rgba(31,75,255,.75)'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      STATES.forEach(p => { const q = proj(p); g.fillStyle = light ? 'rgba(31,75,255,.3)' : 'rgba(142,164,255,.28)'; g.fillRect(q.x - D, q.y - D, 2 * D, 2 * D); });
      const Q = links.map(l => proj(l.p || (l.p = xyz(l.hash))));
      g.lineWidth = .8 * D; g.strokeStyle = 'rgba(31,75,255,.22)'; g.beginPath(); for (let i = 1; i < Q.length; i++) { g.moveTo(Q[i - 1].x, Q[i - 1].y); g.lineTo(Q[i].x, Q[i].y); } g.stroke();
      links.map((l, i) => i).sort((a, b) => Q[b].z - Q[a].z).forEach(i => { const l = links[i], q = Q[i], c = light && (l.kind === 'thumb') ? '13,13,15' : COLOR[l.kind] || '246,241,230', fresh = Math.max(0, 1 - (now - (born.get(l.hash) || -1e9)) / 4000), r = (l.kind === 'genesis' ? 6.5 : 4) * D * (1 + 1.6 * fresh) / (1 + q.z * .18);
        const gl = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 3.6); gl.addColorStop(0, `rgba(${c},${.3 + .4 * fresh})`); gl.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gl; g.beginPath(); g.arc(q.x, q.y, r * 3.6, 0, 6.283); g.fill();
        g.fillStyle = `rgb(${c})`; g.beginPath(); g.arc(q.x, q.y, r, 0, 6.283); g.fill();
        if (light) { g.strokeStyle = 'rgba(13,13,15,.55)'; g.lineWidth = D; g.stroke(); }
        if (mine.has(l.hash)) { g.strokeStyle = light ? '#1F4BFF' : '#fff'; g.lineWidth = 1.4 * D; g.beginPath(); g.arc(q.x, q.y, r + 4 * D + 1.5 * D * Math.sin(t * 3), 0, 6.283); g.stroke(); } });
      if (drag == null) yaw += vy; }
    requestAnimationFrame(frame);
  }
  const start = () => { document.querySelectorAll('canvas[data-star]').forEach(c => { if (!c._star) { c._star = 1; mount(c); } }); };
  window.StarMini = { start, onLinks: f => { subs.push(f); if (loaded) f(links); }, links: () => links };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
  poll(); setInterval(poll, 6000);
})();
