import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DAY, HOUR, MINUTE } from '../../engine/living-timeline.js'
import { buildWorld, worldTime } from '../../jam/runtime.js'
import manifest from './manifest.json' with { type: 'json' }
import definition, {courseOrder} from './world.js'
import { floodedHouses, waterline } from './tideline.js'

const fresh = () => buildWorld(manifest, definition)
const zero = Date.parse(manifest.epoch)
const [before,during,after] = manifest.reviewUTC.map(Date.parse)
const instant = hours => zero + Math.round(hours * HOUR)
const area = shape => {
  let sum=0
  for(let i=0;i<shape.length;i+=2) {
    const j=(i+2)%shape.length
    sum+=shape[i]*shape[j+1]-shape[i+1]*shape[j]
  }
  return Math.abs(sum)/2
}

test('A load of willow needs stone to survive a returning tide', () => {
  const journey=fresh()
  const first=journey.at(before)
  const work=journey.at(during)
  assert.ok(work.active.some(e=>e.type==='weave'))
  assert.ok(work.active.some(e=>e.type==='convoy'))
  const woven=journey.at(instant(5.8))
  assert.equal(woven.state.wicker,3)
  assert.equal(woven.state.courses.length,0)
  const delivery=instant(7.5)
  assert.equal(journey.at(delivery-1).state.deliveries,0)
  const laid=journey.at(delivery)
  assert.equal(laid.state.wicker,0)
  assert.equal(laid.state.load,0)
  assert.equal(laid.state.deliveries,1)
  assert.deepEqual(laid.state.courses,[0,0,0])
  const result=journey.at(after)
  assert.equal(result.active.length,0)
  assert.deepEqual(result.state.courses,laid.state.courses)
  assert.equal(result.signals.tide,first.signals.tide)
  assert.ok(result.state.highMark>result.signals.basin)
  assert.equal(floodedHouses(first.signals.basin),3)
  assert.equal(floodedHouses(result.signals.basin),1)
  const fraction=area(waterline(result.signals.basin))/area(waterline(first.signals.basin))
  assert.ok(fraction<.8)
  console.log('At the same outside tide the flooded footprint is '+(fraction*100).toFixed(1)+'% of the original. Wet cottages fall from three to one.')
  const cursor=fresh()
  for(let t=zero;t<after;t+=MINUTE) cursor.at(t)
  assert.deepEqual(cursor.at(after),result)
  for(const t of [during,after,before,after])assert.deepEqual(cursor.at(t),fresh().at(t))
})

test('Spring surf takes the newest cribs, then the team returns', () => {
  const journey=fresh()
  const complete=journey.at(instant(44))
  const torn=journey.at(instant(47))
  assert.ok(torn.state.scoured>0)
  assert.ok(torn.state.courses.length>0)
  assert.deepEqual(torn.state.courses,complete.state.courses.slice(0,-torn.state.scoured))
  assert.ok(journey.at(instant(56)).state.courses.length>torn.state.courses.length)
  for(let i=5;i<100;i++){
    const a=journey.at(instant(12*i))
    assert.ok(a.state.courses.length>=1 && a.state.courses.length<=courseOrder.length)
    assert.ok(a.signals.basin>0 && a.signals.basin<=a.signals.tide)
  }
})

test('Cold reads match a running world at live wall time and one wall day later', () => {
  // Outside the supported live window, retain a runnable historical replay.
  const now = Date.now()
  const wall = now >= zero && now < zero+29*DAY ? now : Date.parse('2026-12-28T04:33:00Z')
  if (wall !== now) console.log('Using the jam close as wall-time origin')
  const continuous=fresh()
  let cursor=zero
  for (const at of [wall,wall+DAY]) {
    const worldInstant=worldTime(manifest,at)
    assert.ok(worldInstant>=zero,'The live clock must have reached the epoch')
    for(;cursor<worldInstant;cursor+=6*HOUR)continuous.at(cursor)
    const expected=continuous.at(worldInstant)
    const t0=performance.now()
    const actual=fresh().at(worldInstant)
    const ms=performance.now()-t0
    assert.deepEqual(actual,expected)
    assert.ok(JSON.stringify(actual.state).length<500)
    console.log(new Date(at).toISOString(),'wall:',new Date(worldInstant).toISOString(),'world,',ms.toFixed(2),'ms cold,',actual.state.deliveries,'deliveries,',actual.state.courses.length,'intact')
  }
})

test('A cold visit thirty real days after the epoch stays within the engine guard', () => {
  const t=worldTime(manifest,zero+30*DAY)
  const start=performance.now()
  const {state:s,day}=fresh().at(t)
  const ms=performance.now()-start
  assert.equal(day,10800)
  assert.equal(s.deliveries,day*2)
  assert.ok(s.courses.length>=1 && s.courses.length<=courseOrder.length)
  assert.ok(JSON.stringify(s).length<500)
  console.log(day,'world days,',s.deliveries,'deliveries,',JSON.stringify(s).length,'state bytes,',ms.toFixed(2),'ms cold')
})

