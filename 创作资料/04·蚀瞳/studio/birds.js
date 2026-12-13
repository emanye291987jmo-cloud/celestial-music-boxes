import * as T from 'three';
import {sin,cos,material,group,ball,relief,pack} from './model.js';
import {smooth} from './depths.js';
// Each tern banks into its turn. The wrist trails the upstroke of the shoulder.
export function makeFlock(root){
 const feather=material(0xfff4de,.17,.433,{side:T.DoubleSide,emissive:0xffdab2,emissiveIntensity:.283});
 const charcoal=material(0x383a3a,.18,.51);
 const gold=material(0xc68e3e,.56,.41);
 const white=feather.color.clone(),black=new T.Color(0x09060a);
 const flock=[];
 for(let j=0;j<6;j++){
   const bird=group(root),body=group(bird),wings=[];
   const trunk=ball(body,feather,.029,0,0,.003,.81,3.5);
   ball(body,feather,.023,0,.012,.085,1,1.28);ball(body,gold,.011,0,.011,.116,.72,2.33);
   for(let d of [-1,1]){
     const parent=group(bird);parent.scale.x=d;
     const arm=group(parent),tip=group(arm,.155,.047,.02);
     function piece(o,m,profile,z=0){
       const sh=relief(o,m,profile,.006,0,0,z,.0015);
       sh.rotation.x=-Math.PI*.5
     }
     const mid=group(arm);
     piece(mid,feather,[[0,-.03],[.124,-.063],[.166,-.039],[.148,.029],[.067,.058],[0,.04]]);
     mid.rotation.z=.295;
     piece(tip,feather,[[0,-.031],[.069,-.008],[.127,.057],[.156,.113],[.061,.048],[0,.056]]);
     piece(tip,charcoal,[[.091,.023],[.154,.086],[.176,.132],[.134,.097]]);
     piece(body,feather,[[0,.031],[d*.058,.145],[d*.002,.116]],-.025);
     wings.push({arm,tip})
   }
   pack(body);bird.scale.setScalar([.977,.76,.672,.94,.72,.597][j]);
   flock.push({bird,wings})
 }
 const markers=Array.from({length:6},()=>new T.Vector3());
 function path(j,t){
   const a=t*[.346,.303,.268,.549,.257,.392][j]+[.36,-.71,1.364,-.89,-.37,2.4][j];
   const wind=.122*cos(t*.424+a*.39+j),w=.076*sin(t*.728+j*2);
   if(j===3)return [-1.426+.844*cos(a),2.655+.334*sin(a*.94)+w,-.179+.858*sin(a)];
   if(j===0)return [1.661*cos(a)+.414+wind,2.48+.396*sin(a*1.81)+w,1.336+.548*sin(a)];
   if(j===2)return [2.816*sin(a)+wind,3.034+.64*cos(a*1.87)+w,1.021+.395*cos(a)];
   if(j===5)return [.588+1.387*sin(a),1.942+.167*sin(a*1.762)+w*.54,.589+.871*cos(a)];
   const k=j===1?1:-1;
   return [.71+1.954*cos(a)*k+wind,2.902+.354*sin(a*1.69)+w,1.19*sin(a)-.16]
 }
 function at(j,t,s){
   const v=path(j,t),fly=smooth(31.13+j*.493,40.12+j*.215,s);
   const d=j%2===0?1:-1;
   if(Math.hypot(v[0]+1.426,v[2]+.179)<.634)v[1]+=Math.max(0,1-Math.hypot(v[0]+1.426,v[2]+.179)/.634)*1.491;
   return [v[0]*(1-fly)+(6.38+j*.611)*d*fly,v[1]+fly*(1.77+j*.42),v[2]-fly*4.132]
 }
 return {markers,update(t,e){
   let muted=smooth(20,36,e.s);
   feather.color.copy(white).lerp(black,muted);feather.emissiveIntensity=.298*(1-muted);
   for(let j=0;j<6;j++){
     const {bird,wings}=flock[j],v=at(j,t,e.s),ahead=at(j,t+.046,e.s+.046);
     const exit=smooth(36.42+j*.431,40.17+j*.275,e.s);
     bird.visible=exit<.997;
     markers[j].set(v[0],v[2],(1-exit)*Math.max(.12,1-(v[1]-1.91)*.48));
     if(!bird.visible)continue;
     bird.position.set(...v);
     bird.rotation.order='YXZ';
     bird.rotation.y=Math.atan2(ahead[0]-v[0],ahead[2]-v[2]);
     bird.rotation.x=-.242*sin(.78*t+j);
     bird.rotation.z=.314*sin(t*.586+j*1.47)-.119;
     const swoop=t*(4.04+j*.37)+j*8;
     const flap=.08+.813*smooth(-.62,.4,sin(t*1.097+j*2.21))+muted*.156;
     for(const {arm,tip} of wings){
       arm.rotation.z=-.025+flap*.668*sin(swoop);
       tip.rotation.z=-.258+flap*.462*sin(swoop-.971)
     }
   }
 }}
}
