// Re-run the entry proofs without changing the frozen scene folders.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import catalogue from '../gallery/catalogue.json' with { type: 'json' }
import { scene } from '../jam/scene.js'

const run = (...args) => execFileSync(process.execPath, args, {
  encoding: 'utf8', timeout: 120000, stdio: ['ignore','pipe','inherit']
})
let passed = 0
for (const { id } of catalogue) {
  const { manifest } = scene(id)
  const dir = 'scenes/' + id
  assert.ok(existsSync(dir + '/README.md'), id + ' is missing its submission guide')
  for (const kind of ['first','before','during','after']) {
    const png = readFileSync(dir + '/evidence/' + kind + '.png')
    assert.equal(png.toString('ascii',1,4), 'PNG')
    assert.ok(png.readUInt32BE(16) && png.readUInt32BE(20))
  }
  if (!process.argv.includes('--source-only')) {
    assert.ok(readdirSync(dir+'/evidence').some(n=>/^motion\.(webm|mp4|mov)$/.test(n)))
  }
  const proofs = readdirSync(dir).filter(n=>/^(trace|replay)\.test\.[cm]?js$/.test(n))
  assert.ok(proofs.length, id + ' needs a scene-specific test')
  const replay = run('jam/replay.js',id)
  assert.ok(replay.includes('PASS ' + id))
  const proof = run('--test','--test-reporter=tap', ...proofs.map(name=>dir+'/'+name))
  const tests = Number(proof.match(/# pass (\d+)/)?.[1])
  assert.ok(tests > 0, proof)
  passed += tests
  console.log('PASS', id, manifest.engine, 'replay +',tests,'assertion tests')
}
console.log(catalogue.length, 'scenes,', passed,'entry tests passed.')
