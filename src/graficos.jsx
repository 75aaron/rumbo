// Gráficos en SVG. Cada uno tiene detalle al tocar y, donde hay series, su tabla.
import { useRef, useState, useEffect } from 'preact/hooks'
import { num, media } from './calculo.js'
import { dif, suma, minutos, diaCorto, mesCorto, L } from './fecha.js'

export function Anillo({ p, t = 56, g = 5, c = 'acento', children, et }) {
  const r = (t - g) / 2, l = 2 * Math.PI * r
  return <div class="anillo" style={{ width: t + 'px', height: t + 'px' }} role={et ? 'img' : undefined} aria-label={et}><svg width={t} height={t} viewBox={`0 0 ${t} ${t}`} aria-hidden="true"><circle cx={t / 2} cy={t / 2} r={r} fill="none" stroke={`color-mix(in srgb, var(--${c}) 16%, transparent)`} stroke-width={g} />{p > 0 && <circle class="avance" cx={t / 2} cy={t / 2} r={r} fill="none" stroke={`var(--${c})`} stroke-width={g} stroke-linecap="round" stroke-dasharray={`${Math.max(.01, Math.min(1, p)) * l} ${l}`} transform={`rotate(-90 ${t / 2} ${t / 2})`} />}</svg><div>{children}</div></div>
}

