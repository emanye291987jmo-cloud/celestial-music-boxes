import {makeNotation} from './notation.js';
import {makeRelics} from "./relics.js";
import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

import {noiseGL,faceVertex} from './star.js';

// Thin luminous disk. The front face, the far-side arc and its inverted image
// use different impact-parameter maps. These curves are designed for a miniature.
const horizonFragment=`
varying vec2 coord;
uniform vec3 axis;
uniform float cycle,pulse;
${noiseGL}

float g(float x,float w){return exp(-abs(x)/w);}
float gas(float v, float phi, float phase) {
 float speed=cycle*2.74/(.89+v*sqrt(v)*.53);
 float a=phi-speed+v*.24;
 vec2 tang=vec2(cos(a),sin(a));
 float distortion=.067*n3(vec3(tang*1.32,v*3.4+phase))+.018*sin(4.*a+v*13.);
 float h=v+distortion;
 float slow=n3(vec3(tang*2.2,h*10.4+phase));
 float strands=n3(vec3(tang*1.2,h*64.2));
 float rays=n3(vec3(tang*6.,h*138.));
 float fissures=.5+.5*cos(h*94.+1.15*sin(h*26.)+.4*sin(a*5.));
 float tex=.13+1.05*slow*slow+strands*.50+pow(fissures,4.)*.38+.41*rays;
 float hot=smoothstep(1.34,1.87,v)*(1.-smoothstep(2.15,5.73,v));
 hot*=.51+1.17*exp(-.64*(v-1.786));
 float stream=pow(max(0.,cos(3.*a+.72*sin(4.*v)+.39*sin(5.*a))),7.);
 return tex*hot*(.80+stream*.72);
}
vec3 blackbody(float l) {
 vec3 warm=vec3(1.-exp(-2.03*l),1.-exp(-.78*l),1.-exp(-.29*l));
 float hot=smoothstep(1.1,3.56,l);
 return mix(warm,vec3(1.,.989,.937),hot*.96);
}
void main(){
 vec2 n=normalize(axis.xy+vec2(0.,.0003));vec2 u=vec2(n.y,-n.x);
 float lean=smoothstep(.16,.92,abs(axis.z));
 vec2 p=vec2(dot(coord,u),dot(coord,n))/(.848-.186*lean);
 float r=length(p)+.0001;
 if(r>6.5)discard;
 float face=axis.z<0.?-1.:1.;
 p.y*=face;
 float i=clamp(abs(axis.z),.036,1.);
 float b=p.y/r;
 float projected=i*i/(i*i+(1.-i*i)*b*b);
 float doppler=clamp(1.-.323*p.x/max(1.,r),.64,1.442);
 float theta=atan(p.y,p.x);
 float projectedY=p.y/i;
 float psi=atan(projectedY,p.x);
 float inside=1.-smoothstep(.987,1.008,r);
 float nearDist=max(.0,r-1.);
 float visibility=smoothstep(.988,1.018,r);
 float silhouette=(.81*g(nearDist,.785)+.14*g(nearDist,2.24))*visibility;
 
 // Direct image of the front half, with a shallow vertical density profile.
 float v=length(vec2(p.x,projectedY));
 float front=1.-smoothstep(-.115-i*.18,.105+i*.19,p.y);
 float hot=gas(clamp(v,.01,6.),psi,2.)*front;
 float nearBand=abs(p.y+i*sqrt(max(.008,4.22-p.x*p.x)));
 float fade=(1.-smoothstep(2.1,5.721,abs(p.x)))*(1.-smoothstep(.13,.47,i));
 hot+=.33*g(nearBand,.096)*fade;
 hot+=.68*g(nearBand,.031)*fade*min(1.,.87+sin(1.8*p.x+cycle)*.22);
 // Upper and secondary arcs. The inner caustic sits just above the shadow.
 float y=max(.0,r*r-.976);
 float angleGain=1.-.9*smoothstep(.14,.99,i);
 float vUpper=sqrt(y/(projected+.076*angleGain));
 float arc=gas(clamp(vUpper,.01,6.),psi+.21,2.);
 arc*=(1.-front)*(.689+.25*smoothstep(.0,.7,b)+lean*.25);
 float vLower=sqrt(y/(.032+.011*projected));
 float lower=gas(clamp(vLower,.01,6.),theta-.7,3.)*(1.-smoothstep(-.32,-.007,p.y))*.62;
 float beam=g(r-1.012,.0105)*1.266+g(r-1.015,.038)*.318+g(r-1.014,.165)*.106;
 float halo=g(p.y,.3+i*.38)*fade*.08+.094*g(nearBand,.29)*fade;
 halo+=.052*g(r-1.4,.687);
 float energy=(1.28*hot+arc+lower)*doppler+beam*(.773+.187*sin(theta*1.31))+.035*visibility*g(r-1.,.93);
 energy*=1.+.071*pulse;
 vec3 pl=blackbody(energy);
 float frontCore=exp(-nearBand*nearBand/.005)*fade;
 pl+=vec3(.22,.204,.126)*frontCore*(.79+.1*cos(psi+cycle));
 pl+=vec3(.13,.045,.017)*exp(-2.5*abs(p.y))*fade*visibility;
 // Bright clumps moving on the disk and the last narrow photon ring.
 float ember=pow(max(.0,n3(vec3(p*21.,cycle*.349))),6.);
 pl+=vec3(.19,.106,.042)*ember*min(1.,energy);
 pl+=vec3(.99,.402,.093)*halo*max(visibility,.32);
 pl+=vec3(.451,.211,.119)*g(r-.989,.0046);
 pl+=vec3(.072,.051,.085)*g(r-1.32,.72)*visibility;
 float cover=max(max(inside,silhouette),max(pl.r,.95*smoothstep(.0,.684,energy)));
 float fall=1.-smoothstep(2.78,6.15,r+lean*1.14);
 cover*=fall;pl*=fall;
 cover=clamp(cover,.0,1.);
 pl*=1.-smoothstep(5.46,6.45,r);
 cover*=1.-smoothstep(5.45,6.45,r);
 gl_FragColor=vec4(clamp(pl/max(cover,.0001),0.,1.),cover);
}
`;
export function makeScene(root){
 const h=4.392;
 const u={axis:{value:new T.Vector3()},cycle:{value:0},pulse:{value:0}};
 const lightWell=group(root,0,h,0);
 let image=node(lightWell,new T.PlaneGeometry(11.35,11.35),new T.ShaderMaterial({uniforms:u,vertexShader:faceVertex,fragmentShader:horizonFragment,transparent:true,depthWrite:false,side:T.DoubleSide}));
 image.renderOrder=2;image.raycast=()=>{};
 const physicalCore=node(lightWell,new T.SphereGeometry(.812,40,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthWrite:false}));physicalCore.castShadow=false;
 const relics=makeRelics(root,h);
 const track=group(root),count=252;
 const map=texture(64,64,c=>{let gradient=c.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'#fff');gradient.addColorStop(.25,'#ffdfae');gradient.addColorStop(1,'#ed8e4000');c.fillStyle=gradient;c.fillRect(0,0,64,64)});
 const sparks=new T.BufferGeometry(),coords=new Float32Array(3*count);
 sparks.setAttribute('position',new T.BufferAttribute(coords,3));
 const motes=new T.Points(sparks,new T.PointsMaterial({map,size:.062,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.861}));
 motes.frustumCulled=false;track.add(motes);
 const params=Array.from({length:count},()=>[rand(),rand()*TAU,rand()]);
 const emitter=new T.PointLight(0xff9345,12.3,8.96,2);emitter.position.set(-.533,h-.694,.37);root.add(emitter);
 const pearlLamp=new T.PointLight(0xff5e19,2.077,5.6,2);pearlLamp.position.set(.198,2.746,.257);root.add(pearlLamp);
 let normal=new T.Vector3(-.204,.958,-.195).normalize();
 let angle=0;
 const score=makeNotation(root,h);
 return {detail:score.detail,update(time,beat,power,cam,song,at,reduced){
   score.update(song,at,cam,reduced);
   angle=beat*.753;
   for(let j=0;j<count;j++){
    const [a,b,c]=params[j],q=(a+beat*(.029+c*.019))%1,r=.135+(.152+sin(q*PI)*.792)*c*c+.375*q*q;
    const an=b+q*6.325+angle*.293;
    coords[3*j]=r*cos(an);coords[3*j+1]=2.179+1.477*q;coords[3*j+2]=r*sin(an)
   }
   sparks.attributes.position.needsUpdate=true;
   u.cycle.value=angle;u.pulse.value=power;
   u.axis.value.copy(normal).applyQuaternion(root.quaternion).transformDirection(cam.matrixWorldInverse);
   relics(time,beat,power);
   emitter.intensity=5.66+power*2.73;pearlLamp.intensity=1.12+power*.394
 },phase:()=>angle}
}
