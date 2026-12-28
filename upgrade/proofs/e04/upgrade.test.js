import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildWorld } from '../../jam/runtime.js'
import definition from './world.js'

const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url)))
const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)

const source = fresh()
source.at(before)
const blocked = source.at(during)
const fault = blocked.active.find(event => event.type === 'blockage')
assert(fault && fault.start < during && during < fault.end)
assert.equal(blocked.signals.clogged, true)
const saved = JSON.parse(JSON.stringify(source.save()))
assert.equal(saved.time, during)

const resumed = fresh()
assert.equal(resumed.restore(saved), true)
assert.deepEqual(resumed.at(during), blocked)
const repaired = resumed.at(after)

const playback = fresh()
for (let t = before; t < after; t += 3_600_000) playback.at(t)
assert.deepEqual(repaired, playback.at(after))
assert.deepEqual(repaired, fresh().at(after))
assert.equal(repaired.state.fault.flushed, fault.end)
assert.equal(repaired.state.repairs, blocked.state.repairs + 1)
assert.equal(repaired.signals.clogged, false)
assert(Math.min(...repaired.signals.straw) > .9, 'Repaired spray must still cross a gold ring')
console.log('PASS JSON checkpoint during blockage, restore, playback and cold read agree after repair')
