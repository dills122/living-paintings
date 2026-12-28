import assert from 'node:assert/strict'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import definition, { FLOOD, FIRST_SLIP, GROUND, FALL } from './world.js'
import manifest from './manifest.json' with {type:'json'}

// Run from the studio root with node scenes/e08/trace.test.js.
const epoch=Date.parse(manifest.epoch)
const [before,during,after]=manifest.reviewUTC.map(Date.parse)
const slip=epoch+FIRST_SLIP
const rest=slip+GROUND
const fresh=()=>buildWorld(manifest,definition)
const world=fresh()
assert.equal(manifest.speed,240)
assert.equal(FLOOD/manifest.speed,180_000)
assert.equal(world.at(before).state.openedAt,null)
assert.equal(world.at(slip-1).active[0].type,'fracture')
const hinge=world.at(slip)
assert.equal(hinge.state.openedAt,slip)
assert.equal(hinge.state.tooth,null)
assert.equal(hinge.active[0].type,'calving')
assert.equal(world.at(during).active[0].progress,.5)
assert.equal(world.at(slip+FALL).active.length,0)
const afloat=world.at(rest-1).state.travelling
assert.equal(afloat.id,0)
assert.equal(afloat.landed,rest)
assert.deepEqual(world.at(rest).state.tooth,afloat)
const returned=world.at(after)
assert.equal(returned.active.length,0)
assert.equal(returned.state.travelling,null)
assert.deepEqual(returned.state.tooth,afloat)
assert.equal(returned.state.tooth.chips.length,9)
assert.deepEqual(returned.state.tooth.site,[789,669])
assert.ok(returned.state.tooth.site[1]>returned.state.tooth.origin[1])
assert.deepEqual(returned,fresh().at(after))

// A second flood replaces no part of the first tooth. Later floods rotate
// through four other shoals, carrying out their previous small deposits.
for(let i=1;i<=8;i++){
  const next=world.at(after+i*FLOOD)
  assert.deepEqual(next.state.tooth,afloat)
  assert.equal(next.state.openedAt,slip)
  assert.equal(next.state.shoals[(i-1)%4].id,i)
  assert.equal(next.state.shoals.filter(Boolean).length,Math.min(i,4))
  assert.deepEqual(next,fresh().at(after+i*FLOOD))
}
assert.deepEqual(world.at(before),fresh().at(before))
console.log('PASS · seam, fall, landing and nine chips, four changing shoals, rewind')

const live=Date.now()
const oneDay=86400000
for(const [tag,wall] of [['live',live],['close',Date.parse('2026-12-28T04:33:00Z')],['tomorrow',live+oneDay],['week',live+7*oneDay],['30 days',live+30*oneDay]]){
  const when=worldTime(manifest,wall)
  const start=performance.now()
  const cold=fresh().at(when)
  const ms=performance.now()-start
  const warm=world.at(when)
  assert.deepEqual(cold,warm)
  const {state}=cold
  assert.equal(state.totalFalls,Math.floor((when-slip)/FLOOD)+1)
  if(when>=rest) assert.deepEqual(state.tooth,afloat)
  const bytes=Buffer.byteLength(JSON.stringify(state))
  assert.ok(bytes<3500)
  console.log('PASS',tag,new Date(wall).toISOString(),'→',new Date(when).toISOString(),state.totalFalls,'falls,',bytes,'bytes, cold',ms.toFixed(2),'ms')
}
