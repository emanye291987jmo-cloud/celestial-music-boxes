import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

const goldEdge=material(0xffdb82,.79,.198,{emissive:0xa35d1b,emissiveIntensity:.23});
const obsidian=material(0x060504,.32,.184);
const enamel=material(0x042239,.57,.215);
function band(p,r,w,d,m){
 const g=group(p);g.rotation.x=PI/2;
 const ri=r-w*.5,ro=r+w*.5,h=d*.5,b=Math.min(.006,h*.39);
 lathe(g,m,[[ri,-h+b],[ri+b,-h],[ro-b,-h],[ro,-h+b],[ro,h-b],[ro-b,h],[ri+b,h],[ri,h-b],[ri,-h+b]]);
 return g;
}
function connector(mount){
 const p=group(mount),dark=ABYSS?obsidian:enamel;
 for(const [r,z,d,m,f=1] of [[.268,.015,.076,brass],[.243,.071,.052,hi],[.209,.11,.052,dark],[.203,.145,.047,gold,.71],[.139,.205,.105,brass,.67],[.113,.274,.082,dark],[.144,.303,.025,hi],[.121,.352,.092,gold,.82],[.126,.398,.036,brass],[.101,.442,.078,hi,.57]]){
  cyl(p,m,r,d,0,0,z,40,f).rotation.x=PI/2
 }
 for(let j=0;j<20;j++){
   let a=TAU*j/20;ball(p,goldEdge,.018,.228*cos(a),.228*sin(a),.097);
   box(p,gold,.016,.018,.059,.112*cos(a),.112*sin(a),.258).rotation.z=a
 }
 pack(p)
}
function crescent(key){
 const shell=material(0xfff3cb,.28,.264,{emissive:0xffc472,emissiveIntensity:.282});
 const pearlstone=material(0x9bffff,.46,.143,{emissive:0x3cceb7,emissiveIntensity:.54});
 const cage=group(key),heart=group(key,.119,.012,0);
 const shape=new T.Shape();
 shape.moveTo(.259,.505);
 shape.bezierCurveTo(-.483,.817,-.873,-.314,-.165,-.535);
 shape.bezierCurveTo(.007,-.596,.178,-.552,.302,-.466);
 shape.bezierCurveTo(-.447,-.564,-.459,.527,.259,.505);
 shape.closePath();
 relief(cage,goldEdge,shape,.084,0,0,0,.014,42);
 band(cage,.479,.018,.023,hi);
 for(let d of [-1,1]){
   const border=group(cage,0,0,d*.059);
   const rim=group(border,-.043,-.001,0);rim.scale.set(.854,.844,.46);
   relief(rim,enamel,shape,.018,0,0,0,.007,32);
   for(let j=-4;j<=4;j++){
     const a=j*.268;
     const x=.007-.427*cos(a),y=.48*sin(a);
     if(j%2===0)star(border,shell,.059,x,y,d*.014);
     else ball(border,pearlstone,.024,x,y,d*.018);
   }
   for(let j=0;j<19;j++){
     const a=-.927+j*.103;
     ball(border,hi,.009,-.01-.489*cos(a),.525*sin(a),d*.016)
   }
   star(heart,hi,.274,0,0,d*.015,8,.303);
   star(heart,shell,.226,0,0,d*.058,4,.209);
   circle(heart,goldEdge,.122,.014,0,0,d*.087,true,52);
 }
 for(const j of [-1,1]){
   ball(cage,shell,.032,.267,.493*j,0);
   rod(cage,goldEdge,.009,[.119,j*.454,0],[.119,j*.206,0]);
   ball(cage,hi,.025,.119,j*.309,0)
 }
 rod(cage,brass,.049,[-.611,0,0],[-.52,0,0]);
 ball(cage,goldEdge,.068,-.537,0,0);
 ball(heart,pearlstone,.118,0,0,0,1,1.11);
 pack(cage);pack(heart);
 const glow=halo(heart,0,0,.126,.645,0xc7fffa,.565);
 const aqua=pearlstone.color.clone(),ruby=new T.Color(0xb80814),glowGreen=pearlstone.emissive.clone(),glowRed=new T.Color(0xf51b05);
 return (spin,time,beat,power,hot,f)=>{
   pearlstone.color.copy(aqua).lerp(ruby,f);pearlstone.emissive.copy(glowGreen).lerp(glowRed,f);
   glow.material.color.set(0xc7fffa).lerp(glowRed,f);
   heart.rotation.y=.19*sin(beat*.116)+spin*2;
   heart.rotation.z=spin+.235*sin(time*.42);
   glow.material.opacity=.365+hot*.22+power*.22;
 }
}
export function buildKey(root){
 const mount=polar(root,3.017,1.351,.828);
 connector(mount);
 const key=group(mount,0,0,1.018);key.rotation.order='YXZ';key.rotation.y=-PI/2;
 const turn=crescent(key);
 return {key,mount,wind(spin,time,beat,power,lit,f){
    key.rotation.x=spin-.256;
    turn(spin,time,beat,power,lit,f)
 }}
}
