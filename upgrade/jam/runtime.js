import { createWorld, openWorld, HOUR } from '../engine/living-timeline.js'

export const version = '0.3.0-alpha.3'

export function worldTime({ epoch, speed }, now = Date.now()) {
  const origin = Date.parse(epoch)
  if (!Number.isFinite(speed) || speed <= 0 || !Number.isFinite(origin)) {
    throw new RangeError('Use a UTC epoch and positive constant speed')
  }
  return origin + Math.floor((now - origin) * speed)
}

// A shared artistic baseline. Scenes can derive local light and weather in signals.
function options(manifest, definition) {
  const { seed, epoch, engine } = manifest
  if (engine !== version || !seed) throw new Error('Check the engine version and explicit seed')
  return {
    ...definition,
    seed,
    checkpoints: { key: `living-paintings/01/${manifest.id}`, revision: "frozen-1", keep: 4,
      interval: Math.max(1, Math.round(manifest.speed * 60_000)) },
    epoch: Date.parse(epoch),
    signals(ctx) {
      const environment = {
        light: Math.max(0, -Math.cos(2 * Math.PI * ctx.dayProgress)),
        rain: Math.max(0, 2 * ctx.drift('weather/rain', 3 * HOUR) - 1),
        fog: ctx.drift('weather/fog', 6 * HOUR)
      }
      return { environment, ...definition.signals?.({ ...ctx, environment }) }
    }
  }
}

// Private matches, automated tests and manual checkpoint trials stay deterministic.
export function buildWorld(manifest, definition) {
  return createWorld(options(manifest, definition))
}

// Public visits keep the original epoch and seed. Storage is optional.
export function loadWorld(manifest, definition) {
  return openWorld(options(manifest, definition))
}
