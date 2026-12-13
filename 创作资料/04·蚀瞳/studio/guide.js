import * as T from 'three';
import {smooth} from './depths.js';

export function makeGuide(view,city,arms,lamp,eye){
 const data={eyeX:0,eyeY:0,closure:0,aim:-.26,range:4,banish:0,hits:new Set(),torch:[0,0],star:[0,0]};
 let linger=0,gaze=null,holding=null,cool=0,flinch=0,auto=0,totalTime=0,moor=0,nextBlink=9.29;
 const shy=Array(arms.list.length).fill(0);
 let enabled=false;
 function screen(o){
   const v=o.localToWorld(new T.Vector3()).project(view);
   return [innerWidth*(1+v.x)/2,innerHeight*(1-v.y)/2]
 }
 function direct(x,y){return Math.atan2(data.torch[1]-y,x-data.torch[0])}
 function delta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
 const guide={
  data,
  track(x,y){gaze=x==null?null:[x,y]},
  hold(x,y){holding=[x,y];linger=0;auto=0},
  release(){if(holding)linger=.63},
  live(){return !!holding||auto>0||flinch>0||shy.some(x=>x>0)},
  call(){if(enabled){auto=1.88;cool=0;holding=null}},
  cancel(){holding=null;gaze=null;auto=0},
  canDrag(x,y){
    if(!enabled)return false;
    const range=innerHeight/(.48*view.position.distanceTo(lamp.localToWorld(new T.Vector3())));
    return Math.hypot(data.torch[0]-x,data.torch[1]-y)<Math.max(26,.441*range)
  },
  update(dt,t,e,preview,reduce){
   const point=screen(lamp),center=screen(eye);
   const dist=view.position.distanceTo(lamp.localToWorld(new T.Vector3()));
   const px=innerHeight/(.48*dist);
   data.torch=point;data.star=center;
   const ease=k=>1-Math.exp(-dt*k);
   enabled=e.light>.21;
   if(!enabled||preview){
     data.closure=0;flinch=0;cool=0;totalTime=0;moor=0;auto=0;holding=null;
     nextBlink=9.29;shy.fill(0);data.banish=0
   }
   const now=enabled&&!preview;
   if(now)totalTime+=dt;
   if(linger>0){linger=Math.max(0,linger-dt);if(linger===0)holding=null}
   data.hits.clear();
   const eyeAngle=direct(...center),guideAngle=holding?direct(...holding):eyeAngle;
   const commanded=!!holding||auto>0;
   const goal=commanded?guideAngle:-.304+.234*Math.sin(t*.684);
   if(!commanded&&auto<=0&&Math.abs(delta(goal,data.aim))<.029)data.aim=goal;
   else data.aim+=delta(goal,data.aim)*(holding||preview?1:ease(7));
   const along=(p,rad)=>{
     const len=Math.hypot(p[0]-point[0],p[1]-point[1])/px;
     return len<5.829&&Math.abs(delta(direct(...p),data.aim))<Math.atan2(rad,Math.max(.47,len))
   };
   data.range=4.763;
   if(now){
     auto=Math.max(0,auto-dt);cool=Math.max(0,cool-dt);
     if(along(center,.814)&&commanded){
       moor+=dt;data.range=Math.hypot(center[0]-point[0],center[1]-point[1])/px+.64;
       if(moor>.105&&cool<=0){flinch=3.841;cool=6.165;moor=0}
     }else moor=0;
     if(totalTime>nextBlink&&!reduce&&cool<=0&&flinch<=0){flinch=.724;nextBlink+=10.78+3.72*Math.sin(t)}
     flinch=Math.max(0,flinch-dt);
     const full=cool>0&&flinch>0;
     const shut=full?smooth(0,.946,flinch)*smooth(0,.512,3.841-flinch):
          flinch>0?smooth(0,.395,flinch)*smooth(0,.273,.724-flinch):0;
     data.closure=shut;
     const repel=along(screen(city.sealTarget),.466)||along(screen(city.gateTarget),.27);
     data.banish+=((repel?1:0)-data.banish)*ease(repel?12:2.27);
     arms.list.forEach((arm,j)=>{
       if((commanded||!reduce)&&arm.exposure>.62&&along(screen(arm.target),.327))shy[j]=1.073;
       shy[j]=Math.max(0,shy[j]-dt);
       if(shy[j]>0)data.hits.add(j)
     })
   }
   const x=gaze?gaze[0]-center[0]:0,y=gaze?center[1]-gaze[1]:0;
   const denom=Math.hypot(x,y,px*1.261);
   const gg=preview||reduce?0:1;
   data.eyeX+=(gg*(x/denom*.234+.017*Math.sin(t*.981))-data.eyeX)*ease(6.831);
   data.eyeY+=(gg*(y/denom*.19+.018*Math.cos(t*.728))-data.eyeY)*ease(6.831);
   if(preview)data.eyeX=data.eyeY=0;
   data.temple=screen(city.sealTarget);
   data.limbs=arms.list.map(a=>screen(a.target));
   data.retracted=arms.list.map(a=>a.withdrawal);
   return data
  }
 };
 return guide
}
