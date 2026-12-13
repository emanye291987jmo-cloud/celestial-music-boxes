import {chronology,redSky} from './depths.js';
import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

import {makeCase} from './case.js';
import {styleCase,makeDial} from './dial.js';
import {makeScene} from './eclipse.js';
import {studioMap} from './model.js';
const $=s=>document.querySelector(s),canvas=$('#stage'),back=$('#cosmos'),testing=new URLSearchParams(location.search).has('proof');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.15,70);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
catch(e){$('#error').hidden=false;throw e}
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.91;
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
let shadowPose=-99,shadowRail=-99,shadowSpin=-99;renderer.shadowMap.type=T.PCFSoftShadowMap;
const lite=matchMedia('(max-width: 760px)').matches;
scene.environment=studioMap(renderer);scene.environmentIntensity=.544;
const main=new T.DirectionalLight(0xffe1bd,1.534);
main.position.set(-7,6.5,4.5);main.target.position.y=2.34;scene.add(main,main.target);
main.castShadow=true;Object.assign(main.shadow.camera,{near:.4,far:24,top:4.43,bottom:-4.57,left:-4.77,right:4.77});
main.shadow.mapSize.set(lite?768:1536,lite?768:1536);main.shadow.normalBias=.009;main.shadow.bias=-.00023;
const rim=new T.DirectionalLight(0xa6d5ff,2.142);rim.position.set(2.8,4,-4.6);scene.add(rim);
let hemi=new T.HemisphereLight(0xc3dbff,0x765274,.232);scene.add(hemi);
styleCase();
const root=group(scene),base=group(root),{key,gear,mount,wind,patina}=makeCase(base);
base.scale.set(1.15,1.10,1.15);
const sky=makeScene(root),dial=makeDial(base,camera,sky.eye),guide=dial.guide;
const crimsonSky=$('#depths'),warmColor=main.color.clone(),redLight=new T.Color(0xffbda2),coolColor=rim.color.clone(),scarlet=new T.Color(0xff291a);
let simStep=0,lastPhase=-1,skyResize=0;
const foreground=texture(512,512,c=>{
 let g=c.createRadialGradient(256,256,0,256,256,256);for(let [t,a] of [[0,.98],[.52,.96],[.669,.861],[.77,.466],[.92,.111],[1,0]])g.addColorStop(t,'rgba(0,1,6,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,512,512)
});
node(scene,new T.PlaneGeometry(9.742,9.742),new T.MeshBasicMaterial({map:foreground,transparent:true,depthWrite:false}),0,0,0).rotation.x=-PI/2;
function space(){
 let w=back.width=Math.round(innerWidth*Math.min(devicePixelRatio,1.5)),h=back.height=Math.round(innerHeight*Math.min(devicePixelRatio,1.5)),c=back.getContext('2d',{willReadFrequently:true});
 let seed=5791,f=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 let grad=c.createLinearGradient(0,0,0,h);
 for(let [y,col] of (ABYSS?[[0,'#020207'],[.36,'#080909'],[.66,'#14110f'],[.94,'#09090b'],[1,'#030409']]:[[0,'#01040a'],[.36,'#061123'],[.66,'#0a1a27'],[.94,'#040911'],[1,'#02030a']]))grad.addColorStop(y,col);c.fillStyle=grad;c.fillRect(0,0,w,h);
 function haze(x,y,a,b,col){c.save();c.translate(x,y);c.scale(a,b);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 haze(.417*w,.41*h,h*.716,h*.625,ABYSS?'#65331153':'#1d477061');haze(.642*w,.546*h,h*.673,h*.454,ABYSS?'#30201246':'#1e385d82');
 haze(.5*w,.827*h,h*.72,h*.17,ABYSS?'#55381c70':'#293f5b8a');haze(.38*w,.866*h,h*.41,h*.136,'#b4814e29');
 // Two faint asterisms at the edges of the stage: the Swan and the Southern Cross.
 function asterism(x,y,span,coords,links){
  c.save();c.translate(x,y);
  c.strokeStyle='#ffd29036';c.lineWidth=.592;
  for(let edge of links){c.beginPath();for(let j of edge)c.lineTo(coords[j][0]*span,coords[j][1]*span);c.stroke()}
  for(let [a,b,r=1] of coords){let x=a*span,y=b*span;c.fillStyle='#ffdea6c7';haze(x,y,r*11,r*11,'#ffd08061');
    c.beginPath();c.arc(x,y,r*1.24,0,TAU);c.fill();
    if(r>1.19){c.fillRect(x-.37,y-4*r,.74,8*r);c.fillRect(x-3*r,y-.36,6*r,.72)}
  }
  c.restore()
 }
 if(w/h>1.3){
  asterism(w*.143,h*.396,w*.062,[[-.84,-.61,1.5],[-.396,-.214,.93],[-.092,.052,1.04],[.76,.727,1.28],[-.225,.336],[.133,-.357],[.656,-.904,.76],[-.32,.821,.82]],[[0,1,2,3],[7,4,2,5,6]]);
  asterism(w*.855,h*.327,w*.058,[[-.304,-.784,1.17],[.218,.702,1.52],[-.591,.219,1.28],[.5,-.31,1.06],[.26,.27,.78]],[[0,1],[2,3]])
 }
 for(let i=0;i<Math.min(6527,w*h/306);i++){
  let x=f()*w,y=h*(.672-x/w*.541+.078*sin(5.7*x/w)+(f()+f()+f()+f()-2)*.121);
  let r=pow(f(),5);c.globalAlpha=.09+r*.254;
  if(i%24===0)haze(x,y,h*.035,h*.035,'#478bde11');
  c.fillStyle=f()<.73?'#c7e6ff':'#fff2c5';c.fillRect(x,y,r+.513,r+.513)
 }
 c.globalAlpha=1;
 for(let i=0;i<w*h/1280;i++){
  let x=f()*w,y=f()*h*.839,s=pow(f(),6),r=.35+s*.88;
  c.globalAlpha=(.15+f()*.717)*Math.min(1,Math.max(0,4.21-5.5*y/h));
  if(f()>.843)haze(x,y,r*6,r*6,'#ffc87876');
  c.fillStyle=f()>.43?'#ffd99a':'#bcdafe';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  if(s>.916&&f()>.661){c.fillRect(x-3.4,y-.32,6.8,.67);c.fillRect(x-.31,y-4.3,.67,8.6)}
 }
 c.globalAlpha=1;
 for(let i=0;i<86;i++){
  let x=f()*w,y=(.05+f()*.82)*h,r=1+pow(f(),3)*h*.014;
  c.globalAlpha=.023+.083*f();c.beginPath();c.fillStyle='#ffc470';c.arc(x,y,r,0,TAU);c.fill()
 }
 c.globalAlpha=1;
 let pix=c.getImageData(0,0,w,h);for(let i=0;i<pix.data.length;i+=4){let n=(f()-.5)*6;pix.data[i]+=n;pix.data[i+1]+=n;pix.data[i+2]+=n}c.putImageData(pix,0,0)
}
let yaw=0,pitch=.323,zoom=1,travel=0,spin=0,time=0,w,h,dist,small;
const aim=new T.Vector3();
const artworkTitle=$('h1').textContent,artworkSubtitle=$('.subtitle').lastChild.textContent;
let macro=0,focus=false,spinVelocity=0;
const lens=new T.Vector3(),sight=new T.Vector3();
function position(){
 const d=dist*zoom*(1+Math.max(0,pitch-.44)*(ABYSS?.331:.356));
 const q=macro*macro*(3-2*macro);
 lens.set(aim.x,aim.y+d*sin(pitch),d*cos(pitch));
 sight.copy(aim);
 if(q>.0001){
   const origin=key.localToWorld(new T.Vector3());
   const range=Math.max(ABYSS?5.53:5.24,4.94/(w/h));
   const look=origin.clone();look.x-=small?.15:.274;
   const near=new T.Vector3(look.x+.046,look.y+range*.232,look.z+range*.973);
   sight.lerp(look,q);lens.lerp(near,q)
 }
 camera.position.copy(lens);camera.lookAt(sight);camera.updateMatrixWorld()
}
function inspect(set){
 focus=set;turn=0;
 $('h1').textContent=focus?'弦月之钥':artworkTitle;
 $('.subtitle').lastChild.textContent=focus?'CRESCENT KEY':artworkSubtitle;
 if(focus){destYaw=Math.round(yaw/TAU)*TAU;destPitch=.323;destZoom=1;}
 $('#detail').setAttribute('aria-pressed',String(focus));
 $('#detail').querySelector('span').textContent=focus?'回到全景':'细看发条';
 aria($('#detail'),(focus?'回到全景':'细看发条')+'  K');
 document.body.classList.toggle('macro',focus);refresh()
}
function resize(){
 w=innerWidth;h=innerHeight;small=w/h<.93;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.85,Math.sqrt(3600000/w/h)));renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();
 const aspect=w/h;small=aspect<=1.1;
 const clear=small?Math.max(1.21,1+201/h):1;
 dist=Math.max((ABYSS?19.44:19.58)*clear,(small?22.55:aspect<1.44?26.6:24.5)/aspect);
 aim.set(small?.314:aspect<1.44?-.124:.041,small?2.98-36/h*dist*.48:(ABYSS?2.794:2.77),0);position();space();
 clearTimeout(skyResize);skyResize=setTimeout(()=>{redSky(crimsonSky);refresh()},105)
}
resize();addEventListener('resize',resize);
function show(preview){
 root.rotation.y=yaw;gear.rotation.y=travel*.081;
 const velocity=preview?.energy??music.energy;
 position();
 const performanceSong=songs[preview?.index??music.index];
 const elapsed=preview?.at??(slide?seek.value/1000*performanceSong.seconds:music.pos());
 const phase=elapsed/performanceSong.seconds;
 const e=chronology(phase);
 wind(spin,time,travel,velocity,highlight,e.red);patina(e.red);
 gear.rotation.y=travel*.081-e.drain*4.53;
 const state=dial.update(e,time,velocity,yaw,simStep,!!preview,motion.matches);
 sky.update(time,travel,velocity,e,state);
 if(Math.abs(yaw-shadowPose)>.006 || Math.abs(travel-shadowRail)>.22 || Math.abs(spin-shadowSpin)>.15 || Math.abs(phase-lastPhase)>.015) {
   renderer.shadowMap.needsUpdate=true;shadowPose=yaw;shadowRail=travel;shadowSpin=spin;lastPhase=phase
 }
 main.intensity=1.74-1.08*e.dim+.415*e.red;rim.intensity=1.61+.63*e.dim+1.942*e.red;
 main.color.copy(warmColor).lerp(redLight,e.red);rim.color.copy(coolColor).lerp(scarlet,e.red);
 scene.environmentIntensity=.68-.294*e.dim+.068*e.red;
 veil.style.opacity=String(1-e.dim);
 crimsonSky.style.opacity=String(e.red);
 if(e.red>.001)crimsonSky.style.transform='scale(1.044) translate('+(.944*sin(time*.065))+'%,'+(.754*cos(time*.041))+'%)';
 document.body.classList.toggle('nightfall',e.light>.21);
 const phaseName=e.name;
 if($('#phase').textContent!==phaseName)$('#phase').textContent=phaseName;
 document.body.classList.toggle('totality',phase>=1);

 renderer.render(scene,camera)
}
function xy(){let v=key.localToWorld(new T.Vector3()).project(camera);return [w*(v.x+1)/2,h*(1-v.y)/2]}



