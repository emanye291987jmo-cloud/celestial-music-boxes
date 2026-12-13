import {buildKey} from "./keys.js";
import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

function engraving(){
 const map=texture(2048,256,(c,w,h)=>{
 let grad=c.createLinearGradient(0,0,0,h);(ABYSS?['#030304','#12110f','#211d17','#0d0c0c','#030304']:['#224339','#0d5057','#197477','#0d464d','#10302c']).forEach((v,i)=>grad.addColorStop(i/4,v));
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 for(let j=0;j<2;j++)for(let i=0;i<140;i++){
   c.strokeStyle=ABYSS?(j?'#d69f5229':'#080706aa'):(j?'#d6fff452':'#052f38ab');c.lineWidth=1.35;c.beginPath();
   for(let y=0;y<=h;y+=4){let x=i*w/140+(j?1:-1)*23*sin(y/h*TAU);c.lineTo(x,y)}c.stroke()
 }
 for(let i=0;i<730;i++){
  let x=rand()*w,y=rand()*h,r=range(.36,2.15);
  c.fillStyle=ABYSS?'#d5a85b93':rand()>.25?'#e6c47a':'#aee8db';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 }
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  c.strokeStyle=i===0?(ABYSS?'#ba833390':'#f8d182'):'#c391476e';c.lineWidth=i===0?2:.95;c.beginPath();
  for(let x=0;x<=w;x+=2)c.lineTo(x,128+sin(TAU*x/w*2+PI*j)*(98-i*7));c.stroke()
 }
 });map.wrapS=T.RepeatWrapping;map.repeat.x=3;
 return material(0xffffff,.53,ABYSS?.34:.26,{map,bumpMap:map,bumpScale:.003})
}
function maritime(p){
 const shell=material(0xffeaca,.29,.32),jade=material(0x60d2bd,.44,.221);
 // Twelve inverted scallop fans and a travelling wave of gold around the turquoise case.
 for(let i=0;i<24;i++){
  let m=polar(p,3.038,i*TAU/24,.814);
  if(i%6===0){
    cyl(m,brass,.29,.071,0,0,.027,64).rotation.x=PI/2;
    cyl(m,ink,.263,.045,0,0,.046,64).rotation.x=PI/2;
    circle(m,hi,.266,.016,0,0,.069,true,48);
    for(let d of [-1,1]){
      for(let j=0;j<3;j++){
        let wing=group(m,d*.284,.018-.063*j,0);
        wing.rotation.y=.172*d;
        tube(wing,gold,[[0,0,.014],[.22*d,.116,.008],[(.47-.041*j)*d,.09,.012],[(.643-.067*j)*d,.154,.015]],.012,20)
      }
    }
    // A shell in carved ivory, set with a single pearl.
    for(let j=-5;j<=5;j++){
      const a=j*.204,len=.282-.0021*j*j,fan=group(m,0,-.102,.082);
      fan.rotation.z=a;
      ball(fan,j%2?hi:shell,.026,0,len*.53,0,len*.494/.026,.91)
    }
    ball(m,jade,.066,0,-.135,.093);
    circle(m,hi,.068,.008,-.135,0,.123,true,22)
  }else{
    const scale=i%2?.092:.151;
    star(m,hi,scale,0,0,.006,4,.24);
    star(m,gold,scale*.729,0,0,.018,4,.25).rotation.z=PI/4;
    ball(m,i%2?jade:shell,.031,0,0,.033)
  }
 }
 for(let d of [-1,1]){
   const knots=[];for(let j=0;j<288;j++){
     const a=TAU*j/288;knots.push([3.038*sin(a),.813+d*(.149+.099*cos(12*a)),3.038*cos(a)])
   }
   tube(p,gold,knots,.0098,432,true)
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
 const shell=engraving();
 node(p,new T.CylinderGeometry(3.026,3.026,.656,160,1,true),shell,0,.813,0);
 for(let [y,r,t,m] of [[.227,3.078,.026,hi],[.30,3.155,.018,gold],[.36,3.129,.014,hi],[.427,3.125,.012,brass],[.474,3.057,.029,gold],[.518,3.033,.009,hi],[1.109,3.031,.009,hi],[1.15,3.067,.031,gold],[1.206,3.112,.012,hi],[1.33,3.123,.031,gold],[1.402,3.161,.027,hi],[1.48,3.13,.018,gold]])circle(p,m,r,t,y);
 for(let i=0;i<180;i++){
   const g=polar(p,3.066,i*TAU/180);ball(g,gold,.031,0,.45,0,.96,1.08);
 }
 maritime(p);
 lathe(p,gold,[[3,1.11],[3.11,1.17],[3.124,1.205],[3.06,1.224]]);
 node(p,new T.CylinderGeometry(3.063,3.063,.14,160,1,true),ink,0,1.26);
 const gear=group(root);
 for(let i=0;i<144;i++){let g=polar(gear,3.073,TAU*i/144,1.265);box(g,brass,.073,.098,.084).rotation.z=.24}
 lathe(p,brass,[[3.032,1.29],[3.142,1.332],[3.19,1.375],[3.192,1.412],[3.138,1.476]]);
 node(p,new T.CylinderGeometry(3.15,3.15,.058,160,1,true),blue,0,1.462);
 node(p,new T.CylinderGeometry(2.563,2.563,.34,160,1,true),ink,0,1.366).scale.x=-1;
 for(let r of [3.089,2.987])circle(p,r===3.089?gold:brass,r,.011,1.502);
 for(let i=0;i<120;i++){let g=polar(p,3.036,TAU*i/120,1.502);box(g,gold,.012,.009,i%5===0?.076:.033)}
 pack(p);pack(gear);
 const fresh=gold.color.clone(),shade=new T.Color(0xa26c3b),pale=shell.color.clone(),black=new T.Color(0x4c171c);
 return {gear,...buildKey(root),patina(f){
  shell.color.copy(pale).lerp(black,f);gold.color.copy(fresh).lerp(shade,f)
 }};
}
