import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { DAY, HOUR } from '../../engine/living-timeline.js'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import definition from './world.js'
import { banks, closed, drops } from './irrigation.js'

const manifest = JSON.parse(readFileSync(new URL('./manifest.json',import.meta.url)))
const fresh = () => buildWorld(manifest,definition)
const [before,during,after] = manifest.reviewUTC.map(Date.parse)
const read = fresh()
const green = read.at(before)
const broken = read.at(during)
const restored = read.at(after)
const dryNozzles = s => s.signals.clogged ?
  drops.filter(r=>closed(r,banks[s.state.fault.bank])).length : 0

assert.equal(manifest.speed,720)
assert.equal(manifest.epoch,'2026-12-28T01:22:00Z')
assert(before < during && during < after)
assert.equal(green.signals.straw,null)
assert.equal(dryNozzles(green),0)
assert.equal(broken.active[0].type,'blockage')
assert.equal(dryNozzles(broken),6)
assert(Math.max(...broken.signals.straw)-Math.min(...broken.signals.straw)>.4,
  'The earlier part of a missed turn should be visibly drier')
assert.equal(restored.active.length,0)
assert.equal(dryNozzles(restored),0)
assert.equal(restored.state.fault.began,broken.state.fault.began)
assert.equal(restored.state.fault.bank,broken.state.fault.bank)
assert.equal(restored.state.fault.flushed,broken.active[0].end)
assert(restored.state.fault.flushed < after)
assert(Math.min(...restored.signals.straw)>.9,
  'The entire ring should still be gold after water returns')
assert(Math.abs(restored.signals.bearing-green.signals.bearing)<1e-8)
assert.deepEqual(restored,fresh().at(after))
assert.deepEqual(read.at(before),green)

const {began,flushed} = restored.state.fault
assert.equal(dryNozzles(read.at(began-1)),0)
assert.equal(dryNozzles(read.at(began)),6)
const partial = read.at(began+8*HOUR).signals.straw
const touched = partial.filter(a=>a>0).length
assert(touched>=31 && touched<=33,'Only the missed third of the circle can start to yellow')
assert.equal(dryNozzles(read.at(flushed-1)),6)
const flush = read.at(flushed)
assert.equal(dryNozzles(flush),0)
assert.equal(flush.signals.sinceFlush,0)
const healing = read.at(flushed+DAY*2)
assert(Math.max(...healing.signals.straw)<.85 && Math.min(...healing.signals.straw)>.05)
assert.equal(read.at(flushed+DAY*4).signals.straw,null)
const later = read.at(began+11*DAY)
assert.notEqual(later.state.fault.bank,broken.state.fault.bank)
assert(later.state.fault.began>flushed)
console.log('PASS 6 nozzles stop and restart. Damaged sectors at +8 h:',touched,
  'of 96. Minimum residual straw after repair:', Math.min(...restored.signals.straw).toFixed(3))
console.log('PASS gradual recovery and later blockage in another bank')

// Compare one cursor to two newly constructed worlds, including a full day
// away in wall time. The epoch also permits repeating this on a machine with an earlier clock.
const now = Math.max(Date.now(),Date.parse(manifest.epoch))
const live = worldTime(manifest,now)
const tomorrow = worldTime(manifest,now+DAY)
assert.equal(tomorrow-live,720*DAY)
const playing = fresh()
const quarter = playing.at(live+30000*manifest.speed)
const current = playing.at(live)
const turn = (quarter.signals.bearing-current.signals.bearing+2*Math.PI)%(2*Math.PI)
assert(Math.abs(turn-Math.PI/2)<1e-8)
for(const instant of [live,tomorrow]) {
  for(let t=live;t<instant;t+=6*HOUR) playing.at(t)
  const fromCursor = playing.at(instant)
  const start = performance.now()
  const cold = fresh().at(instant)
  const elapsed = performance.now()-start
  assert.deepEqual(cold,fromCursor)
  assert(JSON.stringify(cold.state).length<200,'Persistent state must stay compact')
  console.log('PASS cold seek',new Date(instant).toISOString(),'day',cold.day,'repairs',cold.state.repairs,
    'state',JSON.stringify(cold.state).length,'bytes,',elapsed.toFixed(2),'ms')
}
assert.deepEqual(playing.at(live),current)
console.log('PASS rewind to live and one quarter turn in 30 real seconds')

// An independent long jump with the engine's standard protections in place.
const distant=worldTime(manifest,now+30*DAY)
const start=performance.now()
const snapshot=fresh().at(distant)
const elapsed=performance.now()-start
assert.deepEqual(playing.at(distant),snapshot)
assert(snapshot.state.repairs>current.state.repairs)
console.log('PASS +30 wall days',new Date(distant).toISOString(),'day',snapshot.day,
  'repairs',snapshot.state.repairs,'state',JSON.stringify(snapshot.state).length,
  'bytes, cold',elapsed.toFixed(2),'ms')
