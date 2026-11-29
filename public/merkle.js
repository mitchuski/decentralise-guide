// The class root, in the browser: the same rule the node runs (src/worker.js), so a root or a proof can be checked
// here without trusting the node that sent it.
//   leaf = sha256("leaf|" + linkHash)      node = sha256("node|" + left + "|" + right)
//   a node with no partner moves up unchanged (it is never paired with itself)
(function () {
  const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  async function levels(hashes) {
    let level = []; for (const h of hashes) level.push(await hex('leaf|' + h));
    const out = [level];
    while (level.length > 1) { const next = []; for (let i = 0; i < level.length; i += 2) next.push(i + 1 < level.length ? await hex('node|' + level[i] + '|' + level[i + 1]) : level[i]); level = next; out.push(level); }
    return out;
  }
  const root = async hashes => { const l = await levels(hashes); return l[l.length - 1][0]; };
  function proof(lv, i) { const path = []; for (let d = 0; d < lv.length - 1; d++) { const L = lv[d], sib = i ^ 1; if (sib < L.length) path.push({ side: i % 2 ? 'L' : 'R', hash: L[sib] }); i >>= 1; } return path; }
  // walk a proof from one link hash up to a root
  async function climb(linkHash, path) { let h = await hex('leaf|' + linkHash); for (const s of path) h = s.side === 'L' ? await hex('node|' + s.hash + '|' + h) : await hex('node|' + h + '|' + s.hash); return h; }
  const verify = async (linkHash, path, expectedRoot) => (await climb(linkHash, path)) === expectedRoot;
  window.Merkle = { hex, levels, root, proof, climb, verify };
})();
