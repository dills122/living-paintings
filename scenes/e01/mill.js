import {brush, tint, mix} from './paint.js'

const tar = '#101316', ebony = '#0e0f11'
function casement(b,x,y,w,h,lit=true) {
  const {box,grad,line,glow,r,poly}=b
  box('#100f11',x-4,y-4,w+8,h+9)
  line('#53453a',2,x-5,y+h+3,x+w+5,y+h+3)
  box('#1a1b1c',x,y,w,h)
  if(!lit) return
  glow(x+w/2,y+h/2,w*4,h*3,[255,117,27],.3)
  box(grad(x,y,x+w*.47,y+h,'#71371e','#ffac45','#ffcb66','#cf6027'),x,y,w,h)
  for(let j=0;j<w*3;j++) {
    const X=x+r(0,w)
    line('#60240f35',r(.4,1.7),X,y+r(0,h*.4),X,y+r(h*.54,h))
  }
  poly('#71391fc9',x+w*.6,y,x+w,y,x+w,y+h,x+w*.87,y+h,x+w*.89,y+h*.42)
  for(let i=1;i<=2;i++){
    line('#411f13',1.3,x,y+i*h/3,x+w,y+i*h/3)
    line('#522819',1.5,x+i*w/3,y,x+i*w/3,y+h)
  }
  line('#1c1613',2,x+w/2,y,x+w/2,y+h)
  glow(x+w/2,y+h*.6,w*2,h*1.2,[255,133,25],.26)
}

function boards(b,points,light) {
  const {line,r,poly,drag,clip} = b
  const [x,y,u,v,X,Y,U,V]=points
  poly(tint(light),...points)
  clip(points,()=>{
    for(let i=0;i<35;i++){
      const t=i/35, l=mix(x,U,t), h=mix(y,V,t), k=mix(u,X,t), m=mix(v,Y,t)
      line(tint(light,r(-7,6)),7,l,h,k,m)
      line('#0c0f11a9',1.2,l,h,k,m)
      const a=r(.01,.24)
      line('#bca48120',.85,l,h+1,mix(l,k,a),mix(h,m,a)+1)
      for(let j=0;j<12;j++){
        drag(tint(light,r(-18,18),.51),r(l,k),h+r(1,7),r(2,28),r(.5,2.6),(m-h)/(k-l))
      }
    }
    for(let i=0;i<50;i++){
      const t=r(), a=r()
      line('#080d1038',r(.6,2),mix(mix(x,u,t),mix(U,X,t),a),mix(y,V,a),mix(U,X,t),V)
    }
  })
  line('#0f0e10',4,x,y,U,V)
  line('#7b766544',1.3,x-2,y,U-2,V)
}

function cap(b) {
  const {c,box,oval,poly,line,grad,r,fill,stroke,drag}=b
  const roof=()=>{
    c.beginPath()
    c.moveTo(1015,371)
    c.bezierCurveTo(1029,354,1021,326,1040,311)
    c.bezierCurveTo(1055,297,1085,302,1121,283)
    c.bezierCurveTo(1129,278,1133,269,1136,263)
    c.bezierCurveTo(1141,292,1184,300,1192,325)
    c.bezierCurveTo(1199,336,1192,361,1213,376)
    c.lineTo(1171,384); c.lineTo(1041,384);c.closePath()
  }
  // The pin and little pennant on the back of the turning cap.
  line(tar,2.3,1136,279,1136,218)
  oval('#191a16',1136,228,3.8)
  oval('#ad8950',1135,226,1.6)
  line('#181818',1.6,1123,240,1168,240)
  poly('#151515',1114,240,1125,236,1124,244)
  poly('#191b19',1141,238,1172,234,1166,241,1178,247,1141,242)
  oval(ebony,1136,268,6,8)
  line('#b7915c',1.2,1132,265,1132,271)
  roof()
  fill(grad(1030,315,1190,360,'#425052','#252d2e','#161d1e','#131619','#0d1012'))
  c.save()
  c.clip()
  for(let i=0;i<2000;i++) {
    const x=r(1010,1215), y=r(284,388)
    drag(r()<.5?'#889b891e':'#0a0d1152',x,y,r(.6,12),r(.5,3),r(-.16,.06))
  }
  for(let i=0;i<17;i++){
    let x=995+i*16
    c.beginPath(); c.moveTo(1136,271)
    c.bezierCurveTo(1113,305,x+12,287,x,390)
    stroke('#070b0e87',2.35)
    stroke('#b5a8824a',.7)
  }
  c.restore()
  roof(); stroke('#12151a',2.3)
  line('#abb6a098',1.3,1023,351,1028,326,1044,308,1065,303,1104,291)
  poly(ebony,1011,365,1102,373,1216,370,1213,380,1116,391,1014,378)
  line('#514a3a',1.2,1015,372,1120,384,1213,376)
  for(let i=0;i<17;i++) box('#161619',1017+i*12,374+Math.sin(i*.2)*7,5,10)
  poly('#1b1917',1011,363,1072,337,1110,369,1101,417,1017,414)
  poly('#16181a',1007,364,1073,333,1121,371,1114,375,1072,347,1008,370)
  line('#756b55',1.25,1008,362,1073,333,1118,369)
  for(let i=0;i<9;i++)line('#0d1012',1.35,1019+i*9,367,1019+i*9,416)
  oval('#0e0d0f',1062,400,26,22)
}

