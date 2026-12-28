// One offline exhibition. Only the named poster and the executable scene ship.
import { build } from 'esbuild'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { activateStudio } from '../jam/studio.js'
import { pathToFileURL, fileURLToPath } from 'node:url'
import catalogue from './catalogue.json' with { type: 'json' }
import pkg from '../package.json' with { type: 'json' }

// The judged studio stays reproducible. Build the public gallery from its
// checkpoint-enabled copy, with the same paths as an isolated studio build.
const original = process.argv.includes('--original')
const out = resolve(original ? 'original/exhibition' : 'exhibition')
if (!original) activateStudio()
const { scene } = await import(pathToFileURL(resolve('jam/scene.js')))
const { version, buildWorld, worldTime } = await import(pathToFileURL(resolve('jam/runtime.js')))
const expected = original ? '0.3.0-alpha.1' : pkg.dependencies['ordinary-hours']
if (version !== expected) throw new Error('Unexpected gallery engine ' + version)
await mkdir(out, { recursive: true })
const entries = []
for (const item of catalogue) {
  const { id } = item
  if (!existsSync('scenes/' + id + '/manifest.json') && process.argv.includes('--partial')) continue
  const { manifest, world, entry } = scene(id)
  const poster = item.poster ?? 'first.png'
  const image = id + '.' + poster.split('.').pop()
  await copyFile('scenes/' + id + '/evidence/' + poster, out + '/' + image)
  await build({
    absWorkingDir: process.cwd(),
    stdin: {
      resolveDir: process.cwd(),
      contents: `import {mount} from '${entry}'
        import definition from '${world}'
        const { currentScript } = document
        currentScript.painting = { mount, definition }`
    },
    outfile: out + '/' + id + '.js', format: 'iife', bundle: true, minify: true, legalComments: 'eof'
  })
  const { seed, engine, epoch, speed } = manifest
  const entryInfo = { ...item, image, seed, engine, epoch, speed }
  if (!original) {
    const presets = JSON.parse(await readFile('scenes/' + id + '/speed.json', 'utf8'))
    const s = presets.speeds
    if (presets.id !== id || !Array.isArray(s) || s.length < 2 || s[0] !== 1 || !s.includes(speed)
        || s.some((n,i) => !Number.isSafeInteger(n) || (i && n <= s[i-1]))) {
      throw new Error('Check speed stops for ' + id)
    }
    entryInfo.speeds = s
    // A new browser has no saved state. Supply sparse, verified engine
    // checkpoints so it need not reconstruct a whole year in one read.
    if (process.argv.includes('--release')) {
      const definition = (await import(pathToFileURL(resolve(world)))).default
      const timeline = buildWorld(manifest, definition)
      const points = []
      for (let days = 14; days <= 364; days += 14) {
        const instant = worldTime(manifest, Date.parse(epoch) + days * 86400000)
        timeline.at(instant)
        const point = timeline.save()
        if (!buildWorld(manifest, definition).restore(point)) throw new Error('Invalid point for ' + id)
        points.push(point)
      }
      entryInfo.points = points
    }
  }
  entries.push(entryInfo)
}
if (!entries.length) throw new Error('No scenes available')
await build({
  absWorkingDir: process.cwd(),
  entryPoints: ['gallery/app.js'], format: 'iife', bundle: true,
  outfile: out + '/gallery.js', define: { __ENTRIES__: JSON.stringify(entries) }
})
for (const name of ['index.html', 'style.css']) await copyFile('gallery/' + name, out + '/' + name)
const license = async path => readFile(path, 'utf8')
await writeFile(out + '/credits.txt', [
  'Living Paintings / Edition 01', (original ? 'Living Timeline ' : 'Ordinary Hours ') + version, await license('engine/LICENSE'),
  'Three.js 0.185.1', await license(fileURLToPath(new URL('../LICENSE', import.meta.resolve('three'))))
].join('\n\n'))
console.log('Built', entries.length, 'paintings in', out)
