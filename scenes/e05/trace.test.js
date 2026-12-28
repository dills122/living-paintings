import assert from 'node:assert/strict'
import test from 'node:test'
import {buildWorld,worldTime} from '../../jam/runtime.js'
import {DAY,HOUR,MINUTE} from '../../engine/living-timeline.js'
import manifest from './manifest.json' with {type:'json'}
import definition from './world.js'

const fresh=()=>buildWorld(manifest,definition)
const [before,during,after]=manifest.reviewUTC.map(Date.parse)
const cut=Date.parse('2026-12-30T18:28:00Z')
const fitted=Date.parse('2026-12-30T20:45:00Z')
const finish=Date.parse('2026-12-30T22:10:00Z')

test('the last blue check goes from the chair to the foot and then stays on the quilt',()=>{
  const cursor=fresh()
  const initial=cursor.at(Date.parse(manifest.epoch)).state
  assert.equal(initial.blueScraps,2)
  const old=cursor.at(before)
  assert.equal(old.state.sleeve,'dress')
  assert.equal(old.state.blueScraps,0)
  assert.equal(old.state.stars,2)
  assert.equal(old.state.pearl,'cuff')
  assert.equal(cursor.at(cut-1).state.sleeve,'dress')
  assert.equal(cursor.at(cut).state.sleeve,'underFoot')
  const working=cursor.at(during)
  assert.equal(working.state.project.kind,'sleeve')
  assert.equal(working.state.sleeve,'underFoot')
  assert.equal(working.state.pearl,'cuff')
  assert.equal(working.state.mendedAt,null)
  assert.equal(working.active[0].type,'sewing')
  assert.equal(cursor.at(fitted-1).state.pearl,'cuff')
  assert.equal(cursor.at(fitted).state.pearl,'star')
  assert.equal(cursor.at(finish-1).state.stars,2)
  assert.equal(cursor.at(finish).state.stars,3)
  const morning=cursor.at(after)
  assert.deepEqual(morning.active,[])
  assert.equal(morning.state.project,null)
  assert.equal(morning.state.sleeve,'quilt')
  assert.equal(morning.state.pearl,'star')
  assert.equal(morning.state.mendedAt,fitted)
  assert.deepEqual(morning.state.hem,old.state.hem)
  for(const frame of [old,working,morning])assert.deepEqual(fresh().at(frame.time),frame)
})

test('later sittings advance the hem without undoing the old mend',()=>{
  const cursor=fresh()
  let previous=cursor.at(after).state
  for(let day=1;day<=10;day++){
    const now=cursor.at(after+day*DAY).state
    assert.equal(now.hem.length,Math.min(day+2,4))
    assert.equal(now.thread,now.hem[0].print)
    assert.equal(now.bobbin,previous.thread)
    assert.equal(now.hem[0].stitched,finish+day*DAY)
    assert.notEqual(now.hem[0].print,previous.hem[0].print)
    assert.deepEqual(now.hem.slice(1),previous.hem.slice(0,3))
    assert.equal(now.mendedAt,fitted)
    assert.equal(now.pearl,'star')
    assert.equal(now.stars,previous.stars+1)
    previous=now
  }
})

test('cold live and tomorrow seeks equal incremental playback, including the active work',()=>{
  const wall=Date.now()
  const cursor=fresh()
  let t=Date.parse(manifest.epoch)
  for(const now of [wall,wall+DAY]){
    const instant=worldTime(manifest,now)
    const started=performance.now()
    const snapshot=fresh().at(instant)
    const ms=performance.now()-started
    for(;t<instant;t+=3*HOUR+17*MINUTE)cursor.at(t)
    t=instant
    assert.deepEqual(snapshot,cursor.at(instant))
    assert.ok(snapshot.state.hem.length<=4)
    if(instant>=fitted) {
      assert.equal(snapshot.state.mendedAt,fitted)
      assert.equal(snapshot.state.sleeve,'quilt')
    }
    console.log(new Date(now).toISOString(),'->',new Date(instant).toISOString(),
      'cold',ms.toFixed(2),'ms',snapshot.state.stars,'stars',
      JSON.stringify(snapshot.state).length,'state bytes')
  }
  assert.deepEqual(cursor.at(during),fresh().at(during))
})
test('a cold visit thirty real days after the jam still carries the pearl',()=>{
  const close=Date.parse('2026-12-28T04:33:00Z')
  const cursor=fresh()
  const atClose=cursor.at(worldTime(manifest,close))
  const target=worldTime(manifest,close+30*DAY)
  const start=performance.now()
  const later=fresh().at(target)
  const ms=performance.now()-start
  assert.deepEqual(later,cursor.at(target))
  assert.equal(later.state.stars-atClose.state.stars,21600)
  assert.equal(later.state.sleeve,'quilt')
  assert.equal(later.state.pearl,'star')
  assert.equal(later.state.mendedAt,fitted)
  assert.equal(later.state.hem.length,4)
  console.log(new Date(target).toISOString(),'cold',ms.toFixed(2),'ms',
    later.state.stars,'stars',JSON.stringify(later.state).length,'state bytes')
})
