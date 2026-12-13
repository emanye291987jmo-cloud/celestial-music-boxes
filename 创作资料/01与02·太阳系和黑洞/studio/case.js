import {buildKey} from "./keys.js";
import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

function engraving(){
 const map=texture(2048,256,(c,w,h)=>{
 let grad=c.createLinearGradient(0,0,0,h);(ABYSS?['#030304','#12110f','#211d17','#0d0c0c','#030304']:['#051328','#122e51','#17436a','#0b284a','#06152a']).forEach((v,i)=>grad.addColorStop(i/4,v));
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 for(let j=0;j<2;j++)for(let i=0;i<140;i++){
   c.strokeStyle=ABYSS?(j?'#d69f5229':'#080706aa'):(j?'#4283ad47':'#031426b3');c.lineWidth=1.35;c.beginPath();
   for(let y=0;y<=h;y+=4){let x=i*w/140+(j?1:-1)*23*sin(y/h*TAU);c.lineTo(x,y)}c.stroke()
 }
 for(let i=0;i<730;i++){
  let x=rand()*w,y=rand()*h,r=range(.36,2.15);
  c.fillStyle=ABYSS?'#d5a85b93':rand()>.25?'#e6c47a':'#98c4dc';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 }
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  c.strokeStyle=i===0?(ABYSS?'#ba833390':'#f8d182'):'#c391476e';c.lineWidth=i===0?2:.95;c.beginPath();
  for(let x=0;x<=w;x+=2)c.lineTo(x,128+sin(TAU*x/w*2+PI*j)*(98-i*7));c.stroke()
 }
 });map.wrapS=T.RepeatWrapping;map.repeat.x=3;
 return material(0xffffff,.53,ABYSS?.34:.26,{map,bumpMap:map,bumpScale:.003})
}
function pendant(p){
 for(let i=0;i<12;i++){
  const a=i*TAU/12,o=polar(p,3.025,a,.813);
  if(i%3===0){
    cyl(o,brass,.302,.08,0,0,.016,64).rotation.x=PI/2;
    cyl(o,ink,.26,.08,0,0,.047,64).rotation.x=PI/2;
    circle(o,hi,.284,.014,0,0,.071,true,48);
    circle(o,gold,.208,.007,0,0,.089,true,48);
    for(let j=0;j<24;j++)ball(o,hi,.011,.238*sin(TAU*j/24),.238*cos(TAU*j/24),.09);
    sun(o,.213,0,0,.103);
    for(let d of [-1,1])for(let j=0;j<3;j++){
      let l=.52-j*.061,sh=relief(o,gold,[[0,0],[.06,.044],[l,.105-j*.027],[l-.06,.036-j*.012],[.05,-.021]],.013,.31*d,.082-j*.078,.004,.005);
      sh.rotation.y=d<0?PI-.17:.17;
    }
  }else{
    let s=star(o,hi,.147,0,0,.025,4,.26);s.scale.x*=.63;star(o,brass,.079,0,0,.022).rotation.z=.785;
    ball(o,pearl,.024,0,0,.04);
  }
 }
 for(let j=0;j<2;j++){
  let pts=[];for(let i=0;i<240;i++){let a=i*TAU/240;pts.push([3.034*sin(a),.813+.254*(j?-1:1)*sin(6*a),3.034*cos(a)])}
  tube(p,gold,pts,.009,420,true)
 }
}
function nightInlay(p){
 // Faceted jet lozenges and ruby hour markers set between two strings of seed pearls.
 const stone=material(0x820712,.23,.151,{emissive:0x690201,emissiveIntensity:.41,flatShading:true});
 for(let i=0;i<24;i++){
  const a=i*TAU/24,o=polar(p,3.036,a,.812);
  if(i%6===0){
   for(let d of [-1,1]){
    for(let j=0;j<4;j++){
      let s=.514-j*.085,t=.138-j*.049;
      let wing=relief(o,j%2?brass:gold,[[0,0],[s,.08-j*.018],[s-.067,.007-j*.013],[0,-.038]],.026,d*.25,d===1?t:t,.001,.006);
      wing.rotation.y=d===1?.154:PI-.154
    }
   }
   cyl(o,brass,.312,.114,0,0,.026,60).rotation.x=PI/2;
   cyl(o,ink,.271,.067,0,0,.07,60).rotation.x=PI/2;
   circle(o,hi,.289,.016,0,0,.093,true,72);
   for(let k=0;k<16;k++){
    let t=group(o,0,0,.116);t.rotation.z=TAU*k/16;
    relief(t,k%2?brass:gold,[[0,.229-(k%2)*.041],[.023,.112],[0,.084],[-.023,.112]],.015,0,0,0,.003)
   }
   circle(o,gold,.118,.017,0,0,.141,true,48);
   const gem=node(o,new T.IcosahedronGeometry(.101,1),stone,0,0,.141);gem.scale.z=.755;
  }else if(i%2===0){
    for(let d of [-1,1]){
      const ch=group(o);ch.rotation.z=PI/4*d;
      box(ch,gold,.124,.124,.022,0,0,.015);
    }
    star(o,hi,.145,0,0,.041,4,.274);ball(o,stone,.042,0,0,.062)
  }
 }
 for(let i=0;i<16;i++){
   let b=polar(p,3.038,TAU*(i+.5)/16,.812);
   if(i%4!==0&&i%4!==3)star(b,hi,.061,0,0,.015);
 }
 for(let j=0;j<2;j++){
   const pts=[];for(let i=0;i<288;i++){let a=i*TAU/288;pts.push([3.039*sin(a),.818+(j?-1:1)*(.128+.089*sin(12*a)),3.039*cos(a)])}
   tube(p,brass,pts,.008,440,true)
 }
}
export function makeCase(root){
 const p=group(root);
 for(let i=0;i<6;i++){
  let g=polar(p,2.58,(i+.5)*TAU/6);
  cyl(g,bronze,.22,.05,.037);cyl(g,gold,.21,.07,.08,0,0,32,.81);
  ball(g,brass,.215,0,.16,0,.56);circle(g,hi,.21,.018,.173)
 }
 cyl(p,ink,3.04,.115,.268,0,0,160);
 lathe(p,brass,[[2.82,.208],[3,.202],[3.135,.24],[3.163,.268],[3.162,.321],[3.099,.359],[3.042,.39]]);
 lathe(p,blue,[[3.09,.336],[3.142,.362],[3.142,.409],[3.04,.471],[2.97,.485]]);
 cyl(p,bronze,3.005,.761,.82,0,0,160);
 node(p,new T.CylinderGeometry(3.026,3.026,.656,160,1,true),engraving(),0,.813,0);
 for(let [y,r,t,m] of [[.227,3.078,.026,hi],[.30,3.155,.018,gold],[.36,3.129,.014,hi],[.427,3.125,.012,brass],[.474,3.057,.029,gold],[.518,3.033,.009,hi],[1.109,3.031,.009,hi],[1.15,3.067,.031,gold],[1.206,3.112,.012,hi],[1.33,3.123,.031,gold],[1.402,3.161,.027,hi],[1.48,3.13,.018,gold]])circle(p,m,r,t,y);
 for(let i=0;i<180;i++){
   const g=polar(p,3.066,i*TAU/180);ball(g,gold,.031,0,.45,0,.96,1.08);
 }
 if(ABYSS)nightInlay(p);else pendant(p);
 lathe(p,gold,[[3,1.11],[3.11,1.17],[3.124,1.205],[3.06,1.224]]);
 cyl(p,ink,3.063,.14,1.26,0,0,160);
 const gear=group(root);
 for(let i=0;i<144;i++){let g=polar(gear,3.073,TAU*i/144,1.265);box(g,brass,.073,.098,.084).rotation.z=.24}
 lathe(p,brass,[[3.032,1.29],[3.142,1.332],[3.19,1.375],[3.192,1.412],[3.138,1.476]]);
 cyl(p,blue,3.15,.058,1.462,0,0,160);
 cyl(p,lapis,3.091,.012,1.492,0,0,160);
 for(let r of [3.089,2.987,2.316,2.218,2.019])circle(p,r===3.089?gold:brass,r,.011,1.502);
 for(let i=0;i<120;i++){let g=polar(p,3.036,TAU*i/120,1.502);box(g,gold,.012,.009,i%5===0?.076:.033)}
 pack(p);pack(gear);
 return {gear,...buildKey(root)};
}
