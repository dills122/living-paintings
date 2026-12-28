import { fence, accretion } from './fence.js'
import { cutter } from './cutter.js'
import { journey, prints } from './route.js'
import { pine } from './pine.js'
import { impress } from './paper.js'
import { snow, spindrift } from './weather.js'
import { block, stream, PI } from './block.js'
import { dawn, headlands, sea } from './coast.js'
import { dunes, bank, plumes, reedEdge } from './dunes.js'
import { seasonLight, shade, sky, water, atmosphere } from './light.js'

function layout(w,h) {
  const zoom = Math.max(.65, Math.min(1.125, (w/h)/1.6))
  const width = 1280*zoom
  const height = width*h/w
  const left = (1280-width)*.56
  const top = (800-height)*(height>800?.51:.57)
  const horizon=269+top*.34
  const sun=[918, horizon-69+top*.16,46-top*.025]
  return {left,top,width,height,horizon,sun,bottom:top+height}
}

function surface(w,h,read=false) {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d',{willReadFrequently:read})
  c.lineJoin=c.lineCap='round'
  return c
}
function free(c) {
  if(c)c.canvas.width=c.canvas.height=0
}

function transform(c,v) {
  c.scale(c.canvas.width/v.width,c.canvas.height/v.height)
  c.translate(-v.left,-v.top)
}

// Unchanging pigment on the sheet, shared by drifting snow and moving inks.
function tooth(c,seed) {
  const tile=surface(241,217)
  const r=stream(seed)
  const sheet=tile.createImageData(241,217)
  for(let j=0;j<sheet.data.length;j+=4){
    const a=r(-1,1)
    const val=a>0?249:11
    sheet.data[j]=val
    sheet.data[j+1]=val
    sheet.data[j+2]=val
    sheet.data[j+3]=Math.abs(a)*14
  }
  tile.putImageData(sheet,0,0)
  return c.createPattern(tile.canvas,'repeat')
}

function landscape(w,h,v,state) {
  const plate=surface(w,h)
  const density=Math.min(2,Math.max(1,2400/Math.max(w,h)))
  const c=surface(Math.ceil(w*density),Math.ceil(h*density),true)
  transform(c,v)
  const ink = name=>block(c,v,state.plates[name])
  dawn(ink('sky'))
  headlands(ink('hills'))
  sea(ink('sea'))
  dunes(ink('dunes'))
  bank(ink('reedbed'), state.cut)
  impress(plate,c,w/v.width,state.plates.paper)
  free(c)
  return plate
}

// No mutable simulation here. Caches are disposable products of the current
// snapshot and the viewport, never the basis for the next drawing.
export function press(c) {
  const {width:w,height:h}=c.canvas
  const view=layout(w,h)
  const pad=Math.round(Math.min(w,h)*.0165)+1
  let coast, weave, branch, grain, lastMask, lastCut
  function paint(frame,reduced) {
    const {state,signals:weather,time}=frame
    const {plates}=state
    if(!coast||lastCut!==state.cut) {
      free(coast)
      coast=landscape(w,h,view,state)
      lastCut=state.cut
      grain??=tooth(c,plates.paper)
    }
    if(!branch){
      branch=surface(w,h)
      transform(branch,view)
      pine(block(branch,view,plates.pine))
    }
    const mask=state.bays.map((t,i)=>t===null?Number(state.loose[i]):2).join('')
    if(!weave||lastMask!==mask) {
      free(weave)
      weave=surface(w,h)
      transform(weave,view)
      fence(block(weave,view,plates.fence),state)
      lastMask=mask
    }
    const ink=name=>block(c,view,plates[name])
    // Transport time is already accelerated. One second of gesture takes
    // four minutes of world time. Freeze incidental motion on request.
    const t=reduced?0:time/240000
    const phase=t*PI*.74
    const force=reduced?.24:weather.wind*.66+weather.storm*.32+.14*Math.sin(phase)
    const light=seasonLight(weather)
    const job=journey(frame,view.bottom,reduced)
    c.save()
    c.drawImage(coast.canvas,0,0)
    c.beginPath()
    c.rect(pad,pad,w-2*pad,h-2*pad)
    c.clip()
    c.save()
    transform(c,view)
    atmosphere(ink('sky'),light)
    reedEdge(ink('reedbed'),state.cut,force,phase)
    c.restore()
    c.drawImage(branch.canvas,0,0)
    c.drawImage(weave.canvas,0,0)
    transform(c,view)
    c.lineJoin=c.lineCap='round'
    accretion(ink('fence'),frame,job?.unroll??0)
    prints(ink('cutter'),frame,job)
    plumes(ink('plumes'),force-.3,phase)
    shade(ink('sky'),light)
    sky(ink('sky'),light,t)
    water(ink('sea'),light,t)
    cutter(ink('cutter'),job,force,phase)
    spindrift(ink('snow'),t,force)
    snow(ink('snow'),t,force,weather.flurry)
    c.setTransform(1,0,0,1,0,0)
    c.fillStyle=grain
    c.fillRect(0,0,w,h)
    c.restore()
  }
  function dispose() {
    free(coast)
    free(weave)
    free(branch)
    coast=weave=branch=grain=null
  }
  return {paint,dispose}
}