const pt = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)], n2 = x => x.toFixed(2)
/** El día como arco: cada bloque en el color de su ámbito. Lo vivido se enciende, lo que queda espera apagado, y el punto blanco es ahora. */
export function ArcoDia({ bloques, min, total, sub }) {
  const W = 340, G = 17, R = 150, cx = W / 2, cy = R + 14, H = cy + 30, ini = Math.min(450, ...bloques.map(b => minutos(b.a))), fin = Math.max(1410, ...bloques.map(b => minutos(b.b) || 1440)), ang = m => Math.PI * (1 + Math.max(0, Math.min(1, (m - ini) / (fin - ini)))), o = (G / 2 + 1.5) / R
  const arco = (a, b) => { const [x, y] = pt(cx, cy, R, a), [u, v] = pt(cx, cy, R, b); return `M${n2(x)} ${n2(y)}A${R} ${R} 0 0 1 ${n2(u)} ${n2(v)}` }, hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, dentro = min > ini && min < fin, [sx, sy] = pt(cx, cy, R, ang(min))
  // los extremos redondeados sobresalen medio grosor: se descuenta para que los bloques no se pisen
  const tramo = (m, n) => { const a = ang(m) + o, b = ang(n) - o; return b > a + .001 ? arco(a, b) : arco((a + b) / 2 - .001, (a + b) / 2 + .001) }
  return <div class="arco"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Llevas ${total} puntos de 100`}>
    <g fill="none" stroke-width={G} stroke-linecap="round"><path d={arco(Math.PI, 2 * Math.PI)} stroke="var(--hueco)" />{!bloques.length && min > ini && <path d={arco(Math.PI, ang(min))} stroke="var(--tinta)" />}
      {bloques.filter(b => b.z && (minutos(b.b) || 1440) - minutos(b.a) >= 15).map(b => { const a = minutos(b.a), z = minutos(b.b) || 1440; return <><path d={tramo(a, z)} stroke={`color-mix(in srgb, var(--${b.z}) ${z <= min ? 100 : 34}%, var(--heroe))`} />{a < min && z > min && min - a > 12 && <path d={tramo(a, Math.max(a + 1, min))} stroke={`var(--${b.z})`} />}</> })}</g>
    {dentro && <><circle cx={sx} cy={sy} r="14" fill="var(--heroe)" /><circle cx={sx} cy={sy} r="9.5" fill="var(--tinta)" /></>}
    <text x={cx - R} y={H - 4} text-anchor="middle">{hora(ini)}</text><text x={cx + R} y={H - 4} text-anchor="middle">{hora(fin)}</text>
  </svg><div class="arco-c"><strong>{total}</strong><span>{sub}</span></div></div>
}

/** Rueda de la vida: un pétalo por ámbito, tan largo como su porcentaje. En el centro, la media. */
export function Rueda({ a, elige, ve }) {
  const T = 280, c = T / 2, R0 = 47, R = 134, n = a.length, paso = 2 * Math.PI / n, J = 12, h = 4.5, m = media(a.map(x => x.p).filter(x => x != null))
  // esquinas redondas: el contorno, del mismo color, añade J/2 por cada lado y se descuenta aquí
  const petalo = (i, r) => { const e = J / 2 + h / 2, r0 = R0 + J / 2, r1 = Math.max(r0 + .5, r - J / 2), g = Math.asin(Math.min(.9, e / r1)), g0 = Math.asin(Math.min(.9, e / r0)), x = -Math.PI / 2 + i * paso, y = x + paso, [p, q, s, t] = [pt(c, c, r0, x + g0), pt(c, c, r1, x + g), pt(c, c, r1, y - g), pt(c, c, r0, y - g0)]; return `M${p.map(n2)}L${q.map(n2)}A${n2(r1)} ${n2(r1)} 0 0 1 ${s.map(n2)}L${t.map(n2)}A${r0} ${r0} 0 0 0 ${p.map(n2)}Z` }
  const pieza = (i, r, k) => <path d={petalo(i, r)} fill={k} stroke={k} stroke-width={J} stroke-linejoin="round" />
  return <svg class="rueda" viewBox={`0 0 ${T} ${T}`} role="img" aria-label={'Equilibrio: ' + a.map(x => `${x.t} ${x.p == null ? 'sin datos' : Math.round(x.p * 100) + ' %'}`).join(', ')}>
    {a.map((x, i) => <g class={elige && elige !== x.id ? 'apagado' : ''} onClick={() => ve?.(x.id)}>{pieza(i, R, `color-mix(in oklab, var(--${x.id}) 16%, var(--tarjeta))`)}{x.p != null && pieza(i, R0 + J + 2 + (R - R0 - J - 2) * x.p, `var(--${x.id})`)}</g>)}
    <text x={c} y={c + 12} text-anchor="middle">{m == null ? '—' : Math.round(m * 100)}</text>
  </svg>
}

const limpio = (a, b, n = 4) => { const d = (b - a || 1) / n, p = 10 ** Math.floor(Math.log10(d)), k = [1, 2, 2.5, 5, 10].find(x => x * p >= d) * p, r = []; for (let x = Math.ceil(a / k - 1e-9) * k; x <= b + k * 1e-6; x += k) r.push(+x.toFixed(6)); return r }
const useAnchura = () => { const r = useRef(), [w, p] = useState(340); useEffect(() => { const o = new ResizeObserver(([e]) => p(Math.max(240, Math.round(e.contentRect.width)))); o.observe(r.current); return () => o.disconnect() }, []); return [r, w] }
export const Tabla = ({ cab, filas }) => <details class="tabla"><summary>Ver los datos</summary><div><table><thead><tr>{cab.map(c => <th>{c}</th>)}</tr></thead><tbody>{filas.map(f => <tr>{f.map(c => <td>{c}</td>)}</tr>)}</tbody></table></div></details>

/** Línea de datos frente al ritmo previsto. d: [{f, v}] ordenado; meta(f): lo que tocaría ese día. */
export function Linea({ d, c = 'acento', meta, desde, hasta, uni = '', dec = 1, et, refe, tabla = true, alto = 190, cero }) {
  const [ref, W] = useAnchura(), [i, pi] = useState(null), H = alto, m = { a: 12, b: 24, i: 40, d: 14 }
  const ini = desde ?? d[0]?.f, fin = hasta ?? d.at(-1)?.f; if (!ini) return null
  const total = Math.max(1, dif(ini, fin)), M = meta ? Array.from({ length: 25 }, (_, k) => { const f = suma(ini, Math.round(total * k / 24)); return { f, v: meta(f) } }) : []
  const vs = [...d.map(x => x.v), ...M.map(x => x.v), ...(refe != null ? [refe] : [])], lo = Math.min(...vs, ...(cero ? [0] : [])), hi = Math.max(...vs), g = (hi - lo || Math.abs(hi) || 1) * .08, y0 = lo - (cero && lo === 0 ? 0 : g), y1 = hi + g
  const X = f => m.i + (W - m.i - m.d) * dif(ini, f) / total, Y = v => H - m.b - (H - m.a - m.b) * (v - y0) / (y1 - y0), ruta = a => a.map((p, k) => (k ? 'L' : 'M') + n2(X(p.f)) + ' ' + n2(Y(p.v))).join(''), u = v => num(v, dec) + (uni ? ' ' + uni : '')
  const mueve = e => { if (!d.length) return; const b = ref.current.getBoundingClientRect(), x = e.clientX - b.left; let k = 0; d.forEach((p, j) => { if (Math.abs(X(p.f) - x) < Math.abs(X(d[k].f) - x)) k = j }); pi(k) }, s = i != null ? d[i] : null
  const marcas = total > 70 ? Array.from({ length: Math.ceil(total / 30) + 1 }, (_, k) => { const f = new Date(+ini.slice(0, 4), +ini.slice(5, 7) - 1 + k, 1, 12), t = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-01`; return t }).filter(f => f >= ini && f <= fin).filter((_, k, a) => a.length < 8 || k % (W < 420 ? 3 : 2) === 0).map(f => [f, mesCorto(f)]) : [ini, suma(ini, Math.round(total / 2)), fin].map(f => [f, diaCorto(f)])
  return <figure class="grafico" ref={ref}><svg width={W} height={H} role="img" aria-label={et} tabIndex={0} onPointerMove={mueve} onPointerDown={mueve} onPointerLeave={() => pi(null)} onKeyDown={e => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p && d.length) { e.preventDefault(); pi(Math.max(0, Math.min(d.length - 1, (i ?? (p > 0 ? -1 : d.length)) + p))) } }} onBlur={() => pi(null)}>
    {limpio(y0, y1).map(v => <g><line x1={m.i} x2={W - m.d} y1={Y(v)} y2={Y(v)} class="reja" /><text x={m.i - 8} y={Y(v) + 4} text-anchor="end">{num(v, dec)}</text></g>)}
    {marcas.map(([f, t], k) => <text x={X(f)} y={H - 5} text-anchor={total <= 70 ? ['start', 'middle', 'end'][k] : 'middle'}>{t}</text>)}
    {refe != null && <line x1={m.i} x2={W - m.d} y1={Y(refe)} y2={Y(refe)} class="ritmo" />}
    {M.length > 0 && <path d={ruta(M)} class="ritmo" fill="none" />}
    {d.length > 1 && <path d={ruta(d) + `L${n2(X(d.at(-1).f))} ${H - m.b}L${n2(X(d[0].f))} ${H - m.b}Z`} fill={`var(--${c})`} opacity=".12" />}
    {d.length > 1 && <path d={ruta(d)} fill="none" stroke={`var(--${c})`} stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />}
    {s && <line x1={X(s.f)} x2={X(s.f)} y1={m.a} y2={H - m.b} class="cruz" />}
    {(s ? [s] : d.slice(-1)).map(p => <circle cx={X(p.f)} cy={Y(p.v)} r="6.5" fill={`var(--${c})`} stroke="var(--tarjeta)" stroke-width="3" />)}
  </svg>{s && <div class="globo" style={{ left: Math.max(4, Math.min(W - 134, X(s.f) - 65)) + 'px' }}><strong>{u(s.v)}</strong><span>{diaCorto(s.f)}{meta ? ` · tocaba ${u(meta(s.f))}` : ''}</span></div>}
    {(meta || refe != null) && <figcaption><span><i style={{ background: `var(--${c})` }} />Tú</span><span><i class="guion" />{meta ? 'Ritmo previsto' : 'Objetivo, ' + u(refe)}</span></figcaption>}
    {tabla && d.length > 1 && <Tabla cab={['Día', et ?? 'Valor']} filas={d.slice().reverse().slice(0, 60).map(x => [diaCorto(x.f), u(x.v)])} />}</figure>
}

