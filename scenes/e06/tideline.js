// Survey stations along the tidal cut. Each pair of triples gives the
// easting and the two banks at low and spring water, in the panel's units.
// The uneven marshes to the west form a tongue of newly exposed pasture.
const stations = [
  [559,452,455,339,485,488],
  [587,442,455,395,458,525],
  [619,426,447,426,437,537],
  [640,420,440,482,395,529],
  [680,411,431,525,394,504],
  [694,408,421,560,350,514],
  [730,392,414,603,344,502],
  [770,372,408,639,314,467],
  [808,362,399,703,325,456],
  [851,352,387,770,316,434],
  [878,342,373,836,328,440],
  [905,333,371,888,301,460],
  [924,327,363,940,300,421],
  [941,317,366,962,280,402],
  [981,281,365,980,272,384],
  [1010,289,376,1010,289,379],
  [1095,321,373,1095,321,373]
]
const mix=(a,b,t)=>a+(b-a)*t
export function waterline(level) {
  const edge=[], opposite=[]
  const t=Math.pow(Math.max(0,Math.min(1,level)),.85)
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i]
    const steps=Math.ceil(Math.max(b[0]-a[0],b[3]-a[3])/3)
    for(let k=0;k<steps;k++){
      const f=k/steps
      const x=mix(mix(a[0],b[0],f),mix(a[3],b[3],f),t)
      const y=mix(mix(a[1],b[1],f),mix(a[4],b[4],f),t)
      const z=mix(mix(a[2],b[2],f),mix(a[5],b[5],f),t)
      const u=Math.min(1,(z-y)/12)
      const w=x*.08
      edge.push(x,y+u*(3*Math.sin(w)+2*Math.sin(5.7*w)+1.7*Math.sin(w*14)))
      opposite.push(z+u*(2.5*Math.sin(1.4*w)+1.75*Math.sin(w*4.2)+2.2*Math.sin(w*13.74)),x)
    }
  }
  return edge.concat(opposite.reverse())
}

export const homesteads = [
  {x:486,y:414,scale:1.13,face:-1,sill:.73,depth:12.5,wall:'#f2d49c',roof:'#a14622'},
  {x:606,y:423,scale:.85,face:-1,sill:.59,depth:17,wall:'#d6b78a',roof:'#64472d'},
  {x:684,y:398,scale:1.11,face:1,sill:.28,depth:19,wall:'#dfba80',roof:'#893621'}
]
export function floodedHouses(level) {
  return homesteads.filter(home=>level>home.sill).length
}

