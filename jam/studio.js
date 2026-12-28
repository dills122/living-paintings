// Run normal commands against the upgraded copy. The original entry folders
// and direct judging scripts retain the exact alpha.1 competition inputs.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export function activateStudio() {
  if (existsSync('jam/visit.js')) return
  execFileSync('python3', ['upgrade/stage.py'], { stdio: 'inherit' })
  process.chdir('runs/engine-upgrade/studio')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command] = process.argv.splice(2, 1)
  if (!['preview', 'replay'].includes(command)) throw new Error('Use preview or replay')
  activateStudio()
  await import(pathToFileURL(resolve('jam', command + '.js')))
}
