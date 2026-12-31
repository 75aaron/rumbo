import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { reparte, columnas, fraseDe, IMAGENES, FRASES, MOOD } from '../src/vision.js'

test('el tablero coloca todas las piezas, una sola vez y sin claves repetidas', () => {
  for (let n = 0; n < 45; n++) { const p = Array.from({ length: n }, (_, i) => ({ i })), T = reparte(p).flat(), mias = T.filter(x => typeof x[0] !== 'string').map(x => x[0]), t = T.filter(x => typeof x[0] === 'string').map(x => x[0]); assert.deepEqual(mias.map(x => x.i).sort((a, b) => a - b), p.map(x => x.i)); assert.equal(new Set(t).size, t.length) }
})
test('las columnas no pierden trozos y quedan parejas', () => {
  const T = reparte(Array.from({ length: 16 }, (_, i) => ({ i })))
  for (const n of [1, 2, 3]) { const c = columnas(T, n); assert.equal(c.flat().length, T.length); const h = c.map(x => x.length); assert.ok(Math.max(...h) - Math.min(...h) <= 2) }
})
test('cada día trae frase, también antes y después del año', () => {
  for (const f of ['2026-12-31', '2027-01-01', '2027-07-15', '2028-02-01']) for (const k of [0, 11, 40]) assert.ok(fraseDe(f, [], k))
  assert.notEqual(fraseDe('2027-01-01', [], 0), fraseDe('2027-01-01', [], 11)); assert.equal(new Set(FRASES).size, FRASES.length); assert.equal(fraseDe('2027-01-01', ['Mía'], 0), 'Mía')
})
test('todas las imágenes que usa la app existen', () => {
  const hay = new Set(readdirSync(new URL('../public/img/', import.meta.url)).map(x => x.replace('.webp', '')))
  for (const n of [...(Array.isArray(IMAGENES) ? IMAGENES.map(x => x.n ?? x[0]?.length > 1 ? (x.n ?? x[0]) : x) : Object.keys(IMAGENES)), ...Object.values(MOOD).flatMap(m => m.i)]) assert.ok(hay.has(n), n)
})
