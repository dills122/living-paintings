import { visit } from '../jam/visit.js'
import { playback } from '../jam/playback.js'

const works = __ENTRIES__
const get = id => document.getElementById(id)
const grid = get('grid'), stage = get('stage'), surface = get('surface'), notice = get('notice')
const slider = get('speed'), liveButton = get('live')
const num = i => String(i + 1).padStart(2, '0')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let index = -1
let returnY = 0
let stop = () => {}

function make(tag, className, text) {
  const element = document.createElement(tag)
  element.className = className
  if (text) element.textContent = text
  return element
}

function image(entry) {
  const img = new Image()
  img.loading = 'lazy'
  img.decoding = 'async'
  img.src = entry.image
  img.alt = ''
  return img
}

works.forEach((entry, i) => {
  const tile = make('button', 'tile')
  const frame = make('span', 'poster')
  frame.append(image(entry))
  const label = make('span', 'caption')
  label.append(make('span', 'index', num(i)), make('span', 'name', entry.title),
    make('span', 'genre', entry.style))
  tile.append(frame, label)
  tile.onclick = () => { location.hash = entry.id }
  grid.append(tile)
})

// A classic script per painting also works directly from local disk.
function load(entry, signal) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = entry.id + '.js'
    script.onload = () => {
      script.remove()
      resolve(script.painting)
      delete script.painting
    }
    script.onerror = () => {
      script.remove()
      reject(new Error('Could not load ' + entry.id))
    }
    signal.addEventListener('abort', () => {
      script.remove()
      reject(signal.reason)
    }, { once: true })
    document.head.append(script)
  })
}

async function show(i) {
  stop()
  if (index < 0) returnY = window.scrollY
  index = i
  const entry = works[i]
  const controller = new AbortController()
  const { signal } = controller
  get('collection').hidden = true
  get('viewer').hidden = false
  get('counter').textContent = num(i) + '   /   ' + works.length
  get('paintingTitle').textContent = entry.title
  get('note').textContent = entry.note
  const stops = entry.speeds
  slider.disabled = true
  slider.max = stops.length - 1
  function displayRate(rate, live) {
    const step = stops.indexOf(rate)
    slider.value = step
    slider.style.setProperty('--progress', (100 * step / (stops.length - 1)) + '%')
    slider.style.setProperty('--spacing', (100 / (stops.length - 1)) + '%')
    const pace = rate === 1 ? 'Real time' : rate + '× time'
    slider.setAttribute('aria-valuetext', pace + (live ? ', live' : ', preview'))
    slider.title = 'Speeds · ' + stops.map(n => n + '×').join(' · ')
    get('rate').value = rate + '×'
    liveButton.disabled = live
    liveButton.textContent = live ? 'Live' : '↺ Live'
    liveButton.title = (live ? 'Live at ' : 'Return to live time at ') + entry.speed + '×'
    liveButton.setAttribute('aria-label', liveButton.title)
    get('details').textContent = [entry.style, entry.place, pace + (live ? '' : ' preview')].join('   ·   ')
  }
  displayRate(entry.speed, true)
  document.title = entry.title + ' · Living Paintings'
  if (!get('viewer').contains(document.activeElement)) get('back').focus()
  surface.replaceChildren(image(entry))
  notice.textContent = 'Opening painting…'

  const canvas = document.createElement('canvas')
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', entry.title + '. ' + entry.note)
  let mounted, observer, pending, last, clock
  const interval = 1000 / 24
  function dispose() {
    if (signal.aborted) return
    controller.abort()
    slider.disabled = liveButton.disabled = true
    observer?.disconnect()
    cancelAnimationFrame(pending)
    try { mounted?.dispose() } catch (error) { console.error(error) }
    surface.replaceChildren()
    notice.replaceChildren()
  }
  stop = dispose
  function fail(error) {
    if (signal.aborted) return
    console.error(error)
    dispose()
    surface.replaceChildren(image(entry))
    notice.textContent = 'Live painting unavailable. Showing a still.'
    const retry = make('button', '', 'Retry')
    retry.onclick = () => show(i)
    notice.append(retry)
  }
  function tick(t) {
    if (signal.aborted || document.hidden) return
    try {
      if (last === undefined || t - last >= interval) {
        mounted.draw(clock.frame())
        last = last === undefined ? t : t - (t - last) % interval
      }
      pending = requestAnimationFrame(tick)
    } catch (error) { fail(error) }
  }
  function refresh() {
    cancelAnimationFrame(pending)
    if (signal.aborted || document.hidden) return
    try {
      const widthCss = surface.clientWidth, heightCss = surface.clientHeight
      if (!widthCss || !heightCss) return
      mounted.resize({ widthCss, heightCss, dpr: Math.min(devicePixelRatio, 2) },
        { renderScale: 1, motion: motion.matches ? 'reduced' : 'full' })
      last = undefined
      tick(performance.now())
    } catch (error) { fail(error) }
  }
  try {
    const { mount, definition } = await load(entry, signal)
    if (signal.aborted) return
    const world = await visit(entry, definition, signal)
    if (signal.aborted) return
    clock = playback(entry, definition, world)
    surface.replaceChildren(canvas)
    mounted = await mount(canvas, signal)
    if (signal.aborted) return mounted.dispose()
    slider.disabled = false
    slider.addEventListener('input', () => {
      try {
        clock.select(stops[slider.valueAsNumber])
        displayRate(clock.rate, clock.isLive)
      } catch (error) { fail(error) }
    }, { signal })
    liveButton.addEventListener('click', () => {
      clock.rejoin()
      displayRate(clock.rate, true)
      slider.focus({preventScroll:true})
    }, { signal })
    notice.replaceChildren()
    observer = new ResizeObserver(refresh)
    observer.observe(surface)
    motion.addEventListener('change', refresh, { signal })
    document.addEventListener('visibilitychange', refresh, { signal })
    refresh()
  } catch (error) { fail(error) }
}

function route() {
  const i = works.findIndex(entry => location.hash === '#' + entry.id)
  if (i >= 0) return show(i)
  if (index < 0) return
  stop()
  const tile = grid.children[index]
  index = -1
  document.title = 'Living Paintings · Edition 01'
  get('viewer').hidden = true
  get('collection').hidden = false
  tile.focus({ preventScroll: true })
  window.scrollTo(0, returnY)
}

function move(step) {
  const target = (index + works.length + step) % works.length
  location.replace('#' + works[target].id)
}

get('aboutButton').onclick = () => get('about').showModal()
get('back').onclick = () => location.replace('#collection')
get('prev').onclick = () => move(-1)
get('next').onclick = () => move(1)
get('expand').hidden = !document.fullscreenEnabled
get('expand').onclick = () => stage.requestFullscreen().catch(() => {})
window.addEventListener('keydown', event => {
  if (index < 0 || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'Escape' && !document.fullscreenElement) get('back').click()
  if (event.target === slider) return
  if (event.key === 'ArrowLeft') move(-1)
  if (event.key === 'ArrowRight') move(1)
})
window.addEventListener('pagehide', () => stop())
window.addEventListener('pageshow', event => { if (event.persisted) route() })
window.addEventListener('hashchange', route)
route()