import {songs,movement} from './music.js';
const music=movement(),dialog=$('#book'),seek=$('#seek'),hint=$('#label'),veil=$('#veil');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let destYaw=0,destPitch=.323,destZoom=1,destSpin=0,turn=0,cruise=0,slide=false,highlight=0,showHint=true;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const aria=(el,title)=>{el.title=title;el.setAttribute('aria-label',title)};
function progress(){
 const duration=songs[music.index].seconds,t=music.pos(),f=t/duration;
 if(!slide)seek.value=f<1?Math.min(999,Math.round(f*1000)):1000;
 const now=slide?seek.value/1000*duration:t;
 $('#elapsed').textContent=clock(now>=duration?Math.round(duration):now);
 seek.setAttribute('aria-valuetext',clock(now)+' / '+clock(Math.round(duration)));
 seek.style.setProperty('--v',seek.value/10+'%');
}
function ui(){
 document.body.classList.toggle('playing',music.active);aria($('#play'),music.active?'暂停':music.pos()>=songs[music.index].seconds?'重新演奏':'播放');
 const id=music.index,track=songs[id];
 $('#name').textContent=track.name;$('#num').textContent='0'+(id+1);$('#length').textContent=clock(Math.round(track.seconds));
 $('#pieces').querySelectorAll('button').forEach((bt,j)=>bt.classList.toggle('here',j===id));
  $('#tempo').textContent=track.bpm+' BPM';progress();refresh()
}
function toggle(){music.toggle();previousClock=music.clock||0;ui()}
function change(dir){
 guide.cancel();
 destSpin=(Math.round(spin/TAU)+(dir<0?-1:1))*TAU;showHint=false;music.change(dir);previousClock=music.clock||0;ui()
}
function reset(){guide.cancel();inspect(false);destYaw=Math.round(yaw/TAU)*TAU;destPitch=.323;destZoom=1;turn=0;showHint=true;refresh()}
function illuminate(){guide.call();refresh()}
$('#watch').onclick=illuminate;
$('#detail').onclick=()=>inspect(!focus);
$('#play').onclick=toggle;
$('#next').onclick=()=>change(1);$('#prev').onclick=()=>change(-1);$('#reset').onclick=reset;
hint.onclick=()=>change(1);
$('#volume').onclick=()=>{let muted=music.mute();document.body.classList.toggle('quiet',muted);aria($('#volume'),muted?'恢复声音':'静音')};
$('#screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){$('#screen').hidden=true}};
if(!document.fullscreenEnabled)$('#screen').style.display='none';
document.addEventListener('fullscreenchange',()=>aria($('#screen'),document.fullscreenElement?'退出全屏':'全屏'));
$('#about').onclick=()=>dialog.showModal();$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
songs.forEach((s,i)=>{
 const bt=document.createElement('button');bt.innerHTML='<i>'+['I','II','III','IV','V','VI','VII','VIII'][i]+'</i>'+s.name+'<span>'+clock(Math.round(s.seconds))+'</span><em>'+s.bpm+' BPM</em>';
 bt.onclick=()=>{dialog.close();change(i-music.index)};$('#pieces').append(bt);
});
seek.oninput=()=>{slide=true;progress();refresh()};
seek.onchange=()=>{slide=false;music.seek(+seek.value/1000);ui()};
seek.onpointercancel=()=>{slide=false;progress();refresh()};
addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target===seek&&["Space","ArrowLeft","ArrowRight"].includes(e.code))return;
 if(e.code==='Space'&&e.target instanceof HTMLButtonElement)return;
 const action={KeyL:illuminate,KeyK:()=>inspect(!focus),Escape:()=>inspect(false),Space:toggle,ArrowLeft:()=>change(-1),ArrowRight:()=>change(1),KeyR:reset,KeyM:()=>$('#volume').click(),KeyF:()=>$('#screen').click()}[e.code];
 if(action){e.preventDefault();if(!e.repeat)action()}
});
const pointers=new Map(),ray=new T.Raycaster(),mouse=new T.Vector2();
let mode='',sx=0,sy=0,x0=0,y0=0,moved=false,span=0,firstZoom=1,downSpin=0,lastMove=0;
function project(v){v.project(camera);return [w*(v.x+1)/2,h*(1-v.y)/2]}
function radius(){return h/(.48*camera.position.distanceTo(key.localToWorld(new T.Vector3())))}
function onKey(x,y){
 let [kx,ky]=xy(),r=radius();
 const ahead=key.localToWorld(new T.Vector3());
 if(ahead.z<-.12&&Math.abs(ahead.x)<3.78)return false;
 return ((x-kx)/Math.max(26,.785*r))**2+((y-ky)/Math.max(26,.784*r))**2<1
}
function onObject(x,y){
 mouse.set(x/w*2-1,1-y/h*2);ray.setFromCamera(mouse,camera);
 return ray.intersectObject(root,true).some(r=>r.object.isMesh)
}
function gap(){let [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 const {clientX:x,clientY:y}=e;guide.track(x,y);
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[x,y]);turn=0;
 if(pointers.size>=2){guide.release();if(focus)inspect(false);if(mode==='key')destSpin=Math.round(downSpin/TAU)*TAU;mode='pinch';firstZoom=destZoom;span=Math.max(1,gap());moved=true;return}
 sx=x0=x;sy=y0=y;mode=onKey(x,y)?'key':(!focus&&guide.canDrag(x,y)?'lamp':'orbit');moved=false;lastMove=performance.now();downSpin=spin;
 if(mode==='key'){music.load();showHint=false;destSpin=spin}
 canvas.style.cursor='grabbing';refresh()
};
canvas.onpointermove=e=>{
 const {clientX:x,clientY:y}=e;guide.track(x,y);
 if(!pointers.has(e.pointerId)){
   const hot=onKey(x,y);canvas.style.cursor=hot||guide.canDrag(x,y)?'pointer':'grab';if(hot!==!!highlight){highlight=+hot;refresh()}return
 }
 pointers.set(e.pointerId,[x,y]);const now=performance.now();
 if(mode==='pinch'){if(pointers.size>=2)destZoom=clamp(firstZoom*span/Math.max(1,gap()),.58,1.48);refresh();return}
 if(Math.hypot(x-sx,y-sy)>5)moved=true;
 if(moved){
  if(mode==='key')destSpin=downSpin+clamp((y-sy+.27*(x-sx))/Math.max(52,.92*radius()),-1,1)*PI*.77;
  if(mode==='lamp')guide.hold(x,y);
  if(mode==='orbit'){
   if(focus)inspect(false);
   const f=3.723/Math.min(w,h);
   destYaw+=(x-x0)*f;destPitch=clamp(destPitch+(y-y0)*f*.63,.058,.914);
   turn=clamp((x-x0)*f*1000/Math.max(13,now-lastMove),-2.1,2.1)
  }
 }
 x0=x;y0=y;lastMove=now;refresh()
};
function release(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);if(pointers.size)return;
 const ok=e.type==='pointerup';
 if(mode==='key'){
   if(ok)change((e.clientY-sy+.27*(e.clientX-sx))< -9?-1:1);else destSpin=Math.round(downSpin/TAU)*TAU;
 }else if(mode==='lamp'){guide.release();if(ok&&!moved)illuminate()}else if(mode==='orbit'&&ok&&!moved&&onObject(sx,sy))toggle();
 if(performance.now()-lastMove>90||motion.matches)turn=0;
 mode='';canvas.style.cursor='grab';highlight=0;refresh()
}
canvas.onpointerleave=()=>guide.track(null);
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
canvas.onwheel=e=>{e.preventDefault();if(focus)inspect(false);destZoom=clamp(destZoom*expFactor(e.deltaY*(e.deltaMode===1?15:1)*.00104),.58,1.48);refresh()};
const expFactor=Math.exp;
function label(){
 let [x,y]=xy(),r=radius(),px=x+r*.57,py=y-r*.584-34;
 const below=small||px+150>w-15;
 hint.classList.toggle('below',below);
 if(below){px=x-(small?90:h<581?86:126);py=y+r*(small?1.38:.795)+5}
 const hide=macro>.002||focus||!showHint||Math.abs(sin(yaw*.5))>.099||zoom<.83||pitch>.49||px<3||py<15||px+(below?(small||h<581?90:142):143)>w-4||y>h;
 hint.classList.toggle('vanish',hide);hint.tabIndex=hide?-1:0;hint.setAttribute('aria-hidden',String(hide));
 if(!hide)hint.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0)'
}

