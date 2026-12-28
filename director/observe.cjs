// Use only on a built exhibition. The timed copy lives in the private run directory.
// Set PLAYWRIGHT_PATH to an installed Playwright module. No test hooks ship in the gallery.
const { chromium, firefox } = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const { build } = require('esbuild')
const { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } = require('node:fs')
const { resolve, join } = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const out = resolve(process.argv[2])
const seconds = Number(process.argv[3] || 30)
const requested = process.argv.slice(4).filter(arg => !arg.startsWith('--'))
const metal = process.argv.includes('--metal')
const engine = process.argv.includes('--firefox') ? firefox : chromium
// At headquarters the review harness uses the frozen source and poster set.
// Inside the staged studio it uses the upgraded version of both.
const root = resolve(require('node:fs').existsSync('jam/visit.js') ? 'exhibition' : 'original/exhibition')
const catalogue = require('../gallery/catalogue.json')
const site = join(out, 'timed')
const sheet = join(out, 'frames')

async function instrument() {
  mkdirSync(site, { recursive: true })
  mkdirSync(sheet, { recursive: true })
  for (const file of readdirSync(root)) {
    if (file !== 'gallery.js') copyFileSync(join(root, file), join(site, file))
  }
  const source = readFileSync('gallery/app.js', 'utf8')
  const sample = source.includes('mounted.draw(clock.frame())') ? 'clock.frame()' : 'world.at(worldTime(entry))'
  const mark = 'mounted.draw(' + sample + ')'
  assert.ok(source.includes(mark))
  const code = source.replace(mark, `
    const frame = ${sample}
    mounted.draw(frame)
    window.samples.push([performance.now(),frame.time])`)
  const entries = catalogue.map(item => {
    const { seed, engine, epoch, speed } = require('../scenes/' + item.id + '/manifest.json')
    const speeds = engine === '0.3.0-alpha.3' ? require('../scenes/' + item.id + '/speed.json').speeds : undefined
    return { ...item, image: item.id + '.png', seed, engine, epoch, speed, speeds }
  })
  await build({
    stdin: { contents: code, resolveDir: resolve('gallery') },
    define: { __ENTRIES__: JSON.stringify(entries) },
    bundle: true, format: 'iife', outfile: join(site, 'gallery.js')
  })
}

async function observe(browser, entry) {
  const page = await browser.newPage({ offline: true, viewport: { width: 1100, height: 850 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,180)) })
  try {
    await page.addInitScript(() => { window.samples = [] })
    await page.goto(pathToFileURL(join(site,'index.html')).href + '#' + entry.id)
    await page.waitForFunction(() => window.samples.length >= 2, null, {timeout: 30000})
    await page.waitForTimeout(1200)
    const renderer = await page.locator('canvas').evaluate(canvas => {
      const gl = canvas.getContext('webgl2')
      if (!gl) return 'Canvas 2D'
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL 2'
    })
    const clip = await page.locator('canvas').boundingBox()
    await page.evaluate(() => { window.samples = [] })
    const start = Date.now()
    const count = seconds >= 30 ? 6 : 2
    for (let k=0; k<count; k++) {
      const target = start + (seconds * 1000 - 150) * k / (count-1)
      await page.waitForTimeout(Math.max(0,target-Date.now()))
      await page.screenshot({ path: join(sheet,entry.id+'-'+k+'.jpg'), type: 'jpeg',quality: 90,clip })
    }
    await page.waitForTimeout(Math.max(0, start + seconds*1000 - Date.now()))
    const samples = await page.evaluate(() => window.samples)
    assert.ok(samples.length > 1, 'No repeated draws')
    const intervals = samples.slice(1).map(([time],i) => time-samples[i][0]).sort((a,b)=>a-b)
    const round = n => Math.round(n*10)/10
    const q = x => round(intervals[Math.floor(x*(intervals.length-1))])
    // Exercise the visibility listener without relying on headless tab throttling.
    const hidden = await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable:true, value:true })
      document.dispatchEvent(new Event('visibilitychange'))
      return window.samples.length
    })
    await page.waitForTimeout(450)
    const resumed = await page.evaluate(() => {
      const n = window.samples.length, previous = window.samples.at(-1)[1]
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
      return { n, delta: window.samples.at(-1)[1] - previous }
    })
    const a = readFileSync(join(sheet,entry.id+'-0.jpg'))
    const b = readFileSync(join(sheet,entry.id+'-'+(count-1)+'.jpg'))
    return {id:entry.id, browser:browser.version(), renderer, seconds, draws:samples.length,
      fps:round(1000*intervals.length/(samples.at(-1)[0]-samples[0][0])),
      medianMs:q(.5), p95Ms:q(.95), changed:!a.equals(b),
      simulatedVisibility:resumed.n===hidden && resumed.delta>0, errors }
  } finally { await page.close() }
}

async function main() {
  await instrument()
  const browser = await engine.launch(metal ? { args:['--enable-gpu','--use-angle=metal'] } : {})
  const results = []
  try {
    for (const entry of catalogue) {
      if (requested.length && !requested.includes(entry.id)) continue
      try { results.push(await observe(browser, entry)) }
      catch (error) { results.push({id:entry.id, error:String(error)}) }
      writeFileSync(join(out, 'observations.json'), JSON.stringify(results,null,2))
      console.log(JSON.stringify(results.at(-1)))
    }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode=1 })
