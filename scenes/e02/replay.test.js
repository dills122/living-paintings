import test from 'node:test'
import assert from 'node:assert/strict'
import manifest from './manifest.json' with { type: 'json' }
import { buildWorld, worldTime } from '../../jam/runtime.js'
import { HOUR, DAY, MINUTE } from '../../engine/living-timeline.js'
import definition, { FINISH, SNOW_TIME, TRIP } from './world.js'

const fresh = () => buildWorld(manifest, definition)
const [before, during, after] = manifest.reviewUTC.map(Date.parse)
const epoch = Date.parse(manifest.epoch)
const occupied = s => s.bays.filter(t => t !== null).length

test('two new windbreaks, two new snow banks and untouched sand in bay six', () => {
  const w = fresh()
  const arrival = w.at(before)
  assert.equal(occupied(arrival.state), 3)
  assert.equal(arrival.state.bays[3], null)
  assert.equal(arrival.signals.lee[3], 0)
  const work = w.at(during)
  assert.equal(work.state.task.i, 3)
  assert.equal(work.state.cut, 1)
  assert.ok(work.active.some(e => e.type === 'trip'))
  const tied = work.state.task.start + FINISH
  assert.equal(w.at(tied - 1).state.bays[3], null)
  assert.equal(w.at(tied).state.bays[3], tied)
  assert.equal(w.at(tied).signals.lee[3], 0)
  assert.equal(w.at(tied + SNOW_TIME / 2).signals.lee[3], .5)
  const last = w.at(after)
  assert.equal(last.state.task, null)
  assert.equal(last.active.length, 0)
  assert.equal(occupied(last.state), 5)
  assert.equal(last.state.cut, 2)
  assert.deepEqual(last.signals.lee, [1,1,1,1,1,0,0,0,0])
  assert.equal(last.state.bays[3], tied)
  assert.equal(last.state.bays[5], null)
  assert.ok(last.signals.trail > 0)
  assert.deepEqual(fresh().at(after), last)
  assert.deepEqual(w.at(before), arrival)
  assert.deepEqual(w.at(after), last)
  // At dusk footprints are gone. The windbreak and snow remain.
  const dusk = w.at(after + 8 * HOUR)
  assert.equal(dusk.signals.trail, 0)
  assert.deepEqual(dusk.state.bays, last.state.bays)
  assert.deepEqual(dusk.signals.lee, last.signals.lee)
})

test('heavy snow stops work, a left bundle is reused on the next morning', () => {
  const w = fresh()
  const events = w.events(before, before + 3 * DAY)
  const interrupted = events.find(e => e.type === 'trip' && e.data.snowedOut)
  assert.ok(interrupted)
  const wake = w.at(interrupted.end + 30 * MINUTE)
  const gap = wake.state.loose.indexOf(true)
  assert.equal(gap, 6)
  assert.equal(wake.state.bays[gap], null)
  assert.equal(wake.signals.lee[gap], 0)
  assert.ok(wake.signals.storm > .6)
  const next = events.find(e => e.type === 'trip' && e.start > interrupted.end)
  const repair = w.at(next.start)
  assert.equal(repair.state.task.reclaim, true)
  assert.equal(repair.state.task.i, gap)
  const done = w.at(next.start + TRIP)
  assert.equal(done.state.loose[gap], false)
  assert.equal(done.state.bays[gap], next.start + FINISH)
  assert.equal(done.state.cut, wake.state.cut)
  assert.deepEqual(done, fresh().at(done.time))
})

test('a gale tears real bays out of the standing screen and work continues', () => {
  const w = fresh()
  const breach = w.events(epoch, epoch + 9 * DAY).find(e => e.type === 'breach')
  assert.ok(breach)
  const previous = w.at(breach.start - 1)
  const damaged = w.at(breach.start)
  for (const i of breach.data.torn) {
    assert.notEqual(previous.state.bays[i], null)
    assert.equal(damaged.state.bays[i], null)
    assert.equal(damaged.state.loose[i], true)
    assert.equal(damaged.signals.lee[i], 0)
  }
  const later = w.at(breach.start + 10 * HOUR)
  assert.ok(occupied(later.state) > occupied(damaged.state))
  assert.equal(later.state.damaged, breach.start)
  assert.deepEqual(fresh().at(later.time), later)
})

test('exact live time, tomorrow and one week away agree with day-by-day playback', t => {
  const now = Date.now()
  const continuous = fresh()
  let cursor = epoch
  for (const wall of [now, now + DAY, now + 7 * DAY]) {
    const time = worldTime(manifest, wall)
    while (cursor + DAY < time) continuous.at(cursor += DAY)
    cursor = time
    const expected = continuous.at(time)
    const start = performance.now()
    const cold = fresh().at(time)
    const elapsed = performance.now() - start
    assert.deepEqual(cold, expected)
    const bytes = Buffer.byteLength(JSON.stringify(cold.state))
    assert.ok(bytes < 1600)
    t.diagnostic('wall ' + new Date(wall).toISOString() +
      '  world ' + new Date(time).toISOString() + '  ' + elapsed.toFixed(2) +
      ' ms cold  ' + bytes + ' state bytes')
  }
})
