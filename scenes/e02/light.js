import { lerp, clamp, PI } from './block.js'

const ease = x=>clamp(x)**2*(3-2*clamp(x))

export function seasonLight({hour,storm,environment}) {
  const day = ease(Math.min(hour-5.32,18.5-hour)/1.42)
  const high = ease(Math.min(hour-7.5,16.8-hour)/2.15)
  const night=1-day
  return {day,night,high,hour,storm,fog:environment.fog}
}

// The still proof's pale sky stays visible at first and last light.
// Successive transparent inks cool the snow and deepen the upper sky.
export function shade(b,light) {
  const {c,top,horizon:h,left,width,height,rect,grad}=b
  const {night}=light
  if(night<=0)return
  c.save()
  c.globalCompositeOperation='multiply'
  c.globalAlpha=night
  const skyEdge=(h-top)/(h+390-top)
  rect(left,top,width,height,grad(top,h+390,
    '#172040',[skyEdge*.37,'#26395b'],[skyEdge,'#4f6595'],[skyEdge+(1-skyEdge)*.42,'#769acf'],'#a5c8eb'))
  c.globalCompositeOperation='source-over'
  c.globalAlpha=night*.24
  rect(left,top,width,height,grad(top,h+368,'#101f3a','#162950','#29385f'))
  c.restore()
}

function reflection(b,light,x,t,night,k) {
  const {c,r,pick,cut,horizon:h}=b
  c.save()
  c.globalAlpha=k*(1-.74*light.storm)
  c.beginPath()
  c.moveTo(440,h+1)
  c.lineTo(1350,h+1)
  c.lineTo(1350,349)
  c.lineTo(1130,365)
  c.lineTo(1008,392)
  c.lineTo(855,403)
  c.lineTo(740,406)
  c.lineTo(440,351)
  c.clip()
  const colors=night?['#d3f3fb99','#ffefd2a9','#fff6ceeb','#bbd5e187']:['#f8a470a9','#ffebaecc','#ffc68eba','#fff3c0']
  for(let j=0;j<304;j++){
    const q=r()
    const phase=q*28+t*(1+q*1.1)+r(-6,6)
    const py=h+1+q*q*(403-h)+Math.sin(phase*.72)*(1+q*2.1)
    const xx=x+(r()+r()+r()-1.5)*(47+142*q*q)+Math.sin(phase*.81)*q*14
    const w=r(1,18)*(1+1.45*q*q)*(.75+.39*Math.sin(phase))
    const d=r(.4,1.71)+q*.61
    cut(xx-w,py,xx+w,py+r(-.3,.3),d,pick(colors),q*.72)
  }
  c.restore()
}

export function sky(b, light, t) {
  const {c,r,oval,rect,top,left,width,horizon:h,grad,cut}=b
  const {hour,night,storm}=light
  {
    c.save()
    c.globalAlpha=night*(1-storm)
    for(let i=0;i<86;i++){
      const x=r(370,1450), y=r(top,h-74)
      const a=r(.34,1.14)
      if(night<=0||(x<735&&y<128))continue
      oval(x,y,a,a,'#ffeed692')
    }
    c.restore()
  }
  const main=hour>=5.77 && hour<18.1
  const u=clamp((main?hour-5.99:(hour+6)%24)/12.04)
  const visibility=main?Math.min(1,(hour-5.77)*3.2,(18.1-hour)*3.2):Math.min(1,((hour+6)%24-.1)*2.6,(5.77-hour+24)%24*2)
  const radius=46-top*.025
  const x=887+u*Math.min(272,left+width-926)
  const arc=h-top-radius*1.99
  const y=h+radius*.49-Math.pow(Math.sin(u*PI),.87)*arc*1.067
  const level=clamp(visibility)*(1-.86*storm)
  if(level<=0) return
  c.save()
  c.beginPath()
  c.rect(left,top,width,h-top)
  c.clip()
  c.globalAlpha=level
  const glow=c.createRadialGradient(x,y,0,x,y,radius*4)
  glow.addColorStop(0,main?'#fff4aed9':'#b5def599')
  glow.addColorStop(.36,main?'#ffdba768':'#abcdea42')
  glow.addColorStop(1,main?'#fff99600':'#a6bfea00')
  rect(x-radius*5,y-radius*5,radius*10,radius*10,glow)
  const disc=main?grad(y-radius,y+radius,'#e97451','#f78958','#ffaf6f'):grad(y-radius,y+radius,'#fffadd','#f6ebc4','#f7d99c')
  oval(x,y,radius,radius,disc)
  if(main&&light.high){
    c.globalAlpha=level*light.high
    oval(x,y,radius,radius,'#fff7d3')
  }
  c.globalAlpha=level*.73
  for(const [dx,dy,w] of [[-.18,.4,3.5],[.26,.52,1.8],[-2.8,.76,3.8],[-3,.92,3.3]]){
    const a=x+dx*radius+16*Math.sin(t*.063+dy)
    cut(a,y+dy*radius,a+w*radius,y+dy*radius-2,radius*.086,main?'#ffebbc':'#859bb8',-.92)
  }
  c.restore()
  const shine=ease((h+radius-y)/(1.55*radius))
  reflection(b,light,x,t,!main,shine*level)
}

// Long travelling seams of foam and backwash around the ledges.
export function water(b,light,t) {
  const {c,r,cut,horizon:h}=b
  c.save()
  c.globalAlpha=(1-light.night*.4)*(1-light.storm*.56)
  for(let i=0;i<117;i++){
    const u=r(0,1)
    const phase=r(0,PI*2)+t*(.8+u)
    const x=r(308,1370)+Math.sin(phase*.7)*8
    const len=r(9,73)*(1+Math.sin(phase+.7))*.55
    const y=h+(346-h)*u+Math.cos(phase)*2
    cut(x-len,y,x+len,y-.4,r(.41,1.55),i%3?'#dddabb74':'#0b325679',.36*Math.sin(phase))
  }
  for(let i=0;i<42;i++) {
    const f=(r()+t*.28)%1
    const x=i%2?1195:348
    const y=h+(471-h)*(i%2?.527:.255)
    const u=r(-35,43)
    const w=r(4,34)*Math.sin(f*PI)
    const py=y+r(0,3)+f*4
    cut(x+u-w,py,x+u+w,py,2.1*Math.sin(f*PI),'#fff9debe',-Math.sin(f*PI)*2)
  }
  c.restore()
}

export function atmosphere(b,light) {
  const {c,top,horizon:h,left,width,height,rect,grad}=b
  const {night,storm,high,hour}=light
  c.save()
  if(high>0) {
    c.globalAlpha=high*.59
    rect(left,top,width,h-top,grad(top,h,'#245784','#7cb5c8','#c9dfdb'))
    c.globalAlpha=high*.06
    rect(left,h,width,height,'#94c6df')
  }
  if(hour>14&&hour<19) {
    c.globalAlpha=.24*Math.sin(PI*(hour-14)/5)
    rect(left,top,width,height,grad(top,h+256,'#5a527e','#fe794c','#996671'))
  }
  if(storm>0) {
    c.globalAlpha=storm*(1-night*.68)
    rect(left,top,width,height,grad(top,h+426,'#354e6ad9','#b9c8d3e2','#d2deeb19'))
  }
  c.restore()
}
