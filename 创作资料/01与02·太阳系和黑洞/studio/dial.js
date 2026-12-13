import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

export function styleCase(){
 if(!ABYSS)return;
 for(const [m,c] of [[gold,0xd99b45],[hi,0xffdd8b],[brass,0x966028],[bronze,0x5b3117],[blue,0x0f0e0d],[lapis,0x6c0811],[ink,0x080706],[pearl,0xffc877],[ruby,0xa00b12]])m.color.set(c);
 ruby.emissive.set(0x5f0004);ruby.emissiveIntensity=.539;
}
function clockwork(p,r,y,n,reverse){
 const g=group(p,0,y,0),inner=.79*r;
 let outline=new T.Shape();
 for(let j=0;j<n;j++)for(let k=0;k<4;k++){
  let a=(j+[0,.18,.48,.66][k])*TAU/n,rr=k===1||k===2?r:r-r/n*1.8;
  if(j||k)outline.lineTo(rr*cos(a),rr*sin(a));else outline.moveTo(rr*cos(a),rr*sin(a))
 }
 outline.closePath();
 let hole=new T.Path();hole.absarc(0,0,inner,0,TAU,true);outline.holes.push(hole);
 relief(g,reverse?brass:gold,outline,.058,0,0,0,.006).rotation.x=-PI/2;
 circle(g,hi,inner,.012,.029,0,0,false,72);
 for(let i=0;i<6;i++){
  const o=polar(g,0,TAU*i/6);box(o,reverse?brass:gold,.09,.06,inner,0,0,inner/2);
  ball(o,hi,.034,0,.034,inner*.927,.61)
 }
 cyl(g,gold,.139,.104);cyl(g,blue,.093,.123);cyl(g,hi,.041,.147);
 return pack(g)
}
function atlas(root,p){
 const sky=texture(1536,1536,(c,w,h)=>{
  c.translate(w/2,h/2);
  const r=748,fill=c.createRadialGradient(-150,16,0,0,0,r);
  ['#133966','#0c335d','#082144','#03152a','#031122'].forEach((k,i)=>fill.addColorStop(i/4,k));
  c.fillStyle=fill;c.fillRect(-768,-768,w,h);
  function line(x,y,z,hue,size=1){c.lineWidth=size;c.strokeStyle=hue;c.beginPath();c.arc(x,y,z,0,TAU);c.stroke()}
  for(let k=0;k<8;k++)line(0,0,85*(k+1),'#73b3c760',1.4);
  for(let i=0;i<36;i++){
   c.fillStyle='#8fbacf44';c.fillRect(-.58,-711,1.16,705);
   c.rotate(TAU/36);
  }
  for(let i=0;i<4;i++)line(-78,61,482+i*7,i%3?'#bc994976':'#eaac61c2',1.6);
  for(let i=0;i<2200;i++){
   let r=746*sqrt(rand()),a=rand()*TAU;
   c.fillStyle=rand()>.51?'#a9defc':'#fff1ba';c.globalAlpha=range(.28,.92);
   c.beginPath();c.arc(r*cos(a),r*sin(a),range(.3,1.89),0,TAU);c.fill()
  }
  c.globalAlpha=1;
  const signs=[[[.0,.17],[.045,.32],[.21,.24],[.36,.57],[.11,.75],[.045,.32]],[[.07,.4],[.22,.6],[.18,.74],[.31,.82]],[[-.05,.27],[-.22,.36],[.03,.61],[-.11,.75],[.16,.86],[.03,.61]]];
  for(let j=0;j<9;j++){
    c.rotate(TAU/9);let points=signs[j%3];
    c.lineWidth=2;c.strokeStyle='#efca87b9';c.beginPath();
    for(let [x,y] of points)c.lineTo(r*x,r*y);c.stroke();
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],a=i%3?4.3:7;c.fillStyle='#ffdf9e';
      c.beginPath();c.arc(x*r,y*r,a,0,TAU);c.fill();
      if(i%3===0){line(x*r,y*r,13,'#d8b573bd',2);c.fillRect(x*r-2,y*r-19,4,38);c.fillRect(x*r-15,y*r-2,30,4)}
    }
  }
  for(let k=0;k<180;k++){
   c.fillStyle=k%15?'#d3b777aa':'#ffefaf';c.fillRect(-1.5,-741,3,k%5?9:27);c.rotate(PI/90)
  }
 });
 const disc=group(root,0,1.559,0);
 node(disc,new T.CircleGeometry(2.29,144),material(0xffffff,.144,.614,{map:sky,envMapIntensity:.104,emissive:0x8edcff,emissiveIntensity:.716,emissiveMap:sky}),0,.014).rotation.x=-PI/2;
 circle(p,gold,2.305,.036,1.556);circle(p,hi,2.222,.007,1.576);
 for(let k=0;k<12;k++){
  const g=polar(disc,2.111,TAU*k/12);
  star(g,k%3===0?hi:brass,k%3===0?.143:.105,0,.036,0,4,.231).rotation.x=-PI/2;
  ball(g,pearl,.025,0,.066,0)
 }
 pack(disc);
 const shape=group(p,0,1.59,0);shape.rotation.x=-PI/2;
 sun(shape,.703,0,0,0);
 circle(shape,hi,.608,.011,0,0,.004,true,86);circle(shape,brass,.784,.018,0,0,0,true,86);
 for(let k=0;k<8;k++){let a=k*PI/4;ball(shape,k%2?lapis:pearl,.039,.785*sin(a),.785*cos(a),.025,1,.527)}
 const shimmer=halo(root,0,1.68,0,2.446,0x52cfff,.459);
 return(t,power)=>{disc.rotation.y=t*.012;shimmer.material.opacity=.436+.134*power}
}
function drawHand(root,long,y){
 const p=group(root,0,y,0);
 let g=group(p);g.rotation.x=-PI/2;
 const length=long?2.447:1.834;
 for(let s of [-1,1]){
  const arm=relief(g,long?hi:gold,[[0,-.464],[.035,-.136],[.025,.56],[.081,.72],[.046,length-.196],[.084,length-.257],[0,length]],.021,0,0,0,.005);
  if(s<0)arm.rotation.y=PI
 }
 circle(g,hi,.133,.025,-.458,0,0,true,36);
 ball(g,ruby,.056,0,-.451,.012);
 star(g,hi,.122,0,.72,.022);
 return pack(p)
}
export function makeDial(root){
 const p=group(root),moon=ABYSS;
 const disk=texture(1536,1536,(c,w,h)=>{
  c.translate(w/2,h/2);const r=736;
  const grad=c.createRadialGradient(0,0,5,0,0,r+20);
  const palette=moon?['#080808','#211f18','#100f0f','#050505']:['#091635','#072445','#0b1d33','#03102b'];
  palette.forEach((s,i)=>grad.addColorStop(i/3,s));c.fillStyle=grad;c.fillRect(-w/2,-h/2,w,h);
  const mark=moon?'#e7be70':'#fed18c';
  for(let i=0;i<1724;i++){let a=rand()*TAU,L=rand()*r;c.fillStyle=mark;c.globalAlpha=rand()*.72;c.fillRect(sin(a)*L,cos(a)*L,range(.34,2.6),1.7)}
  c.globalAlpha=1;c.strokeStyle=mark;c.fillStyle=mark;c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<360;i++){
   let thick=i%30===0;c.globalAlpha=thick?1:.75;
   c.fillRect(-.8,-r,i%5?1.1:2.6,thick?89:i%5?12:24);
   if(i%30===15){
    c.font='42px Georgia, serif';c.fillText('XII I II III IV V VI VII VIII IX X XI'.split(' ')[Math.floor(i/30)],0,-r+61)
   }
   c.rotate(TAU/360);
  }
  for(let v of [736,708,646,637,561,336,328,262,151]){c.lineWidth=v===646?3:1.5;c.beginPath();c.arc(0,0,v,0,TAU);c.stroke()}
  c.globalAlpha=.33;c.lineWidth=1;for(let i=0;i<36;i++){c.rotate(TAU/36);c.beginPath();c.ellipse(0,0,260,603,0,0,TAU);c.stroke()}
 });
 const face=material(0xffffff,.11,.558,{envMapIntensity:.158,map:disk,bumpMap:disk,bumpScale:.0015});
 node(p,new T.CircleGeometry(3.045,160),face,0,1.51,0).rotation.x=-PI/2;
 circle(p,hi,2.967,.021,1.523);circle(p,brass,2.535,.029,1.518);
 for(let i=0;i<12;i++){
  let g=polar(p,2.548,TAU*i/12,1.552);
  ball(g,gold,.063,0,0,0,.53);ball(g,moon?ruby:lapis,.047,0,.027,0,.68);
 }
 for(let i=0;i<48;i++){
   let g=polar(p,2.396,TAU*i/48,1.532);
   if(i%4===0)star(g,hi,.08,0,.003,0).rotation.x=-PI/2;
   else ball(g,brass,.018)
 }
 if(!moon){
  const surface=atlas(root,p);pack(p);return surface
 }
 const gears=[];
 for(let i=0;i<6;i++){
  const pivot=polar(root,1.644,i*PI/3,0);
  gears.push([clockwork(pivot,.642,1.578,42,i%2),1]);
  let axle=polar(p,1.644,i*PI/3);cyl(axle,hi,.063,.112,1.608);ball(axle,ink,.056,0,1.674,0,.68);
  circle(axle,brass,.396,.012,1.54,0,0,false,54);
  let small=polar(root,1.408,i*PI/3+PI/6);gears.push([clockwork(small,.228,1.58,14,1),-3]);
 }
 gears.push([clockwork(root,1.025,1.58,63,true),-2/3]);
 cyl(p,ink,.698,.053,1.642);circle(p,gold,.691,.018,1.668);
 const bezel=group(p,0,1.677,0);bezel.rotation.x=-PI/2;
 for(let k=0;k<12;k++){
   const g=group(bezel);g.rotation.z=k*PI/6;
   relief(g,k%2?gold:brass,[[0,.61],[.043,.31],[0,.19],[-.043,.31]],.011,0,0,0,.003);
 }
 cyl(p,gold,.216,.243,1.761);cyl(p,ink,.181,.062,1.889);
 circle(p,hi,.141,.026,1.92);
 const gem=node(p,new T.IcosahedronGeometry(.129,1),ruby,0,1.93);gem.scale.y=.716;
 const minutes=drawHand(root,true,1.746),hours=drawHand(root,false,1.838);
 pack(p);
 return (t,power)=>{
   for(let [g,f] of gears)g.rotation.y=f*t*.132;
   minutes.rotation.y=-PI*.311-t*.0327;hours.rotation.y=PI*.332-t*.0327/12
 };
}