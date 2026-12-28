// Run from the repository root, on the studio's Node 22.23.3.
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {buildWorld, worldTime} from '../../jam/runtime.js'
import {DAY, SECOND, MINUTE} from '../../engine/living-timeline.js'
import manifest from './manifest.json' with {type:'json'}
import definition from './world.js'

const epoch=Date.parse(manifest.epoch)
const world=()=>buildWorld(manifest,definition)
const [a,b,c]=manifest.reviewUTC.map(Date.parse)
const times=[a,b,c]
const cold=t=>world().at(t)

assert.equal(manifest.speed,4)
assert.equal(epoch,Date.parse('2026-12-28T00:40:00Z'))
assert.ok(epoch<a && a<b && b<c)
const play=world()
const through=[]
const rate=24
let count=0
// Advance at display cadence, including the exact review instants.
for(let frame=0; ;frame++) {
  const t=worldTime(manifest, epoch+Math.floor(frame*SECOND/rate))
  const snapshot=play.at(t)
  count++
  if(times.includes(t)) {
    assert.deepStrictEqual(snapshot,cold(t))
    through.push(snapshot)
  }
  if(t>=c) break
}
assert.equal(through.length,3)
const [before,during,after]=through
assert.deepStrictEqual(through.map(f=>f.state.sail),['linen','torn','patched'])
assert.equal(before.state.toreAt,null)
assert.equal(during.active[0].type,'squall')
assert.equal(during.state.mendedAt,null)
assert.equal(during.signals.repair,1)
assert.equal(after.active.length,0)
assert.equal(after.state.toreAt,epoch+30*MINUTE)
assert.equal(after.state.mendedAt,epoch+40*MINUTE)
assert.equal(after.signals.repair,0)
assert.equal(before.signals.angle,after.signals.angle)
assert.equal(before.signals.lift,after.signals.lift)
assert.deepStrictEqual(through.map(f=>f.signals.stock),[4,3,3])
assert.deepStrictEqual(through.map(f=>f.state.delivered),[1,2,2])
assert.ok(before.signals.loaded && after.signals.loaded)
console.log('PASS',count,'uninterrupted snapshots, 3 cold seeks, one repair at the same bearing as intact linen')

// Edges are inclusive in the timeline. The stopped shaft restarts from
// the very same angle after the repair, including across the run boundary.
const wind=Math.PI*2
for(const t of [30*MINUTE,40*MINUTE,60*MINUTE,DAY]) {
  const delta=cold(epoch+t).signals.angle-cold(epoch+t-1).signals.angle
  assert.ok(Math.abs(delta-Math.round(delta/wind)*wind)<.0002)
}
assert.equal(cold(epoch+30*MINUTE-1).state.sail,'linen')
assert.equal(cold(epoch+40*MINUTE-1).state.sail,'torn')
assert.equal(cold(epoch+40*MINUTE).state.sail,'patched')
assert.equal(cold(b-SECOND).signals.angle,cold(b+SECOND).signals.angle)
assert.notEqual(after.signals.angle,cold(c+SECOND).signals.angle)

const inspect=t=>cold(epoch+t*SECOND)
assert.equal(inspect(389).signals.loaded,true)
assert.equal(inspect(390).signals.loaded,false)
assert.equal(inspect(390).state.delivered,1)
assert.equal(inspect(667).signals.stock,5)
assert.equal(inspect(668).signals.stock,4)
assert.equal(inspect(798).signals.loaded,false)
assert.equal(inspect(799).signals.loaded,true)
const fifth=4*1200
assert.equal(inspect(fifth+668).signals.stock,0)
assert.equal(inspect(fifth+959).state.carts,1)
assert.equal(inspect(fifth+960).state.carts,2)
assert.equal(inspect(fifth+960).signals.stock,5)
console.log('PASS braking, restart, tip, pickup, sling, cart exchange')

const wallNow=Date.now()
const cursor=world()
let last=epoch
for(const delay of [0, DAY, 30*DAY]) {
  const t=worldTime(manifest,wallNow+delay)
  const t0=performance.now()
  const sought=cold(t)
  const ms=performance.now()-t0
  for(;last<t;last+=5*MINUTE) cursor.at(last)
  assert.deepStrictEqual(cursor.at(t),sought)
  assert.equal(sought.state.sail,'patched')
  assert.equal(sought.state.mendedAt,after.state.mendedAt)
  assert.equal(sought.state.delivered,Math.floor(((t-epoch)/SECOND+810)/1200))
  console.log('PASS wall +'+delay/DAY+'d',new Date(t).toISOString(),
    'cold',ms.toFixed(2)+' ms,',sought.state.delivered,'unloaded,',
    JSON.stringify(sought.state).length,'bytes of state')
}
assert.deepStrictEqual(cursor.at(a),before)
assert.deepStrictEqual(cursor.at(c),after)
console.log('PASS rewind and return')

