import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PI=Math.PI, TAU=2*PI, {sin,cos,pow,abs,sqrt}=Math;
let seed=71217;export function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
export const range=(a,b)=>a+rand()*(b-a);
export function texture(w,h,paint,linear=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const tx=new T.CanvasTexture(c);if(!linear)tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
}
export function material(color,metalness=0,roughness=.52,params={}){return new T.MeshStandardMaterial({color,metalness,roughness,...params})}
const grain=texture(512,512,(c,w,h)=>{
 c.fillStyle='#888';c.fillRect(0,0,w,h);
 for(let i=0;i<54000;i++){c.fillStyle=rand()>.5?'#bbb4':'#3335';c.fillRect(rand()*w,rand()*h,range(1,5),range(.3,1.2))}
},true);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(4,2);
const gilt=(color,r=.235)=>material(color,.85,r,{bumpMap:grain,bumpScale:.00085});
export const gold=gilt(0xedb65c),hi=gilt(0xffdb8a,.2),brass=gilt(0xb47731,.32),bronze=gilt(0x78421e,.35),iron=material(0x141929,.72,.33),
blue=material(0x0b2443,.61,.25),ink=material(0x081225,.55,.29),lapis=material(0x11426a,.47,.2),
pine=material(0x0b3c40,.37,.41),green=material(0x136165,.55,.23),red=material(0x81172a,.5,.24),ruby=material(0xa52024,.53,.2),
ivory=material(0xefd5a1,.22,.42),porcelain=material(0xf8e4c6,.11,.37),snow=material(0xc8def0,.06,.59),snowLight=material(0xe1edf4,.11,.45),ice=material(0x83a8c4,.14,.51),
slate=material(0x213452,.48,.36),copper=material(0x994926,.55,.32),
light=material(0xffbf58,.14,.32,{emissive:0xff932e,emissiveIntensity:2.15}),
pearl=material(0xffdb88,.2,.24,{emissive:0xffc268,emissiveIntensity:2.25}),
moonMat=material(0xffce67,.5,.31,{emissive:0xffa029,emissiveIntensity:.93});
export const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g};
export function node(p,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);o.castShadow=!m.transparent&&!m.emissiveIntensity || (!m.transparent && m.emissive?.getHex()===0);o.receiveShadow=!m.transparent;return o;
}
const store=new Map();
function get(id,fn){if(!store.has(id))store.set(id,fn());return store.get(id)}
const cube=new T.BoxGeometry(),sph=new T.SphereGeometry(1,12,8);
export function box(p,m,w,h,d,x=0,y=0,z=0){let o=node(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
export function ball(p,m,r,x=0,y=0,z=0,fy=1,fz=1){let o=node(p,sph,m,x,y,z);o.scale.set(r,r*fy,r*fz);return o}
export function cyl(p,m,r,h,y=0,x=0,z=0,n=48,top=1){
 let geo=get('c'+n+':'+top,()=>new T.CylinderGeometry(top,1,1,n));let o=node(p,geo,m,x,y,z);o.scale.set(r,h,r);return o
}
export function rod(p,m,r,a,b,n=10){
 let v=new T.Vector3(...a),u=new T.Vector3(...b),mid=v.clone().lerp(u,.5),o=cyl(p,m,r,u.distanceTo(v),mid.y,mid.x,mid.z,n);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return o
}
export function circle(p,m,r,t,y=0,x=0,z=0,face=false,n=128){
 let geo=get('r'+r+','+t+','+n,()=>new T.TorusGeometry(r,t,8,n));let o=node(p,geo,m,x,y,z);if(!face)o.rotation.x=PI/2;return o
}
export function tube(p,m,pts,t,n=36,loop=false){
 let path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),loop);
 return node(p,new T.TubeGeometry(path,n,t,6,loop),m)
}
function shape(points){let s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
export function relief(p,m,s,th,x=0,y=0,z=0,b=.008,n=10){
 if(Array.isArray(s))s=shape(s);
 const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:n});
 g.translate(0,0,-th/2);return node(p,g,m,x,y,z)
}
export function polar(p,r,a,y=0){let o=group(p,r*sin(a),y,r*cos(a));o.rotation.y=a;return o}
export function lathe(p,m,pts){return node(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),160),m)}
export function star(p,m,r,x,y,z,n=4,inner=.24){
 const geo=get('s'+n+','+inner,()=>{
 let a=[];for(let i=0;i<2*n;i++)a.push([sin(i*PI/n)*(i%2?inner:1),cos(i*PI/n)*(i%2?inner:1)]);
 const g=new T.ExtrudeGeometry(shape(a),{depth:.1,bevelEnabled:true,bevelThickness:.04,bevelSize:.025,bevelSegments:1});g.translate(0,0,-.05);return g});
 const o=node(p,geo,m,x,y,z);o.scale.setScalar(r);return o;
}
export function sun(p,r,x,y,z){
 const g=group(p,x,y,z);star(g,gold,r*.78,0,0,0,8,.38).rotation.z=PI/8;star(g,hi,r,0,0,.001,4,.22);star(g,brass,r*.72,0,0,.002,4,.22).rotation.z=PI/4;
 circle(g,hi,r*.24,r*.035,0,0,.04*r,true,28);ball(g,lapis,r*.17,0,0,r*.05,1,.67);return g
}
// Freeze a hand-built assembly, batching by material and geometry. Movable parts stay separate.
export function pack(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),byMat=new Map();
 g.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!byMat.has(m))byMat.set(m,new Map());
 let q=byMat.get(m);if(!q.has(o.geometry))q.set(o.geometry,[]);q.get(o.geometry).push(inv.clone().multiply(o.matrixWorld))});
 g.clear();
 byMat.forEach((geos,m)=>{
   let all=[];
   geos.forEach((list,geo)=>{
     if(list.length>=16&&geo.attributes.position.count>70){
       let o=new T.InstancedMesh(geo,m,list.length);list.forEach((matrix,i)=>o.setMatrixAt(i,matrix));
       o.castShadow=!m.transparent&&!m.emissive?.getHex();o.receiveShadow=!m.transparent;g.add(o);
     }else for(let matrix of list){
       let buf=geo.clone();if(!buf.index)buf.setIndex(Array.from({length:buf.attributes.position.count},(_,i)=>i));
       buf.applyMatrix4(matrix);all.push(buf);
     }
   });
   if(all.length)node(g,all.length>1?mergeGeometries(all):all[0],m);
 });
 return g
}
const glowMap=texture(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);
 for(let [t,alpha] of [[0,1],[.065,.8],[.16,.42],[.34,.15],[.65,.033],[1,0]])a.addColorStop(t,'rgba(255,255,255,'+alpha+')');c.fillStyle=a;c.fillRect(0,0,128,128)});
