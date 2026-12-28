// Run from headquarters against an integrated submission. No DOM or renderer is involved.
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { scene } from '../jam/scene.js'
import { buildWorld, worldTime } from '../jam/runtime.js'

const { manifest, world } = scene(process.argv[2])
const { default: rules } = await import(pathToFileURL(world))
const [a,b,c] = manifest.reviewUTC.map(Date.parse)
const fresh = () => buildWorld(manifest, rules)
const result = { id: manifest.id, seed: manifest.seed, reviewUTC: manifest.reviewUTC }
const showing = fresh()
const before = showing.at(a)
const middle = showing.at(b)
const after = showing.at(c)
assert.deepStrictEqual(fresh().at(c), after)
assert.deepStrictEqual(showing.at(b), middle)
assert.deepStrictEqual(showing.at(a), before)
assert.deepStrictEqual(showing.at(c), after)
result.replay = true
try {
  assert.deepStrictEqual(before.state, after.state)
  result.changedState = false
} catch { result.changedState = true }
result.events = after.active.length
const now = Date.now()
for (const [key,offset] of [
  ['current',0], ['close',Date.parse('2026-12-28T04:33Z')-now],
  ['tomorrow',86400000], ['in30Days',30*86400000]
]) {
  try {
    const direct = fresh(), at = worldTime(manifest, now + offset)
    const start = performance.now()
    const frame = direct.at(at)
    const elapsed = performance.now() - start
    assert.deepStrictEqual(direct.at(at), frame)
    result[key] = { time: new Date(at).toISOString(), coldMs: Math.round(elapsed*10)/10 }
  } catch (error) { result[key] = { error: error.message } }
}
console.log(JSON.stringify(result))
