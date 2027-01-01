// Lo que se ve y responde: el paisaje del fondo, las tarjetas de cristal, los números que cuentan, el vaso que se llena, el cuerpo y la cima.
import { createContext } from 'preact'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { num } from './calculo.js'
import { useAncho } from './ui.jsx'

export const QUIETO = matchMedia('(prefers-reduced-motion:reduce)').matches
/** El área de cada pantalla decide el paisaje y los colores. */
export const TONOS = [['inicio', 'Atardecer'], ['negocios', 'Oro'], ['cuerpo', 'Fuego'], ['estudios', 'Aurora'], ['dinero', 'Bosque']]
const DE_AREA = { negocios: 'negocios', cuerpo: 'cuerpo', dinero: 'dinero', estudios: 'estudios' }
export const tonoDe = a => DE_AREA[a] ?? 'inicio'

/** La montaña de fondo. Al cambiar de área se funde con la siguiente. */
export function Paisaje({ tono, lejos }) {
  const ancho = useAncho('(min-aspect-ratio:1/1)'), s = `./paisaje/${tono}-${ancho ? 'a' : 'm'}.webp`, [l, pl] = useState([s]), ya = l.at(-1)
  useEffect(() => { if (s === ya) return; let vive = true; const i = new Image(); i.onload = i.onerror = () => vive && pl(x => [...x.slice(-1), s]); i.src = s; return () => { vive = false } }, [s])
  return <div class={'paisaje' + (lejos ? ' lejos' : '')} aria-hidden="true">{l.map(x => <img key={x} src={x} alt="" decoding="async" />)}</div>
}

// ——— Tarjeta de cristal ———
const Visto = createContext(true)
/** Las gráficas y los números esperan a que la tarjeta aparezca en pantalla. */
export function Carta({ c = '', t, der, children, ...p }) {
  const ref = useRef(), [v, pv] = useState(false)
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pv(true); o.disconnect() } }, { threshold: .12 }); o.observe(ref.current); return () => o.disconnect() }, [])
  return <Visto.Provider value={v}><section ref={ref} class={'carta ' + c + (v ? ' visto' : '')} {...p}>{(t || der) && <header>{t && <h2>{t}</h2>}{der}</header>}{children}</section></Visto.Provider>
}
/** Un número que sube contando hasta su valor. */
export function Cuenta({ v, dec = 0 }) {
  const on = useContext(Visto), [x, px] = useState(QUIETO ? v : 0), r = useRef(0)
  useEffect(() => {
    if (!on) return; const a = r.current; if (QUIETO || a === v) { r.current = v; return px(v) } const t0 = performance.now(); let id
    const pon = k => { r.current = a + (v - a) * (1 - (1 - k) ** 4); px(k < 1 ? +r.current.toFixed(dec) : v) }, f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 950)); pon(k); if (k < 1) id = requestAnimationFrame(f) }
    id = requestAnimationFrame(f); const z = setTimeout(() => { cancelAnimationFrame(id); pon(1) }, 1150); return () => { cancelAnimationFrame(id); clearTimeout(z) }
  }, [v, on])
  return <span class="num">{num(x, dec)}</span>
}
/** La cifra grande de una tarjeta y lo que significa, al lado. */
export const Gran = ({ v, dec, de, uni }) => <p class="gran"><span class="num">{typeof v === 'number' ? <Cuenta v={v} dec={dec} /> : v}{uni && v !== '—' && ' ' + uni}</span>{de && <small>{de}</small>}</p>