/** Barras verticales con referencia opcional. d: [{t, v, r?, ahora?}] */
export function Barras({ d, c = 'acento', uni = '', dec = 0, et, alto = 170 }) {
  const [ref, W] = useAnchura(), [i, pi] = useState(null), H = alto, m = { a: 20, b: 22, i: 4 }, hi = Math.max(1e-6, ...d.map(x => Math.max(x.v ?? 0, x.r ?? 0))) * 1.05, w = (W - 2 * m.i) / d.length, an = Math.min(34, w - 6), Y = v => (H - m.a - m.b) * v / hi, u = v => num(v, dec) + (uni ? ' ' + uni : ''), max = d.reduce((k, x, j) => (x.v ?? -1) > (d[k].v ?? -1) ? j : k, 0)
  return <figure class="grafico" ref={ref}><svg width={W} height={H} role="img" aria-label={et} onPointerLeave={() => pi(null)}>
    <line x1={0} x2={W} y1={H - m.b} y2={H - m.b} class="reja" />
    {d.map((x, j) => { const h = Y(x.v ?? 0), cx = m.i + w * (j + .5), r = Math.min(10, an / 2, h); return <g onPointerEnter={() => pi(j)} onPointerDown={() => pi(j)}><rect x={m.i + w * j} y={0} width={w} height={H} fill="transparent" />
      {x.v > 0 && <path d={`M${cx - an / 2} ${H - m.b}v${-(h - r)}q0 ${-r} ${r} ${-r}h${an - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`} fill={`var(--${c})`} opacity={i != null && i !== j ? .5 : 1} />}
      {x.r > 0 && <line x1={cx - w / 2 + 2} x2={cx + w / 2 - 2} y1={H - m.b - Y(x.r)} y2={H - m.b - Y(x.r)} class="ritmo" />}
      <text x={cx} y={H - 6} text-anchor="middle" class={x.ahora ? 'fuerte' : ''}>{x.t}</text>{x.v > 0 && i == null && (j === max || x.ahora) && <text x={cx} y={H - m.b - h - 6} text-anchor="middle" class="fuerte">{num(x.v, dec)}</text>}</g> })}
  </svg>{i != null && <div class="globo" style={{ left: Math.max(4, Math.min(W - 134, m.i + w * (i + .5) - 65)) + 'px' }}><strong>{d[i].v == null ? 'Sin datos' : u(d[i].v)}</strong><span>{d[i].l ?? d[i].t}{d[i].r ? ` · tocaba ${u(d[i].r)}` : ''}</span></div>}
    <Tabla cab={['', et]} filas={d.map(x => [x.l ?? x.t, x.v == null ? '—' : u(x.v)])} /></figure>
}

