import {
  WebGLRenderer, CanvasTexture, DataTexture, Scene, OrthographicCamera,
  PlaneGeometry, Mesh, ShaderMaterial, LinearFilter, LinearMipmapLinearFilter,
  RepeatWrapping, Vector2, Vector4
} from 'three'
import { grain, plate, randomStream, bristles } from './paint.js'
import { air } from './air.js'
import { coast, crane, sling } from './crane.js'
import { hull, opening, hawsers } from './hull.js'
import { shoreDetails, gang, pennant, terns, lamps } from './yard.js'
import { harbour } from './harbour.js'
import { blocking } from './rig.js'
import { flats } from './flats.js'
import { vertexShader, fragmentShader } from './light.js'

function texture(p,moving=false) {
  const t = new CanvasTexture(p.canvas)
  t.flipY = false
  t.generateMipmaps = !moving
  t.minFilter = moving ? LinearFilter : LinearMipmapLinearFilter
  return t
}

function artwork(seed) {
  const paper = new DataTexture(grain(seed),512,512)
  paper.wrapS = paper.wrapT = RepeatWrapping
  paper.magFilter = LinearFilter
  paper.minFilter = LinearFilter
  paper.needsUpdate = true
  const sky=plate(seed+1,-200,-480,2000,1250)
  const near=plate(seed+2,-200,-480,2000,1250,1.25)
  const ground=plate(seed+3,-200,640,2000,880,1.25)
  const work=plate(seed+5,-200,30,2000,720)
  air(sky)
  flats(ground)
  const strokes=texture(bristles(seed+4))
  strokes.wrapS=strokes.wrapT=RepeatWrapping
  const textures={paper,strokes,sky:texture(sky),yard:texture(near),flats:texture(ground),work:texture(work,true)}
  let lastHull
  function expose({ship,removed}) {
    const key=ship.serial+'/'+removed
    if(lastHull===key)return
    lastHull=key
    near.c.clearRect(-200,-480,2000,1250)
    near.r=randomStream(seed+2)
    coast(near)
    near.r=randomStream(seed+ship.paint)
    hull(near,ship)
    near.r=randomStream(seed+7)
    opening(near,removed+1)
    near.r=randomStream(seed+8)
    hawsers(near)
    shoreDetails(near)
    textures.yard.needsUpdate=true
  }
  function compose(frame,rig) {
    expose(frame.state)
    work.c.clearRect(-200,30,2000,720)
    work.r=randomStream(seed+5)
    crane(work,rig.head)
    pennant(work,frame.state.ship,rig)
    terns(work,rig)
    sling(work,rig)
    work.r=randomStream(seed+9)
    gang(work,rig)
    lamps(work,rig)
    harbour(work,frame,rig)
    textures.work.needsUpdate=true
  }
  return {textures,compose}
}

export function mount(canvas, signal) {
  const renderer=new WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'low-power'})
  const camera=new OrthographicCamera(-1,1,1,-1,0,2)
  camera.position.z=1
  const scene=new Scene()
  const geometry=new PlaneGeometry(2,2)
  const uniforms={detail:{value:0},extent:{value:new Vector2()},center:{value:new Vector2()},
    weather:{value:new Vector4()},cut:{value:new Vector4()},current:{value:new Vector4()}}
  let art, material, disposed=false, reduced=false
  return {
    resize({widthCss,heightCss,dpr},{renderScale,motion}) {
      reduced=motion==='reduced'
      const a=widthCss/Math.max(1,heightCss)
      const scale=Math.min(2,dpr*renderScale,2048/Math.max(widthCss,heightCss))
      renderer.setSize(Math.max(1,Math.round(widthCss*scale)),Math.max(1,Math.round(heightCss*scale)),false)
      // In portrait, reveal more of the sky. On a wide beach keep the pennant in frame.
      const w=Math.min(1984,Math.max(1600,a*960),a*1680)
      const h=w/a
      uniforms.extent.value.set(w,h)
      uniforms.detail.value=Math.max(.1,Math.log2(1.25*w/canvas.width))
      uniforms.center.value.set(800-Math.max(0,1230-w)*.097,500+(h-1000)*(h>1000?-.085:.24))
    },
    draw(frame) {
      if(disposed || signal.aborted)return
      if(!art) {
        art=artwork(frame.state.pigment)
        for(const [key,value] of Object.entries(art.textures))uniforms[key]={value}
        material=new ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false})
        scene.add(new Mesh(geometry,material))
      }
      const rig=blocking(frame,reduced)
      const {flood,wind,fog,hour}=frame.signals
      uniforms.weather.value.set(rig.t,flood,rig.light,fog)
      uniforms.cut.value.set(rig.crewX,rig.flame,rig.lip,rig.presence)
      uniforms.current.value.set(rig.wade,wind,hour,rig.motion)
      art.compose(frame,rig)
      renderer.render(scene,camera)
    },
    dispose(){
      if(disposed)return
      disposed=true
      geometry.dispose()
      material?.dispose()
      scene.clear()
      if(art)for(const tex of Object.values(art.textures))tex.dispose()
      art=null
      renderer.dispose()
    }
  }
}

