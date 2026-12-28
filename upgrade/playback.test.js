import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { playback } from './jam/playback.js'
import { buildWorld, worldTime } from './jam/runtime.js'
import catalogue from '../gallery/catalogue.json' with { type: 'json' }

const json = path => JSON.parse(readFileSync(path, 'utf8'))
for (const {id,title} of catalogue) {
  test(title + ' · every preset is continuous and leaves Live independent', async () => {
    const dir = 'runs/engine-upgrade/studio/scenes/' + id
    const manifest = json(dir + '/manifest.json')
    const config = json(dir + '/speed.json')
    const { speeds } = config
    assert.equal(config.id, id)
    assert.equal(speeds[0], 1)
    assert.ok(speeds.includes(manifest.speed))
    assert.deepEqual([...new Set(speeds)].sort((a,b)=>a-b), speeds)
    const entry = { ...manifest, speeds }
    const rules = (await import('../' + dir + '/world.js')).default
    const fresh = () => buildWorld(entry, rules)
    const world = fresh()
    let now = Date.parse(manifest.epoch) + 3600_000
    const clock = playback(entry, rules, world, () => now)
    let expected = worldTime(entry, now)
    assert.equal(clock.rate, manifest.speed)
    assert.ok(clock.isLive)
    assert.deepEqual(clock.frame(),fresh().at(expected))
    const original = world.save()
    for (const rate of [...speeds].sort((a,b)=>Number(a===manifest.speed)-Number(b===manifest.speed))) {
      const before = clock.frame()
      clock.select(rate)
      assert.equal(clock.rate, rate)
      assert.deepEqual(clock.frame(),before)
      now += 3500
      expected += 3500*rate
      assert.deepEqual(clock.frame(),fresh().at(expected))
      assert.deepEqual(world.save(),original)
    }
    assert.throws(()=>clock.select(0),RangeError)
    assert.equal(clock.isLive,false)
    clock.rejoin()
    assert.ok(clock.isLive)
    assert.equal(clock.rate,manifest.speed)
    assert.deepEqual(clock.frame(), fresh().at(worldTime(entry,now)))
  })
}
