import assert from 'node:assert/strict'
import { buildWorld } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition from './world.js'

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)
const source = fresh()
const lift = source.at(during)
assert.equal(lift.active[0].type, 'carry')
assert.equal(lift.state.inSlings.number, 3)
assert.equal(lift.state.stack.length, 2)

const checkpoint = JSON.parse(JSON.stringify(source.save()))
assert.equal(checkpoint.time, during)
const resumed = fresh()
assert.equal(resumed.restore(checkpoint), true)
assert.deepEqual(resumed.at(during), lift)
const result = resumed.at(after)

const playback = fresh()
for (let t = before; t < after; t += 60000) playback.at(t)
assert.deepEqual(result, playback.at(after))
assert.deepEqual(result, fresh().at(after))
assert.equal(result.state.inSlings, null)
assert.deepEqual(result.state.stack.map(plate => plate.number), [1, 2, 3, 4, 5])
assert.deepEqual(result.state.stack[2], lift.state.inSlings)
console.log('PASS mid-lift JSON restore, playback and cold read agree. Plate 3 landed once in the five-plate stack.')
