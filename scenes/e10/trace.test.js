import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import { DAY } from '../../engine/living-timeline.js'
import manifest from './manifest.json' with { type:'json' }
import definition, { PERIOD, CYCLE, OPEN_SLOTS, SECTORS } from './world.js'

const fresh=()=>buildWorld(manifest,definition)
const epoch=Date.parse(manifest.epoch)
const cursor=fresh()
const at=ms=>cursor.at(epoch+ms)
const count=s=>s.state.history.filter(mark=>mark.width>0).length
const first=at(0)
assert.equal(count(first),0)
assert.equal(first.state.ledges.filter(Boolean).length,0)
assert.equal(count(at(PERIOD/2-1)),0)
const cut=at(PERIOD/2)
assert.equal(count(cut),1)
assert.equal(cut.state.ledges.filter(Boolean).length,1)

const beforeLift=at(11*PERIOD-1)
assert.equal(count(beforeLift),11)
const up=at(11*PERIOD+PERIOD/2)
assert.equal(up.active[0].type,'lift')
assert.equal(up.signals.lift,1)
assert.equal(up.signals.current.width,0)
assert.equal(count(up),11)
assert.deepEqual(up.state.ledges,beforeLift.state.ledges)
assert.equal(at(CYCLE).active.length,0)
const through=at(CYCLE+PERIOD/2)
const [west,white,east]=through.state.history.slice(-3)
assert.deepEqual([west.slot,white.slot,east.slot],[10,11,12])
assert(west.width>0 && !white.width && east.width>0)
assert(west.lane<white.lane && white.lane<east.lane)
assert.notDeepEqual(through.state.ledges,beforeLift.state.ledges)

// Two narrow uncut fans should still interrupt the expanse in the after frame.
const [before,during,after]=manifest.reviewUTC.map(Date.parse).map(t=>fresh().at(t))
assert(count(before)<count(during) && count(during)<count(after))
assert.equal(during.signals.lift,1)
assert.equal(after.signals.lift,0)
assert.deepEqual(after.state.history.filter(m=>!m.width).map(m=>m.slot),[11,23])
assert.deepEqual(after.state.history[11],white)
assert.deepEqual(after.state.history[0],cut.state.history[0])
console.log('PASS', [before,during,after].map(count), 'completed cuts. Slots 12 and 24 still white.')

// As the first cut fills in, its displaced salt is still on the ledge.
const settled=at((OPEN_SLOTS+1)*PERIOD+PERIOD/2)
assert(!settled.state.history.some(m=>m.slot===0))
assert(settled.state.ledges.some(m=>m?.slot===0))
const events=fresh().events(epoch,epoch+CYCLE)
assert.deepEqual(events.map(e=>e.type),[...Array(11).fill('furrow'),'lift'])

// At the first day boundary, the projection between lifts must agree with
// the next committed set of grooves and banks. Test every stroke and gap.
const floorAt=s=>s.signals.plate ?? s.state
const previous=at(DAY-1)
let prior=floorAt(previous)
for(let i=0;i<11;i++) {
  const stamp=DAY+i*PERIOD+PERIOD/2
  const begin=floorAt(at(stamp-1))
  assert.deepEqual(begin.history,prior.history)
  const end=floorAt(at(stamp))
  assert.deepEqual(end.history.at(-1),begin.next)
  assert.equal(end.next.slot,begin.next.slot+1)
  assert.notDeepEqual(end.ledges,begin.ledges)
  prior=end
}
const secondLift=at(DAY+11*PERIOD)
assert.equal(secondLift.active[0].type,'lift')
assert.deepEqual(secondLift.state.history.slice(0,-1),prior.history.slice(1))
assert.deepEqual(secondLift.state.ledges,prior.ledges)
assert.equal(secondLift.state.history.at(-1).width,0)
console.log('PASS all projected cuts commit unchanged at the next lift')

const live=worldTime(manifest)
const close=Date.parse('2026-12-28T04:33:00Z')
const times=[live,close,live+DAY,epoch+7*DAY,epoch+30*DAY,live+30*DAY]
let last=epoch
const run=fresh()
for(const time of times.filter(t=>t>=epoch).sort((a,b)=>a-b)) {
  // Advance the comparison cursor in irregular pieces across cam and day
  // boundaries. The studio replay separately checks the fine-grained path.
  for(let t=last+931731;t<time;t+=931731) run.at(t)
  const normal=run.at(time)
  const start=performance.now()
  const cold=fresh().at(time)
  const ms=performance.now()-start
  assert.deepEqual(cold,normal)
  const plate=floorAt(cold)
  const {slot,current,swing}=cold.signals
  assert(plate.history.length<=OPEN_SLOTS+1)
  assert.equal(plate.ledges.length,SECTORS)
  assert.equal(slot,Math.floor((time-epoch)/PERIOD))
  assert.equal(current.slot,slot)
  assert.equal(plate.next.slot,slot+Number(slot%12===11 || swing>=.5))
  assert(plate.history.every(m=>(m.slot%12===11)===(m.width===0)))
  console.log('PASS cold seek',new Date(time).toISOString(),ms.toFixed(2)+'ms',
    Buffer.byteLength(JSON.stringify(cold.state))+' bytes')
  last=time
}
assert.deepEqual(run.at(after.time),after)
console.log('PASS rewind and lasting salt banks')
