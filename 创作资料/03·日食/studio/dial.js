import * as T from 'three';
import {PI,TAU,cos,sin,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,lapis,ivory,pearl,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,pack,halo} from './model.js';
import {noiseGL} from './star.js';

const chalk=material(0xffebc7,.122,.385,{emissive:0x948571,emissiveIntensity:.136});
const verdigris=material(0x26716b,.593,.325),jet=material(0x0a1a20,.514,.338);
export function styleCase(){
 for(const [m,c] of [[gold,0xe5b968],[hi,0xffdf9c],[brass,0xb78543],[bronze,0x503925],[blue,0x123c42],[ink,0x091f23],[lapis,0x125b61]])m.color.set(c);
}
function tideDial(root){
 const surface=texture(1536,1536,(c,w,h)=>{
   c.translate(w/2,h/2);
   c.fillStyle='#102830';c.fillRect(-w/2,-h/2,w,h);
   for(let i=0;i<360;i++){
     c.fillStyle=i%5?'#cda769':'#f8dfa5';
     c.fillRect(-.76,-746,i%5?1.58:3,i%10?15:38);
     if(i%15===0){
       c.font=i%90===0?'bold 31px Georgia':'22px Georgia';
       c.textAlign='center';c.fillStyle=i%90===0?'#ffefd1':'#e6c887';
       c.fillText(i%90?String(i).padStart(3,'0'):['N','E','S','W'][i/90],0,-682)
     }
     c.rotate(TAU/360)
   }
   for(const r of [661,666,702,705,747]){
     c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle='#f4c477';c.lineWidth=1.41;c.stroke()
   }
 });
 const p=group(root);
 node(p,new T.CircleGeometry(3.035,192),material(0xffffff,.23,.433,{map:surface,emissive:0xffffff,emissiveMap:surface,emissiveIntensity:.247}),0,1.509).rotation.x=-PI/2;
 for(let [r,y,w,g] of [[3.002,1.522,.017,hi],[2.631,1.535,.011,gold],[2.59,1.531,.03,gold],[2.552,1.553,.009,hi]])circle(p,g,r,w,y);
 for(let i=0;i<24;i++){
   let mark=polar(p,2.635,(i+.5)*TAU/24,1.543);
   if(i%3===0){star(mark,hi,.076,0,.005,0,4,.286).rotation.x=-PI/2;ball(mark,pearl,.026,0,.022,0)}
   else ball(mark,hi,.022,0,0,0,.76)
 }
 pack(p)
}
const waves=`
float swell(vec2 p,float t){
 return sin(p.y*15.+p.x*2.3+t*.838+sin(p.x*3.+t*.17)*.85)*.007
   +.0069*sin(p.x*7.36+p.y*8.01-t*.627+1.1*sin(p.x*1.7+p.y*1.8-t*.29))
   +.0043*sin(p.x*4.36-p.y*24.+t*.984+.3*cos(p.x*6.9));
}`;
function water(root){
 const uniforms={clock:{value:0},shadow:{value:0},phase:{value:0},angle:{value:0},lit:{value:0},course:{value:0}};
 const sea=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
   uniform float clock; varying vec2 xy;
   ${waves}
   void main(){
     xy=vec2(position.x,-position.y);
     vec3 point=position;point.z=swell(xy,clock)*(1.-smoothstep(2.38,2.57,length(xy)));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
   }
 `,fragmentShader:`
   varying vec2 xy;
   uniform float clock,shadow,angle,phase,lit,course;
   ${noiseGL}
   ${waves}
   void main(){
     vec2 p=xy;float t=clock;
     vec2 v=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p;
     float ripple=swell(p,t);
     float low=fb(vec3(p.x*1.804,p.y*5.31,t*.113));
     float wave=n3(vec3(v.x*8.82+low*3.,v.y*53.+1.71*low+t*.31,t*.271));
     float breakUp=n3(vec3(p.x*26.,p.y*17.,t*.269));
     float tide=clamp(.39*low+.44*wave+.215*breakUp+10.*ripple,0.,1.);
     vec3 lightWater=mix(vec3(.015,.176,.185),vec3(.102,.533,.546),tide);
     vec3 dusk=mix(vec3(.003,.041,.113),vec3(.071,.291,.383),tide);
     vec3 base=mix(lightWater,dusk,shadow);
     float rim=smoothstep(2.13,2.58,length(p));
     float glimmer=pow(max(.0,wave*.75+breakUp*.34),7.);
     base+=vec3(.373,.669,.746)*glimmer*(.39+rim);
     base+=vec3(.18,.415,.496)*rim*(.28+.52*wave);
     float across=v.x-.292*sin(phase*3.14159)+ripple*5.+(low-.5)*.32;
     float width=(.422-.301*phase)*(1.+v.y*.117);
     float spec=exp(-abs(across)/width);
     float glint=pow(clamp((wave-.397)*2.45+.45*breakUp+ripple*14.,0.,1.),3.);
     float sheen=(.21+1.38*glint)*spec+.481*glimmer*sqrt(spec);
     vec3 reflection=mix(vec3(1.,.601,.195),vec3(1.,.91,.565),glint*.81);
     float beams=1.-smoothstep(.265,1.,phase);
     base=mix(base,reflection,clamp(sheen*1.584*beams,0.,1.));
     base+=vec3(.639,.848,1.)*sheen*shadow*shadow*shadow*.461;
     vec2 lamp=p-vec2(-1.426,-.179);
     float d=length(lamp);
     float land=length(lamp*vec2(.87,1.13)+ripple*6.+(low-.5)*.25);
     base*=1.-(.83-.36*tide)*(1.-smoothstep(.36,.87,land));
     base+=vec3(.64,.887,.852)*smoothstep(.57,.8,tide)*(1.-smoothstep(.573,.77,land));
     float lobe=pow(max(0.,dot(lamp/max(.001,d),vec2(cos(course),sin(course)))),13.);
     float jl=exp(-abs(lamp.x+ripple*7.+(wave-.51)*.19)*5.5)*step(0.,lamp.y);
     base+=vec3(1.,.592,.16)*lit*(.34+glint*1.54)*(.671*jl+.814*lobe)*exp(-.446*d);
     gl_FragColor=vec4(base,1.);
   }
 `});
 // Fine tessellation lets a real mesh carry the wave crests even at a low camera angle.
 const surface=node(root,new T.RingGeometry(.00001,2.571,160,70),sea,0,1.537,0);surface.castShadow=false;surface.rotation.x=-PI/2;
 return (t,dark,f,yaw,stage,course)=>{
  uniforms.clock.value=t;uniforms.shadow.value=dark;uniforms.phase.value=f;
  uniforms.angle.value=yaw;uniforms.lit.value=stage;uniforms.course.value=course
 }
}
function rocks(root){
 const p=group(root),slate=[0x1e3940,0x374449,0x516565,0x324d4b,0x474445].map((c,i)=>material(c,.24,.48,{flatShading:true}));
 for(let j=0;j<56;j++){
   const a=j*2.39996,r=.622*Math.sqrt(j/56),w=range(.084,.216)*(1.206-.831*r);
   const rock=node(p,new T.IcosahedronGeometry(w,0),slate[j%5],r*cos(a),.046-r*.071,.794*r*sin(a));
   rock.rotation.set(rand(),rand(),rand());
   rock.scale.set(1.34,range(.701,1.31),1)
 }
 for(let j=0;j<21;j++){
   const a=j*2.39996,r=range(.446,.623);
   ball(p,brass,.022+r*.021,r*cos(a),.062,.74*r*sin(a),.836)
 }
 pack(p)
}
function lighthouse(root){
 const island=group(root,-1.426,1.537,-.179);rocks(island);
 const p=group(island);
 // Gilded lantern gallery, enamel octagonal roof, tapered ivory masonry.
 cyl(p,brass,.311,.071,.161,0,0,40,.934);
 cyl(p,jet,.274,.063,.211,0,0,36,.981);
 cyl(p,chalk,.207,.815,.645,0,0,36,.647);
 cyl(p,verdigris,.181,.093,.561,0,0,36,.948);
 for(const [y,r] of [[.244,.216],[.278,.206],[.51,.187],[.609,.178],[.973,.158],[1.017,.167],[1.057,.206]])circle(p,gold,r,.011,y);
 for(let i=0;i<4;i++){
    const a=i*PI/2;
    const wall=polar(p,.16,a,.79);wall.rotation.x=-.096;
    box(wall,brass,.084,.149,.023);
    box(wall,ink,.051,.117,.014,0,0,.014);
    box(wall,hi,.006,.111,.019,0,0,.019);
    box(wall,gold,.055,.006,.018,0,.009,.019);
 }
 const door=polar(p,.195,.247,.363);
 box(door,jet,.09,.162,.021);box(door,gold,.118,.012,.024,0,.086,0);
 ball(door,hi,.009,.017,0,.017);
 cyl(p,jet,.187,.052,1.026,0,0,24,1.25);
 cyl(p,gold,.251,.031,1.064,0,0,32);
 cyl(p,ink,.234,.018,1.085);
 for(let i=0;i<14;i++){
   const a=i*TAU/14;
   cyl(p,hi,.006,.126,1.14,.229*sin(a),.229*cos(a),6)
 }
 for(const h of [1.135,1.201])circle(p,hi,.23,.008,h);
 cyl(p,verdigris,.141,.091,1.13,0,0,16);
 cyl(p,jet,.099,.238,1.268,0,0,16);
 for(let j=0;j<8;j++){
    const a=j*PI/4;
    cyl(p,hi,.0085,.243,1.283,.137*sin(a),.137*cos(a),8);
    const roof=polar(p,.183,a,1.426);
    rod(roof,hi,.007,[0,0,0],[0,.164,-.171])
 }
 for(let h of [1.175,1.22,1.382,1.405])circle(p,gold,.146,.009,h);
 cyl(p,brass,.193,.038,1.415,0,0,24);
 cyl(p,verdigris,.19,.155,1.507,0,0,8,.108);
 ball(p,hi,.037,0,1.594,0);
 cyl(p,gold,.007,.13,1.662);ball(p,pearl,.013,0,1.727,0);
 pack(p);
 const lens=material(0x285263,.251,.21,{emissive:0xffc164,emissiveIntensity:0});
 cyl(island,lens,.119,.19,1.277,0,0,28);
 const gleam=halo(island,0,1.286,.148,1.483,0xffbb55,1);gleam.renderOrder=4;
 const lamp=new T.PointLight(0xffac37,0,3.246,2);
 lamp.position.set(.039,1.287,.11);island.add(lamp);
 const sweep=group(island,0,1.278);
 // A soft-edged conical shaft with a pearl core tapering into the night.
 const fan=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{intensity:{value:0}},
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float intensity;varying vec2 v;void main(){
      float d=abs(v.y-.5)*2.;
      float bright=(.66+pow(1.-d,3.)*.34)*(1.-smoothstep(.09,1.,d));
      float s=bright*pow(max(0.,1.-v.x),1.35)*intensity;
      gl_FragColor=vec4(vec3(1.,.719,.33),s*.687);
   }`});
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([.105,-.055,0,4.317,-1.356,0,4.317,.468,0,.105,.055,0],3));
 geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
 geo.setIndex([0,1,2,0,2,3]);const beam=node(sweep,geo,fan);beam.renderOrder=3;beam.raycast=()=>{};
 return (time,on,course)=>{
   sweep.rotation.y=-course;
   beam.visible=!!on;fan.uniforms.intensity.value=on;
   lens.emissiveIntensity=on*3.963;
   gleam.material.opacity=on*(1.284+.074*sin(time*2));lamp.intensity=on*1.196
 }
}
function flock(root){
 const birds=[];
 for(let k=0;k<5;k++){
   const gull=group(root),wings=[],s=[1.15,.693,.90,.765,.63][k];
   for(let sign of [-1,1]){
     const o=group(gull);o.rotation.y=sign<0?PI:0;
     const wing=group(o);wings.push(wing);
     const path=new T.Shape();path.moveTo(0,0);
     path.quadraticCurveTo(.091,.14,.23,.105);
     path.quadraticCurveTo(.117,.094,.004,-.016);path.closePath();
     relief(wing,k%2?hi:chalk,path,.014,0,0,0,.002);
   }
   ball(gull,hi,.021,0,0,0,.815,2.61);gull.scale.setScalar(s);
   birds.push([gull,wings])
 }
 return (t,f,dark)=>{
    birds.forEach(([bird,wings],i)=>{
      const x=[.759,1.297,1.703,2.203,2.68][i],z=[.184,.045,.399,.094,-.121][i];
      bird.position.set(x-.48*f+.108*sin(.346*t+i),[2.63,2.968,2.548,2.905,2.52][i]+.064*sin(.826*t+1.79*i),z+f*.275);
      bird.rotation.z=.15*sin(.545*t+i*1.024);
      for(let w of wings)w.rotation.z=.238*sin(t*2.46+i*1.7)-.139;
    })
 }
}
export function makeDial(root){
 tideDial(root);const sea=water(root),tower=lighthouse(root),birds=flock(root);
 let litAt=null;
 return (phase,time,energy,dark,total,yaw)=>{
  if(!total)litAt=null;
  else if(litAt===null)litAt=time;
  const course=.352+.638*sin((time-(litAt??0))*.773);
  sea(time,dark,phase,yaw,total,course);
  tower(time,total,course);birds(time,phase,dark)
 }
}