export function halo(g,x,y,z,r,color=0xffad45,strength=.5){
 let sp=new T.Sprite(new T.SpriteMaterial({color,map:glowMap,transparent:true,opacity:strength,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));sp.position.set(x,y,z);sp.scale.setScalar(r);g.add(sp);return sp
}
export function studioMap(renderer){
 const W=512,H=256,data=new Float32Array(W*H*4);
 const panels=[[-.8,.65,.39,.63,4.9,3.9,2.9],[.47,.65,.115,.78,3,3,3.4],[1.43,.2,.28,.56,1.9,2.86,4.35],[-1.9,.39,.24,.83,2.8,1.5,.66],[2.9,.79,.42,.38,1,2,5],[.09,-.47,.93,.064,1,.64,.38],[-.38,.2,.035,.76,1,.55,.29]];
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
  let a=(x/W-.5)*TAU, b=(y/H-.5)*PI, l=.02+.05*(sin(b)+1);
  data[k]=l;data[k+1]=l*1.1;data[k+2]=l*1.63;data[k+3]=1;
  for(let [ax,by,w,h,r,g,bl] of panels){
   let f=1/(1+pow(abs(Math.atan2(sin(a-ax),cos(a-ax))/w),12)+pow(abs((b-by)/h),12));
   data[k]+=r*f;data[k+1]+=g*f;data[k+2]+=bl*f;
  }
 }
 const map=new T.DataTexture(data,W,H,T.RGBAFormat,T.FloatType);map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;
 const pm=new T.PMREMGenerator(renderer),target=pm.fromEquirectangular(map);map.dispose();pm.dispose();return target.texture;
}
