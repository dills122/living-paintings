import { chromium } from './playwright.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const movie=readFileSync(new URL('../evidence/motion.webm',import.meta.url))
const browser=await chromium.launch({headless:true})
try {
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  await page.route('**/*',route=>route.request().url().endsWith('motion.webm')
    ? route.fulfill({body:movie,contentType:'video/webm'})
    : route.fulfill({body:'<video muted playsinline></video>',contentType:'text/html'}))
  await page.goto('http://127.0.0.1/player')
  const stats=await page.evaluate(async()=>{
    const video=document.querySelector('video')
    video.src=URL.createObjectURL(await (await fetch('/motion.webm')).blob())
    video.playbackRate=2
    const done=new Promise((resolve,reject)=>{
      video.onended=resolve
      video.onerror=()=>reject(Error(video.error.message))
    })
    await video.play()
    await done
    return {width:video.videoWidth,height:video.videoHeight,duration:video.duration,
      frames:video.getVideoPlaybackQuality().totalVideoFrames,audioBytes:video.webkitAudioDecodedByteCount}
  })
  console.log('Decoded',stats)
  assert.deepEqual([stats.width,stats.height,stats.duration],[1280,800,30])
  assert.equal(stats.frames,720)
  assert.equal(stats.audioBytes,0)
  if(process.argv.includes('--sample')) {
    const samples=new Set()
    for(const position of [0,14.8,16.7,24,29.9]) {
      const img=await page.evaluate(async time=>{
        const v=document.querySelector('video')
        const ready=new Promise(resolve=>{v.onseeked=resolve})
        v.currentTime=time
        await ready
        const c=document.createElement('canvas')
        c.width=640
        c.height=400
        c.getContext('2d').drawImage(v,0,0,c.width,c.height)
        return c.toDataURL('image/jpeg',.9)
      },position)
      samples.add(img)
      console.log(img)
    }
    assert.equal(samples.size,5)
  }
} finally {await browser.close()}
