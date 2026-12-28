import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildWorld } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition from './world.js'
import { floodedHouses } from './tideline.js'

test('A checkpoint during weaving retains the cart and completes the dike repairs once', () => {
  const fresh = () => buildWorld(manifest, definition)
  const [before, during, after] = manifest.reviewUTC.map(Date.parse)
  const playback = fresh()
  const initial = playback.at(before)
  const working = playback.at(during)
  for (const type of ['weave', 'convoy']) {
    assert.ok(working.active.some(e => e.type === type && e.progress > 0 && e.progress < 1))
  }
  const saved = JSON.parse(JSON.stringify(playback.save()))
  assert.equal(saved.time, during)
  const restored = fresh()
  assert.equal(restored.restore(saved), true)
  assert.deepEqual(restored.at(during), working)

  const result = restored.at(after)
  assert.deepEqual(result, playback.at(after))
  assert.deepEqual(result, fresh().at(after))
  assert.equal(result.state.deliveries, 1)
  assert.deepEqual(result.state.courses, [0, 0, 0])
  assert.equal(result.signals.tide, initial.signals.tide)
  assert.equal(floodedHouses(initial.signals.basin), 3)
  assert.equal(floodedHouses(result.signals.basin), 1)
})
