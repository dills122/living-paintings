import assert from 'node:assert/strict'
import { buildWorld } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition from './world.js'

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)
const playback = fresh()
for (let t = before; t < during; t += 1000) playback.at(t)
const blocked = playback.at(during)
assert(blocked.active.some(e => e.type === 'pack'))
assert(blocked.active.some(e => e.type === 'detour'))
assert.equal(blocked.state.lastCut.stairs, null)

const checkpoint = JSON.parse(JSON.stringify(playback.save()))
assert.equal(checkpoint.time, during)
const restored = fresh()
assert.equal(restored.restore(checkpoint), true)
assert.deepEqual(restored.at(during), blocked)

for (let t = during + 1000; t < after; t += 1000) playback.at(t)
const resumed = restored.at(after)
assert.deepEqual(resumed, playback.at(after))
assert.deepEqual(resumed, fresh().at(after))

// The queued cut and ice clearance must both survive the save.
assert.equal(resumed.state.pack, null)
assert.equal(resumed.state.lastCut.stairs, Date.parse('2026-12-28T09:23:00Z'))
assert.equal(resumed.state.clearedAt, Date.parse('2026-12-28T09:30:00Z'))
assert(resumed.signals.stairsVisible && resumed.signals.mainFrost > .85)
console.log('PASS JSON checkpoint restored during diversion, full snapshot matches playback and cold read')
