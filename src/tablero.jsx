// Visión: el tablero, los moodboards y la visión a pantalla completa.
import { useState, useEffect, useRef } from 'preact/hooks'
import * as datos from './datos.js'
import { INI, FIN, AÑO, cifra, num, victorias } from './calculo.js'
import { AMBITOS, ambito } from './ambitos.js'
import { MOOD, IMAGENES, PALABRAS, imagenDe, porque, fraseDe, reparte, columnas } from './vision.js'
import { dif, diaCorto } from './fecha.js'
import { Icono, Bloque, Texto, Vacio, abreHoja, cierraHoja, aviso, borra, ve, toque, useAncho } from './ui.jsx'

// ——— Imágenes: las de la app o «foto:id», que vive solo en este aparato ———
const vistas = new Map()
export function useImagen(n) {
  const id = n?.startsWith('foto:') ? n.slice(5) : null, [s, ps] = useState(id ? vistas.get(id) ?? null : null)
  useEffect(() => { let vive = true; if (id) datos.foto(id).then(x => { if (x) vistas.set(id, x); vive && ps(x ?? null) }); return () => { vive = false } }, [id]); return id ? s : n ? `./img/${n}.webp` : null
}
export const Img = ({ n, c = '', pronto }) => { const s = useImagen(n), propia = n?.startsWith('foto:'); return <span class={'img ' + (propia ? 'propia ' : '') + c}>{s && <img src={s} alt="" loading={pronto ? 'eager' : 'lazy'} decoding="async" draggable={false} />}</span> }
const reduce = async a => { const b = await createImageBitmap(a), k = Math.min(1, 1300 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82) }
/** Guarda fotos del carrete en el aparato. a: tablero, moodboard o «suelta» si solo sirve de portada. */
export async function sube(e, a) { const l = [...e.target.files], r = []; e.target.value = ''; for (const x of l) { try { const id = datos.nuevoId('imagen'); await datos.ponFoto(id, await reduce(x)); datos.pon({ id, k: 'imagen', a, c: Date.now() + r.length }); r.push('foto:' + id) } catch { aviso('Esa imagen no se puede leer') } } if (r.length) aviso(r.length === 1 ? 'Foto añadida' : `${r.length} fotos añadidas`); return r }
export const Subir = ({ a, c = 'boton', children, alSubir, uno }) => <label class={c}>{children}<input type="file" accept="image/*" multiple={!uno} class="oculto" onChange={async e => { const r = await sube(e, a); r.length && alSubir?.(r) }} /></label>
export function eligeImagen(t, pon) {
  abreHoja({ t, c: <div class="formulario"><Subir a="suelta" uno c="boton lleno" alSubir={r => { pon(r[0]); cierraHoja() }}><Icono n="foto" t={20} />Elegir de mis fotos</Subir><div class="galeria">{IMAGENES.map(n => <button key={n} aria-label={'Imagen ' + n} onClick={() => { pon(n); cierraHoja(); aviso('Imagen cambiada') }}><Img n={n} /></button>)}</div></div> })
}

// ——— Ajustes del tablero ———
const A = () => datos.uno('ajustes') ?? { id: 'ajustes', k: 'ajustes' }, ponA = c => datos.pon({ ...A(), ...c })
export const palabrasDe = a => a?.palabras?.length || a?.palOk ? a.palabras : PALABRAS
const textoVision = (a, z) => a?.vision?.[z] || MOOD[z]?.v || ''
export const corto = m => m.tipo === 'hitos' ? '' : m.src === 'asignatura' && !m.fin ? 'Todo aprobado' : m.tipo === 'suelo' ? `${num(m.fin)} o más` : cifra(m, m.fin) + (m.tipo === 'mes' && !/mes/i.test(m.t) ? ' al mes' : m.src === 'movil' ? ' al día' : '')

