import { PI, cos, sin, oval, stroke, path, lineGrad, box, haze, stream, glow } from './paint.js'

const rail = x=>846-.000473*(x-767)**2
function traverse(a,b,d) {
  const p=[]
  for(let i=0;i<=88;i++){
    const x=a+(b-a)*i/88
    p.push([x,rail(x)+d])
  }
  return p
}

function fluted(c,x,y,r,h) {
  c.save()
  c.translate(x,y)
  c.scale(r/48,h/264)
  const shape=[[34,0],[23,24],[17,46],[13,66],[15,73],[21,84],[20,92],[31,106],
    [39,124],[44,149],[41,173],[37,187],[18,212],[17,229],[30,245],[34,264]]
  const side=shape.slice().reverse().map(([x,y])=>[-x,y])
  const wood=lineGrad(c,-46,0,46,2,'#1c1017','#492325','#311615','#190e13','#0b0c14','#191116')
  path(c,[...shape,...side],wood,'#090812',3)
  for(let i=-7;i<=7;i++) {
    const k=sin(PI*i/15)
    stroke(c,shape.map(([u,v])=>[u*k,v]),i%2?'#7031226c':'#0e0a12d7',2)
  }
  for(let [v,w,h] of [[0,36,15],[21,29,8],[62,20,6],[69,24,11],[82,23,5],[89,24,6],[93,27,9],[203,30,7],[210,26,10],[223,24,5],[238,34,13],[258,38,6]]) {
    oval(c,0,v,w,w*.26,'#140c10')
    box(c,-w,v,w*2,h,wood)
    oval(c,0,v+h,w,w*.23,wood,'#0c090e',2)
    oval(c,0,v,w,w*.23,wood,'#1b0e11',2)
    stroke(c,[[-w,v+2],[-w*.6,v+w*.21],[-w*.23,v+w*.28]],'#923f21a1',2)
  }
  c.restore()
}
function cap(c,x) {
  const y=rail(x)
  c.save()
  c.translate(x,y)
  c.rotate(.11)
  const wood=lineGrad(c,-52,-45,45,-52,'#42231f','#210e11','#160d13','#0e0c14')
  const bevel=(h,r,t)=>{
    path(c,[[-r,h],[-r,h+t],[r,h+t],[r,h]],wood)
    oval(c,0,h+t,r,r*.32,wood,'#110d13',1.4)
    oval(c,0,h,r,r*.32,lineGrad(c,-r,h,r,h,'#7b3d26','#45201b','#170c0f'),'#331716',1.3)
    c.beginPath();c.ellipse(0,h,r,r*.32,0,PI*.9,PI*1.65)
    c.strokeStyle='#c88644a3';c.lineWidth=1.2;c.stroke()
  }
  box(c,-37,-9,74,344,wood)
  bevel(32,43,17)
  bevel(24,48,10)
  bevel(9,54,17)
  bevel(4,48,5)
  bevel(-4,40,10)
  bevel(-12,34,11)
  bevel(-18,32,5)
  bevel(-30,24,16)
  path(c,[[-18,-22],[-14,-40],[-32,-58],[-24,-84],[23,-84],[28,-58],[13,-40],[19,-22]],wood)
  bevel(-35,21,5)
  bevel(-43,24,6)
  const seed=glow(c,-18,-86,48,'#6a3022','#361818','#160e15','#0e0d13')
  oval(c,0,-72,34,34,seed,'#0b0810',1.5)
  for(let i=-7;i<8;i++){
    const s=sin(i*PI/15)
    const p=[]
    for(let j=0;j<22;j++){
      let t=j/21*PI
      p.push([s*34*sin(t),-72+34*cos(t)])
    }
    stroke(c,p,i%2?'#321a1777':'#0a09115d',1.6)
  }
  bevel(-70,36,3)
  bevel(-104,13,3)
  bevel(-111,9,6)
  oval(c,0,-115,6,6,wood)
  oval(c,-5,-118,1.8,1.7,'#e3aa5e')
  c.restore()
}

export function balcony(c,seed) {
  const rng=stream(seed+109)
  const railwood=lineGrad(c,0,560,415,936,'#572a1d','#1e1015','#0a0a12')
  const a=-610,b=2020
  // Low light caught on the worn mahogany of the musicians' balcony.
  path(c,[...traverse(a,b,166),[b,2700],[a,2700]],'#110f17')
  for(let n=-6;n<17;n++) {
    const x=105+n*118
    fluted(c,x,rail(x)+30,n%5?44:65,275)
  }
  for(const [d,t,col] of [[0,70,railwood],[233,152,'#150e14'],[-12,15,'#44201b'],[-9,6,'#723a22'],
    [1,21,'#301412'],[24,7,'#100b11'],[32,6,'#2f1316'],[42,21,'#1e1014'],
    [57,6,'#2d1918'],[68,8,'#0b0911'],[75,3,'#49201b'],[79,6,'#230e13']]) {
    path(c,[...traverse(a,b,d),...traverse(b,a,d+t)],col)
  }
  for(let t of [-12,-8,1,29,38,64,74,236,240]) {
    stroke(c,traverse(a,b,t),lineGrad(c,30,440,1000,680,'#ebb862bf','#76391c72','#3b181866'),1.5)
  }
  for(let i=0;i<1000;i++){
    const x=-50+rng()*1510, y=rail(x)-11+rng()*32
    const l=43*rng()**3
    stroke(c,[[x,y],[x+l,y+l*.000936*(792-x)]],i%2?'#c99c5438':'#220c1355',.6+rng())
  }
  // Carved laurel along the frieze.
  for(let x=-190;x<1640;x+=14) {
    const p=rail(x)
    c.save()
    c.translate(x,p+48)
    c.transform(1,.000936*(792-x),-.0008*(792-x),1,0,0)
    for(let s of [-1,1]) {
      path(c,[[-1,0],[3,s*6],[8,s*7],[17,s*8],[9,s*2],[6,s*1]],'#47221b','#0e0b13',1.3)
      stroke(c,[[2,0],[7,s*3],[14,s*7]],'#9a552c96',.8)
    }
    c.restore()
  }
  cap(c,64)
  cap(c,1354)
  path(c,[...traverse(a,b,-14),[b,2800],[a,2800]],lineGrad(c,120,566,290,860,
    '#170c1000','#100e1773','#070b12df'))
  haze(c,1260,809,650,205,'#0b0d18e6')
}

