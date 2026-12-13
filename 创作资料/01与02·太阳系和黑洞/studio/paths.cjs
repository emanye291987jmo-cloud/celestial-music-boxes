const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const raw=fs.readFileSync('notation.js','utf8');
const src=raw.slice(raw.indexOf('const sat='),raw.indexOf('// Reliefs'))+raw.slice(raw.indexOf('function phrases'),raw.indexOf('function filings'));
const {path,phrases}=new Function('T','const {PI,sin,cos}=Math,TAU=2*PI;'+src+';return {phrases,path}')(T);
const {songs}=new Function(fs.readFileSync('music.js','utf8').replaceAll('export ','')+';return {songs}')();
for (const s of songs){
 const items=phrases(s);
 let max=0;
 for(let i=0;i<s.seconds;i+=.003)max=Math.max(max,items.filter(e=>e.t<i&&i-e.t<e.life).length);
 assert(74*max<=2048);
 for(let e of items){
   assert(s.events.some(a=>a.lead>0&&a.n===e.n&&a.t===e.t));
   assert(e.t+e.life<=s.seconds+.0001);
   const pos=new T.Vector3(),orig=e.offset.clone();orig.y-=4.392;
   for(let i=0;i<=180;i++){
     path(e,orig,i/180,pos);
     assert(Number.isFinite(pos.length()));
     if(i===0)assert(orig.distanceTo(pos)<.001);
     if(i===95)assert(Math.hypot(pos.x,pos.y)>1.53);
     if(i===180)assert(Math.hypot(pos.x,pos.y)<.662)
   }
 }
 console.log(s.name,items.length,'melody attacks. peak',max,'simultaneous notes, all reached inner radius')
}
