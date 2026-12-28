import { buildWorld, worldTime } from './runtime.js'

// Shared history has a fixed rate. A visitor's speed experiment starts from
// a copy of the live cursor, and never writes to the shared checkpoint cache.
export function playback(entry, definition, live, now = Date.now) {
  let local, anchor, origin
  let rate = entry.speed
  const at = wall => local ? origin + (wall - anchor) * rate : worldTime(entry, wall)

  return {
    get rate() { return rate },
    get isLive() { return !local },
    frame() { return (local ?? live).at(at(now())) },
    select(next) {
      if (!entry.speeds.includes(next)) throw new RangeError('Unknown painting speed')
      if (next === rate) return
      const wall = now()
      const instant = at(wall)
      if (!local) {
        live.at(instant)
        const copy = buildWorld(entry, definition)
        if (!copy.restore(live.save())) throw new Error('Could not copy painting state')
        local = copy
      }
      origin = instant
      anchor = wall
      rate = next
    },
    rejoin() {
      local = undefined
      rate = entry.speed
    }
  }
}
