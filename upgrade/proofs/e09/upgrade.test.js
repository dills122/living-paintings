import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildWorld } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition from './world.js'

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)

test('the island survives a JSON checkpoint while the lapwing is airborne', () => {
  const playback = fresh()
  for (let t = before; t < after; t += 10_000) playback.at(t)
  const expected = playback.at(after)
  const cold = fresh().at(after)

  // Exercise both a queued turn and the decision already made at review.
  for (const instant of [Date.parse('2026-12-28T07:30:00Z'), during]) {
    const source = fresh()
    const flight = source.at(instant)
    assert.equal(flight.signals.bird.type, 'rise')
    assert.equal(!!flight.state.spared, instant === during)
    const checkpoint = JSON.parse(JSON.stringify(source.save()))
    assert.equal(checkpoint.time, instant)

    const resumed = fresh()
    assert.equal(resumed.restore(checkpoint), true)
    assert.deepEqual(resumed.at(instant), flight)
    const result = resumed.at(after)
    assert.deepEqual(result, expected)
    assert.deepEqual(result, cold)
    assert.deepEqual(result.state.cuts.map(cut => cut.spared), [true])
    assert.equal(result.signals.patch, 1)
  }
})