// ——— Objetos que se llenan ———
const TIRAS = { agua: [25, 5, 260, 340], batido: [20, 5, 260, 340], monedas: [20, 5, 340, 260] }
/** p de 0 a 1: el vaso, el batido o las monedas se van llenando. */
export function Llena({ n, p, et }) {
  const [N, C, w, h] = TIRAS[n], on = useContext(Visto), fin = Math.round(Math.max(0, Math.min(1, p)) * (N - 1)), [i, pi] = useState(QUIETO ? fin : 0)
  useEffect(() => { if (!on || i === fin) return; if (QUIETO) return pi(fin); const x = setTimeout(() => pi(i + Math.sign(fin - i)), 34); return () => clearTimeout(x) }, [i, fin, on])
  const F = Math.ceil(N / C)
  return <div class={'llena ' + n} role="img" aria-label={et} style={{ aspectRatio: `${w}/${h}`, backgroundImage: `url(./objeto/${n}.webp)`, backgroundSize: `${C * 100}% ${F * 100}%`, backgroundPosition: `${i % C / (C - 1) * 100}% ${Math.floor(i / C) / (F - 1) * 100}%` }} />
}
export const Objeto = ({ n, c = '' }) => <img class={'objeto ' + c} src={`./objeto/${n}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />

/** La luna cruza el cielo según lo que has dormido; cuando cumples, sale el sol. */
export function Orbita({ p }) {
  const on = useContext(Visto), k = on ? Math.max(0, Math.min(1.1, p)) : 0, a = 172 - 138 * k, giro = g => ({ transform: `rotate(${-g}deg) translateX(var(--rad)) rotate(${g}deg)` })
  return <div class="orbita" aria-hidden="true"><svg viewBox="0 0 300 150"><path d="M22 148A128 128 0 0 1 278 148" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="1 7" stroke-linecap="round" opacity=".6" /></svg><img class="sol" src="./objeto/sol.webp" alt="" style={giro(a + 118)} /><img class="luna" src="./objeto/luna.webp" alt="" style={giro(a)} /></div>
}

/** Anillo con marcas, como un instrumento. */
export function Aro({ p, children, et, c = '' }) {
  const on = useContext(Visto), k = on ? Math.max(0, Math.min(1, p)) : 0, l = 2 * Math.PI * 82
  return <div class={'aro ' + c} role={et ? 'img' : undefined} aria-label={et}><svg viewBox="0 0 200 200" aria-hidden="true"><g class="muescas">{Array.from({ length: 60 }, (_, i) => <line x1="100" x2="100" y1="2" y2={i % 15 ? 7 : 10} transform={`rotate(${i * 6} 100 100)`} />)}</g><circle cx="100" cy="100" r="82" class="via-a" />{<circle cx="100" cy="100" r="82" class="lleno-a" stroke-dasharray={`${k * l} ${l}`} style={{ opacity: k > 0 ? 1 : 0 }} transform="rotate(-90 100 100)" />}</svg><div>{children}</div></div>
}

// ——— El cuerpo ———
const MUSCULOS = ['', 'pecho', 'espalda', 'trapecio', 'hombro', 'biceps', 'triceps', 'antebrazo', 'abdomen', 'lumbar', 'gluteo', 'cuadriceps', 'femoral', 'gemelo']
const TRABAJA = [
  [/curl femoral|isquio/i, { femoral: 1 }], [/peso muerto rumano|buenos d[ií]as/i, { femoral: 1, gluteo: .7, lumbar: .6 }], [/peso muerto/i, { femoral: .9, gluteo: .9, lumbar: .9, trapecio: .5, espalda: .4, antebrazo: .4 }], [/hip thrust|gl[uú]teo|puente/i, { gluteo: 1, femoral: .5 }],
  [/extensi[oó]n de cu[aá]driceps/i, { cuadriceps: 1 }], [/sentadilla|prensa|zancada|b[uú]lgara|hack/i, { cuadriceps: 1, gluteo: .7, femoral: .35 }], [/gemelo|pantorrilla/i, { gemelo: 1 }], [/plancha|abdom|crunch|elevaci[oó]n de piernas|rueda/i, { abdomen: 1 }],
  [/press militar|press de hombro|arnold/i, { hombro: 1, triceps: .6 }], [/lateral|p[aá]jaro/i, { hombro: 1 }], [/face pull/i, { hombro: .8, trapecio: .8, espalda: .4 }], [/fondos/i, { triceps: 1, pecho: .8, hombro: .4 }], [/tr[ií]ceps|franc[eé]s/i, { triceps: 1 }],
  [/press|apertura|pecho con|flexion|cruce/i, { pecho: 1, triceps: .5, hombro: .45 }], [/remo/i, { espalda: 1, trapecio: .7, biceps: .5 }], [/jal[oó]n|dominada|pullover/i, { espalda: 1, biceps: .6, antebrazo: .3 }], [/encogimiento/i, { trapecio: 1 }], [/curl|b[ií]ceps/i, { biceps: 1, antebrazo: .4 }], [/antebrazo|farmer/i, { antebrazo: 1 }],
]
/** Cuánto trabaja cada músculo, de 0 a 1, según una lista de [ejercicio, series]. */
export function musculos(l) { const r = {}; for (const [n, s] of l) { const t = TRABAJA.find(([x]) => x.test(n))?.[1]; if (t) for (const k in t) r[k] = (r[k] ?? 0) + t[k] * s } const m = Math.max(1, ...Object.values(r)); for (const k in r) r[k] = Math.max(.25, Math.min(1, r[k] / m)); return r }
export const NOMBRES_M = { pecho: 'pecho', espalda: 'espalda', trapecio: 'trapecio', hombro: 'hombros', biceps: 'bíceps', triceps: 'tríceps', antebrazo: 'antebrazos', abdomen: 'abdomen', lumbar: 'lumbares', gluteo: 'glúteos', cuadriceps: 'cuádriceps', femoral: 'femorales', gemelo: 'gemelos' }
export function Cuerpo({ m }) {
  const on = useContext(Visto), top = Object.entries(m).sort((a, b) => b[1] - a[1]).map(x => NOMBRES_M[x[0]])
  return <div class="cuerpos" role="img" aria-label={top.length ? 'Músculos que trabajan: ' + top.join(', ') : 'Cuerpo en reposo'}>{['delante', 'detras'].map(l => <div key={l} class="cuerpo" style={{ '--i': `url(./objeto/cuerpo-${l}.webp)` }}><i />{MUSCULOS.slice(1).map((k, j) => <i key={k} style={{ backgroundPosition: `${(j + 1) / 13 * 100}% 0`, opacity: on ? m[k] ?? 0 : 0, transitionDelay: j * 45 + 'ms' }} />)}</div>)}</div>
}

// ——— La cima ———
const CAMINO = 'M687,930C686,926,684,914,683,905C683,896,681,887,683,876C684,866,687,853,691,841C696,829,703,815,709,803C716,791,723,780,729,769C735,757,741,745,748,733C754,720,762,703,767,693C772,683,772,682,777,672C781,662,788,645,793,633C797,621,799,611,803,600C808,588,812,577,817,564C822,552,830,539,835,527C841,514,846,502,851,490C856,479,859,467,864,457C869,446,875,435,880,425C884,415,889,406,892,397C894,389,894,382,896,374C897,367,897,359,900,351C902,342,906,332,911,322C916,312,922,302,929,291C936,281,944,271,952,261C960,251,968,242,975,233C982,224,989,217,996,209C1003,201,1009,194,1016,186C1023,178,1031,170,1038,162C1046,154,1054,145,1062,137C1070,129,1078,121,1085,114C1093,106,1102,96,1105,92'
/** La montaña con el camino: lo andado en color y una marca donde tocaría ir hoy. */
export function Monte({ p, e }) {
  const on = useContext(Visto), via = useRef(), g = useRef(), hecho = useRef(), v = useRef(0), [marca, pm] = useState(null)
  useLayoutEffect(() => { const l = via.current.getTotalLength(); pm(e > .005 && e < .995 ? via.current.getPointAtLength(l * e) : null) }, [e])
  useEffect(() => {
    const l = via.current.getTotalLength(), fin = Math.max(0, Math.min(1, p)), a = v.current, pon = x => { v.current = x; const q = via.current.getPointAtLength(l * x); g.current.setAttribute('transform', `translate(${q.x} ${q.y})`); hecho.current.setAttribute('stroke-dasharray', `${l * x} ${l}`) }
    if (!on) return pon(0); if (QUIETO) return pon(fin); const t0 = performance.now(); let id; const f = t => { const k = Math.min(1, Math.max(0, (t - t0 - 250) / 1900)), s = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; pon(a + (fin - a) * s); if (k < 1) id = requestAnimationFrame(f) }
    id = requestAnimationFrame(f); const z = setTimeout(() => { cancelAnimationFrame(id); pon(fin) }, 2400); return () => { cancelAnimationFrame(id); clearTimeout(z) }
  }, [p, on])
  return <svg class="monte" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><image href="./paisaje/cima.webp" width="1600" height="1000" preserveAspectRatio="none" />
    <path ref={via} d={CAMINO} fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="0.1 21" /><path ref={hecho} d={CAMINO} fill="none" stroke="#ff7a2f" stroke-width="13" stroke-linecap="round" stroke-dasharray="0 9999" />
    <g transform="translate(1105 90)"><path d="M0 4V-66" stroke="#fff" stroke-width="7" stroke-linecap="round" /><path class="bandera" d="M4 -66C22 -74 38 -58 62 -66L52 -47L62 -28C38 -20 22 -36 4 -28Z" fill="#ff7a2f" /></g>
    {marca && <g transform={`translate(${marca.x} ${marca.y})`}><circle r="15" fill="none" stroke="#fff" stroke-width="6" /></g>}
    <g ref={g}><circle class="late" r="26" fill="#ff7a2f" opacity=".35" /><circle r="18" fill="#fff" /><circle r="11" fill="#ff7a2f" /></g></svg>
}
