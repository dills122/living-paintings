import assert from 'node:assert/strict'
import { buildWorld } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition from './world.js'

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)
const source = fresh()
source.at(before)
const lifted = source.at(during)
assert(lifted.active.some(e => e.type === 'lift' && e.progress === .5))
assert.equal(lifted.signals.current.width, 0)

const saved = JSON.parse(JSON.stringify(source.save()))
assert.equal(saved.time, during)
const restored = fresh()
assert.equal(restored.restore(saved), true)
assert.deepEqual(restored.at(during), lifted)
const result = restored.at(after)

const playback = fresh()
for (let t = before; t < after; t += 250) playback.at(t)
assert.deepEqual(result, playback.at(after))
assert.deepEqual(result, fresh().at(after))
const gaps = result.state.history.filter(mark => mark.width === 0)
assert.deepEqual(gaps.map(mark => mark.slot + 1), [12, 24])
assert.deepEqual(gaps[0], lifted.signals.current)
console.log('PASS JSON checkpoint during lift, restore true, playback and cold seek agree, gaps on swings 12 and 24')
