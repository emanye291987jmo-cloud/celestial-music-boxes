import * as T from 'three';
import {PI,TAU,cos,sin,group,ball,relief,gold,pack} from './model.js';

const sat=x=>Math.min(1,Math.max(0,x));
function smooth(a,b,v){const f=sat((v-a)/(b-a));return f*f*(3-2*f)}
const mix=(a,b,t)=>a+(b-a)*t;

// Reliefs in the same scale as the hour markers. No font dependency or flat note textures.
function casting(kind){
 const p=group(null);
 function stem(x,y,top){
   const head=ball(p,gold,.071,x,y,0,.655,.374);head.rotation.z=.39;
   relief(p,gold,[[x+.048,y+.004],[x+.061,y+.004],[x+.061,top],[x+.048,top]],.016,0,0,0,.0058)
 }
 if(kind===2){
   stem(-.137,-.125,.118);stem(.033,-.084,.16);
   relief(p,gold,[[-.089,.064],[.094,.106],[.094,.16],[-.089,.118]],.029,0,0,0,.006);
 }else{
   stem(-.049,-.126,.172);
   if(kind===1){
     const flag=new T.Shape();flag.moveTo(-.001,.169);
     flag.bezierCurveTo(.03,.119,.154,.108,.08,-.015);
     flag.bezierCurveTo(.105,.071,.029,.064,-.001,.099);
     flag.closePath();relief(p,gold,flag,.021,0,0,0,.005);
   }
 }
 pack(p);return p.children[0].geometry
}

