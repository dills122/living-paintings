import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { DAY, HOUR } from '../../engine/living-timeline.js'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition from './world.js'
import { blocking } from './rig.js'
import { edgeX } from './hull.js'

const fresh=()=>buildWorld(manifest,definition)
const epoch=Date.parse(manifest.epoch)
const [before,during,after]=manifest.reviewUTC.map(Date.parse)
const world=fresh()
const rounded=ms=>Math.round(ms*100)/100
function conserved({state:s}) {
  assert.equal(s.totalCut,s.shipped+s.stack.length+Number(s.inSlings!==null))
  assert.ok(s.stack.length<=6)
  assert.ok(s.removed<=6)
}

const dawn=world.at(before)
assert.equal(dawn.state.removed,0)
assert.equal(dawn.state.stack.length,0)
assert.equal(blocking(dawn,false).fire,0)

// Cross all three transfers in small steps, then cold-seek directly into
// the instant when the third plate is between the ship and the lighter.
for(let t=before;t<during;t+=15800)conserved(world.at(t))
const lift=world.at(during)
assert.deepEqual(lift,fresh().at(during))
assert.equal(lift.state.removed,3)
assert.equal(lift.active[0].type,'carry')
assert.equal(lift.state.inSlings.number,3)
assert.deepEqual(lift.state.stack.map(p=>p.number),[1,2])
const pose=blocking(lift,false)
assert.ok(pose.x>1000 && pose.x<1120 && pose.flame>0)
assert.deepEqual(blocking(lift,true).load,pose.load)
const landing=lift.active[0].end
const landed=world.at(landing)
assert.deepEqual(landed.state.stack.at(-1),lift.state.inSlings)
assert.equal(landed.state.inSlings,null)
assert.equal(blocking(landed,false).type,'return')
assert.equal(blocking(landed,false).u,0)
const middle=world.at(landing+19*30000)
assert.equal(blocking(middle,false).u,.5)
assert.equal(blocking(middle,true).u,1)
assert.deepEqual(world.at(landing+19*60000-1).state,landed.state)
assert.equal(blocking(world.at(landing+19*60000),false).type,'pilot')
assert.equal(world.at(epoch+12*HOUR).state.removed,3)

for(let t=epoch+12*HOUR;t<after;t+=17300)conserved(world.at(t))
const dusk=world.at(after)
assert.deepEqual(dusk,fresh().at(after))
assert.ok(dusk.state.ship.swell>.71,'The first evening flood is the early stop')
assert.equal(blocking(dusk,false).presence,0)
assert.equal(blocking(dusk,false).flame,0)
assert.equal(dusk.state.removed,5)
assert.equal(edgeX(dusk.state.removed)-edgeX(dawn.state.removed),250)
assert.deepEqual(dusk.state.stack.map(p=>p.number),[1,2,3,4,5])
assert.deepEqual(dusk.state.stack[2],lift.state.inSlings)
assert.equal(dusk.state.ship.serial,dawn.state.ship.serial)
assert.equal(world.at(epoch+22*HOUR).state.removed,5)
const tomorrow=world.at(epoch+DAY)
assert.equal(tomorrow.state.ship.serial,2)
assert.equal(tomorrow.state.shipped,5)
assert.equal(tomorrow.state.removed,0)
assert.equal(world.at(epoch+DAY+3*HOUR).state.stack[0].number,6)
assert.deepEqual(world.at(after),dusk)
console.log('PASS first berth, 0 → 3 → 5 cuts. Plate 3 preserved. Five shipped and plate 6 landed on the next day.')

// Compare a single cold visit with incremental reads across the same history.
// All targets are wall times, converted once by the gallery clock.
const now=Date.now()
const cursor=fresh()
let advanced=epoch
const close=Date.parse('2026-12-28T04:33:00Z')
const cases=[['close',close],['close + 1 day',close+DAY],['close + 30 days',close+30*DAY]]
// Keep this historical test runnable after the jam's verified horizon.
if(now>=epoch && now<=close+30*DAY)cases.push(['live',now])
if(now>=epoch && now<=close+29*DAY)cases.push(['live + 24h',now+DAY])
for(const [label,wall] of cases.sort((a,b)=>a[1]-b[1])) {
  const goal=worldTime(manifest,wall)
  if(goal<epoch)continue
  const step=goal-advanced>500*DAY ? 10*DAY : 12*HOUR
  while(advanced+step<goal){
    advanced+=step
    conserved(cursor.at(advanced))
  }
  const playback=cursor.at(goal)
  advanced=goal
  const t=performance.now()
  const seek=fresh().at(goal)
  const ms=rounded(performance.now()-t)
  assert.deepEqual(seek,playback)
  conserved(seek)
  if(label==='close + 30 days') {
    assert.equal(seek.day,7230)
    assert.equal(seek.state.totalCut,41349)
  }
  console.log('PASS',label,new Date(goal).toISOString(),ms+' ms cold',
    JSON.stringify(seek.state).length+' state characters',seek.state.totalCut+' cut',seek.state.shipped+' shipped')
}

