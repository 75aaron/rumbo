// El mismo servidor de sincronización, en este ordenador y con la base de datos en memoria. Solo para pruebas: node herramientas/servidor-local.mjs
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import w from '../servidor/index.js'
const bd = new DatabaseSync(':memory:'); bd.exec(readFileSync(new URL('../servidor/esquema.sql', import.meta.url), 'utf8'))
const mete = a => a.map(x => x instanceof ArrayBuffer ? new Uint8Array(x) : x)
const BD = { prepare: s => { const q = bd.prepare(s); let a = []; const o = { bind: (...x) => (a = mete(x), o), first: async () => q.get(...a) ?? null, run: async () => ({ meta: { changes: Number(q.run(...a).changes) } }) }; return o } }
createServer(async (r, s) => {
  const p = []; for await (const x of r) p.push(x); const c = Buffer.concat(p)
  const q = await w.fetch(new Request('http://local' + r.url, { method: r.method, headers: r.headers, body: c.length ? c : undefined }), { BD })
  console.log(r.method, r.url, q.status, c.length); s.writeHead(q.status, Object.fromEntries(q.headers)); s.end(Buffer.from(await q.arrayBuffer()))
}).listen(5211, () => console.log('http://localhost:5211'))
