import test from 'node:test'
import assert from 'node:assert/strict'
import * as F from '../src/fecha.js'
import * as C from '../src/calculo.js'
import { expande, codifica, descodifica, conAgua } from '../src/plan.js'
import { qr } from '../src/qr.js'
import { limpia, nuevoCodigo, llaves, cifra, descifra } from '../src/sync.js'
const base = regs => { const m = new Map(regs.map((r, i) => [r.id ?? 'x' + i, { u: i, ...r }])); return { uno: id => m.get(id) ?? null, de: k => [...m.values()].filter(r => r.k === k), del: (k, f) => [...m.values()].filter(r => r.k === k && r.f === f) } }
const plan = { n: 'Prueba', m: [['app', { fin: 5000 }], ['tienda'], ['musculo', { ini: 59, fin: 65, foco: 1 }], ['ahorro', { fin: 2000 }], ['fondeo'], ['movil']], h: [['entrenar'], ['proteina'], ['dormir'], ['publicar'], ['cierre'], ['movil']], b: [['12345', '0730', '0800', 'Arriba', 5]], as: ['Marketing', 'Finanzas'] }

test('fechas', () => {
  assert.equal(F.dow('2027-01-01'), 5); assert.equal(F.lunes('2027-01-03'), '2026-12-28'); assert.equal(F.suma('2027-03-27', 2), '2027-03-29'); assert.equal(F.dif('2027-03-27', '2027-03-29'), 2)
  assert.equal(F.hoy(new Date(2027, 0, 2, 1, 30)), '2027-01-01'); assert.equal(F.hoy(new Date(2027, 0, 2, 3, 30)), '2027-01-02'); assert.equal(F.mesAntes('2027-01-15'), '2026-12'); assert.equal(F.diasMes('2027-02-10'), 28)
})
test('el ritmo esperado sigue el reparto por trimestres', () => {
  const m = { q: [.02, .2, .5, 1] }; assert.equal(C.parteEsperada(m, '2026-12-30'), 0); assert.ok(Math.abs(C.parteEsperada(m, '2027-03-31') - .02) < 1e-9); assert.ok(Math.abs(C.parteEsperada(m, '2027-06-30') - .2) < 1e-9); assert.equal(C.parteEsperada(m, '2027-12-31'), 1)
})
test('metas: peso, mensual, ahorro, hitos', () => {
  const r = expande(plan, '2026-12-30'), D = base([...r, ...['2027-03-26', '2027-03-28', '2027-03-31'].map((f, i) => ({ id: 'p' + i, k: 'peso', f, v: 60.4 + i / 10 })), { id: 'v1', k: 'valor', m: 'meta-tienda', f: '2027-03-10', v: 4 }, { id: 'v2', k: 'valor', m: 'meta-tienda', f: '2027-03-20', v: 7 }, { id: 'a', k: 'ahorro', f: '2027-02-01', v: 200 }])
  const e = id => C.estado(D, D.uno(id), '2027-03-31'); assert.ok(Math.abs(e('meta-musculo').v - 60.5) < 1e-9); assert.equal(e('meta-musculo').est, 'bien'); assert.equal(e('meta-tienda').v, 11); assert.equal(e('meta-tienda').est, 'bien'); assert.equal(e('meta-ahorro').est, 'atras'); assert.equal(e('meta-app').est, 'sin')
  assert.equal(e('meta-fondeo').est, 'justo'); assert.equal(C.estado(D, D.uno('meta-fondeo'), '2027-04-01').est, 'atras'); assert.equal(C.estado(D, D.uno('meta-musculo'), '2026-12-31').est, 'sin' && C.estado(D, D.uno('meta-musculo'), '2026-12-31').est)
})
test('una meta que baja (móvil) se mide al revés', () => {
  const m = { id: 'm', k: 'meta', tipo: 'nivel', src: 'movil', ini: 5, fin: 2.5, q: [.4, .7, 1, 1], uni: 'h', dec: 1 }, D = base([m, { k: 'chequeo', f: '2027-03-30', movil: 3.5 }]); const s = C.estado(D, m, '2027-03-31'); assert.ok(Math.abs(s.p - .6) < 1e-9); assert.equal(s.est, 'bien'); assert.match(C.lee(D, m, '2027-03-31').t, /por delante/)
})
test('hábitos: por días, por semana, y fallar dos veces', () => {
  const g = { id: 'g', k: 'habito', a: 'cuerpo', tipo: 'si', dias: [1, 3, 5, 6], desde: '2027-01-01' }, v = { id: 'v', k: 'habito', a: 'negocios', tipo: 'si', veces: 4, desde: '2027-01-01' }
  const D = base([g, v, { id: 'marca|2027-01-04|g', v: 1 }, ...['2027-01-04', '2027-01-05'].map(f => ({ id: `marca|${f}|v`, v: 1 }))])
  assert.equal(C.toca(D, g, '2027-01-05'), false); assert.equal(C.fallo(D, g, '2027-01-08'), true); assert.equal(C.fallo(D, g, '2027-01-06'), false); assert.deepEqual(C.cumple(D, g, '2027-01-04', '2027-01-07'), { ok: 1, de: 2 })
  assert.equal(C.toca(D, v, '2027-01-06'), true); assert.equal(C.obliga(D, v, '2027-01-06'), false); assert.equal(C.obliga(D, v, '2027-01-09'), true); assert.deepEqual(C.cumple(D, v, '2027-01-04', '2027-01-10', '2027-01-11'), { ok: 2, de: 4 })
})
test('puntos: un día completo suma 100 y uno vacío 0', () => {
  const f = '2027-01-04', h = [{ id: 'g', k: 'habito', a: 'cuerpo', tipo: 'si', dias: [1], desde: '2027-01-01' }, { id: 'p', k: 'habito', a: 'cuerpo', tipo: 'num', obj: 100, dias: [1], desde: '2027-01-01' }]
  assert.equal(C.puntos(base(h), f).total, 0); const D = base([...h, { id: `marca|${f}|g`, v: 1 }, { id: `marca|${f}|p`, v: 120 }, { k: 'tarea', f, top: 1, ok: 1 }, { k: 'chequeo', f, sueno: 8 }, { k: 'cierre', f, bien: 'x' }]); assert.equal(C.puntos(D, f).total, 100)
})
test('gimnasio: sube el peso solo al llegar arriba en todas las series', () => {
  const ej = { n: 'Press de banca', s: 3, r: [6, 8] }, con = s => base([{ k: 'entreno', f: '2027-01-04', s: { [ej.n]: s } }])
  assert.deepEqual(C.sugiere(con([[40, 8], [40, 8], [40, 8]]), ej), { kg: 42.5, rep: 6, sube: true }); assert.deepEqual(C.sugiere(con([[40, 8], [40, 7], [40, 6]]), ej), { kg: 40, rep: 7, sube: false }); assert.equal(C.sugiere(base([]), ej), null)
})
test('trading: esperanza, caída máxima y disciplina', () => {
  const t = C.trading([2, -1, -1, 3].map((v, i) => ({ f: '2027-01-0' + (i + 1), v, plan: i !== 2, u: i }))); assert.equal(t.total, 3); assert.equal(t.media, .75); assert.equal(t.cae, 2); assert.equal(t.pf, 2.5); assert.equal(t.plan, .75)
})
test('consejos: funcionan sin datos y con todo el año', () => {
  const D = base(expande(plan, '2026-12-30')); for (let f = '2026-12-30'; f <= '2028-01-05'; f = F.suma(f, 1)) for (const h of [8, 22]) for (const c of C.consejos(D, f, h)) { assert.ok(c.t && c.x && c.ir, JSON.stringify(c)); assert.doesNotMatch(c.t + c.x, /undefined|NaN|null/) }
  assert.match(C.resumen(D, '2027-02-10'), /METAS/); assert.equal(C.semanasAño(D, '2027-02-10', '2027-01-01').length, 53)
})
test('el código del plan va y vuelve, también dentro de un enlace', async () => {
  const c = await codifica(plan); assert.deepEqual(await descodifica('https://x.io/rumbo/#plan=' + c), plan); assert.equal(await descodifica('hola'), null); assert.equal(await descodifica('R1.abc'), null)
  const r = expande(plan, '2026-12-30'); assert.equal(new Set(r.map(x => x.id)).size, r.length); assert.equal(r.find(x => x.id === 'hab-movil').desde, '2027-02-01'); assert.equal(r.find(x => x.id === 'blo-0').a, '07:30')
})
test('sincronización: el código se limpia y lo cifrado solo se abre con él', async () => {
  const c = nuevoCodigo(); assert.equal(limpia('https://x/#sync=' + c.toLowerCase().match(/.{4}/g).join(' ')), c); assert.equal(limpia('abc'), null)
  const a = await llaves(c), b = await llaves(nuevoCodigo()), x = await cifra(a.llave, 'ñandú'); assert.equal(await descifra((await llaves(c)).llave, x), 'ñandú'); await assert.rejects(descifra(b.llave, x)); assert.notEqual(a.caja, b.caja)
})
test('el QR sale en todas las tallas', () => { for (const n of [10, 100, 600, 1400, 2900]) { const m = qr('a'.repeat(n)); assert.equal((m.length - 17) % 4, 0) } assert.equal(qr('a'.repeat(3000)), null) })