const tono = p => p == null ? 'var(--hueco)' : `color-mix(in oklab, var(--tinta) ${Math.round(10 + p * .9)}%, var(--tarjeta))`
/** El año entero en semanas; más intenso cuantos más puntos de media. */
export function Año({ s }) {
  const [i, pi] = useState(null), x = i != null ? s[i] : null
  return <div class="ano"><div class="cuadros">{s.map((w, j) => <button style={{ background: tono(w.p) }} class={w.es ? 'es' : ''} aria-label={`Semana del ${diaCorto(w.l)}: ${w.p == null ? 'sin puntos' : w.p + ' puntos de media'}`} onClick={() => pi(i === j ? null : j)} aria-pressed={i === j} />)}</div>
    <p class="pie">{x ? <><strong>{x.p == null ? 'Sin puntos' : x.p + ' puntos de media'}</strong> · semana del {diaCorto(x.l)}</> : <span class="escala">Menos {[10, 40, 70, 100].map(p => <i style={{ background: tono(p) }} />)} Más puntos</span>}</p></div>
}
/** Ámbitos por días de la semana: cuánto de lo previsto se hizo cada día. */
export const Matriz = ({ filas }) => <table class="matriz"><thead><tr><th><span class="oculto">Ámbito</span></th>{L.slice(1).map(d => <th>{d}</th>)}</tr></thead><tbody>{filas.map(f => <tr><th><i class="punto" style={{ background: `var(--${f.id})` }} />{f.t}</th>{f.d.map(p => <td><i title={p == null ? 'No tocaba' : Math.round(p * 100) + ' %'} class={p == null ? 'no' : ''} style={p == null ? {} : { background: `color-mix(in oklab, var(--${f.id}) ${Math.round(p * 100)}%, var(--hueco))` }}><span class="oculto">{p == null ? 'no tocaba' : Math.round(p * 100) + ' %'}</span></i></td>)}</tr>)}</tbody></table>
export { media }

/** El logotipo: el arco del día y el punto que marca hacia dónde vas. */
export const Marca = ({ t = 28 }) => { const R = 30, a = g => pt(50, 50, R, g * Math.PI / 180).map(n2), s = (x, y, c) => <path d={`M${a(x)}A${R} ${R} 0 ${y - x > 180 ? 1 : 0} 1 ${a(y)}`} stroke={c} />; return <svg width={t} height={t} viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="27" fill="#0b0b0d" /><g fill="none" stroke-width="15" stroke-linecap="round">{s(138, 214, '#4a80ff')}{s(246, 272, '#e8478f')}{s(304, 326, '#f2602c')}</g><circle cx={a(10)[0]} cy={a(10)[1]} r="8.500" fill="#fff" /></svg> }
