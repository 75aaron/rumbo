import test from 'node:test'
import assert from 'node:assert/strict'
import { llaveDe as lenta, cierra, destapa, normaliza } from '../src/entrada.js'
const llaveDe = (c, s) => lenta(c, s, 1000), sal = new Uint8Array(16).fill(7), texto = JSON.stringify({ plan: { n: 'Prueba', m: [] }, fotos: { a: 'x'.repeat(5000) } })
test('el código abre lo suyo aunque se escriba con espacios o en minúsculas', async () => {
  assert.equal(normaliza(' ab-c 12 '), 'ABC12'); const b = await cierra(await llaveDe('ABC12', sal), sal, texto), k = await llaveDe(' abc 12', b.slice(0, 16))
  assert.deepEqual(await destapa(k, b), JSON.parse(texto)); assert.ok(!Buffer.from(b).includes('Prueba'))
})
test('otro código no abre nada y el mismo contenido da siempre el mismo archivo', async () => {
  const k = await llaveDe('ABC12', sal), b = await cierra(k, sal, texto); assert.equal(await destapa(await llaveDe('ABC13', sal), b), null)
  assert.deepEqual(await cierra(k, sal, texto), b); assert.notDeepEqual((await cierra(k, sal, texto + ' ')).slice(16, 28), b.slice(16, 28))
})