test('el margen del ritmo es proporcional: ir un 20 % por debajo no es ir en ritmo', () => {
  const m = { id: 'm', tipo: 'nivel', fin: 100000, q: [.06, .2, .5, 1], a: 'negocios' }, e = v => C.estado(base([{ id: 'v', k: 'valor', m: 'm', f: '2027-04-14', v, u: 1 }]), m, '2027-04-14').est
  assert.equal(e(8200), 'bien'); assert.equal(e(6000), 'justo'); assert.equal(e(2000), 'atras')
})

test('con un 1 justo, la unidad va en singular', () => {
  const c = (uni, x, dec) => C.cifra({ uni, dec }, x)
  assert.deepEqual([c('libros', 1), c('libros', 2), c('cierres', 1), c('meses', 1), c('seguidores', 1), c('kg', 1), c('kg', 1.5, 1), c('€', 1), c('', 1)], ['1 libro', '2 libros', '1 cierre', '1 mes', '1 seguidor', '1 kg', '1,5 kg', '1 €', '1'])
})

test('el plan trae ya el peso de partida, y solo si lo conoce', () => {
  const con = expande({ n: 'X', m: [['musculo', { ini: 70, fin: 75 }]] }, '2026-12-30').filter(x => x.k === 'peso'), sin = expande({ n: 'X', m: [['musculo', { fin: 75 }]] }, '2026-12-30').filter(x => x.k === 'peso')
  assert.deepEqual([con.length, con[0].v, con[0].f, sin.length], [1, 70, '2026-12-30', 0])
})
test('victorias: pasos hechos, hábitos con recorrido y nada si no hay nada', () => {
  const r = expande(plan, '2026-12-30'); assert.deepEqual(C.victorias(base(r), '2026-12-31'), [])
  const m = r.find(x => x.id === 'meta-app'), h = { id: 'habito-mano', k: 'habito', t: 'Estirar', a: 'cuerpo', dias: [1, 2, 3, 4, 5, 6, 7], desde: '2027-01-01', o: 99 }, marcas = Array.from({ length: 20 }, (_, i) => { const f = F.suma('2027-01-01', i); return { id: `marca|${f}|${h.id}`, k: 'marca', f, h: h.id, v: 1 } })
  const V = C.victorias(base([...r.filter(x => x !== m), h, { ...m, h: m.h.map((x, i) => i ? x : { ...x, ok: '2027-01-05' }) }, ...marcas]), '2027-01-25')
  assert.ok(V.some(v => v.t === m.h[0].t && v.n === 'si')); assert.ok(V.some(v => v.t === h.t && v.s === '14 veces hecho'))
})
test('antes de que empiece el año no hay reproches por hábitos', () => {
  const D = base(expande(plan, '2026-12-30')); assert.ok(!C.consejos(D, '2026-12-31', 20).some(c => /no queda margen/.test(c.t))); assert.ok(C.consejos(D, '2026-12-31', 20).some(c => /empieza 2027/.test(c.t)))
})
test('la cima suma todas las metas y las de foco pesan el doble', () => {
  const D = base([{ id: 'a', k: 'meta', a: 'negocios', tipo: 'hitos', fin: 1, foco: 1, h: [{ q: 1, t: 'x', ok: '2027-01-02' }, { q: 2, t: 'y' }] }, { id: 'b', k: 'meta', a: 'dinero', tipo: 'hitos', fin: 1, h: [{ q: 1, t: 'z' }] }]), c = C.cima(D, '2027-01-10')
  assert.equal(c.ok, 1); assert.equal(c.de, 3); assert.equal(c.n, 2); assert.ok(Math.abs(c.p - C.estado(D, D.uno('a'), '2027-01-10').p * 2 / 3) < 1e-9); assert.equal(C.cima(D, '2027-01-10', 'dinero').p, 0); assert.equal(C.cima(base([]), '2027-01-10').p, 0)
})
test('racha: hoy no la rompe y los días libres no cuentan', () => {
  const h = { id: 'h', k: 'habito', a: 'mente', tipo: 'si', dias: [1, 2, 3, 4, 5], desde: '2027-01-01' }, D = base([h, ...['2027-01-07', '2027-01-08', '2027-01-11'].map(f => ({ id: `marca|${f}|h`, v: 1 }))])
  assert.equal(C.racha(D, h, '2027-01-12'), 3); assert.equal(C.racha(D, h, '2027-01-11'), 3); assert.equal(C.racha(D, h, '2027-01-13'), 0)
})
test('kilos movidos', () => { assert.equal(C.kilos({ s: { a: [[20, 10], [30, 5]], b: [[0, 12]] } }), 350); assert.equal(C.kilos({}), 0) })
test('el agua entra una vez y no pisa la que ya hubiera', () => { const [a] = conAgua('2027-01-01'); assert.equal(a.id, 'hab-agua'); assert.equal(a.obj / a.paso, 8); assert.equal(a.u, 1) })
