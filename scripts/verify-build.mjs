import { readFile, readdir, access } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const root = 'dist'
const assets = await readdir(join(root,'assets'))
const wasm = assets.filter(name => name.endsWith('.wasm'))
assert.ok(wasm.length, 'PHP WebAssembly is missing')
for (const name of wasm) {
  const bytes = await readFile(join(root,'assets',name))
  assert.equal(bytes.subarray(0,4).toString('hex'), '0061736d', name)
}
const html = await readFile(join(root,'index.html'),'utf8')
assert.ok(!html.includes('127.0.0.1') && !html.includes('src="/'), 'Use relative paths in production')
for (const [,file] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) await access(join(root,file))
await access(join(root,'licenses','manifest.json'))
console.log('PHP Lab Web: checked HTML, licences and '+wasm.length+' WebAssembly files')