function Palabras() {
  const [t, pt] = useState(''), P = palabrasDe(A()), pon = l => ponA({ palabras: l, palOk: 1 })
  return <div class="formulario"><p class="sub">Cómo quieres que se sienta tu {AÑO}. Toca una para quitarla.</p><div class="palabras">{P.map(x => <button key={x} onClick={() => pon(P.filter(y => y !== x))} aria-label={'Quitar ' + x}>{x}<Icono n="x" t={14} /></button>)}</div><form class="anade" onSubmit={e => { e.preventDefault(); const x = t.trim(); if (x && !P.includes(x)) pon([...P, x]); pt('') }}><input value={t} onInput={e => pt(e.target.value)} placeholder="Otra palabra" aria-label="Nueva palabra" /><button class="redondo" aria-label="Añadir palabra" disabled={!t.trim()}><Icono n="mas" /></button></form></div>
}
function Frases() {
  const [t, pt] = useState(''), P = A().frases ?? [], pon = l => ponA({ frases: l })
  return <div class="formulario"><p class="sub">Las tuyas salen mezcladas con las de la app, una distinta cada día.</p><form class="anade" onSubmit={e => { e.preventDefault(); const x = t.trim(); if (x) pon([x, ...P]); pt('') }}><input value={t} onInput={e => pt(e.target.value)} placeholder="Escribe una frase que te mueva" aria-label="Nueva frase" /><button class="redondo" aria-label="Añadir frase" disabled={!t.trim()}><Icono n="mas" /></button></form>{P.length > 0 && <ul class="lineas">{P.map(x => <li key={x}><span>{x}</span><button class="redondo" aria-label="Quitar frase" onClick={() => pon(P.filter(y => y !== x))}><Icono n="x" t={18} /></button></li>)}</ul>}</div>
}
const editaPalabras = () => abreHoja({ t: 'Mis palabras', c: Palabras }), editaFrases = () => abreHoja({ t: 'Mis frases', c: Frases })
const edita = () => abreHoja({ t: 'Mi tablero', c: <div class="opciones"><Subir a="tablero" c="opcion" alSubir={cierraHoja}><Icono n="foto" />Añadir fotos al tablero</Subir><button class="opcion" onClick={() => eligeImagen('Portada', n => ponA({ portada: n }))}><Icono n="imagen" />Cambiar la portada</button><button class="opcion" onClick={editaPalabras}><Icono n="corazon" />Mis palabras</button><button class="opcion" onClick={editaFrases}><Icono n="frase" />Mis frases</button><button class="opcion" onClick={nuevoMood}><Icono n="mas" />Crear un moodboard</button></div> })
function verFoto(i, extra) { const n = 'foto:' + i.id; abreHoja({ t: 'Foto', c: <div class="formulario"><Img n={n} c="grande" pronto /><div class="acciones izq">{extra}<button class="boton" onClick={() => { ponA({ portada: n }); cierraHoja(); aviso('Portada cambiada') }}>Usar de portada</button><button class="boton" onClick={() => borra(i.id, 'Foto quitada')}>Quitar</button></div></div> }) }

// ——— Tablero ———
export function Vision({ D, f }) {
  const a = D.uno('ajustes') ?? {}, [k, pk] = useState(0), M = [...D.de('meta')].sort((x, y) => (y.foco ?? 0) - (x.foco ?? 0) || x.o - y.o), F = D.de('imagen').filter(i => i.a === 'tablero').sort((x, y) => (y.c ?? 0) - (x.c ?? 0)), tres = useAncho('(min-width:1100px)'), dos = useAncho('(min-width:680px)'), n = tres ? 3 : dos ? 2 : 1
  const piezas = []; M.forEach((m, i) => { piezas.push({ m }); const x = F[Math.floor(i / 2)]; if (i % 2 === 0 && x) piezas.push({ i: x }) }); F.slice(Math.ceil(M.length / 2)).forEach(i => piezas.push({ i }))
  const T = reparte(piezas), cols = columnas(T, n), dia = f < INI ? 0 : dif(INI, f > FIN ? FIN : f) + 1, tot = dif(INI, FIN) + 1, falta = dif(f, INI)
  const V = victorias(D, f), moods = [...AMBITOS.map(z => ({ id: z.id, t: z.t })), ...D.de('mood').map(m => ({ id: m.id, t: m.t }))]
  const una = ([p, forma], j) => forma === 'frase' ? <button key={p} class="t-frase" onClick={() => { toque(); pk(k + 1) }} aria-label="Ver otra frase"><strong>{fraseDe(f, a.frases, k + (p === 'frase' ? 0 : 11))}</strong><span>Otra frase<Icono n="der" t={16} /></span></button>
    : forma === 'palabras' ? <button key="pal" class="t-palabras" onClick={editaPalabras} aria-label="Editar mis palabras">{palabrasDe(a).map(x => <span>{x}</span>)}</button>
      : p.m ? <button key={p.m.id} class={'t ' + forma} onClick={() => ve('#/meta/' + p.m.id)}><Img n={imagenDe(p.m)} /><span class="t-x">{corto(p.m) && forma !== 'tercio' ? <><em>{p.m.t}</em><strong>{corto(p.m)}</strong></> : <strong>{p.m.t}</strong>}</span></button>
        : <button key={p.i.id} class={'t ' + forma} aria-label="Ver foto" onClick={() => verFoto(p.i)}><Img n={'foto:' + p.i.id} /></button>
  return <div class="pagina vision">
    <section class="portada"><Img n={a.portada ?? 'numeros'} pronto /><div class="portada-x"><p>{falta > 0 ? falta === 1 ? 'Empieza mañana' : `Empieza en ${falta} días` : f > FIN ? 'Año completado' : `Día ${dia} de ${tot}`}</p><h1>{a.nombre ? `${a.nombre}, este es tu ${AÑO}` : `Este es tu ${AÑO}`}</h1><i class="ano-v" aria-hidden="true"><b style={{ width: dia / tot * 100 + '%' }} /></i><div class="portada-b"><a class="boton lleno" href="#/ver"><Icono n="ver" t={20} />Ver mi visión</a><button class="boton" onClick={edita}>Editar</button></div></div></section>
    <div class="tablero" style={{ '--n': n }}>{cols.map((c, i) => <div key={i}>{c.map((t, j) => <div class="trozo" key={j}>{t.map(una)}</div>)}</div>)}</div>
    <Bloque t="Moodboards" accion={<button class="enlace" onClick={nuevoMood}>Crear</button>}><div class="carril moods">{moods.map(m => <a key={m.id} href={'#/mood/' + m.id}><Cartel D={D} id={m.id} /><strong>{m.t}</strong></a>)}</div></Bloque>
    <Bloque t="Victorias" accion={V.length > 0 && <span class="cuenta">{V.length}</span>}>{V.length ? <ul class="victorias">{V.slice(0, 12).map(v => <li key={v.t + v.s}><Icono n={v.n} t={22} /><strong>{v.t}</strong><em>{v.s}{v.f ? ` · ${diaCorto(v.f)}` : ''}</em></li>)}</ul> : <a class="hueco-v" href="#/hoy"><Icono n="trofeo" t={28} /><strong>Tu primera victoria está a un día de distancia</strong><em>Cada paso que termines y cada hábito que aguantes se cuelga aquí.</em></a>}</Bloque>
  </div>
}

