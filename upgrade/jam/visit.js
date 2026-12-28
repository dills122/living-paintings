import { loadWorld, worldTime } from './runtime.js'

// At most one point per painting survives a scene switch without browser storage.
// Never retain a world, renderer, DOM node or animation callback here.
const recent = new Map()

export async function visit(entry, definition, signal) {
  const world = await loadWorld(entry, definition)
  signal.throwIfAborted()
  const target = worldTime(entry)
  const prior = entry.points?.findLast(p => p.time <= target)
  if (prior) world.restore(prior)
  const last = recent.get(entry.id)
  if (last) world.restore(last)
  // Yield between batches during first visits. Live draws still sample synchronously.
  const days = (target - (prior?.time ?? world.epoch)) / (86400000 * entry.speed)
  const budget = 250000 * Math.max(1, Math.ceil(days / 20))
  await world.atAsync(target, { signal, batchSize: 2000, budget })
  signal.throwIfAborted()
  signal.addEventListener('abort', () => {
    recent.set(entry.id, world.save())
  }, { once: true })
  return world
}
