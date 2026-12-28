// Backlight first, then successive bodies of ash. A displaced sample in the
// shader breaks the edges of the billows into smaller curls.
export function air(p) {
  const {c, grad, rect, line, glow, oval, r, pick} = p
  rect(grad(500,-360,790,682, [0,'#101b2b'],[.42,'#244456'],[.64,'#6592a5'],
    [.8,'#efb475'],[.91,'#ffca83'],[1,'#b47353']),-220,-500,2040,1340)
  glow(911,500,725,504,'#fff1af','#ff8e4393','#cf521100')
  glow(81,410,505,390,'#ffdca08c','#dd995400')
  for (let i=0;i<280;i++) {
    const x = r(-200,1900), y = r(-200,635)
    line(pick(['#12243a09','#ffdc9b0b','#f6dfc914','#32223a0a']),r(.3,6),x,y,x+r(8,194),y+r(-16,9))
  }

  function cloud(x,y,w,h,shades,strength=1) {
    c.save()
    c.globalAlpha=strength
    const [dark,mid,bottom]=shades
    const puff = (a,b,f,g,t) => {
      glow(a,b,f,g,mid+'ed',mid+'cd',dark+'00')
      oval(grad(a-f*.15,b-g*.9,a+f*.25,b+g*.92,dark+'be',mid+'c6',bottom+'88'),a,b,f*.79,g*.79,t)
      glow(a+f*.28,b+g*.46,f*.85,g*.64,bottom+'88',bottom+'00')
    }
    puff(x,y,w,h,0)
    for (let i=0;i<31;i++) {
      const t=r(-3.15,3.15), k=r(.35,.92), size=r(.14,.47)
      puff(x+w*Math.cos(t)*k,y+h*Math.sin(t)*k,w*size,h*size*r(.71,1.4),r(-.5,.5))
    }
    c.restore()
  }
  const slate=['#162337','#283848','#625766']
  const grey=['#343244','#594850','#c47551']
  const umber=['#44303b','#793e33','#ec6025']
  const red=['#8e3428','#c24a22','#ff9e33']
  const fire=['#ce5224','#ff8b30','#ffde78']
  const light=['#f3a962','#ffdc79','#fff8bc']
  cloud(1540,-220,554,257,slate,.64)
  cloud(1672,123,300,75,slate,.45)
  cloud(1486,315,241,37,['#656271','#89727b','#ffb66e'],.5)
  cloud(260,-12,690,272,slate,.9)
  cloud(256,180,422,92,grey,.65)
  cloud(-1,236,337,88,slate,.72)
  cloud(788,65,417,166,grey,.89)
  cloud(719,211,312,133,umber,.88)
  cloud(830,304,312,114,red,.91)
  cloud(893,367,254,152,fire,.84)
  cloud(1037,312,116,144,red,.71)
  cloud(1113,399,68,110,fire,.73)
  cloud(856,526,189,132,light,.94)
  cloud(621,418,146,93,red,.92)
  cloud(570,574,168,81,fire,.85)

  // A tongue of sooty vapour curls over the glowing bank.
  cloud(420,-204,601,206,slate,.74)
  cloud(702,-19,328,176,slate,.86)
  cloud(650,116,273,132,grey,.9)
  cloud(845,205,151,122,umber,.86)
  cloud(829,302,125,69,red,.7)
  cloud(815,570,76,72,fire,.72)
  cloud(851,443,116,80,fire,.72)
  cloud(814,524,105,97,light,.63)
  cloud(935,161,170,118,grey,.64)
  cloud(885,251,132,128,umber,.59)
  glow(943,552,245,209,'#fffdd3','#ffca69ae','#ff6b2400')
  glow(777,591,190,167,'#ffffc5','#ffba54cc','#ff580500')
  glow(712,661,320,101,'#ff6d00cc','#ff5b0000')
  // scumbled haze through the distant harbour
  for(let i=0;i<127;i++) {
    const x=r(930,1830), y=r(423,672)
    glow(x,y,r(42,280),r(1,10),pick(['#ffe4b633','#8543441a','#fff0c728']), '#f2b26700')
  }
  cloud(1582,530,305,68,['#7e6262','#b27457','#ffd48a'],.36)
  cloud(138,493,242,82,['#896752','#bb7660','#ffc97a'],.77)
  glow(1010,605,427,98,'#ffedaf7c','#ffb56800')
  glow(1481,271,410,292,'#466e9359','#4a799a00')
  glow(177,233,255,204,'#ffceb252','#c57a6700')
  glow(411,143,211,176,'#efbaa545','#f1906800')
}

