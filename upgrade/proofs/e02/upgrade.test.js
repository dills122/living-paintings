import test from 'node:test'
import assert from 'node:assert/strict'
import { buildWorld } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition, { FINISH } from './world.js'

test('a mid-trip checkpoint preserves the scheduled tie and the new snowbanks', () => {
  const fresh = () => buildWorld(manifest, definition)
  const [before, during, after] = manifest.reviewUTC.map(Date.parse)
  const playback = fresh()
  playback.at(before)
  const carrying = playback.at(during)
  assert.ok(carrying.active.some(e => e.type === 'trip'))
  assert.equal(carrying.state.task.i, 3)
  assert.equal(carrying.state.bays[3], null)

  const saved = JSON.parse(JSON.stringify(playback.save()))
  assert.equal(saved.time, during)
  const restored = fresh()
  assert.equal(restored.restore(saved), true)
  assert.deepEqual(restored.at(during), carrying)

  const result = restored.at(after)
  assert.deepEqual(result, playback.at(after))
  assert.deepEqual(result, fresh().at(after))
  assert.equal(result.state.bays[3], carrying.state.task.start + FINISH)
  assert.deepEqual(result.signals.lee, [1, 1, 1, 1, 1, 0, 0, 0, 0])
})
