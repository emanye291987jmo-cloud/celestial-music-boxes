import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

import {makeVoyager} from './voyager.js';
import {solarFire,noiseGL,globeVertex} from './star.js';
// Hand-drawn continental silhouettes with a little coastline relief at the shader boundary.
function atlas(){
 const continents=[
 [[-168,65],[-146,71],[-128,70],[-112,74],[-91,70],[-85,55],[-65,59],[-53,48],[-72,43],[-82,26],[-91,29],[-99,19],[-78,8],[-87,9],[-107,20],[-127,51],[-142,60],[-157,55]],
 [[-79,11],[-60,9],[-49,0],[-34,-7],[-42,-20],[-52,-32],[-67,-56],[-75,-48],[-71,-30],[-80,-12]],
 [[-17,15],[-9,32],[2,37],[15,32],[32,31],[36,18],[50,11],[42,2],[38,-18],[27,-34],[17,-34],[11,-20],[8,3],[-8,5]],
 [[-11,37],[-8,46],[3,49],[14,56],[8,58],[22,71],[44,67],[67,73],[95,75],[117,73],[155,71],[177,59],[160,52],[151,46],[146,58],[135,49],[119,37],[121,24],[106,16],[102,3],[95,17],[85,20],[78,8],[66,23],[56,26],[43,12],[32,30],[22,39],[10,44],[15,37],[3,43]],
 [[114,-22],[126,-14],[136,-16],[141,-10],[147,-18],[154,-26],[147,-40],[137,-32],[130,-32],[115,-35]],
 [[-57,61],[-72,77],[-48,84],[-20,81],[-24,69]],[[48,-12],[51,-17],[46,-26],[44,-20]],
 [[95,4],[103,-6],[116,-9],[124,-5],[110,0]],[[109,6],[116,7],[120,0],[114,-5]],[[132,-3],[151,-3],[149,-10]],[[131,31],[141,43],[144,41],[137,34]],
 [[-9,51],[-4,59],[1,50]],[[166,-47],[171,-40],[179,-37],[172,-44]]];
 let tex=texture(1024,512,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='white';for(let cont of continents){c.beginPath();for(let [x,y] of cont)c.lineTo((x+180)/360*w,(90-y)/180*h);c.closePath();c.fill()}},true);tex.wrapS=T.RepeatWrapping;return tex
}
const fragments=`
 varying vec3 P,N,W;uniform float id,level;uniform sampler2D earth;
 ${noiseGL}
 void main(){
  vec3 s=normalize(P),n=normalize(N),eye=normalize(cameraPosition-W),toSun=normalize(vec3(0.,4.47,0.)-W);
  float detail=fb(s*7.21);float mixr=fb(s*25.62);
  float l=s.y;
  vec3 base=vec3(.6);float spec=.067;
  if(id<.5)base=mix(vec3(.18,.132,.106),vec3(.844,.785,.654),detail*.9+mixr*.29);
  else if(id<1.5)base=mix(vec3(.79,.319,.113),vec3(1.,.932,.664),smoothstep(.18,.72,detail*.76+.17+sin(l*18.+detail*5.)*.04));
  else if(id<2.5){
   vec2 uv=vec2(atan(s.x,s.z)/6.2831853+.5,asin(s.y)/3.14159+.5);
   float land=texture2D(earth,uv+vec2(detail-.49,mixr-.48)*.046).r;
   vec3 soil=mix(vec3(.045,.349,.246),vec3(.84,.687,.374),smoothstep(.37,.673,detail));
   base=mix(mix(vec3(.015,.196,.451),vec3(.077,.642,.87),detail),soil,land);
   float cloud=fb(s*vec3(7.,18.,7.)+vec3(mixr*2.,detail*2.,detail*2.));
   float cover=clamp(smoothstep(.586,.743,cloud)*.93+smoothstep(.79,.94,abs(l)+.12*(detail-.5)),0.,1.);
   base=mix(base,vec3(.972,.985,1.),cover);spec=.35*(1.-land)*(1.-cover);
  }
  else if(id<3.5){base=mix(vec3(.401,.104,.049),vec3(1.,.502,.238),smoothstep(.267,.67,detail+.166*mixr));base+=smoothstep(.843,.999,abs(l))*.47;}
  else if(id<5.5){
    float a=l+(detail-.5)*.086+(mixr-.5)*.024;
    vec2 center=vec2(s.x-.312,s.y+.262);
    float distanceSpot=length(center*vec2(1.,2.1))+(1.-s.z)*.069;
    a+=.08*sin(31.*distanceSpot)*exp(-distanceSpot*4.2);
    float layers=.335*sin(a*19.4)+.193*cos(56.*a)+.123*sin(126.*a)+.082*sin(178.*a)+.7*(detail-.43);
    if(id<4.5){
     float belt=smoothstep(.291,.527,cos(19.*a+3.35)*.571+layers+.144);
     base=mix(vec3(.978,.858,.665),vec3(.679,.342,.191),belt*.66+layers*.395);
     base=mix(base,vec3(.764,.221,.087),.93*(1.-smoothstep(.126,.209,distanceSpot)));
    }else base=mix(vec3(.738,.501,.27),vec3(1.,.916,.699),.589+.471*layers);
  }
  else if(id<6.5)base=mix(vec3(.132,.619,.696),vec3(.801,1.,.977),detail*.55+.1*sin(23.*l));
  else base=mix(vec3(.057,.081,.476),vec3(.225,.602,1.),.57+.21*sin(l*18.+detail*2.)+.48*(detail-.5));
  float fres=pow(1.-max(0.,dot(eye,n)),3.);
  float side=dot(n,toSun);float light=.52+.772*max(0.,side)+.359*max(0.,dot(n,normalize(vec3(-.53,.63,.72))));
  vec3 col=base*light*vec3(1.,.958,.957);
  col+=vec3(1.,.806,.556)*max(.0,side)*fres*.282;
  col+=vec3(.461,.702,1.)*fres*(.216+.31*max(0.,n.y));
  col+=pow(max(0.,dot(reflect(-toSun,n),eye)),29.)*spec;
  col+=max(0.,dot(n,toSun))*.05*level;gl_FragColor=vec4(col,1.);
 }`;
