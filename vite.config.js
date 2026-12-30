import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
const hecha = new Date()
/** Al compilar, apunta la lista de archivos para que la app abra sin conexión y se actualice sola. */
const enLinea = { name: 'en-linea', apply: 'build', closeBundle() {
  const V = Object.fromEntries(readdirSync('dist', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`.replace(/^dist\//, '')).filter(r => !/^(index\.html|sw\.js|version\.json|\.)/.test(r)).sort().map(r => [r, createHash('sha256').update(readFileSync('dist/' + r)).digest('hex').slice(0, 10)]))
  const ya = Object.keys(V).filter(r => !/latin-ext|vietnamese|cyrillic|\.woff$/.test(r))
  writeFileSync('dist/sw.js', readFileSync('herramientas/sw.js', 'utf8').replace('__ARCHIVOS__', JSON.stringify(V)).replace('__PRIMERO__', JSON.stringify(ya))); writeFileSync('dist/version.json', JSON.stringify({ hecha: hecha.toISOString() })) } }
export default defineConfig({
  base: './',
  define: { __HECHA__: JSON.stringify(hecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })) },
  plugins: [enLinea],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: { target: 'safari17', assetsInlineLimit: 0, modulePreload: false },
})
