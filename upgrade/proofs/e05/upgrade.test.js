import assert from 'node:assert/strict'
import test from 'node:test'
import {buildWorld} from '../../jam/runtime.js'
import manifest from './manifest.json' with {type:'json'}
import definition from './world.js'

test('a mid-seam checkpoint preserves the pending pearl transfer',()=>{
  const fresh=()=>buildWorld(manifest,definition)
  const [before,during,after]=manifest.reviewUTC.map(Date.parse)
  const playback=fresh()
  playback.at(before)
  const work=playback.at(during)
  assert.equal(work.active[0].type,'sewing')
  assert.equal(work.state.sleeve,'underFoot')
  assert.equal(work.state.pearl,'cuff')

  const saved=JSON.parse(JSON.stringify(playback.save()))
  assert.equal(saved.time,during)
  const restored=fresh()
  assert.equal(restored.restore(saved),true)
  assert.deepEqual(restored.at(during),work)

  const morning=restored.at(after)
  assert.deepEqual(morning,playback.at(after))
  assert.deepEqual(morning,fresh().at(after))
  assert.equal(morning.state.sleeve,'quilt')
  assert.equal(morning.state.pearl,'star')
  assert.equal(morning.state.mendedAt,Date.parse('2026-12-30T20:45:00Z'))
  assert.equal(morning.state.stars,3)
})
