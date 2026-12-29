// Which names to write on the map and where: along the street, the bigger street first, none over another.
export class Names {
  constructor(W, hoods = []) {
    this.W = W; this.hoods = hoods; this.box = new Float32Array(W.n * 4); this.by = new Map(); const X = W.xy;
    for (let e = 0; e < W.n; e++) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let j = W.at[e]; j < W.at[e + 1]; j++) { const x = X[j * 2], z = X[j * 2 + 1]; if (x < a) a = x; if (x > c) c = x; if (z < b) b = z; if (z > d) d = z; } this.box.set([a, b, c, d], e * 4); const n = W.name[e]; if (n) this.by.has(n) ? this.by.get(n).push(e) : this.by.set(n, [e]); }
  }
  /** Whether a street of this name runs within t metres of x, z. */
  runs(E, x, z, t) { const W = this.W, X = W.xy, B = this.box; for (const e of E) { const o = e * 4; if (x < B[o] - t || x > B[o + 2] + t || z < B[o + 1] - t || z > B[o + 3] + t) continue; for (let j = W.at[e]; j < W.at[e + 1] - 1; j++) { const ax = X[j * 2], az = X[j * 2 + 1], dx = X[j * 2 + 2] - ax, dz = X[j * 2 + 3] - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(ax + dx * u - x, az + dz * u - z) < t) return true; } } return false; }
  /** box in metres, k device pixels to the metre, most: how many, big: only ranks up to this. Gives { text, x, z, turn, size, area }; size in CSS pixels. */
  choose([a, b, c, d], k, dpr, most = 60, big = 9) {
    const W = this.W, css = k / dpr, R = [], taken = [], free = (x, z, turn, w, h) => { const n = Math.max(1, Math.ceil(w / h / 1.4)), P = []; for (let i = 0; i < n; i++) { const s = ((i + .5) / n - .5) * w; P.push([x * css + Math.cos(turn) * s, z * css + Math.sin(turn) * s, h * .8]); } for (const p of P) for (const q of taken) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] + q[2]) return false; taken.push(...P); return true; };
    if (css < .3) for (const [x, z, text] of this.hoods) { if (x < a || x > c || z < b || z > d || css < .1 && text.length > 24) continue; const size = css < .06 ? 11 : css < .1 ? 12 : 14; if (free(x, z, 0, text.length * size * .62, size * 1.5)) R.push({ text: text.toUpperCase(), x, z, turn: 0, size, area: true }); }
    const top = Math.min(big, css < .05 ? -1 : css < .1 ? 1 : css < .2 ? 2 : css < .45 ? 3 : css < .8 ? 5 : 9), C = []; if (top < 0) return R;
    for (let e = 0; e < W.n; e++) { const o = e * 4, B = this.box; if (!W.name[e] || W.rank[e] > top || B[o] > c || B[o + 2] < a || B[o + 1] > d || B[o + 3] < b) continue; C.push(e); } const mx = (a + c) / 2, mz = (b + d) / 2, o = {}, p = {}; const mid = e => { W.point(e, W.len[e] / 2, o); return Math.hypot(o.x - mx, o.z - mz); }, score = new Map(C.map(e => [e, W.rank[e] * 400 / Math.max(css, .1) - Math.min(W.len[e], 160) * 1.5 + mid(e) * .5])); C.sort((e, f) => score.get(e) - score.get(f));
    const said = new Map(); for (const e of C) {
      if (R.length >= most) break; const n = W.name[e]; W.point(e, W.len[e] / 2, o); const { x, z } = o; if (x < a || x > c || z < b || z > d || said.get(n)?.some(q => Math.hypot(q[0] - x, q[1] - z) * css < 520)) continue; const r = W.rank[e], size = r <= 1 ? 13 : r <= 3 ? 12 : 11, text = short(W.names[n - 1]), w = text.length * size * .53; W.point(e, W.len[e] / 2 - Math.min(W.len[e] / 2, 12), o); W.point(e, W.len[e] / 2 + Math.min(W.len[e] / 2, 12), p); let turn = Math.atan2(p.z - o.z, p.x - o.x); const h = w / 2 / css, E = this.by.get(n), t = Math.max(3, 4 / css), ux = Math.cos(turn), uz = Math.sin(turn); if (!this.runs(E, x + ux * h, z + uz * h, t) || !this.runs(E, x - ux * h, z - uz * h, t)) continue;
      if (turn > Math.PI / 2 || turn <= -Math.PI / 2) turn += turn > 0 ? -Math.PI : Math.PI; if (!free(x, z, turn, w, size * 1.25)) continue; said.has(n) ? said.get(n).push([x, z]) : said.set(n, [[x, z]]); R.push({ text, x, z, turn, size, big: r <= 1 });
    } return R;
  }
}
/** As on the city's own maps: C. de Mallorca, Av. Diagonal. */
export const short = s => s.replace(/^Carrer /, 'C. ').replace(/^Avinguda /, 'Av. ').replace(/^Passeig /, 'Pg. ').replace(/^Plaça /, 'Pl. ').replace(/^Passatge /, 'Ptge. ').replace(/^Travessera /, 'Trav. ').replace(/ \((lateral|calçada)[^)]*\)$/, '');