const vertex=`
 uniform float wind,stretch,sweep;
 varying vec3 N;varying vec2 coord;
 void main(){
   vec3 p=position;
   float an=wind+stretch*(sweep-wind);
   float c=cos(an),s=sin(an);
   mat2 r=mat2(c,s,-s,c);
   p.x*=1.-.73*stretch;
   p.y*=1.+stretch*1.45;
   p.x+=stretch*(.46*p.y*p.y-.023);
   p.xy=r*p.xy;
   N=vec3(r*normal.xy,normal.z);coord=position.xy;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const fragment=`
 uniform float glow,visibility,stretch;
 varying vec3 N;varying vec2 coord;
 void main(){
   vec3 n=normalize(N);
   float bevel=dot(n,normalize(vec3(-.4,.78,.59)));
   float sparkle=pow(max(0.,dot(n,normalize(vec3(-.29,.43,1.)))),11.);
   float play=.5+.5*sin(coord.y*29.-coord.x*14.+glow*2.36);
   vec3 hue=mix(vec3(.81,.32,.057),vec3(1.,.84,.42),clamp(.28+.76*bevel+.22*play,0.,1.));
   hue+=vec3(.28,.354,.39)*(sparkle+.43*play+.27*glow);
   hue=mix(hue,vec3(1.,.69,.268),stretch*.76);
   gl_FragColor=vec4(hue,visibility);
 }`;

// Time is always measured against the audio transport. A seek or a paused frame
// can be reconstructed directly, including all the intermediate grains of the wake.
function phrases(song){
 return song.melody.map(({n,t,lead},i)=>{
   const side=i%2?1:-1, salt=(i*.618034+n*.391)%1;
   const beats=7.12+.832*salt+(lead>=3?.46:0);
   const life=Math.min(song.seconds-t,Math.max(3.51,Math.min(5.56,beats*60/song.bpm)));
   return {t,n,i,life,side,salt,form:lead===1?2:lead>2?0:1,
     offset:new T.Vector3(side*(.59+.44*salt),1.978,-.314+.442*sin(7.311*i)),
     rx:2.824+.781*salt,ry:1.661+.426*salt+.10*sin(n*15),
     size:(.893+salt*.202)*(lead===1?.913:1.031),
     swing:.119*sin(n*2)+.131*cos(i*52),spin:(i*1.128)%TAU}
 })
}
function path(e,a,f,v){
 // Rise from an inner wheel, drift in the empty air, then curl out to the wide part of the orbit.
 const rise=Math.min(1,f/.306),q=Math.max(0,(f-.278)/.722);
 const take=smooth(.607,1.027,f);
 const th=-1.167+3.706*q+2.64*q**5.3+e.swing*.72+sin(q*11+e.spin)*.047;
 const size=mix(e.rx,.604,take), minor=mix(e.ry,.604,take);
 const x=e.side*cos(th)*size,y=sin(th)*minor;
 const tilt=(.19+.068*sin(e.spin))*smooth(.33,.61,f);
 const targetX=x*cos(tilt)-y*sin(tilt),targetY=y*cos(tilt)+x*sin(tilt);
 const turn=sin(PI*rise);
 const until=1-smooth(.312,.508,f);
 return v.set(mix(a.x,targetX,1-cos(rise*PI*.5))+e.side*.135*turn,
   mix(a.y,mix(targetY,-1.414+.226*e.salt,until),sin(PI*.5*rise))+.068*turn,
   mix(a.z,.207+.689*cos(th+e.spin*.54)*(1-take),smooth(0,1,rise)))
}

function filings(root,capacity){
 const g=new T.BufferGeometry(),positions=new Float32Array(capacity*3),lights=new Float32Array(capacity*3);
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 g.setAttribute('spark',new T.BufferAttribute(lights,3));
 const u={res:{value:900}};
 const m=new T.ShaderMaterial({uniforms:u,depthWrite:false,blending:T.AdditiveBlending,transparent:true,
   vertexShader:`attribute vec3 spark; uniform float res;varying vec2 tint;
    void main(){
      vec4 pos=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*pos;
      gl_PointSize=max(1.2,spark.x*res*2.08/(-pos.z));
      tint=spark.yz;
    }`,
   fragmentShader:`varying vec2 tint;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float l=dot(p,p);float mask=exp(-l*18.)*(1.-smoothstep(.16,.25,l));
      vec3 glow=mix(vec3(1.,.38,.085),vec3(1.,.883,.44),tint.y);
      gl_FragColor=vec4(glow,mask*tint.x);
    }`});
 let obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=3;obj.raycast=()=>{};root.add(obj);
 let count=0;
 return {reset(){count=0},
   add(v,size,alpha,tint,dx=0,dy=0){
     positions[3*count]=v.x+dx;positions[3*count+1]=v.y+dy;positions[3*count+2]=v.z;
     lights[3*count]=size;lights[3*count+1]=alpha;lights[3*count+2]=tint;count++
   },finish(){
    u.res.value=document.getElementById('stage').height;
    g.setDrawRange(0,count);g.attributes.position.needsUpdate=g.attributes.spark.needsUpdate=true
   }}
}

export function makeNotation(root,height){
 const center=new T.Vector3(0,height,0),layer=group(root,0,height);
 const templates=[0,1,2].map(casting);
 const pool=[];
 const schedules=new Map(),start=new T.Vector3(),point=new T.Vector3(),back=new T.Vector3();
 const cameraToRoot=new T.Quaternion(),rootToCamera=new T.Quaternion();
 const trail=filings(layer,2048);
 function glyph(i){
   if(!pool[i]){
     let uniforms={};for(const s of ['wind','stretch','sweep','glow','visibility'])uniforms[s]={value:0};
     const m=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false});
     const obj=new T.Mesh(templates[0],m);obj.renderOrder=4;layer.add(obj);
     pool[i]=obj
   }
   return pool[i]
 }
 let state;
 return {detail:()=>state,update(song,at,cam,reduced){
   if(!schedules.has(song))schedules.set(song,phrases(song));
   const score=schedules.get(song);
   cameraToRoot.copy(root.quaternion).invert().multiply(cam.quaternion);
   rootToCamera.copy(cameraToRoot).invert();
   layer.quaternion.copy(cameraToRoot);
   trail.reset();let live=0,ascend=0,orbit=0,fall=0,absorbed=0;
   for(const e of score){
     const age=at-e.t;
     if(age<=0)break;
     if(age>=e.life){absorbed++;continue}
     const q=age/e.life;
     start.copy(e.offset).sub(center).applyQuaternion(rootToCamera);
     const atPhase=reduced?.39+e.salt*.307:q;
     path(e,start,atPhase,point);
     const obj=glyph(live++),u=obj.material.uniforms;
     obj.visible=true;obj.geometry=templates[e.form];obj.position.copy(point);
     const depart=smooth(0,.058,q),swallow=smooth(.876,.985,q);
     const brightness=depart*(1-swallow);
     const melt=reduced?0:smooth(.805,.983,q);
     const size=e.size*(.49+.51*depart)*(1-.66*melt);
     obj.scale.setScalar(size);
     obj.rotation.y=.34*sin(atPhase*12.57+e.spin);
     obj.rotation.x=.134*cos(e.spin+atPhase*11.76);
     path(e,start,atPhase-.003,back);
     let flow=Math.atan2(point.y-back.y,point.x-back.x)-PI/2;
     const angle=.238*sin(e.spin+atPhase*8.65)-e.side*.135;
     flow-=PI*Math.round((flow-angle)/PI);
     u.wind.value=angle;u.sweep.value=flow;u.stretch.value=melt;
     u.glow.value=.54+.44*sin(atPhase*10.34+e.spin);
     u.visibility.value=brightness;
     if(q<.302)ascend++;else if(q<.788)orbit++;else fall++;
     trail.add(point,.673*size,.285*brightness,.029);
     trail.add(point,.276*size,.356*brightness,.19,-.034,-.093*size);
     if(reduced)continue;
     const length=.082+.053*smooth(.715,.97,q);
     for(let i=0;i<72;i++){
       const d=(i+1)/72,earlier=q-d*length;
       if(earlier<=0)break;
       const scatter=(.021+d*.058)*sin(i*76.32+e.spin);
       const tone=.5+.5*sin(i*3.278+e.spin+q*19.53);
       path(e,start,earlier,back);
       const alpha=(1-d)**1.42*(.18+.733*tone)*smooth(0,.04,earlier)*(1-smooth(.942,1,q));
       trail.add(back,(.02+.045*tone)*(1+melt*.31),alpha,tone,
          cos(i*1.73)*scatter-.031*size*(1-d),sin(i*2.71)*scatter-.083*size*(1-d));
     }
   }
   for(let i=live;i<pool.length;i++)pool[i].visible=false;
   trail.finish();state={live,ascend,orbit,fall,absorbed}
 }}
}
