import * as T from 'three';
import {group,material,node,TAU,cos,sin} from './model.js';
import {smooth} from './depths.js';
import {noiseGL} from './star.js';

// Real arcs travel along a C1-continuous spine; shortening the arc withdraws the tip toward its root.
const curves=[
 [[1.98,1.12,-.93],[1.84,1.61,-.79],[1.26,1.67,-.47],[1.564,1.949,.046],[2.021,2.206,-.471],[1.616,2.48,-.893],[1.911,2.97,-.542],[2.412,3.295,-.668],[2.521,3.682,-.484],[2.206,3.947,-.391],[1.98,3.82,-.32],[2.039,3.673,-.285],[2.164,3.719,-.31]],
 [[-1.987,1.12,.233],[-2.266,1.717,.048],[-2.169,2.061,-.079],[-2.478,2.416,-.075],[-2.921,2.514,.088],[-3.024,2.963,.286],[-2.735,3.257,.446],[-2.439,3.178,.401],[-2.439,2.946,.362],[-2.583,2.963,.392]],
 [[.74,1.17,1.327],[1.248,1.434,1.282],[1.655,1.527,1.311],[2.265,1.724,1.28],[2.475,1.881,1.991],[2.07,1.349,2.548],[1.639,.936,2.759],[1.096,.784,2.963],[.888,.868,3.124],[.913,1.203,3.167],[1.144,1.27,3.092],[1.167,1.163,3.079]],
 [[-.858,1.171,1.158],[-.961,1.494,1.456],[-1.406,1.655,1.757],[-1.971,1.583,2.034],[-2.412,1.971,1.938],[-2.186,2.377,1.672],[-1.8,2.315,1.802],[-1.763,2.068,1.704],[-1.907,1.996,1.725]],
 [[.778,1.071,-1.391],[.997,1.47,-1.797],[.513,1.89,-1.939],[.801,2.295,-1.925],[1.123,2.706,-1.533],[.985,2.974,-1.552],[.749,2.977,-1.712],[.763,2.802,-1.663]]
];

const skin=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:`
 varying vec3 n,v,p;varying vec2 coord;
 void main(){
   vec4 w=modelViewMatrix*vec4(position,1.);
   n=normalize(normalMatrix*normal);
   v=-w.xyz;p=position;coord=uv;
   gl_Position=projectionMatrix*w;
 }`,fragmentShader:`
 varying vec3 n,v,p;varying vec2 coord;uniform float t;
 ${noiseGL}
 void main(){
   vec3 normal=normalize(n),eye=normalize(v);
   float relief=n3(p*52.81),scale=n3(p*21.);
   vec3 N=normalize(normal+.083*(relief-.433)*vec3(.622,-1.,1.15));
   float wet=pow(max(.0,dot(reflect(-eye,N),normalize(vec3(-.63,.7,.407)))),19.);
   float gleam=pow(max(.0,dot(reflect(-eye,N),normalize(vec3(.76,.59,.318)))),13.);
   float rim=pow(max(0.,1.-abs(dot(eye,N))),2.4);
   float milt=.59+.41*cos(coord.x*6.283);
   float crease=sin(coord.y*314.+scale*4.);
   vec3 ink=mix(vec3(.017,.068,.076),vec3(.087,.341,.296),.27+.43*scale+.38*relief);
   ink=mix(ink,vec3(.397,.152,.099),smoothstep(.923,.984,milt)*.884);
   vec3 color=ink*(.641+.382*N.y+relief*.227+.087*crease);
   color+=vec3(.65,.856,.766)*(wet*.78+rim*.176)*(relief+.264);
   color+=vec3(.942,.144,.058)*(.69*gleam+rim*.5+.317*max(0.,N.y));
   color+=vec3(.934,.074,.021)*smoothstep(.784,.961,scale)*(.61+.27*sin(t*2.+coord.y*13.));
   gl_FragColor=vec4(color,1.);
 }`});
const rim=material(0xb67552,.32,.382,{emissive:0x69170e,emissiveIntensity:.427}),
 inset=material(0x260707,.16,.19);