function saturn(parent,r){
 const g=group(parent);
 const surface=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:`
 varying vec2 point;void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 point;
 void main(){
 float f=(length(point)-1.243)/.887;
 float fine=sin(f*145.)*.085+sin(f*94.)*.057+sin(f*326.)*.064;
 float strength=(.81+fine)*smoothstep(.0,.22,f)*(1.-smoothstep(.64,.658,f)+smoothstep(.719,.73,f)*.638);
 strength*=1.-smoothstep(.92,1.,f);
 vec3 color=mix(vec3(.706,.462,.271),vec3(1.,.905,.745),.43+fine+f*.4);
 gl_FragColor=vec4(color,strength);
 }`});
 const disc=node(g,new T.RingGeometry(1.243,2.13,164),surface);disc.rotation.x=-PI/2;
 circle(g,hi,2.067,.009);circle(g,brass,1.84,.013);
 g.scale.setScalar(r)
}
// Each grain sits on the same inclined plane as its planet. Brighter grains form a wake.
function stardust(p,table,H){
 const data=[],sizes=[],types=[];
 for(const [R,r,phase,tilt,slant,period] of table){
  let n=Math.ceil(R*134);
  for(let i=0;i<n;i++){
   let a=TAU*i/n+range(-.005,.005);
   data.push(R+range(-.021,.021)*rand(),a,slant);
   sizes.push(phase,TAU/period,range(.006,.022),rand());types.push(0)
  }
 }
 for(let i=0;i<492;i++){
    data.push(rand(),rand()*TAU,rand());
    sizes.push(rand(),range(.009,.045),range(.009,.041),rand());types.push(1)
 }
 const attr=new T.BufferGeometry();
 attr.setAttribute('position',new T.Float32BufferAttribute(data,3));attr.setAttribute('state',new T.Float32BufferAttribute(sizes,4));
 attr.setAttribute('kind',new T.Float32BufferAttribute(types,1));
 const u={t:{value:0},beat:{value:0},power:{value:0},height:{value:H},res:{value:900}};
 const dust=new T.Points(attr,new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`
 attribute float kind;
 attribute vec4 state;uniform float t,beat,power,height,res;
 varying vec3 tint;varying float flake;
 void main(){
  float a=position.y+beat*state.y*.061;float radius=position.x;
  float s=position.z,b=cos(a)*radius;
  float alpha=1.,size=state.z;
  vec3 point;
  float flash=.67+.33*sin(t*(1.72+state.w)+state.w*18.25);
  if(kind<.5){
   float h=-b*sin(s);float x=sin(a)*radius;
   point=vec3(x*cos(.116)-h*sin(.116),height+x*sin(.116)+h*cos(.116),b*cos(s));
   float delta=mod(state.x+beat*state.y-a,6.283185);
   float tail=exp(-3.4*delta);
   alpha=(.33+tail*.669)*flash;size*=1.+tail*.8;
   tint=mix(vec3(1.,.69,.28),vec3(1.,.96,.794),state.w);
  }else{
   float q=fract(position.x+t*.028+beat*state.y);
   float dist=(.125+1.314*s*s)*(1.-.639*q);
   a+=q*3.44+beat*.059;
   point=vec3(sin(a)*dist,1.873+q*1.868,cos(a)*dist);
   alpha=sin(3.141593*q)*(.325+power*.168)*flash;
   tint=mix(vec3(.372,.735,1.),vec3(1.,.708,.301),q+state.w*.216);
  }
  flake=alpha;
  vec4 mv=modelViewMatrix*vec4(point,1.);
  gl_PointSize=clamp(size*res*3.18/(-mv.z),1.2,8.);
  gl_Position=projectionMatrix*mv;
 }`,fragmentShader:`
 varying vec3 tint;varying float flake;
 void main(){vec2 p=gl_PointCoord-.5;float f=exp(-dot(p,p)*17.);gl_FragColor=vec4(tint,f*flake);}
 `}));
 dust.frustumCulled=false;p.add(dust);
 return(t,beat,power)=>{u.t.value=t;u.beat.value=beat;u.power.value=power;u.res.value=document.getElementById('stage').height}
}
export function makeScene(root){
 const H=4.47,sunAt=solarFire(root,H,.835),planets=[],map=atlas();
 const wire=material(0xe9bd78,.68,.255,{emissive:0xf4b465,emissiveIntensity:.16,transparent:true,opacity:.19,depthWrite:false});
 // Orbital distance, display radius, phase, obliquity, incline, revolution in beats.
 const table=[
 [1.512,.127,-1.763,.035,.069,16],
 [1.837,.214,1.0,.037,-.151,25],
 [2.276,.313,-.713,.391,.033,40],
 [2.715,.173,2.655,.438,.128,59],
 [3.36,.538,1.098,.059,-.094,85],
 [4.15,.427,-1.313,.467,.046,117],
 [4.746,.245,3.98,1.702,.114,152],
 [5.267,.268,2.52,.45,-.029,183]];
 for(let row of table){row[0]*=.82;row[1]*=.886}
 const dust=stardust(root,table,H),paths=group(root);
 for(let i=0;i<table.length;i++){
  const [R,r,phase,tilt,slant,period]=table[i];
  const rail=group(paths,0,H,0);rail.rotation.order='ZXY';rail.rotation.z=.116;rail.rotation.x=slant;
  circle(rail,wire,R,i<4?.0072:.0084,0,0,0,false,240);
  const pivot=group(root);
  const joint=group(pivot,0,0,R);
  const axis=group(joint);axis.rotation.z=tilt;axis.rotation.x=i===5?.286:0;
  const surf=new T.ShaderMaterial({uniforms:{id:{value:i},earth:{value:map},level:{value:0}},vertexShader:globeVertex,fragmentShader:fragments});
  const world=node(axis,new T.SphereGeometry(r,64,40),surf);
  world.rotation.y=i===2?-.66:0;
  if(i===5)saturn(axis,r);
  let moon;
  if(i===2){
    moon=group(joint);moon.rotation.z=-.164;
    ball(moon,porcelain,.058,.402,0,0)
  }
  planets.push({R,r,phase,slant,period,joint,pivot,world,moon,surf});
 }
 pack(paths);
 const voyager=makeVoyager(root);
 return {detail:voyager.detail,update(time,beat,power,cam,song,at,reduced){
    voyager.update(time,song,at,power,reduced);
    sunAt(time,beat*.4,power);dust(time,beat,power);
    planets.forEach((p,i)=>{
     const a=p.phase+beat*TAU/p.period,x=p.R*sin(a),z=p.R*cos(a),h=-z*sin(p.slant);
     const xx=x*cos(.116)-h*sin(.116),zz=z*cos(p.slant);
     p.pivot.rotation.y=Math.atan2(xx,zz);
     p.pivot.scale.z=Math.hypot(xx,zz)/p.R;
     p.joint.position.y=H+x*sin(.116)+h*cos(.116);
     p.world.rotation.y=(i===2?-.66:0)+(i===1||i===6?-1:1)*beat*(.098+i*.006);
     if(p.moon)p.moon.rotation.y=beat*.501;
     p.surf.uniforms.level.value=power
    })
 },phase:()=>planets[0].pivot.rotation.y}
}
