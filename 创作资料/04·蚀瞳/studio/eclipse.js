import {eyeGL,flareGL} from './eye.js';
import {makeSeals,embers} from './seals.js';
import {smooth} from './depths.js';
import * as T from 'three';
import {PI,TAU,cos,sin,material,group,node,box,ball,circle,star,pack,halo,tube} from './model.js';
import {noiseGL,faceVertex} from './star.js';

const eclipseLight=`
varying vec2 coord;
uniform float progress,night,tempo,tick,pulse,solarRadius;
${noiseGL}
${eyeGL}
float sat(float t){return clamp(t,0.,1.);}
float spike(vec2 p,float k){
  p=abs(p);return exp(-(p.x*5.+p.y*103.)*k)+exp(-(p.y*7.+p.x*142.)*k);
}
void main(){
  vec2 p=coord/solarRadius;
  float r=length(p),angle=atan(p.y,p.x);
  if (r>3.78)discard;
  float aa=clamp(fwidth(r),.001,.044);
  vec2 radial=p/max(.0001,r);
  vec2 bearing=vec2(.8660254,.5);
  float travel=sat(progress);
  float separation=2.04*(1.-travel)*(1.-.195*travel);
  vec2 moon=p+separation*bearing;
  float limb=length(moon)-1.;
  float outside=smoothstep(-aa*.55,aa*.55,limb);
  float inside=1.-smoothstep(1.-aa*.55,1.+aa*.55,r);
  float exposed=sat(inside*outside)*(1.-smoothstep(.9996,1.,progress));
  float distance=max(0.,r-1.);
  float total=smoothstep(.805,1.,progress);
  float pearl=smoothstep(.931,.962,progress)*(1.-smoothstep(.986,1.,progress));
  
  vec3 disk=vec3(0.);
  if(r<1.+aa&&outside>0.){
    // A rotating spherical photosphere. Granulation and large convection cells travel together.
    float z=sqrt(max(0.,1.-r*r));
    float a=.025*tempo+.002*tick;
    vec3 v=vec3(p.x*cos(a)-z*sin(a),p.y,z*cos(a)+p.x*sin(a));
    float cloud=fb(v*8.+tick*.024);
    float lava=fb(v*22.+2.22*cloud);
    float foam=n3(v*89.+lava*4.+tick*.065);
    float cell=n3(v*141.+foam*1.14);
    float heat=sat(.56*cloud+.348*lava+.212*foam+.103*cell-.119+.22*z);
    disk=mix(vec3(1.,.164,.015),vec3(1.,.693,.193),smoothstep(.16,.649,heat));
    disk=mix(disk,vec3(1.,.998,.885),smoothstep(.467,.97,heat));
    disk+=vec3(.05,.12,.163)*pow(1.-z,5.)+.038*pulse;
  }
  // The sun keeps its angular diameter. Only the intersection of the two disks changes.
  vec3 moonShade=vec3(.005,.0095,.019)+vec3(.013,.018,.035)*sat(length(moon))*(1.-total);

  float limbMask=1.-outside;
  vec3 rgb=mix(moonShade,disk,exposed);
  float cover=inside;
  vec3 result=rgb*cover;
  float fine=n3(vec3(radial*31.4,tick*.063));
  float rays=n3(vec3(radial*95.,tick*.04));
  float fat=fb(vec3(radial*5.+vec2(.14,-.068)*distance,distance*.553+.022*tick));
  float path=angle+(.137*fat-.041)*distance+.122*sin(3.*angle+.591)*distance;
  vec2 w=vec2(cos(path),sin(path));
  float wisps=fb(vec3(w*15.,.725*distance+.027*tick));
  float detail=n3(vec3(w*81.,.647*distance+.047*tick));
  float stream=.53+.47*cos(2.*angle-.32);
  float reach=(.325+.465*stream)*(.421+.852*fat);
  float edge=exp(-abs(r-1.)*61.);
  float feather=(.114+.78*wisps*wisps+.135*detail+.051*rays);
  float veil=exp(-distance/max(.001,reach))*(.305+fat*.814)*feather;
  float hair=exp(-distance*3.8)*(.368+.494*detail+.20*fine);
  float ring=exp(-distance*11.26);
  vec3 silver=mix(vec3(.58,.757,1.),vec3(1.,.932,.762),smoothstep(.08,.94,ring+hair*.5));
  vec3 corona=silver*(veil*1.06+.364*hair+.71*ring)+vec3(.588,.785,1.)*.56*edge;
  // Warm prominences punctuate the white limb at totality.
  float bubbles=max(0.,sin(9.*angle+4.*fine+1.51*fat));
  float flame=exp(-abs(distance-.091*bubbles*fat)*86.)*pow(fine,3.);
  corona+=vec3(1.,.216,.127)*flame*1.95;
  float textureRay=pow(.12+.447*fat+.397*detail+.146*fine,2.);
  float radiance=exp(-distance*(2.52-1.63*fat))*(.247+.57*textureRay);
  vec3 amber=vec3(1.,.436,.109)*(radiance+.71*ring+.31*hair+.57*flame)
    +vec3(1.,.89,.325)*(.449*edge+.37*exp(-distance*16.));
  float gap=length(radial+bearing*separation)-1.;
  float edgeLight=mix(1.,smoothstep(-.37,.19,gap),smoothstep(.0,.136,progress));
  vec3 spill=mix(amber*edgeLight,corona,total);
  spill+=vec3(.087,.112,.145)*limbMask*exp(-distance*9.6)*(1.-total);
  float beads=pow(sat(.6*fine+.39*detail+.25*rays),7.);
  float face=smoothstep(.778,1.,dot(radial,bearing));
  spill+=vec3(1.,.636,.284)*edge*beads*face*pearl*4.6;
  spill*=smoothstep(.99,1.015,r)*(1.-smoothstep(2.21,3.74,r));
  vec2 glint=p-bearing*.998;
  float flash=pearl*(exp(-length(glint)*8.)*1.254+spike(glint,.64)+.57*spike(mat2(.707,.707,-.707,.707)*glint,1.1));
  spill+=vec3(1.,.912,.648)*flash;
  spill+=vec3(1.,.82,.566)*exp(-abs(r-1.)*134.)*total;
  ${flareGL}
  result+=spill;
  cover=clamp(max(cover,max(result.r,max(result.g,result.b))),0.,1.);
  gl_FragColor=vec4(result/max(.00001,cover),cover);
}`;