// ——— Moodboards ———
const fotosDe = (D, id) => D.de('imagen').filter(i => i.a === id).sort((x, y) => (y.c ?? 0) - (x.c ?? 0)), base = (a, id) => (MOOD[id]?.i ?? []).filter(n => !a?.fuera?.includes(id + '/' + n))
const imagenesDe = (D, id) => [...fotosDe(D, id).map(i => 'foto:' + i.id), ...base(D.uno('ajustes'), id)]
function Cartel({ D, id }) { const l = imagenesDe(D, id).slice(0, 3); return <span class={'cartel n' + l.length}>{l.length ? l.map(n => <Img key={n} n={n} />) : <Icono n="foto" t={30} />}</span> }
function nuevoMood() {
  const C = () => { const [t, pt] = useState(''); return <form class="formulario" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; const r = datos.pon({ k: 'mood', t: t.trim() }); cierraHoja(); ve('#/mood/' + r.id) }}><div class="campo"><label for="mo-t">¿De qué va?</label><input id="mo-t" value={t} onInput={e => pt(e.target.value)} placeholder="Mi casa, viajes, estilo, oficina…" autofocus /></div><div class="acciones"><button class="boton lleno" disabled={!t.trim()}>Crear moodboard</button></div></form> }
  abreHoja({ t: 'Nuevo moodboard', c: C })
}
export function Mood({ D, id }) {
  const a = D.uno('ajustes') ?? {}, z = MOOD[id] && ambito(id), m = z ?? D.uno(id); if (!m) return <Vacio t="Ese moodboard ya no existe" x="Puede que lo hayas borrado." accion={<a class="boton lleno" href="#/vision">Volver a mi visión</a>} />
  const F = fotosDe(D, id), B = base(a, id), l = [...F.map(i => ({ n: 'foto:' + i.id, i })), ...B.map(n => ({ n }))], [p, ...r] = l, M = D.de('meta').filter(x => x.a === id), frase = z ? textoVision(a, id) : m.v ?? '', ponV = v => z ? ponA({ vision: { ...(A().vision ?? {}), [id]: v.trim() } }) : datos.cambia(id, { v: v.trim() })
  const abre = x => x.i ? verFoto(x.i) : abreHoja({ t: 'Imagen', c: <div class="formulario"><Img n={x.n} c="grande" pronto /><div class="acciones izq"><button class="boton" onClick={() => { ponA({ portada: x.n }); cierraHoja(); aviso('Portada cambiada') }}>Usar de portada</button><button class="boton" onClick={() => { const v = a.fuera ?? []; ponA({ fuera: [...v, id + '/' + x.n] }); cierraHoja(); aviso('Imagen quitada', ['Deshacer', () => ponA({ fuera: v })]) }}>Quitar</button></div></div> })
  return <div class="pagina mood"><section class="portada baja"><Img n={p?.n ?? 'brujula'} pronto /><Volver a="#/vision" />{!z && <button class="redondo sobre der" aria-label="Borrar moodboard" onClick={() => { const d = datos.quita(id); ve('#/vision'); aviso('Moodboard borrado', ['Deshacer', d]) }}><Icono n="borra" /></button>}<div class="portada-x"><p>Moodboard</p><h1>{m.t}</h1></div></section>
    <label class="frase-v"><span>En diciembre de {AÑO}</span><Texto filas={2} v={frase} pon={ponV} placeholder="Escribe cómo se ve cuando lo has conseguido" aria-label={'Mi visión de ' + m.t} /></label>
    <div class="mosaico">{r.slice(0, 1).map(x => <button key={x.n} onClick={() => abre(x)} aria-label="Ver imagen"><Img n={x.n} /></button>)}<Subir a={id} c="anade-f"><Icono n="foto" t={28} /><strong>Añadir fotos</strong><em>Se quedan solo en este aparato</em></Subir>{r.slice(1).map((x, i) => <button key={x.n} class={i % 3 === 0 ? 'al' : ''} onClick={() => abre(x)} aria-label="Ver imagen"><Img n={x.n} /></button>)}{p && <button class="al" onClick={() => abre(p)} aria-label="Ver imagen"><Img n={p.n} /></button>}</div>
    {M.length > 0 && <Bloque t="Para llegar ahí"><div class="posters">{M.map(x => <a key={x.id} class="t" href={'#/meta/' + x.id}><Img n={imagenDe(x)} /><span class="t-x">{corto(x) && <em>{x.t}</em>}<strong>{corto(x) || x.t}</strong></span></a>)}</div></Bloque>}
  </div>
}
export const Volver = ({ a }) => <button class="redondo sobre" aria-label="Volver" onClick={() => history.length > 1 ? history.back() : ve(a)}><Icono n="izq" /></button>

