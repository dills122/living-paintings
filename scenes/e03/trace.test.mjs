import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { DAY, MINUTE } from '../../engine/living-timeline.js'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import world, { LEG } from './world.js'
import { keel } from './navigation.js'

const fresh = () => buildWorld(manifest,world)
const run = fresh()
const [t0,t1,t2] = manifest.reviewUTC.map(Date.parse)
const epoch=Date.parse(manifest.epoch)
assert.equal(manifest.speed,24)
assert.equal(epoch,Date.parse('2026-12-28T01:12:00Z'))
assert.equal(worldTime(manifest,epoch+30000)-epoch,LEG)
const before=run.at(t0)
assert.equal(before.state.landing,'main')
assert.equal(before.state.lastCut.stairs,null)
assert.equal(before.signals.stairsVisible,false)
assert(keel(before.signals).x<433)
const events=run.events(t0,t2+10*LEG)
const pack=events.find(e=>e.type==='pack')
const detour=events.find(e=>e.type==='detour')
const cut=events.find(e=>e.type==='cut')
assert(pack.start<detour.start && detour.start<t1)
assert.equal(cut.data.lane,'stairs')
assert.equal(cut.start,detour.start+11*MINUTE)
assert.equal(run.at(pack.start-1).state.pack,null)
assert(run.at(pack.start).state.pack)
const during=run.at(t1)
assert(during.signals.fresh && during.signals.stairs)
assert(during.signals.packHeight>.95)
assert(keel(during.signals).progress>.6 && keel(during.signals).progress<.9)
assert.equal(run.at(cut.start-1).state.lastCut.stairs,null)
assert.equal(run.at(cut.start).state.lastCut.stairs,cut.start)
assert.equal(run.at(pack.end).state.clearedAt,pack.end)
const after=run.at(t2)
assert.equal(after.state.pack,null)
assert(!after.active.some(e=>e.type==='pack'))
assert(!after.signals.fresh)
assert(after.signals.stairsVisible && after.signals.stairs)
assert(after.signals.mainFrost>.85 && after.signals.mainFrost>during.signals.mainFrost)
assert.deepEqual(after.state.shoals,[{at:cut.start,lane:'stairs',drift:cut.data.drift}])
assert.deepEqual(after,fresh().at(t2))
console.log('PASS jam cleared, fork retained, idle main channel refreezing:',after.signals.mainFrost.toFixed(3))

// Check that the visible trace survives even the END of the diversion.
const resumed=run.at(detour.end+3*LEG)
assert.equal(resumed.state.landing,'main')
assert(resumed.signals.stairsVisible && resumed.signals.stairsFrost>.97)
assert.equal(resumed.state.lastCut.stairs,cut.start)
assert(resumed.state.lastCut.main>detour.end)
assert.equal(resumed.state.shoals.length,2)
assert.deepEqual(resumed,fresh().at(resumed.time))
console.log('PASS normal route restored, eastern cut frozen and both ridges retained')

// Sweep the interruption and the next start at one simulation second per
// sample (24 samples per wall second). A seek on the same cursor must agree.
const playback=fresh()
for(let t=t0;t<t2;t+=1000) playback.at(t)
assert.deepEqual(playback.at(t2),after)
assert.deepEqual(playback.at(t0),before)
assert.deepEqual(playback.at(t1),during)
assert.deepEqual(playback.at(t2),after)
console.log('PASS continuous playback, rewind, and direct seek')

const now=Date.now()
const today=worldTime(manifest,now)
const tomorrow=worldTime(manifest,now+DAY)
const walker=fresh()
let previous=epoch
for(const [name,time] of [['live',today],['+24 wall hours',tomorrow]]) {
  for(let t=previous;t<time;t+=LEG) walker.at(t)
  const expected=walker.at(time)
  const start=performance.now()
  const read=fresh().at(time)
  const ms=(performance.now()-start).toFixed(2)
  assert.deepEqual(read,expected)
  assert(read.state.shoals.length<=4)
  assert(JSON.stringify(read.state).length<1024)
  assert(Number.isFinite(keel(read.signals).angle))
  console.log('PASS',name,new Date(time).toISOString(),ms+' ms cold',read.state.diversions,'diversions',JSON.stringify(read.state).length,'bytes state')
  previous=time
}

const history=fresh().events(epoch,tomorrow)
let last=epoch, count=0
const durations=new Set()
for(const e of history) {
  if(e.type!=='detour') continue
  assert(e.start>=last,'Overlapping detours')
  assert.equal((e.start-epoch)%(2*LEG),0)
  assert.equal((e.end-e.start)%(2*LEG),0)
  durations.add((e.end-e.start)/LEG)
  last=e.end
  count++
}
assert(count>100 && durations.size>1)
console.log('PASS',count,'non-overlapping diversions, lengths in crossings:',[...durations].sort().join(', '))
// Longevity sample only. Keep the release's default replay guard intact.
const distant=worldTime(manifest,now+30*DAY)
const coldStart=performance.now()
const far=fresh().at(distant)
const farMs=performance.now()-coldStart
assert(far.state.shoals.length<=4 && JSON.stringify(far.state).length<1024)
assert(far.state.diversions>count && Number.isFinite(keel(far.signals).progress))
assert.deepEqual(walker.at(distant),far)
console.log('PASS +30 wall days',new Date(distant).toISOString(),farMs.toFixed(2)+' ms cold',far.state.diversions,'diversions',JSON.stringify(far.state).length,'bytes state')
