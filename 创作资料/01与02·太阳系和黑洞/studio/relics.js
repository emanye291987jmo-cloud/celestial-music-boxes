import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

// Partial enamel chapters descend behind the lensing disk. Each hour is built from
// individual strokes so that the broken pieces retain their relief from either side.
function roman(p,s){
 let step=.074;
 for(let j=0;j<s.length;j++){
  const x=(j-(s.length-1)*.5)*step;
  const g=group(p,x,0,0);
  if(s[j]==='I')box(g,hi,.022,.161,.024);
  else{
   for(let d of [-1,1]){
     const f=box(g,hi,d>0?.014:.022,.176,.021,s[j]==='V'?d*.021:0,0,0);
     f.rotation.z=-d*.412
   }
  }
  for(let d of [-1,1])box(g,gold,.062,.009,.025,0,d*.08,0)
 }
}
function brokenDial(p,from,to,rad,labels,shift){
 const g=group(p,...shift),span=to-from;
 const moonface=material(0x151411,.49,.333);
 let sector=new T.Shape();
 sector.absarc(0,0,rad+.153,from,to,false);
 sector.lineTo((rad+.102)*cos(to+.031),(rad+.102)*sin(to+.031));
 sector.lineTo((rad+.058)*cos(to-.018),(rad+.058)*sin(to-.018));
 sector.absarc(0,0,rad-.152,to+.021,from,true);
 sector.lineTo((rad-.061)*cos(from-.019),(rad-.061)*sin(from-.019));
 sector.lineTo((rad+.059)*cos(from+.024),(rad+.059)*sin(from+.024));
 sector.closePath();relief(g,moonface,sector,.046,0,0,0,.005,52);
 function arc(r,width,offset,metal,start,length){
   const wire=new T.TorusGeometry(r,width,8,66,length);
   const part=node(g,wire,metal,0,0,offset);part.rotation.z=start
 }
 arc(rad+.15,.024,0,gold,from-.006,span+.025);arc(rad+.137,.009,.033,hi,from,span);
 arc(rad-.15,.017,.013,brass,from-.02,span+.045);arc(rad-.137,.007,.031,hi,from,span);
 arc(rad+.244,.009,.0,gold,from+.023,span-.043);
 arc(rad-.192,.007,0,gold,from+.027,span-.08);
 let n=Math.round(32*span);
 for(let j=0;j<=n;j++){
  let ang=from+j*span/n;
  let pl=group(g,(rad+.183)*cos(ang),(rad+.183)*sin(ang),.012);pl.rotation.z=ang-PI/2;
  box(pl,j%4?brass:hi,j%4?.013:.024,j%4?.049:.117,.021,0,j%4?-.005:.015,0);
 }
 for(let j=0;j<labels.length;j++){
   let a=from+span*(j+.5)/labels.length;
   const b=group(g,rad*cos(a),rad*sin(a),.045);
   b.rotation.z=a-PI/2;roman(b,labels[j]);
   if(j>0){const t=a-span/labels.length/2;ball(g,hi,.014,rad*cos(t),rad*sin(t),.051)}
 }
 return pack(g)
}
function freeWheel(p,r,count,x,y,z){
 const g=group(p,x,y,z);
 circle(g,brass,r,.017,0,0,0,true,40);circle(g,hi,r-.023,.006,0,0,.012,true,40);
 for(let k=0;k<count;k++){
   const a=TAU*k/count,o=group(g);o.rotation.z=a;
   box(o,gold,.023,.04,.021,0,r+.016,0)
 }
 for(let j=0;j<3;j++)box(g,brass,.024,r*2,.017).rotation.z=PI*j/3;
 circle(g,gold,.035,.012,0,0,0,true,22);
 return pack(g)
}
export function makeRelics(root,H){
 // The first three loose hour markers hover at the left rim, below the torn chapters.
 const freeHours=[];
 for(let i=0;i<3;i++){
   const piece=group(root),mark=group(piece);
   roman(mark,['IX','X','XI'][i]);mark.scale.setScalar(1.18);
   const warm=material(0xf0b155,.68,.31,{emissive:0xc47327,emissiveIntensity:.32});
   mark.traverse(o=>{if(o.isMesh)o.material=warm});
   for(let j=0;j<5;j++){
     const angle=(i*5+j)*.178-1.324;
     const tooth=box(piece,j%3?brass:hi,.012,.067+j*.004,.013,
      -.157-.105*cos(angle)+.067*sin(j*4.1),-.119+.059*j,-.048*j);
     tooth.rotation.z=angle+1.26
   }
   pack(piece);freeHours.push(piece)
 }
 const chapters=group(root,0,H+.064,-.412);chapters.rotation.order='ZXY';chapters.rotation.x=.572;
 const tesserae=[
  brokenDial(chapters,2.003,2.758,2.442,['XI','X','IX'],[-.206,-.069,-.108]),
  brokenDial(chapters,1.723,1.868,2.43,['XII'],[-.066,.01,.107]),
  brokenDial(chapters,-1.077,-.374,2.488,['V','IV','III'],[.228,.085,.126]),
  brokenDial(chapters,-1.282,-1.17,2.552,['VI'],[.099,.199,.059])
 ];
 tesserae[1].rotation.z=.063;tesserae[3].rotation.z=-.04;
 let wheels=[freeWheel(chapters,.156,19,2.776,-.579,.246),freeWheel(chapters,.104,14,-2.731,.758,-.012),freeWheel(chapters,.112,12,-.393,2.425,.057)];
 const debris=group(chapters);
 let shards=new T.IcosahedronGeometry(1,0);
 for(let i=0;i<110;i++){
   const d=i%2?1:-1,forward=i%7>2;
   const t=forward?range(.02,.43):range(1.085,1.66);
   let a=t,r=2.536+range(-.34,.366);
   const xx=-cos(a)*r*d,yy=sin(a)*r*d,zz=range(-.37,.351);
   const o=node(debris,shards,i%5?gold:hi,xx,yy,zz);
   o.rotation.set(rand()*PI,rand()*PI,rand()*PI);
   o.scale.set(range(.01,.027),range(.019,.108)*(.56+cos(a)*.49),.015)
 }
 pack(debris);
 // A thin spiral of filings is drawn off the two broken ends.
 const count=1290,pos=new Float32Array(count*3),attr=new T.BufferGeometry();
 attr.setAttribute('position',new T.BufferAttribute(pos,3));
 const seed=Array.from({length:count},()=>[rand(),rand(),rand(),rand()]);
 const point=texture(64,64,c=>{
  let v=c.createRadialGradient(32,32,0,32,32,32);
  v.addColorStop(0,'#fffede');v.addColorStop(.25,'#ffcd72');v.addColorStop(.57,'#e8782286');v.addColorStop(1,'#ed890e00');c.fillStyle=v;c.fillRect(0,0,64,64)
 });
 const glitter=new T.Points(attr,new T.PointsMaterial({size:.041,map:point,opacity:.83,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 glitter.frustumCulled=false;chapters.add(glitter);
 return(time,beat,power)=>{
   for(let i=0;i<3;i++){
     const p=freeHours[i],w=beat*.287+i*.64;
     p.position.set([-2.992,-3.115,-2.752][i]+.062*sin(w),[2.088,2.578,3.053][i]+.059*cos(w),[-1.081,-.841,-.482][i]);
     p.rotation.set(.11*sin(w),.25*cos(w*.427),.168*sin(w+i))
   }
   chapters.rotation.z=.048*sin(beat*.181)+.034;
   for(let j=0;j<4;j++){
    let o=tesserae[j];o.rotation.y=.071*sin(.39*beat+j)+(j%2?.334:.083);
    o.rotation.x=(j%2?-.108:.019)+.067*cos(.249*beat+j*1.529)
   }
   for(let i=0;i<3;i++){
    const g=wheels[i];g.rotation.x=.32+sin(beat*.241+i)*.36;g.rotation.z=beat*(i===1?-.261:.124)+i
   }
   debris.rotation.z=.052*sin(beat*.227);
   for(let i=0;i<count;i++){
    let [a,b,c,f]=seed[i],d=i%2===0?1:-1;
    const t=(a+beat*.039*(.627+.376*b))%1,theta=1.718-2.53*t+f*.266;
    const r=2.64-1.353*t*t+(c-.5)*(.251+.92*(1-t));
    pos[i*3]=-cos(theta)*r*d;pos[i*3+1]=sin(theta)*r*d;pos[i*3+2]=(b-.52)*.686
   }
   attr.attributes.position.needsUpdate=true;
   glitter.material.opacity=.714+power*.183
 }
}