// ——— Mi visión a pantalla completa ———
export function Ver({ D, f }) {
  const a = D.uno('ajustes') ?? {}, M = [...D.de('meta')].sort((x, y) => (y.foco ?? 0) - (x.foco ?? 0) || x.o - y.o), S = [{ n: a.portada ?? 'numeros', p: `Mi ${AÑO}`, t: palabrasDe(a).slice(0, 4).join('. ') + '.' }, ...M.map(m => ({ n: imagenDe(m), p: corto(m) ? m.t : 'Mi meta', t: corto(m) || m.t, x: porque(m) })), { n: 'puerta', p: 'Y ahora, a por hoy', t: fraseDe(f, a.frases), fin: 1 }]
  const [i, pi] = useState(0), [para, pp] = useState(false), t0 = useRef(0), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, s = S[Math.min(i, S.length - 1)], ult = i >= S.length - 1, sal = () => history.length > 1 ? history.back() : ve('#/vision'), va = d => pi(x => Math.max(0, Math.min(S.length - 1, x + d)))
  useEffect(() => { if (para || ult || quieto) return; const x = setTimeout(() => va(1), 5200); return () => clearTimeout(x) }, [i, para, ult])
  useEffect(() => { const k = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); va(1) } if (e.key === 'ArrowLeft') va(-1); if (e.key === 'Escape') sal() }; addEventListener('keydown', k); document.documentElement.classList.add('con-hoja'); return () => { removeEventListener('keydown', k); document.documentElement.classList.remove('con-hoja') } }, [])
  return <div class={'ver' + (para ? ' para' : '')} role="region" aria-roledescription="presentación" aria-label="Mi visión" onPointerDown={() => { t0.current = Date.now(); pp(true) }} onPointerCancel={() => pp(false)} onPointerUp={e => { pp(false); if (e.target.closest('a,button') || Date.now() - t0.current > 350) return; const b = e.currentTarget.getBoundingClientRect(); va(e.clientX - b.left < b.width * .32 ? -1 : 1) }}>
    <Img key={s.n + i} n={s.n} pronto />{S[i + 1] && <span class="previa"><Img n={S[i + 1].n} pronto /></span>}
    <div class="tramos" aria-hidden="true">{S.map((_, j) => <i class={j < i ? 'ya' : j === i ? 'va' : ''}><b key={j === i ? i : 'q'} /></i>)}</div><button class="redondo sobre der" aria-label="Cerrar" onClick={sal}><Icono n="x" /></button>
    <div class="ver-x" key={i} aria-live="polite"><p>{s.p}</p><h1>{s.t}</h1>{s.x && <em>{s.x}</em>}{s.fin && <a class="boton lleno ancho" href="#/hoy">Empezar el día</a>}</div></div>
}