const zAxis=new T.Vector3(0,0,1);
function arm(root,j){
 const line=curves[j],joint=group(root),coils=94,sides=16;
 const buf=new T.BufferGeometry(),n=(coils+1)*(sides+1);
 const vertices=new Float32Array(n*3),normals=new Float32Array(n*3),uv=new Float32Array(2*n);
 const index=[];
 for(let i=0;i<=coils;i++)for(let a=0;a<=sides;a++){
   const idx=i*(sides+1)+a;uv[idx*2]=a/sides;uv[idx*2+1]=i/coils;
   if(a<sides&&i<coils)index.push(idx,idx+1,idx+sides+1,idx+1,idx+sides+2,idx+sides+1)
 }
 buf.setAttribute('position',new T.BufferAttribute(vertices,3));
 buf.setAttribute('normal',new T.BufferAttribute(normals,3));buf.setAttribute('uv',new T.BufferAttribute(uv,2));buf.setIndex(index);
 const shape=node(joint,buf,skin);shape.frustumCulled=false;shape.raycast=()=>{};shape.castShadow=shape.receiveShadow=false;
 const rings=new T.InstancedMesh(new T.TorusGeometry(1,.269,6,11),rim,64);
 const hollows=new T.InstancedMesh(new T.SphereGeometry(.915,9,5),inset,64);
 for(const o of [rings,hollows]){o.frustumCulled=false;o.raycast=()=>{};joint.add(o)}
 const stations=Array.from({length:coils+1},()=>new T.Vector3());
 const Tn=new T.Vector3(),B=new T.Vector3(),N=new T.Vector3(),offset=new T.Vector3();
 const radius0=[.185,.179,.221,.164,.14][j];
 const pivot=group(null),target=group(root);
 function spline(t,u,v){
   const i=Math.min(line.length-2,Math.floor(u)),f=u-i;
   let a=line[Math.max(0,i-1)],b=line[i],c=line[i+1],d=line[Math.min(line.length-1,i+2)];
   function w(k){
     return b[k]+.5*f*(c[k]-a[k]+f*(2*a[k]-5*b[k]+4*c[k]-d[k]+f*(3*(b[k]-c[k])+d[k]-a[k])))
   }
   const s=u/(line.length-1),q=t*.551+s*2.97+j*3.9;
   const h=s*s;
   v.set(w(0)+.148*h*cos(q*1.04),w(1)+.167*h*sin(q*.982),w(2)+.132*h*cos(q*1.153))
 }
 const data={target,exposure:0,withdrawal:0};
 data.update=(t,growth,dt,hit)=>{
   const strength=hit?1:0;
   data.withdrawal+=(strength-data.withdrawal)*(1-Math.exp(-dt*(hit?6.7:1.21)));
   if(growth<.003)data.withdrawal=0;
   const portion=growth*(1-.673*data.withdrawal);
   joint.visible=portion>.028;data.exposure=portion;
   if(!joint.visible)return;
   for(let i=0;i<=coils;i++)spline(t,(line.length-1)*i/coils*portion,stations[i]);
   target.position.copy(stations[77]);
   let used=0;
   for(let i=0;i<=coils;i++){
     let s=i/coils;
     Tn.subVectors(stations[Math.min(i+1,coils)],stations[Math.max(i-1,0)]).normalize();
     if(i===0)N.set(-.16,.33,1);
     B.crossVectors(Tn,N).normalize();N.crossVectors(B,Tn).normalize();
     const width=radius0*(.019+.981*(1-s)**.779)*(1+.047*sin(32*s-.849*t))*(.577+.423*portion);
     const twist=.593*sin(s*7.198+j)+s*3.1;
     for(let a=0;a<=sides;a++){
       const q=TAU*a/sides+twist;
       offset.copy(N).multiplyScalar(cos(q)).addScaledVector(B,sin(q));
       const v=3*((sides+1)*i+a);
       normals[v]=offset.x;normals[v+1]=offset.y;normals[v+2]=offset.z;
       const sz=width*(1+.023*sin(5*q+s*9));
       vertices[v]=stations[i].x+sz*offset.x;vertices[v+1]=stations[i].y+sz*offset.y;vertices[v+2]=stations[i].z+sz*offset.z;
     }
     if(i>=6&&i%3===0&&s<.932){
       for(let side of [-1,1]){
         const a=twist+side*.401;
         offset.copy(N).multiplyScalar(cos(a)).addScaledVector(B,sin(a));
         pivot.position.copy(stations[i]).addScaledVector(offset,width*.974);
         pivot.quaternion.setFromUnitVectors(zAxis,offset);
         const size=width*.251*Math.min(1,.23+portion);
         pivot.scale.setScalar(size);pivot.updateMatrix();rings.setMatrixAt(used,pivot.matrix);
         pivot.scale.z=size*.377;pivot.updateMatrix();hollows.setMatrixAt(used++,pivot.matrix)
       }
     }
   }
   rings.count=hollows.count=used;rings.instanceMatrix.needsUpdate=hollows.instanceMatrix.needsUpdate=true;
   buf.attributes.position.needsUpdate=buf.attributes.normal.needsUpdate=true
 };
 return data
}
export function makeArms(root){
 const list=curves.map((_,i)=>arm(root,i));
 return {list,update(t,e,dt,hits){
   skin.uniforms.t.value=t;
   list.forEach((limb,i)=>{
    const amount=smooth(53.73+[0,.7,1.34,1.61,.05][i],58.75+i*.26,e.s);
    limb.update(t,amount,dt,hits.has(i))
   })
 }}
}
