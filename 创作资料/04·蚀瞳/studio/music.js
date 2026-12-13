// A score is written in eighth notes. Each line is one bar: voicing / striking pattern / cantabile.
const pitches={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pitch=s=>12*(Number(s.at(-1))+1)+pitches[s[0]]+(s.includes('#')?1:s.includes('b')?-1:0);
const midi=s=>s.split(' ').map(pitch);
function score(name,bpm,meter,rows,pattern){
 let events=[],beat=0;
 rows.forEach(([chord,melody,pat=pattern],bar)=>{
  const notes=midi(chord),light=.89+.118*Math.sin(Math.PI*bar/rows.length);
  [...pat].forEach((a,i)=>{if(a==='-')return;let k=+a;
   events.push([beat+i+.015,notes[k],(k===0?.519:.337)*light])});
  let pos=0;
  for(let s of melody.split(' ')){
   let [names,len]=s.split('/');if(names!=='-')names.split('+').forEach((p,j)=>events.push([beat+pos+j*.043,pitch(p),(j?.62:.819)*light*(pos===0?1.08:1),j===0?Number(len||1):0]));
   pos+=+(len||1)
  }
  if(pos!==meter||pat.length!==meter)throw Error(name+' / '+(bar+1)+' / '+pos+' beats');
  beat+=meter
 });
 const unit=30/bpm;
 const strikes=events.map(([t,n,v,lead=0],i)=>({t:t*unit,n,lead,v:v*(1+.04*sin(i*6.83))})).sort((a,b)=>a.t-b.t);
 return {name,bpm,seconds:beat*unit,events:strikes,melody:strikes.filter(e=>e.lead)}
}
const {sin,cos,exp,PI}=Math;
export const songs=[
 // Six eighths per bar, 24 bars at 72 bpm. At bar nineteen the tines fall silent.
 score('祂醒来之前',72,6,[
 ['D4 A4 E5','A5/3 E5 F5 A5','0-12--'],
 ['Bb3 F4 D5','D6/2 C6 A5/2 F5'],
 ['C4 G4 E5','G5/3 E5 D5 C5','01-2-1'],
 ['D4 A4 F5','D5/4 - A5','0-1-2-'],
 ['G3 D4 Bb4','Bb5/2 A5 G5/2 D5'],
 ['A3 E4 C#5','E5/3 C#5 E5 A5','01-21-'],
 ['Bb3 D4 F4','F5/2 A5 D6 C6 A5'],
 ['A3 E4 G4','E5/4 -/2','0-1-2-'],
 ['D4 A4 F5','A5/3 E5 F5 A5'],
 ['Bb3 F4 D5','D6/2 C6 A5 G5 F5'],
 ['G3 D4 Bb4','Bb5/3 D6 Bb5 A5'],
 ['Eb4 G4 Bb4','G5/2 F5 Eb5/3','0-121-'],
 ['A3 E4 Bb4','E5/2 Bb5 A5/2 E5','0-121-'],
 ['D4 Ab4 C5','Ab5/3 G5/2 Eb5'],
 ['Bb3 F4 E5','D5/2 E5 F5 Bb5 E6'],
 ['A3 E4 C#5','C#6/4 -/2','0-1-2-'],
 ['Eb4 A4 D5','D6/3 A5/2 Eb5','0-12--'],
 ['D4 Ab4 E5','E5/2 D5/2 D6/2','0-1---'],
 ...Array.from({length:6},()=>['D3 A3 D4','-/6','------'])
 ],'012-1-'),
 // The lamplighter. A six-eighth rocking motion, a minor middle section, then a solitary high D.
 score('守灯人',72,6,[
 ['D4 A4 F#5','A5/3 F#5 E5 D5','01-21-'],
 ['G3 D4 B4','B4/2 D5 E5/2 G5'],
 ['B3 F#4 D5','F#5/3 A5/2 D6','0-121-'],
 ['A3 E4 C#5','C#6/3 B5 A5/2','01-2--'],
 ['G3 D4 B4','B5/2 A5 G5/2 F#5'],
 ['D4 A4 F#5','E5 F#5 A5 D5/3','0-121-'],
 ['E3 B3 G4','B4/2 E5 F#5 G5 B5'],
 ['A3 E4 C#5','A5/4 -/2','01-2-1'],
 ['B3 F#4 D5','D6/2 C#6 B5/2 F#5'],
 ['F#3 C#4 A4','A5/2 F#5 E5/2 C#5','012-1-'],
 ['G3 D4 B4','D5/3 G5 A5 D6'],
 ['E3 B3 G4','E6/2 D6 B5/3','01-21-'],
 ['G3 D4 B4','B5/3 A5 G5 E5','0-12--'],
 ['A3 E4 C#5','C#5/2 E5 A5/3','0-1-2-'],
 ['D4 A4 F#5','F#5/2 E5 D5/3','01-2--'],
 ['D3 A3 D4','A4/3 -/2 D6','0-1-2-']
 ],'012-1-'),
 score('铃儿响叮当',132,8,[
 ['C4 G4 E5','E5/2 E5/2 E5/4'],
 ['C4 G4 E5','E5/2 E5/2 E5/4','0-1-21-1'],
 ['C4 G4 C5','E5/2 G5/2 C5/3 D5'],
 ['C4 G4 B4','E5/6 -/2','0-1-21--'],
 ['F3 C4 A4','F5/2 F5/2 F5/3 F5'],
 ['C4 G4 C5','F5/2 E5/2 E5/2 E5/2'],
 ['D4 A4 F#5','E5/2 D5/2 D5/2 E5/2','0-1-2-1-'],
 ['G3 D4 F4','D5/4 G5/4','0-12-1-2'],
 ['C4 G4 E5','E5/2 E5/2 E5/4'],
 ['C4 G4 E5','E5/2 E5/2 E5/4','0-1-21-1'],
 ['C4 G4 C5','E5/2 G5/2 C5/3 D5'],
 ['C4 G4 B4','E5/6 -/2','0-1-21--'],
 ['F3 C4 A4','F5/2 F5/2 F5/3 F5'],
 ['C4 G4 C5','F5/2 E5/2 E5/2 E5 E5'],
 ['G3 D4 F4','G5/2 G5/2 F5/2 D5/2','0-1-2-1-'],
 ['C4 G4 E5','C5+C6/6 -/2','0-12----']
 ],'0-121-2-'),
 score('小星星',66,8,[
 ['D4 A4 F#5','D5/2 D5/2 A5/2 A5/2'],
 ['G3 D4 B4','B5/2 B5/2 A5/4','0-12-1--'],
 ['G3 D4 B4','G5/2 G5/2 F#5/2 F#5/2','0-12-1--'],
 ['A3 E4 C#5','E5/2 E5/2 D5/4','0-1-1---'],
 ['D4 A4 D5','A5/2 A5/2 G5/2 G5/2'],
 ['A3 E4 C#5','F#5/2 F#5/2 E5/4'],
 ['D4 A4 D5','A5/2 A5/2 G5/2 G5/2','0-12-1--'],
 ['A3 E4 G4','F#5/2 F#5/2 E5/4','0-1-2---'],
 ['D4 A4 F#5','D5/2 D5/2 A5/2 A5/2'],
 ['G3 D4 B4','B5/2 B5/2 A5/4','0-12-1--'],
 ['G3 D4 B4','G5/2 G5/2 F#5/2 F#5/2','0-12-1--'],
 ['D4 A4 F#5','E5/2 E5/2 D5+D6/4','-1-10-2-']
 ],'0-1-2-1-'),
 score('欢乐颂',112,8,[
 ['D4 A4 D5','F#5/2 F#5/2 G5/2 A5/2'],
 ['A3 E4 C#5','A5/2 G5/2 F#5/2 E5/2'],
 ['D4 A4 F#5','D5/2 D5/2 E5/2 F#5/2'],
 ['A3 E4 C#5','F#5/3 E5 E5/4','0-121---'],
 ['D4 A4 D5','F#5/2 F#5/2 G5/2 A5/2'],
 ['A3 E4 C#5','A5/2 G5/2 F#5/2 E5/2'],
 ['D4 A4 F#5','D5/2 D5/2 E5/2 F#5/2'],
 ['D4 A4 F#5','E5/3 D5 D5/4','-1-10---'],
 ['A3 E4 G4','E5/2 E5/2 F#5/2 D5/2'],
 ['D4 A4 D5','E5/2 F#5 G5 F#5/2 D5/2'],
 ['G3 D4 B4','E5/2 F#5 G5 F#5/2 E5/2'],
 ['A3 E4 C#5','D5/2 E5/2 A4/4','0-1-21--'],
 ['D4 A4 D5','F#5/2 F#5/2 G5/2 A5/2'],
 ['A3 E4 C#5','A5/2 G5/2 F#5/2 E5/2'],
 ['D4 A4 F#5','D5/2 D5/2 E5/2 F#5/2'],
 ['D4 A4 F#5','E5/3 D5 D5+D6/4','-1-10-2-']
 ],'0-121-2-'),
 score('银河始发站',96,6,[
 ['D4 A4 F#5','A5/2 F#5 E5 F#5 A5','0-1-1-'],
 ['C#4 A4 E5','C#6/3 A5/2 E5'],
 ['B3 F#4 D5','B5/2 A5 F#5 D5 E5'],
 ['A3 E4 C#5','A5/4 - F#5','0-12--'],
 ['G3 D4 B4','G5/2 F#5 D5/2 B4'],
 ['F#3 D4 A4','A4 D5 F#5 A5/2 F#5'],
 ['E3 B3 G4','E5/2 B4 G5 F#5 E5','01-212'],
 ['A3 E4 G4','C#5/3 E5/2 F#5'],
 ['D4 A4 F#5','A5/2 F#5 E5 F#5 A5','0-1-1-'],
 ['F#3 C#4 A#4','C#6/3 A#5/2 F#5'],
 ['B3 F#4 D5','D6/2 C#6 B5/2 A5'],
 ['D4 A4 F#5','F#5/3 - E5 F#5','0-12--'],
 ['G3 D4 B4','G5/2 B5 A5/2 G5'],
 ['D4 A4 D5','F#5/3 D5/2 A4'],
 ['A3 E4 G4','E5/2 F#5 E5/2 C#5','0-121-'],
 ['D4 A4 F#5','D5/4 -/2','01-2--']
 ],'0-121-'),
 score('白鸟停靠站',56,8,[
 ['B3 F#4 D5','-/2 D5 E5 F#5/3 A5','012-1---'],
 ['G3 D4 B4','B5/3 A5 F#5/2 D5/2'],
 ['D4 A4 F#5','E5/2 - D5 A5/2 F#5/2'],
 ['A3 E4 C#5','E5/5 - B4 C#5','0-12-1--'],
 ['B3 F#4 D5','D5/2 A4/2 F#5/3 E5'],
 ['G3 D4 B4','D5/2 G5/2 B5/2 D6/2','0-1-21--'],
 ['E3 B3 G4','C#6 B5 A5/2 G5/3 F#5'],
 ['F#3 C#4 A#4','F#5/5 - C#5 E5','012-1---'],
 ['B3 F#4 D5','F#5/2 - A5 D6/3 E6'],
 ['G3 D4 B4','F#6/3 E6 D6/2 B5/2','01-2-1--'],
 ['D4 A4 D5','A5/2 F#5/2 E5 F#5 A5/2'],
 ['A3 E4 C#5','C#6/4 B5/2 A5/2','012-1---'],
 ['G3 D4 B4','G5/2 - D5 B4/2 D5/2'],
 ['E3 B3 G4','E5/2 F#5/2 G5/2 B5/2'],
 ['F#3 C#4 A#4','A#5/3 F#5 C#5/2 E5/2'],
 ['B3 F#4 D5','D5+B4/6 -/2','01-2----']
 ],'0-12-1--'),
 score('南十字星',87,6,[
 ['F3 C4 A4','C5 F5 A5 C6/2 A5'],
 ['C4 G4 E5','G5/2 E5 C5/3'],
 ['D4 A4 F5','D5 F5 A5 D6/2 C6'],
 ['A3 E4 C5','A5/3 - G5 A5'],
 ['Bb3 F4 D5','Bb5/2 G5 F5 D5 E5'],
 ['F3 C4 A4','F5/3 C5/2 A4'],
 ['G3 D4 Bb4','Bb4 D5 F5 A5 G5 D5'],
 ['C4 G4 Bb4','E5/3 - C5 E5','01-2--'],
 ['F3 C4 A4','F5 A5 C6 F6/2 E6'],
 ['A3 E4 C#5','E6/2 D6 C#6 A5 E5'],
 ['D4 A4 F5','F5 A5 D6 E6/2 D6'],
 ['C4 G4 E5','C6/3 G5/3','0-121-'],
 ['Bb3 F4 D5','F5 Bb5 D6 C6/2 Bb5'],
 ['F3 C4 A4','A5/3 - F5 A5'],
 ['C4 G4 Bb4','G5/2 C5 E5/2 G5'],
 ['F3 C4 A4','F5+A4/4 -/2','01-2--']
 ],'012-1-')
];
// Modal synthesis of struck tines. High partials lose energy faster than the fundamental.
function tine(ctx,n){
 const rate=ctx.sampleRate,f=440*2**((n-69)/12),decay=.493*(660/f)**.372,ns=Math.floor(rate*Math.min(4.2,decay*7.5));
 const buf=ctx.createBuffer(1,ns,rate),out=buf.getChannelData(0);
 const modes=[[1,.893,1],[1.0026,.184,.807],[2.003,.171,.439],[2.999,.064,.331],[5.416,.139,.146],[9.172,.053,.069],[13.93,.035,.038]];
 for(let [q,v,k] of modes){
   const omega=2*PI*q*f/rate;if(omega>PI*.91)continue;
   const cs=cos(omega),sn=sin(omega),fall=exp(-1/(rate*decay*k));
   let x=0,y=v;
   for(let j=0;j<Math.min(ns,rate*decay*k*8);j++){let b=(x*cs+y*sn)*fall;y=(y*cs-x*sn)*fall;out[j]+=x=b}
 }
 let low=0;
 for(let i=0;i<ns;i++){
   low+=.424*(Math.random()*2-1-low);
   out[i]=(out[i]+low*.173*exp(-i/rate*182))*Math.min(1,i/(rate*.0021))*Math.min(1,(ns-i)/430)*.264*Math.min(1.17,(730/f)**.31)
 }
 return buf
}
// The low register continues below the bells. Its transport is shared with the visuals.
function undertow(ctx,duration){
 const r=Math.min(16000,ctx.sampleRate),begin=.452*duration,N=Math.ceil((duration-begin)*r);
 const b=ctx.createBuffer(1,N,r),data=b.getChannelData(0);
 const tau=2*PI;let noise=0,low=0,seed=78521;
 const ease=x=>Math.max(0,Math.min(1,x));
 for(let i=0;i<N;i++){
  const t=i/r,q=(t+begin)*60/duration;
  const rise=ease((q-27.12)/15),sink=ease((q-44.6)/2.4),turn=ease((q-47.81)/1.07)*ease((55.85-q)/1.12);
  seed=(1664525*seed+1013904223)>>>0;noise+=.049*(seed/2147483648-1-noise);low+=.0034*(noise-low);
  const swell=.72+.19*sin(t*1.53)+.09*sin(t*3.74);
  const drone=sin(tau*73.416*t+.54*sin(t*.511))+.42*sin(tau*109.99*t)+.36*sin(tau*147.07*t);
  const rumble=sin(tau*48.995*t+.98*sin(t*1.61))+.58*sin(tau*74.28*t)+.238*sin(tau*97.87*t);
  let sound=.032*rise*swell*drone+(.38*low+.023*noise+.072*swell*rumble)*sink;
  const tooth=(Math.max(0,q-47.8)*6.41)%1;
  sound+=turn*(.189*noise+.57*low+.305*exp(-tooth*9.6)*(noise+.18*sin(1042*t)+.069*sin(1903*t)));
  for(const hit of [45.07,48.34,51.42,54.88,58.32]){
    const dt=(q-hit)*duration/60;if(dt<0||dt>3)continue;
    sound+=.081*(sin(393*dt+4*(1-exp(-dt*34)))+.32*sin(753*dt)+.15*sin(2164*dt))*exp(-dt*2.296)*ease(dt*83)
  }
  data[i]=sound*ease((duration-begin-t)/1.58)
 }
 return {b,begin}
}
export function movement(){
 let ac,master,space,session,click,timer,base=0,paused=0,index=0,active=false,pulse=0,muted=false;
 const samples=new Map();
 function bus(){
  if(session){let old=session;old.gain.setTargetAtTime(0,ac.currentTime,.035);setTimeout(()=>old.disconnect(),320)}
  session=ac.createGain();session.connect(master);session.connect(space)
 }
 function load(){
  if(ac){if(ac.state!=='running')ac.resume();return}
  ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ac.resume();
  let out=ac.createDynamicsCompressor();out.threshold.value=-13;out.knee.value=10;out.ratio.value=3;out.attack.value=.003;out.release.value=.2;out.connect(ac.destination);
  master=ac.createGain();master.gain.value=muted?0:.739;master.connect(out);
  let r=ac.sampleRate;
  let ir=ac.createBuffer(2,Math.floor(r*2.53),r);
  for(let k=0;k<2;k++){
   let data=ir.getChannelData(k),lp=0;
   for(let i=0;i<data.length;i++){
    let t=i/r;lp+=.276*((Math.random()*2-1)-lp);
    data[i]=lp*exp(-t*2.35)*Math.min(1,Math.max(0,(t-.027)*42))
   }
  }
  let reverb=ac.createConvolver();reverb.buffer=ir;reverb.connect(master);
  space=ac.createGain();space.gain.value=.264;space.connect(reverb);
  click=ac.createBuffer(1,Math.floor(r*.07),r);let arr=click.getChannelData(0);
  for(let j=0;j<arr.length;j++){let t=j/r;arr[j]=((Math.random()-.5)*.72+sin(2647*t)*.34+sin(9204*t)*.35)*exp(-t*111)}
  bus();timer=setInterval(schedule,117)
 }
 function strike(buf,at,amount,pan,target=session,speed=1){
  const source=ac.createBufferSource(),gain=ac.createGain(),balance=ac.createStereoPanner();
  source.buffer=buf;source.playbackRate.value=speed;gain.gain.value=amount;balance.pan.value=pan;
  source.connect(gain);gain.connect(balance);balance.connect(target);source.start(at);
  source.onended=()=>{source.disconnect();balance.disconnect();gain.disconnect()}
 }
 function wind(full){
   const heavy=typeof ABYSS!=='undefined'&&ABYSS;
   const times=full?(heavy?[0,.044,.09,.146,.208]:[0,.021,.044,.071,.102,.143,.198]):[0,.038];
   times.forEach((offset,j)=>strike(click,ac.currentTime+offset,(heavy?.144:.115)-j*.008,.37,master,(heavy?.659:.968)+.092*(j%3)));
   if(full)strike(click,ac.currentTime+.246,heavy?.121:.078,.36,master,heavy?.514:1.291)
 }
 let cursor=0,sub=null;
 function deep(song,from,origin){
  if(!sub||sub.song!==song)sub={song,...undertow(ac,song.seconds)};
  const src=ac.createBufferSource();src.buffer=sub.b;src.connect(session);
  src.start(origin+Math.max(from,sub.begin),Math.max(0,from-sub.begin));
  src.onended=()=>src.disconnect()
 }
 function schedule(){
   if(!active)return;
   const s=songs[index],now=ac.currentTime;
   while(cursor<s.events.length){
    const {t,n,v}=s.events[cursor],at=base+t;
    if(at>now+1.46)break;
    if(at>=now-.07){
      if(!samples.has(n))samples.set(n,tine(ac,n));
      strike(samples.get(n),Math.max(now,at),v*Math.max(index===0?0:.37,Math.min(1,(.752-t/s.seconds)*22)),Math.max(-.44,Math.min(.44,(n-72)*.021)));
    }
    cursor++
   }
 }
 function pos(){return active?Math.max(0,Math.min(songs[index].seconds,ac.currentTime-base)):paused}
 function finish(){
   if(!active||pos()<songs[index].seconds)return false;
   // Keep the last tine and convolver connected until the next gesture.
   paused=songs[index].seconds;active=false;return true
 }
 function play(from=paused,full=false){
   if(from>=songs[index].seconds)from=0;
   load();bus();
   if(!sub||sub.song!==songs[index])sub={song:songs[index],...undertow(ac,songs[index].seconds)};
   wind(full);base=ac.currentTime+(full?.272:.106)-from;
   cursor=songs[index].events.findIndex(e=>e.t>=from-.012);
   if(cursor<0)cursor=songs[index].events.length;
   deep(songs[index],from,base);active=true;schedule()
 }
 function toggle(){
  if(active){paused=pos();active=false;bus()}
  else play()
 }
 function change(d){index=(index+d+songs.length)%songs.length;paused=0;play(0,true)}
 function mute(){muted=!muted;if(ac)master.gain.setTargetAtTime(muted?0:.739,ac.currentTime,.031);return muted}
 function seek(t){paused=Math.min(1,Math.max(0,t))*songs[index].seconds;if(t>=1){if(active)bus();active=false}else if(active)play(paused)}
 return {toggle,change,mute,seek,load,pos,finish,get active(){return active},get index(){return index},get volume(){return muted?0:1},
 get energy(){if(!active)return 0;let n=pos(),a=0;for(let e of songs[index].events){let age=n-e.t;if(age<0)break;if(age<.7)a+=e.v*exp(-age*6)}return a},
 get state(){return ac?.state},get clock(){return ac?.currentTime}}
}
