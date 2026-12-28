import assert from 'node:assert/strict'
import {buildWorld} from '../../jam/runtime.js'
import manifest from './manifest.json' with {type:'json'}
import definition from './world.js'

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)
const playback = fresh()
assert.equal(playback.at(before).state.sail, 'linen')
const torn = playback.at(during)
assert.equal(torn.state.sail, 'torn')
const squall = torn.active.find(event => event.type === 'squall')
assert.ok(squall && squall.start < during && during < squall.end)

const saved = JSON.parse(JSON.stringify(playback.save()))
assert.equal(saved.time, during)
const resumed = fresh()
assert.equal(resumed.restore(saved), true)
assert.deepStrictEqual(resumed.at(during), torn)

const repaired = resumed.at(after)
assert.deepStrictEqual(repaired, playback.at(after))
assert.deepStrictEqual(repaired, fresh().at(after))
assert.equal(repaired.state.sail, 'patched')
assert.equal(repaired.state.mendedAt, squall.end)
assert.equal(repaired.signals.repair, 0)
console.log('PASS mid-squall JSON restore, patched sail, playback and cold snapshot equality')