let last=performance.now(),prevUI=0,previousClock=0,shouldRender=false,initial=true;
function refresh(){
 if(!shouldRender){shouldRender=true;requestAnimationFrame(frame)}
}
function frame(now){
 shouldRender=false;
 const dt=Math.max(.001,Math.min(.268,(now-last)/1000));last=now;
 simStep=dt;
 const relax=k=>1-Math.exp(-dt*k),motionTime=motion.matches?0:dt;
 if(!mode){destYaw+=turn*(1-Math.exp(-dt*6.51))/6.51;turn*=Math.exp(-dt*6.51)}
 yaw+=(destYaw-yaw)*relax(14);pitch+=(destPitch-pitch)*relax(14);zoom+=(destZoom-zoom)*relax(11);
 if(mode==='key'||motion.matches){
  spinVelocity=0;spin=mode==='key'?spin+(destSpin-spin)*relax(22):destSpin
 }else{
  // Damped spring with an exact update even on a slow frame.
  const a=ABYSS?6.8:7.63,b=ABYSS?6.23:8.31,err=spin-destSpin;
  const slope=(spinVelocity+a*err)/b;
  const k=Math.exp(-dt*a),sn=sin(dt*b),cs=cos(dt*b);
  const displacement=k*(err*cs+slope*sn);
  spinVelocity=k*b*(slope*cs-err*sn)-a*displacement;spin=destSpin+displacement;
 }
 macro+=((focus?1:0)-macro)*(motion.matches?1:relax(6.4));
 if(Math.abs(macro-(focus?1:0))<.001)macro=focus?1:0;
 time+=motionTime;
 if(music.finish())ui();
 const moving=music.active;
 cruise+=((moving?1:0)-cruise)*relax(moving?2.01:5.414);
 const pace=songs[music.index].bpm/60;let clockNow=music.clock||0;
 const step=moving?Math.max(0,clockNow-previousClock):dt;
 previousClock=clockNow;travel+=step*pace*cruise;
 const power=music.energy;
 light.emissiveIntensity=1.665+power*.752;

show();label();if(now-prevUI>94){prevUI=now;progress()}
 if(initial){initial=false;window.ready=true}
 const settling=Math.abs(macro-(focus?1:0))+Math.abs(yaw-destYaw)+Math.abs(pitch-destPitch)+Math.abs(zoom-destZoom)+Math.abs(spin-destSpin)+Math.abs(spinVelocity)*.05+Math.abs(turn)+cruise;
 if(moving||settling>.001||guide.live())refresh();
 else if(!motion.matches&&(!testing||music.pos()>.923*songs[music.index].seconds))setTimeout(refresh,42)
}
addEventListener('resize',refresh);
if(testing){
 window.proof=()=>({edition:'iris',lamp:guide.data.torch,eye:guide.data.star,deflect:guide.data.banish,temple:guide.data.temple,limbs:guide.data.limbs,retreat:guide.data.retracted,phase:sky.phase(),detail:sky.detail(),bpm:songs[music.index].bpm,key:xy(),macro,focus,yaw,pitch,zoom,travel,time,spin,index:music.index,state:music.state,sec:music.pos(),active:music.active,gain:music.volume,...renderer.info.render});
 window.atScore=(at,index=0,y=0,p=.323,z=1)=>{
   simStep=.016;const song=songs[index];travel=at*song.bpm/60;time=at;
   destYaw=yaw=y;destPitch=pitch=p;destZoom=zoom=z;turn=0;
   const energy=song.events.reduce((v,e)=>v+(e.t<=at?e.v*Math.exp((e.t-at)*6):0),0);
   light.emissiveIntensity=1.665+energy*.752;
   show({at,index,energy});label();
   seek.value=Math.round(1000*at/song.seconds);seek.style.setProperty('--v',seek.value/10+'%');
   document.body.classList.toggle('playing',at>0&&at<song.seconds);$('#elapsed').textContent=clock(at);
   return sky.detail()
 };
 window.pose=(y,p,z,beat=travel)=>{travel=beat;destYaw=yaw=y;destPitch=pitch=p;destZoom=zoom=z;turn=0;show();label()};
}
ui();

