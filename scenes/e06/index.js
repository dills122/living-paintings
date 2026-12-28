import { paint } from './panel.js'

export function mount(canvas, signal) {
  const view = canvas.getContext('2d', {alpha:false})
  let panel, portrait, reduced, lastTick, disposed=false
  function dispose() {
    disposed=true
    panel?.dispose()
    panel=undefined
    signal.removeEventListener('abort',dispose)
  }
  signal.addEventListener('abort',dispose,{once:true})
  return {
    resize({widthCss,heightCss,dpr}, {renderScale=1,motion}={}) {
      if(disposed)return
      const factor=Math.min(dpr*renderScale,2,2048/Math.max(widthCss,heightCss))
      canvas.width=Math.max(1,Math.round(widthCss*factor))
      canvas.height=Math.max(1,Math.round(heightCss*factor))
      reduced=motion==='reduced'
      lastTick=undefined
    },
    draw(frame) {
      if(disposed||signal.aborted)return
      const tick=reduced?Math.floor(frame.time/360000):frame.time
      if(lastTick===tick)return
      lastTick=tick
      const {width:w,height:h}=canvas
      const tall=w/h<1.48
      if(!panel||portrait!==tall){
        panel?.dispose()
        panel=paint(frame.state.pigmentSeed,tall)
        portrait=tall
      }
      const scale=tall?Math.min(w/1088,h/2360):Math.min(w/1280,h/800)
      const ph=tall?2360:800
      view.save()
      view.fillStyle='#201b16'
      view.fillRect(0,0,w,h)
      view.translate((w-1280*scale)/2,(h-ph*scale)/2)
      view.scale(scale,scale)
      view.beginPath()
      view.rect(0,0,1280,ph)
      view.clip()
      if(tall)view.translate(0,800)
      panel.render(view,frame,reduced)
      view.restore()
    },
    dispose
  }
}
