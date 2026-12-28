import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY, MINUTE } from '../../engine/living-timeline.js'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import manifest from './manifest.json' with {type:'json'}
import definition, { roundDays } from './world.js'

const fresh = () => buildWorld(manifest,definition)
const [before,during,after] = manifest.reviewUTC.map(Date.parse)
const epoch = Date.parse(manifest.epoch)

test('the lapwing interrupts mowing, then the island persists without a mower', () => {
  const w = fresh()
  const a = w.at(before)
  assert.equal(a.state.spared,null)
  assert.equal(a.state.cuts.length,0)
  assert.equal(a.signals.harvest,null)
  const events = w.events(before,after)
  assert.deepEqual(events.map(e=>e.type),['mow','rise','turnAside'])
  const [mow,rise,turn] = events
  assert.equal(w.at(rise.start).state.spared,null)
  assert.equal(w.at(turn.start-1).state.spared,null)
  const b = w.at(during)
  assert.equal(b.signals.harvest.stop,1)
  assert.equal(b.signals.bird.type,'rise')
  assert.deepEqual(b.state.spared,{...a.state.nest, roseAt:rise.start, at:turn.start})
  assert.equal(w.at(mow.end-1).state.cuts.length,0)
  assert.deepEqual(w.at(mow.end).state.cuts,[{ pass:0, at:mow.end, spared:true }])
  const c = w.at(after)
  assert.deepEqual(c.active,[])
  assert.equal(c.signals.harvest,null)
  assert.equal(c.signals.patch,1)
  assert.deepEqual(c.state.spared,b.state.spared)
  assert.equal(c.state.cuts[0].spared,true)

  // Prove the visible tuft is conditional on the recorded decision.
  const withoutTurn = buildWorld(manifest,{
    ...definition, rules:{...definition.rules,turnAside:{}}
  }).at(after)
  assert.equal(withoutTurn.state.cuts[0].spared,false)
  assert.equal(withoutTurn.signals.patch,0)
  const returning = fresh().at(before+DAY)
  assert.deepEqual(returning.state.spared,b.state.spared)
  assert.equal(returning.signals.patch,1)
  assert.equal(returning.state.cuts.length,1)
})

test('later passes keep the old nest and a new crop has its own history',()=>{
  const w = fresh()
  const original=w.at(after).state.spared
  for(let i=1;i<=2;i++){
    const f=w.at(after+i*DAY)
    assert.equal(f.state.cuts.length,i+1)
    assert.ok(f.state.cuts.every(cut=>cut.spared))
    assert.deepEqual(f.state.spared,original)
  }
  const fledged=w.at(after+3*DAY)
  assert.ok(fledged.state.fledgedAt>fledged.state.cuts[2].at)
  const next=w.at(after+roundDays*DAY)
  assert.equal(next.state.crop,1)
  assert.equal(next.state.cuts.length,1)
  assert.notDeepEqual(next.state.nest,{x:original.x,y:original.y})
  assert.equal(next.state.spared.at,original.at+roundDays*DAY)
})

test('from playback to a fresh world, including a day away at 240x', () => {
  const now=Date.now()
  const live=worldTime(manifest,now), tomorrow=worldTime(manifest,now+DAY)
  assert.equal(tomorrow-live,DAY*240)
  const w=fresh()
  for(let t=epoch;t<after;t+=MINUTE/6) w.at(t)
  const close=w.at(after)
  assert.deepEqual(close,fresh().at(after))
  for (const time of [live,tomorrow]) {
    const playback=w.at(time)
    const start=performance.now()
    const cold=fresh().at(time)
    const milliseconds=performance.now()-start
    assert.deepEqual(cold,playback)
    assert.ok(cold.state.cuts.length<=3)
    const bytes=Buffer.byteLength(JSON.stringify(cold.state))
    assert.ok(bytes<1024)
    console.log(new Date(time).toISOString(), 'cold seek ms',milliseconds.toFixed(2),'state bytes',bytes)
  }
  assert.deepEqual(w.at(before),fresh().at(before))
  assert.deepEqual(w.at(after),close)
})

test('the completed pass is present 30 real days after jam close',()=>{
  const closeWall=Date.parse('2026-12-28T04:33:00Z')
  const far=worldTime(manifest,closeWall+30*DAY)
  const start=performance.now()
  const direct=fresh().at(far)
  const elapsed=performance.now()-start
  assert.equal(direct.day,7230)
  assert.equal(direct.state.crop,1446)
  assert.deepEqual(direct.state.cuts.map(c=>c.spared),[true])
  assert.equal(direct.signals.patch,1)
  const bytes=Buffer.byteLength(JSON.stringify(direct.state))
  assert.ok(bytes<1024)
  console.log(new Date(far).toISOString(),'30 days after close, cold seek ms',elapsed.toFixed(2),'state bytes',bytes)
})
