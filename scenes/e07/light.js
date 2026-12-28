export const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main(){
    vUv = vec2(uv.x,1.-uv.y);
    gl_Position=vec4(position.xy,0.,1.);
  }
`

export const fragmentShader = /* glsl */`
  varying vec2 vUv;
  uniform vec2 center,extent;
  uniform sampler2D paper,sky,yard,flats,strokes,work;
  // Weather = elapsed exhibition seconds within this day, tide, sun, mist.
  uniform vec4 weather,cut,current;
  uniform float detail;

  vec4 tooth(vec2 xy) {
    return texture2D(paper,xy/512.)-.5;
  }
  vec2 airUV(vec2 q){return (q + vec2(200.,480.))/vec2(2000.,1250.);}
  float bell(vec2 d){return exp(-dot(d,d));}

  vec3 cloud(vec2 q) {
    // Three scales of turbulence in the ascending smoke.
    float t=weather.x;
    vec2 drift=vec2(t*.71111,t*1.42222);
    vec2 a=tooth(q*.57+drift*2.).xy;
    vec2 b=tooth(q*1.46+a*48.+drift*4.).xy;
    vec4 d=tooth(q*3.5+b*12.+drift*8.);
    vec2 p=q+a*67.+b*31.+d.xy*9.;
    vec3 col=textureLod(sky,airUV(p),max(.25,detail-.26)).rgb;
    col *= 1. + (b.x*.116 + a.x*.12 + d.r*.07);
    return col;
  }

  vec3 dusk(vec3 col) {
    float l=dot(col,vec3(.28,.60,.12));
    vec3 twilight=mix(col*vec3(.58,.39,.54),vec3(.13,.31,.54)*l,.57)+vec3(.007,.023,.044);
    float level=.055+.945*smoothstep(.008,.66,weather.z);
    return mix(twilight,col,level);
  }
  vec4 actors(vec2 q) {
    return texture2D(work,(q+vec2(200.,-30.))/vec2(2000.,720.));
  }

  vec3 shore(vec2 q,float level) {
    // Shore and reflection straddle a moving branch. An explicit mip level
    // avoids undefined derivatives on neighbouring sides of the waterline.
    vec4 ship=textureLod(yard,airUV(q),level);
    vec3 skyCol=cloud(q);
    vec3 col=mix(skyCol,ship.rgb,ship.a);
    vec3 base=dusk(col);
    float air=bell((q-vec2(914.,521.))/vec2(313.,229.));
    float ribs=smoothstep(376.,430.,q.x)*(1.-smoothstep(cut.z,cut.z+18.,q.x))
        *smoothstep(470.,545.,q.y)*(1.-smoothstep(644.,686.,q.y));
    // Banked fire is visible after the work ends, but only the torch throws
    // intense reflected light and a white-hot patch on the steel.
    float l=dot(col,vec3(.25,.6,.15));
    float light=bell((q-vec2(cut.x,628.))/vec2(157.,142.))*cut.y;
    float glow=clamp(.23*air+(.57+.23*cut.w)*ribs+light,0.,1.);
    col=mix(base,col,glow)+vec3(.22,.055,.002)*light;
    col+=vec3(.40,.093,.013)*air*l*(1.-weather.z);
    col+=vec3(.135,.035,.002)*ribs*l*(1.-weather.z);
    // The change of berth takes place in the darkest interval, in a bank
    // of sea fog. Only the left side is obscured; the view stays anchored.
    float mist=weather.w*(1.-smoothstep(764.,1250.,q.x));
    col=mix(col,vec3(.067,.114,.173)+skyCol*vec3(.177,.158,.131),min(1.,1.13*mist));
    return col;
  }

  vec3 people(vec3 bg,vec2 p) {
    vec4 c=actors(p);
    float l=dot(c.rgb,vec3(.26,.61,.13));
    float mask=max(smoothstep(.15,.78,l),cut.y*bell((p-vec2(cut.x,630.))/vec2(125.,148.)));
    vec3 lit=mix(dusk(c.rgb),c.rgb,mask);
    return mix(bg,lit,c.a);
  }

  vec3 water(vec2 q,float horizon) {
    float z=max(-21.,q.y-horizon+19.);
    float k=clamp(z/300.,0.,1.5);
    float t=weather.x;
    vec2 uv=vec2(q.x*.45/(.52+k),180.*log(z+55.));
    vec4 a=tooth(uv*vec2(.26,3.)+vec2(t*1.42222,-t*5.68889));
    vec4 b=tooth(uv*vec2(1.1,9.)+a.xy*3.+vec2(-t*5.68889,-t*18.488889));
    vec4 d=tooth(q*vec2(.33,4.)+vec2(t*4.266666,-t*8.53333));
    float ridge=a.r*.4+b.g*.44+d.x*.22;
    vec2 delta=vec2(a.y*62.+d.y*15.,ridge*216.+b.b*36.)*(.26+k);
    vec2 ref=vec2(q.x,horizon-abs(q.y-horizon))+delta;
    ref.y=min(horizon+4.,ref.y);
    vec3 surface=shore(ref,max(1.85,detail));
    surface=people(surface,ref+vec2(0.,48.*current.x));
    vec3 wash=mix(vec3(.65,.28,.12),vec3(.062,.086,.157),smoothstep(-23.,273.,z));
    vec3 color=mix(surface,dusk(wash),.12+k*.39);
    color*=.87+ridge*.6-.34*k;
    float pool=exp(-pow(abs(q.x-cut.x+ridge*60.)/(39.+k*77.),2.))*max(.06,1.-.97*k)*cut.y;
    color+=vec3(1.,.37,.028)*pool*(.52+1.05*ridge);
    color+=vec3(.98,.59,.22)*smoothstep(.17,.32,ridge)*(.075+1.57*pool);
    float glint=smoothstep(.135,.33,d.z+b.z*.36);
    color+=vec3(1.2,.83,.35)*glint*pool*.78;
    color+=vec3(.51,.38,.23)*smoothstep(.21,.31,b.x)*.085;
    float lamp=bell(vec2((q.x-1258.+ridge*50.)/19.,z/115.))+
               .77*bell(vec2((q.x-889.+ridge*30.)/13.,z/90.));
    color+=vec3(1.,.49,.09)*lamp*(1.-weather.z)*(.13+glint*.87+max(0.,ridge));
    vec4 mud=textureLod(flats,(q+vec2(200.,-640.))/vec2(2000.,880.),max(.33,detail));
    float depth=weather.y+.17*ridge+.12*a.x-smoothstep(708.,1050.,q.y)*.22;
    float dry=1.-smoothstep(.34,.98,depth);
    color+=vec3(.24,.19,.14)*smoothstep(.11,.27,ridge)*current.x;
    return mix(color,dusk(mud.rgb)+vec3(.18,.044,.003)*pool,mud.a*dry);
  }

  void main() {
    vec2 q=center+(vUv-.5)*extent;
    vec4 d=tooth(q*.82),b=tooth(q*3.4);
    vec2 st=q*vec2(1.1,1.24)+10.*d.xy;
    vec3 br=texture2D(strokes,st/640.).rgb-.5;
    vec3 scuff=texture2D(strokes,(vec2(st.x+q.y*.46,st.y-.32*q.x)+17.)/383.).rgb-.5;
    vec2 p=q + d.zw*.89 + b.xy*1.48 + vec2(br.g,scuff.g)*2.4;
    vec3 col;
    float horizon=704.-38.*current.x;
    if(p.y<horizon-19.)col=shore(p,detail);
    else {
      col=water(p,horizon);
      if(p.y<horizon+9.)col=mix(shore(p,detail),col,smoothstep(horizon-16.,horizon+9.,p.y));
    }
    if(p.y>30. && p.y<750.)col=people(col,p);
    vec2 v=vUv-.5;
    col*=1.047-.585*dot(v,v);
    col=mix(col,col*vec3(.81,.89,1.03),smoothstep(716.,1030.,p.y));
    col=pow(max(col,vec3(0.)),vec3(1.065,1.059,1.04)) + vec3(.005,.007,.012);
    float l=dot(col,vec3(.25,.6,.15));
    col+=(.21+.65*l)*(.09*d.g + .15*br.r + .136*scuff.r + .052*b.y);
    col+=(.22+l)*(.14*br.b + .12*scuff.b);
    col+=d.a*.045 + b.a*.023;
    gl_FragColor=vec4(col,1.);
  }
`