const gilded=material(0xf7c079,.71,.281,{emissive:0xff9821,emissiveIntensity:.126});
const pale=material(0xffefc8,.49,.227,{emissive:0xf7cf98,emissiveIntensity:.381});
const turquoise=material(0x479a97,.42,.209,{emissive:0x13637a,emissiveIntensity:.447});
function arc(p,r,from,to,w,m,z=0){
 const o=node(p,new T.TorusGeometry(r,w,6,108,to-from),m,0,0,z);
 o.rotation.z=from
}
function sextant(root,h){
 const frame=group(root,0,h,-.245);
 frame.rotation.x=-.279;
 const rail=group(frame);
 // An open meridian. The bottom remains free for the horizon of the miniature sea.
 for(let s of [-1,1]){
   const wing=group(rail);
   if(s===-1)wing.rotation.y=PI;
   for(const [r,w,m,a,b] of [[1.755,.008,gilded,-.278,1.396],[1.842,.013,gilded,-.396,1.565],[1.881,.0048,pale,-.297,1.031],[2.029,.006,gilded,-.129,.731]])
     arc(wing,r,a,b,w,m);
   for(let j=-6;j<=28;j++){
     const a=j*PI/60,o=group(wing);
     o.rotation.z=a;
     box(o,j%5?gilded:pale,j%5?.039:.121,j%5?.008:.014,.015,1.821,0,.002)
   }
   for(let i=0;i<3;i++){
     const a=[-.396,.743,1.416][i],r=i===1?2.029:1.842;
     const gem=group(wing,r*cos(a),r*sin(a),0);
     star(gem,pale,i===1?.114:.076,0,0,0,4,.214);
     ball(gem,turquoise,.028,0,0,.009)
   }
   // Thin gold celestial longitudes and orbital beads.
   const path=[];
   for(let i=0;i<=50;i++){
     const q=i/50;path.push([1.512+q*1.925,.124-.444*q+.11*sin(q*PI),.072-.417*sin(q*PI)])
   }
   tube(wing,gilded,path,.007,59);
   for(let j=0;j<5;j++){
     const q=.284+j*.171,x=1.512+q*1.925,y=.124-.444*q+.11*sin(q*PI),z=.072-.417*sin(q*PI);
     const o=group(wing,x,y,z);
     const r=[.033,.047,.126,.052,.031][j];
     if(j===2){
       circle(o,pale,.174,.011,0,0,0,true,56);
       star(o,gilded,.159,0,0,0,8,.481);
       ball(o,turquoise,.076,0,0,0);
       for(let d of [-1,1])star(o,pale,.044,0,d*.237,0)
     }else ball(o,j%2?pale:gilded,r,0,0,0)
   }
 }
 const zenith=group(rail,0,1.848);
 star(zenith,gilded,.19,0,0,0,8,.328);
 star(zenith,pale,.153,0,0,.012);
 ball(zenith,turquoise,.049,0,0,.035);
 pack(rail);
 const pointer=group(frame);
 star(pointer,pale,.139,1.84,0,.063,4,.245);
 circle(pointer,gilded,.085,.009,0,1.84,.06,true,36);
 const bead=halo(pointer,1.84,0,.084,.442,0xffb953,.836);
 return (f,dark,energy,awakening)=>{
  frame.visible=awakening<.997;
  rail.rotation.z=awakening*.545;
  frame.scale.setScalar(1-.724*awakening);
  rail.rotation.x=awakening*.66;
  pointer.rotation.z=2.983-2.825*f;
  pale.emissiveIntensity=.314+.291*dark;gilded.emissiveIntensity=.136+.09*dark;
  bead.material.opacity=.798+.31*energy
 }
}
export function makeScene(root){
 const h=4.558;
 const u={aperture:{value:0},blood:{value:0},seam:{value:0},gaze:{value:new T.Vector2()},progress:{value:0},night:{value:0},tempo:{value:0},tick:{value:0},pulse:{value:0},solarRadius:{value:1.153}};
 const image=node(root,new T.PlaneGeometry(8.75,8.75),new T.ShaderMaterial({uniforms:u,
    vertexShader:faceVertex,fragmentShader:eclipseLight,transparent:true,depthWrite:false,side:T.DoubleSide}),0,h);
 image.renderOrder=1;image.raycast=()=>{};image.frustumCulled=false;
 const core=node(root,new T.SphereGeometry(1.151,32,18),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthWrite:false}),0,h);
 const instrument=sextant(root,h),seal=makeSeals(root,h),cinders=embers(root);
 const lamp=new T.PointLight(0xffb556,10,8,2);
 lamp.position.set(.031,h-.394,.11);root.add(lamp);
 let phase=0,state={};
 const white=new T.Color(0xffb556),crimson=new T.Color(0xff2a15);
 return {eye:core,phase:()=>phase,detail:()=>state,update(time,beat,power,e,guide){
   const {s,dim,solar,opening,red,drain}=e;
   phase=s/60;
   const lid=opening*(1-guide.closure);
   state={phase,opening:lid,red,drain,closed:guide.closure,aim:[guide.eyeX,guide.eyeY]};
   u.tick.value=time;u.tempo.value=beat;u.pulse.value=power;
   u.progress.value=solar;u.night.value=dim;
   u.aperture.value=lid;u.seam.value=smooth(44.89,45.37,s)*(1-guide.closure);
   u.blood.value=red;u.gaze.value.set(guide.eyeX,guide.eyeY);
   lamp.color.copy(white).lerp(crimson,red);
   lamp.intensity=(8.4+power*1.87)*(1-dim)+red*(9.72-.823*guide.closure);
   instrument(solar,dim,power,smooth(44.7,48,s));
   seal(time,smooth(45,49,s));cinders(time,smooth(46,54,s))
 }}
}
