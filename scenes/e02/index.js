import { press } from './print.js'

export function mount(canvas, signal) {
  const ctx = canvas.getContext('2d', { alpha: false })
  let sheet, reduced, stopped=false
  function dispose() {
    if (stopped) return
    stopped=true
    signal?.removeEventListener('abort',dispose)
    sheet?.dispose()
    sheet=null
  }
  if(signal?.aborted)dispose()
  else signal?.addEventListener('abort',dispose,{once:true})
  return {
    resize({ widthCss, heightCss, dpr }, { renderScale=1, motion='full' }={}) {
      if(stopped)return
      reduced=motion==='reduced'
      const density=Math.min(dpr*renderScale,2600/Math.max(widthCss,heightCss))
      const w=Math.max(1,Math.round(widthCss*density))
      const h=Math.max(1,Math.round(heightCss*density))
      if(!sheet||canvas.width!==w||canvas.height!==h){
        sheet?.dispose()
        canvas.width=w
        canvas.height=h
        sheet=press(ctx)
      }
    },
    draw(frame) {
      if(!stopped)sheet?.paint(frame,reduced)
    },
    dispose
  }
}
