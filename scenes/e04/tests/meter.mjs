import { chromium } from './playwright.mjs'
import {readFileSync} from 'node:fs'
const [url,w='1280',h='800',duration='8',when='live',mode='no-preference']=process.argv.slice(2)
const browser=await chromium.launch({headless:true})
const {epoch,speed}=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)))
const start=when==='live'?null:Date.parse(epoch)+(Date.parse(when)-Date.parse(epoch))/speed
try{
  const page=await browser.newPage({viewport:{width:+w,height:+h},reducedMotion:mode})
  page.on('pageerror',e=>{console.log(e);process.exitCode=1})
  page.on('console',m=>console.log(m.text()))
  await page.addInitScript(({start})=>{
    const original=Date.now
    if(start!==null) {
      const then=original()
      Date.now=()=>Math.floor(start+original()-then)
    }
    const actual=CanvasRenderingContext2D.prototype.drawImage
    window.times=[]
    CanvasRenderingContext2D.prototype.drawImage=function(...args) {
      const result=actual.apply(this,args)
      if(this.canvas.isConnected && this.globalCompositeOperation==='overlay') window.times.push(performance.now())
      return result
    }
  },{start})
  await page.goto(url)
  await page.waitForFunction(()=>window.times.length>0,null,{timeout:9000})
  await page.waitForTimeout(1600)
  const a=await page.evaluate(()=>performance.now())
  await page.waitForTimeout(+duration*1000)
  const res=await page.evaluate(()=>[times,performance.now(),new Date(Date.now()).toISOString()])
  const frames=res[0].filter(t=>t>a)
  const dt=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b)
  console.log({when,size:[+w,+h],startup:res[0][0],frames:frames.length, fps:frames.length*1000/(res[1]-a),median:dt[Math.floor(dt.length/2)],p95:dt[Math.floor(.95*dt.length)],max:dt.at(-1),reads:res[0].length,until:res[2]})
} finally {await browser.close()}