function gallery(b) {
  const {line,poly,r,box,oval,grad}=b
  const path=[[926,574],[1013,596],[1152,603],[1262,586],[1306,568]]
  for(let i=0;i<path.length-1;i++) {
    const [x,y]=path[i], [u,v]=path[i+1]
    const braced = i===0 || i===3
    const count = Math.ceil((u-x)/18)
    for(let j=0;j<count;j++){
      const t=j/count, X=mix(x,u,t), Y=mix(y,v,t)
      if(j%2===0 || braced) {
        const dx = (1115-X)*.41
        line('#101013',6,X,Y+6,X+dx,Y+84)
        line('#533c2a',1.25,X-2,Y+8,X+dx-2,Y+81)
        line('#0f0e0f',4,X+dx,Y+15,X,Y+4)
      }
      line('#0f1012',2.8,X,Y,X+r(-.5,.5),Y-32)
      line('#827059',.79,X-1.6,Y,X-1.5,Y-31)
      oval('#121315',X,Y-32,2.2)
    }
    for(const h of [6,18,30]) line(ebony,h===30?3:1.7,x,y-h,u,v-h)
    line('#9f967a',.85,x,y-32,u,v-32)
    poly(grad(x,y,x,y+12,'#302923','#121214','#090c0d'),x-1,y-2,u+1,v-2,u+1,v+11,x-1,y+11)
    line('#77634d',1,x,y-2,u,v-2)
    for(let j=0;j<15;j++) {
      let t=j/15
      box('#101214',mix(x,u,t),mix(y,v,t),3,14)
    }
  }
  line(ebony,3.4,1305,569,1305,535)
}

function hoist(b) {
  const {poly,line,box,oval,grad,glow,lamp,r}=b
  line('#101115',2.2,1197,373,1302,416)
  line('#151619',1.2,1197,380,1311,418)
  poly('#1a1716',1186,413,1323,416,1323,424,1185,426)
  line('#8b7e62',1,1192,413,1320,416)
  line(ebony,6,1214,470,1283,423)
  line('#6a5743',1,1214,467,1280,422)
  for(let i=0;i<4;i++) line('#8d7052',1,1292+i*2,415,1292+i*2,424)

  line('#352617',2.8,1247,425,1247,451)
  box('#171614',1241,447,12,17)
  lamp(1247,456,4)
  glow(1255,458,121,103,[255,120,35],.22)
}

export function sack(b) {
  const {poly,line,grad,r}=b
  // Sling and flour sack
  const sack=[1309,491,1304,498,1296,500,1300,507,1296,514,1293,533,1296,544,1290,550,1300,548,1326,549,1324,543,1327,531,1320,511,1316,505,1318,497]
  poly(grad(1295,513,1324,521,'#ecc280','#b58249','#675037','#372922'),...sack)
  line('#211915',1.7,...sack,1309,491)
  line('#251f19',2.2,1300,505,1317,504)
  for(let i=0;i<24;i++) line('#2a1c1750',r(.5,2),r(1300,1315),506,r(1296,1323),r(514,544))
  line('#382920',1.5,1305,497,1297,532,1298,548,1312,549,1321,526,1314,493)
  line('#ead5a482',2,1301,513,1296,520,1295,536)
  line('#47251b',3,1294,534,1312,537,1325,534)
}

