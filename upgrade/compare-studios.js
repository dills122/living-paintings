// Compare two independently staged gallery checkouts, including every event
// through a year of wall time at each painting's own live speed.
import assert from 'node:assert/strict'
import { readFileSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import catalogue from '../gallery/catalogue.json' with { type: 'json' }

const baseline = process.argv[2]
if (!baseline) throw new Error('Pass the path to a second checkout of the gallery after its build')
const studio = root => realpathSync(join(root, 'runs/engine-upgrade/studio'))
const oldRoot = studio(baseline)
const newRoot = studio('.')
assert.notEqual(oldRoot, newRoot, 'Use independent checkouts')

async function painting(root, id) {
  const runtime = await import(pathToFileURL(join(root, 'jam/runtime.js')))
  const path = join(root, 'scenes', id)
  const manifest = JSON.parse(readFileSync(join(path, 'manifest.json'), 'utf8'))
  const definition = (await import(pathToFileURL(join(path, 'world.js')))).default
  return {
    fresh: () => runtime.buildWorld(manifest, definition),
    time: day => runtime.worldTime(manifest, Date.parse(manifest.epoch) + day * 86400000),
    manifest
  }
}

function checkSave(source, target, time, expected) {
  const copy = target.fresh()
  assert.ok(copy.restore(JSON.parse(JSON.stringify(source.save()))))
  assert.deepEqual(copy.at(time), expected)
  assert.deepEqual(copy.at(time + 60000), source.at(time + 60000))
  assert.deepEqual(copy.at(time), expected)
  assert.deepEqual(source.at(time), expected)
}

let total = 0
for (const { id } of catalogue) {
  const old = await painting(oldRoot, id)
  const next = await painting(newRoot, id)
  const { speed, reviewUTC } = next.manifest
  const a = old.fresh(), b = next.fresh()
  assert.equal(a.seed, b.seed)
  assert.equal(a.epoch, b.epoch)
  for (const time of reviewUTC.map(Date.parse)) {
    const expected = a.at(time)
    assert.deepEqual(b.at(time), expected)
    checkSave(a, next, time, expected)
    checkSave(b, old, time, expected)
  }

  const left = old.fresh(), right = next.fresh()
  let from = left.epoch
  let count = 0
  for (let day = 1; day <= 365; day++) {
    const time = next.time(day)
    assert.equal(old.time(day), time)
    // events() excludes its upper bound. Include the daily sample instant
    // exactly once and start the next query just after the saved cursor.
    const events = left.events(from, time + 1)
    assert.deepEqual(right.events(from, time + 1), events, id + ' events on day ' + day)
    count += events.length
    const frame = left.at(time)
    assert.deepEqual(right.at(time), frame, id + ' frame on day ' + day)
    assert.deepEqual(right.save(), left.save(), id + ' checkpoint on day ' + day)
    if (day % 14 === 0 || day === 365) {
      checkSave(left, next, time, frame)
      checkSave(right, old, time, frame)
    }
    from = time + 1
  }
  total += count
  console.log('PASS', id, speed + '×', count, 'events')
}
console.log('Matched', total, 'events across', catalogue.length, 'paintings')
