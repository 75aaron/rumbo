// Códigos QR (ISO 18004): modo byte y corrección baja, versiones 1 a 40. Devuelve la cuadrícula de módulos.
const EC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
const BL = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25]
const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11d; z ^= (y >>> i & 1) * x } return z }
function gen(n) { const r = Array(n).fill(0); r[n - 1] = 1; let a = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = mul(r[j], a); if (j + 1 < n) r[j] ^= r[j + 1] } a = mul(a, 2) } return r }
function resto(d, g) { const r = g.map(() => 0); for (const b of d) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => r[i] ^= mul(c, f)) } return r }
const crudos = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36 } return r }
const caben = v => Math.floor(crudos(v) / 8) - EC[v] * BL[v]
function guias(v) { if (v === 1) return []; const n = Math.floor(v / 7) + 2, s = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (let p = v * 4 + 10; r.length < n; p -= s) r.splice(1, 0, p); return r }
export function qr(texto) {
  const d = [...new TextEncoder().encode(texto)]; let v = 1; while (v <= 40 && 4 + (v < 10 ? 8 : 16) + d.length * 8 > caben(v) * 8) v++; if (v > 40) return null
  const bits = [], mete = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1) }, cap = caben(v) * 8
  mete(4, 4); mete(d.length, v < 10 ? 8 : 16); d.forEach(b => mete(b, 8)); mete(0, Math.min(4, cap - bits.length)); mete(0, (8 - bits.length % 8) % 8); for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) mete(p, 8)
  const by = []; for (let i = 0; i < bits.length; i += 8) by.push(parseInt(bits.slice(i, i + 8).join(''), 2))
  // bloques con su corrección, entrelazados
  const nb = BL[v], ec = EC[v], tot = Math.floor(crudos(v) / 8), cortos = nb - tot % nb, largo = Math.floor(tot / nb), g = gen(ec), B = []
  for (let i = 0, k = 0; i < nb; i++) { const x = by.slice(k, k + largo - ec + (i < cortos ? 0 : 1)); k += x.length; const e = resto(x, g); if (i < cortos) x.push(0); B.push(x.concat(e)) }
  const w = []; for (let i = 0; i < B[0].length; i++) B.forEach((b, j) => { if (i !== largo - ec || j >= cortos) w.push(b[i]) })
  const n = v * 4 + 17, M = Array.from({ length: n }, () => Array(n).fill(0)), F = Array.from({ length: n }, () => Array(n).fill(0)), pon = (x, y, o) => { M[y][x] = o ? 1 : 0; F[y][x] = 1 }
  for (let i = 0; i < n; i++) { pon(6, i, i % 2 === 0); pon(i, 6, i % 2 === 0) }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const e = Math.max(Math.abs(a), Math.abs(b)), x = cx + b, y = cy + a; if (x >= 0 && x < n && y >= 0 && y < n) pon(x, y, e !== 2 && e !== 4) }
  const G = guias(v), u = G.length - 1; G.forEach((x, i) => G.forEach((y, j) => { if (i === 0 && j === 0 || i === 0 && j === u || i === u && j === 0) return; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) pon(x + b, y + a, Math.max(Math.abs(a), Math.abs(b)) !== 1) }))
  const formato = m => { const q = 1 << 3 | m; let r = q; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (q << 10 | r) ^ 0x5412, t = i => b >>> i & 1
    for (let i = 0; i <= 5; i++) pon(8, i, t(i)); pon(8, 7, t(6)); pon(8, 8, t(7)); pon(7, 8, t(8)); for (let i = 9; i < 15; i++) pon(14 - i, 8, t(i)); for (let i = 0; i < 8; i++) pon(n - 1 - i, 8, t(i)); for (let i = 8; i < 15; i++) pon(8, n - 15 + i, t(i)); pon(8, n - 8, 1) }
  formato(0)
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const x = n - 11 + i % 3, y = Math.floor(i / 3); pon(x, y, b >>> i & 1); pon(y, x, b >>> i & 1) } }
  let i = 0; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let z = 0; z < n; z++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? n - 1 - z : z; if (!F[y][x] && i < w.length * 8) { M[y][x] = w[i >>> 3] >>> 7 - (i & 7) & 1; i++ } } }
  const K = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2]
  const gira = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && K[k](x, y) === 0) M[y][x] ^= 1 }
  const pena = () => { let p = 0, s = 0; for (const T of [M, M[0].map((_, x) => M.map(f => f[x]))]) for (const f of T) { let c = 1; for (let x = 1; x < n; x++) { if (f[x] === f[x - 1]) { c++; if (c === 5) p += 3; else if (c > 5) p++ } else c = 1 } const t = f.join(''); for (const z of ['10111010000', '00001011101']) for (let q = t.indexOf(z); q >= 0; q = t.indexOf(z, q + 1)) p += 40 }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) if (M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3; for (const f of M) for (const x of f) s += x; return p + Math.floor(Math.abs(s * 20 - n * n * 10) / (n * n)) * 10 }
  let mejor = 0, min = Infinity; for (let k = 0; k < 8; k++) { gira(k); formato(k); const p = pena(); if (p < min) { min = p; mejor = k } gira(k) } gira(mejor); formato(mejor); return M
}
/** El QR como trazo de SVG, con su margen blanco de 4 módulos. */
export const trazo = M => ({ l: M.length + 8, d: M.flatMap((f, y) => f.map((o, x) => o ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('') })
