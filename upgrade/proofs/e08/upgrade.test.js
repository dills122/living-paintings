import assert from 'node:assert/strict'
import { buildWorld } from '../../jam/runtime.js'
import definition from './world.js'
import manifest from './manifest.json' with { type: 'json' }

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)
const source = fresh()
source.at(before)
const falling = source.at(during)
assert.equal(falling.active.find(e => e.type === 'calving')?.progress, 0.5)
assert.equal(falling.state.tooth, null)

const saved = JSON.parse(JSON.stringify(source.save()))
assert.equal(saved.time, during)
const resumed = fresh()
assert.equal(resumed.restore(saved), true)
assert.deepEqual(resumed.at(during), falling)
const result = resumed.at(after)

const playback = fresh()
playback.at(before)
playback.at(during)
assert.deepEqual(result, playback.at(after))
assert.deepEqual(result, fresh().at(after))
assert.equal(result.state.travelling, null)
assert.deepEqual(result.state.tooth, falling.state.travelling)
assert.deepEqual(result.state.tooth.site, [789, 669])
assert.equal(result.state.tooth.chips.length, 9)
console.log('PASS · restored mid-calving, grounded tooth and nine chips match playback and cold seek')
