import {afternoon,accents} from './light.js'
import {notions,offcut} from './notions.js'
import {oil} from './oil.js'
import {quilt,lastPoint,basting} from './quilt.js'
import {tools,stream} from './paint.js'
import {room,voile} from './room.js'
import {dress,lastSleeve} from './dress.js'
import {table,bed} from './desk.js'
import {machine,wheel,drive,needle,spokeCasting,bar,foot} from './machine.js'
import {binding,feed,piecework,openSleeve,cottonThread,winding} from './workbasket.js'
import {air,light} from './hours.js'

function paper(w,h){
  const sheet=document.createElement('canvas')
  sheet.width=w
  sheet.height=h
  return sheet
}

function background(seed,view){
  const {w,h,x,y}=view
  const scale=Math.min(1,Math.sqrt(1180000/(w*h)))
  const sheet=paper(Math.round(w*scale),Math.round(h*scale))
  const c=sheet.getContext('2d',{willReadFrequently:true,alpha:false})
  c.scale(sheet.width/w,sheet.height/h)
  c.translate(-x,-y)
  const p=tools(c,seed)
  room(p)
  dress(p)
  table(p)
  voile(p)
  bed(p)
  wheel(p)
  machine(p)
  quilt(p)
  notions(p)
  afternoon(p)
  oil(c,sheet.width,sheet.height,seed)
  accents(p)
  return sheet
}

// The binding has its own small canvas. Its surface is fixed relative
// to the painting, so advancing the needle never makes the grain sparkle.
function bindingCache(seed){
  const w=264,h=320
  const card=paper(w,h)
  const c=card.getContext('2d',{willReadFrequently:true})
  c.scale(2/3,2/3)
  c.translate(-40,-404)
  const rand=stream(seed+31)
  const offset=new Int16Array(w*h),tone=new Int8Array(w*h)
  const pixels=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
    const x=i%w,y=i/w|0
    offset[i]=4*(Math.round(.53*Math.sin(.61*y+.23*x)+rand()-.5)+w*Math.round(.58*Math.cos(.18*y-.45*x)+rand()-.5))
    tone[i]=Math.floor((rand()-.5)*31+7*Math.sin(.42*y-.83*x))
  }
  let key=null
  return (frame,feed)=>{
    const {project,hem}=frame.state
    const t=frame.signals.progress
    const id=JSON.stringify([hem,project,Math.floor(feed.sewn*9.3),feed.advance,Math.min(.04,t)])
    if(id===key)return card
    c.clearRect(39,403,398,482)
    binding(tools(c,seed),frame,feed)
    const a=c.getImageData(0,0,w,h).data,b=pixels.data
    for(let i=0;i<w*h;i++){
      const k=i*4,j=i<=w||i>=w*(h-1)-1?k:k+offset[i]
      b[k+3]=.55*a[k+3]+.45*a[j+3]
      if(!b[k+3])continue
      for(let q=0;q<3;q++){
        b[k+q]=.5*(a[k+q]+a[j+q])+tone[i]
      }
    }
    c.putImageData(pixels,0,0)
    key=id
    return card
  }
}

function patches(seed){
  function layer(x,y,w,h,paint,salt=0){
    const sheet=paper(w,h)
    const c=sheet.getContext('2d',{willReadFrequently:true})
    c.translate(-x,-y)
    const p=tools(c,seed+salt)
    paint(p)
    oil(c,w,h,seed+salt,true)
    return sheet
  }
  const spools=new Map()
  return {
    strip:bindingCache(seed),
    scrap:layer(792,515,246,110,offcut),
    sleeve:layer(1080,192,154,275,lastSleeve),
    diamond:layer(388,582,194,159,lastPoint),
    basting:layer(380,570,218,188,basting),
    spokes:layer(-112,-112,224,224,spokeCasting),
    bar:layer(342,345,66,132,bar),
    foot:layer(330,335,102,148,foot),
    cuff:layer(304,400,338,196,openSleeve),
    spindle(name,width,spare=false){
      const key=name+width+spare
      if(!spools.has(key)){
        if(spools.size>20)spools.delete(spools.keys().next().value)
        const region=spare?[887,519,92,90]:[617,160,64,76]
        spools.set(key,layer(...region,p=>winding(p,name,width,spare)))
      }
      return spools.get(key)
    },
  }
}

function framing(width,height){
  // Open up the wall and treadle for portraits. Wider views favor
  // the lower edge, so the bottom point of the star stays visible.
  const ratio=Math.max(.4,Math.min(2.5,width/height))
  const narrow=Math.min(1,Math.max(0,(1.6-ratio)/1.1))
  const w=ratio<1.6 ? 1280-narrow*155 : Math.max(1280,Math.min(1690,ratio*748))
  const h=w/ratio
  const x=(1280-w)/2+65*narrow,y=(800-h)*(h<800 ? .89 : .46)
  const dw=Math.round(Math.min(width,height*ratio)),dh=Math.round(Math.min(height,width/ratio))
  return {x,y,w,h,dw,dh,dx:Math.floor((width-dw)/2),dy:Math.floor((height-dh)/2)}
}

export function mount(canvas,signal) {
  const ctx=canvas.getContext('2d',{alpha:false})
  let view,ground,cache,seed,lastTime
  let reduced=false,closed=false
  function dispose(){
    closed=true
    ground=cache=view=null
    signal.removeEventListener('abort',dispose)
  }
  signal.addEventListener('abort',dispose,{once:true})
  return {
    resize({widthCss,heightCss,dpr},{renderScale,motion}){
      if(closed||signal.aborted)return
      const width=Math.max(1,Math.round(widthCss*dpr*renderScale))
      const height=Math.max(1,Math.round(heightCss*dpr*renderScale))
      if(canvas.width!==width||canvas.height!==height){
        canvas.width=width
        canvas.height=height
      }
      reduced=motion==='reduced'
      const next=framing(width,height)
      if(view?.w!==next.w||view?.h!==next.h)ground=null
      view=next
      lastTime=null
    },
    draw(frame){
      if(closed||signal.aborted||!view)return
      if(seed!==frame.state.paintSeed){
        seed=frame.state.paintSeed
        ground=cache=lastTime=null
      }
      if(lastTime===frame.time)return
      const {x,y,w,h,dw,dh,dx,dy}=view
      ground??=background(seed,view)
      cache??=patches(seed)
      const sewing=feed(frame,reduced)
      ctx.save()
      if(dw!==canvas.width||dh!==canvas.height){
        ctx.fillStyle='#171e20'
        ctx.fillRect(0,0,canvas.width,canvas.height)
        ctx.beginPath()
        ctx.rect(dx,dy,dw,dh)
        ctx.clip()
      }
      ctx.drawImage(ground,dx,dy,dw,dh)
      ctx.translate(dx,dy)
      ctx.scale(dw/w,dh/h)
      ctx.translate(-x,-y)
      const p=tools(ctx,seed)
      air(p,frame,reduced)
      drive(p,sewing.angle,cache.spokes)
      piecework(p,frame,sewing,cache)
      needle(p,sewing.angle,cache)
      cottonThread(p,frame.state,sewing,cache)
      light(p,frame,reduced,sewing,view)
      ctx.restore()
      lastTime=frame.time
    },
    dispose
  }
}
