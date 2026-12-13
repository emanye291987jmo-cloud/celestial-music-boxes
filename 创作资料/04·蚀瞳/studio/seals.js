import * as T from 'three';
import {PI,TAU,sin,cos,material,group,node,rod,box,ball,star,pack,halo,texture} from './model.js';
import {smooth} from './depths.js';

export function sign(p,mat,i,scale=1){
 const parts=[
  [[0,0],[0,4],[1,3],[0,2],[-1,3],[0,4]],
  [[-1,3],[1,1],[0,0],[0,4],[-1,3]],
  [[-1,1],[0,3],[1,1],[-1,1],[0,0],[0,4]],
  [[0,0],[-1,1],[1,3],[0,4],[-1,3],[1,1],[0,0]],
  [[-1,4],[-1,3],[0,2],[1,3],[1,4],[0,3],[0,0]],
  [[-1,3],[0,4],[1,3],[-1,1],[1,1],[0,0]],
  [[0,0],[0,4],[-1,3],[1,2],[-1,1]],
  [[0,4],[0,0],[-1,1],[1,3],[1,2],[-1,2]]
 ][i%8];
 const pts=parts.map(([x,y])=>[x*.033*scale,(y-2)*.036*scale,0]);
 for(let j=0;j+1<pts.length;j++)rod(p,mat,.0054*scale,pts[j],pts[j+1],5)
}
function segmented(groupA,m,r,w,angle,length){
 const curve=new T.TorusGeometry(r,w,6,Math.ceil(95*length/TAU)+6,length);
 node(groupA,curve,m).rotation.z=angle
}
export function makeSeals(root,h){
 const ink=material(0x261614,.694,.327,{emissive:0x500b02,emissiveIntensity:.31});
 const gilt=material(0xd29a57,.58,.33,{emissive:0xc0310a,emissiveIntensity:.481});
 const blood=material(0xf7290d,.54,.33,{emissive:0xff3012,emissiveIntensity:1.75});
 const stage=group(root,0,h,-.079);
 const bands=[];
 for(let j=0;j<3;j++){
   const g=group(stage),loop=group(g),r=[1.462,1.704,2.188][j];
   const n=[6,8,5][j],width=[.039,.095,.021][j];
   for(let i=0;i<n;i++){
     const a=i*TAU/n+.025,gap=i%3===1?.214:.08,l=TAU/n-gap;
     segmented(loop,ink,r,width*.47,a,l);
     for(const k of [-1,1])segmented(loop,gilt,r+width*k,.009,a,l+.006);
     const count=[12,6,23][j];
     for(let t=0;t<count;t++){
       const x=a+(t+.5)*l/count,o=group(loop,r*cos(x),r*sin(x),0);
       o.rotation.z=x-PI*.5;
       if(j===1){
         const glyph=group(o,0,0,.049);
         sign(glyph,(i+t)%3?blood:gilt,i*13+t,.871)
       }else{
         box(o,t%5===0?blood:gilt,.007,t%5===0?.12:.036,.01,0,.024,.027)
       }
     }
     const gem=group(loop,r*cos(a),r*sin(a),0);gem.rotation.z=a;
     star(gem,gilt,j===2?.104:.057,0,0,.041,4,.218);
     ball(gem,blood,j===2?.031:.018,0,0,.067);
   }
   pack(loop);bands.push({g,loop})
 }
 return (t,q)=>{
   stage.visible=q>.001;if(!stage.visible)return;
   for(let j=0;j<3;j++){
     const {g,loop}=bands[j];
     const show=smooth(j*.089,.8+j*.072,q);
     g.scale.setScalar(.568+.432*show);
     g.rotation.set(-.298+[.12,-.298,.76][j]*show,[.086,.213,-.342][j]*show,[-.028,.146,-.097][j]);
     loop.rotation.z=t*[.089,-.043,.071][j]+[.42,-.41,.26][j]*q;
     g.visible=show>.002
   }
   blood.emissiveIntensity=1.439+.218*sin(t*1.052);
 }
}
export function embers(root){
 const count=473,g=new T.BufferGeometry(),points=new Float32Array(3*count);
 const mat=new T.PointsMaterial({map:texture(64,64,c=>{
   const grad=c.createRadialGradient(32,32,0,32,32,32);
   for(const [x,col] of [[0,'#ffe4a0'],[.165,'#ffa963'],[.473,'#ff2408a4'],[1,'#c4160000']])grad.addColorStop(x,col);
   c.fillStyle=grad;c.fillRect(0,0,64,64)
 }),size:.103,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 g.setAttribute('position',new T.BufferAttribute(points,3));
 const ash=new T.Points(g,mat);ash.frustumCulled=false;root.add(ash);
 return (t,wake)=>{
   ash.visible=wake>.002;if(!ash.visible)return;
   mat.opacity=wake*.871;
   for(let j=0;j<count;j++){
     const h=(j*.754813+t*(.068+.018*sin(j*3.27)))%1,th=j*52.144+t*.138+h*.931;
     const r=.442+2.86*(.5+.5*sin(j*13.51))+.128*sin(t*1.13+th);
     points[3*j]=r*cos(th);points[3*j+1]=1.54+3.424*h+.32*sin(3.09*j);points[3*j+2]=r*sin(th)
   }
   g.attributes.position.needsUpdate=true
 }
}