export function brickwork(b,points,light,joint=10) {
  const {poly,clip,box,r,drag,line}=b
  const xs=points.filter((_,i)=>!(i%2)), ys=points.filter((_,i)=>i%2)
  const x=Math.min(...xs), y=Math.min(...ys), u=Math.max(...xs), v=Math.max(...ys)
  poly(tint(light),...points)
  clip(points,()=>{
    for(let j=y;j<v;j+=joint) {
      for(let i=x-r(0,joint*3);i<u;){
        const width=r(1.25,3.1)*joint
        box(tint(light,r(-9,9)),i,j,width-1,joint-1.5)
        drag('#b899711a',i,j+1,r(3,width),r(.5,2))
        i+=width
      }
    }
    for(let j=0;j<900;j++){
      const i=r(x,u), h=r(y,v)
      line('#060d1120',r(.5,5),i,h,i+r(-1,1),h+r(.5,20))
    }
  })
}

function drum(b) {
  const {poly,grad,glow,box,line,r,drag,lamp}=b
  brickwork(b,[1002,558,1067,571,1056,806,960,788],[60,58,48],8)
  brickwork(b,[1067,571,1180,572,1198,810,1056,806],[43,38,32],9)
  brickwork(b,[1180,572,1233,555,1284,782,1198,810],[28,28,26],9)
  poly(grad(0,580,0,700,'#060910f5','#0e1012a0','#04071600'),980,583,1234,568,1267,704,982,707)
  for (let j=0;j<120;j++) drag('#c8b0831f',r(978,1160),r(650,804),r(1,19),r(1,5))
  for (const x of [994,1054,1196,1251]){
    line('#171819',6,x,791,x+(1120-x)*.15,600)
    line('#735b414c',1.3,x-5,791,x-3+(1120-x)*.15,607)
  }
  casement(b,1015,672,23,40)
  casement(b,1213,660,19,33,false)
  casement(b,1106,640,30,42,false)
  // Open yard gate, arch and light falling through to the paving.
  glow(1119,785,215,178,[255,99,20],.34)
  for(let j=0;j<15;j++) {
    const a=j*Math.PI/15, a1=a+.184
    poly(tint([67,45,31],r(-9,17)),...[[49,a],[34,a],[34,a1],[49,a1]].flatMap(([l,v])=>[1119+l*Math.cos(v),735-l*Math.sin(v)]))
  }
  const entry=[1084,806,1084,730,1089,717,1103,705,1118,701,1130,702,1145,712,1154,731,1156,806]
  poly('#171211',...entry)
  poly(grad(0,714,0,797,'#6a321d','#e27124','#ffcc61','#da702b'),
    1097,798,1097,729,1101,719,1110,713,1124,711,1141,721,1144,734,1143,798)
  for(let j=0;j<15;j++) box('#75350f36',r(1098,1141),729,r(1,4),65)
  box('#3c1d14',1091,734,57,5)
  line('#592912',2,1118,710,1118,735)
  poly('#422919',1094,735,1111,741,1110,790,1095,799)
  line('#301712',3,1137,739,1137,791)
  glow(1120,781,82,101,[255,136,34],.48)
  line('#1d1915',2.4,1160,724,1177,719,1177,743)
  box('#191411',1170,737,14,21)
  lamp(1177,747,5.3)
}

export function windmill(c,seed) {
  const b=brush(c,seed^2731)
  const {poly,grad,glow,line,box,r}=b
  drum(b)
  boards(b,[1035,372,1082,371,1050,590,978,574],[45,48,45])
  boards(b,[1082,371,1149,378,1170,589,1050,590],[35,34,31])
  boards(b,[1149,378,1190,371,1248,572,1170,589],[22,25,24])
  poly(grad(0,377,0,505,'#05070ad9','#0d101100'),1027,373,1190,372,1227,512,996,513)
  casement(b,1023,483,21,31,false)
  casement(b,1101,457,24,34)
  casement(b,1190,471,13,26,false)
  glow(1140,571,106,129,[254,105,21],.25)
  box('#0b0d0e',1090,513,53,78)
  box(grad(1100,510,1113,584,'#7b3d18','#ed862e','#ffc662','#884118'),1099,522,39,64)
  box('#311a13',1115,522,4,63)
  box('#492612',1098,538,40,3)
  poly('#1e1712',1093,521,1108,526,1107,585,1091,585)
  for(let j=0;j<58;j++)line('#56280f2f',1,r(1100,1137),531,r(1100,1137),574)
  line(ebony,6,1084,514,1147,510)
  // Rigging to the movable tail pole.
  line('#16161a',3,1273,548,1187,385)
  line('#151517',5,1285,560,1196,353)
  line('#191616',1,1283,557,1261,432)
  line('#191616',1,1291,560,1294,418)
  cap(b)
  hoist(b)
  gallery(b)
}
