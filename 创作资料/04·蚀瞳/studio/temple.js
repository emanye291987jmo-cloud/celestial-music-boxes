import * as T from 'three';
import {PI,TAU,cos,sin,rand,range,material,texture,group,node,box,cyl,ball,rod,circle,star,polar,pack,halo,relief,lathe} from './model.js';
import {sign} from './seals.js';
import {smooth} from './depths.js';

const basalt=material(0x192322,.451,.532);
const verdant=material(0x30504a,.41,.374);
const edge=material(0xb28355,.69,.31);
const bronze=material(0x65402a,.674,.411);
const pit=material(0x040406,.279,.59);
const magma=material(0x6e0505,.42,.25,{emissive:0xff240c,emissiveIntensity:1.32});
const windows=material(0x861107,.23,.31,{emissive:0xfc2709,emissiveIntensity:.94});

function stairs(p,x,z,n,wide,depth,rise,angle){
 const joint=group(p,x,0,z);joint.rotation.y=angle;
 for(let i=0;i<n;i++){
   const step=i*depth;
   box(joint,i%2?basalt:verdant,wide,.082,depth+.022,0,i*rise,-step);
   box(joint,i%4?bronze:edge,wide,.009,.013,0,i*rise+.039,-step+depth*.5)
 }
}
// The flanking pylons have different inclinations. The lintel, doors and seals have real relief.
function portal(p,x,z,k,light){
 const o=group(p,x,.011,z);o.scale.setScalar(k);
 box(o,basalt,1.022,1.14,.594,0,.527,0);
 box(o,bronze,.795,.941,.041,0,.487,.306);
 box(o,pit,.707,.922,.041,0,.477,.334);
 for(let j=0;j<4;j++){
   const w=.352-j*.036,y=.993-j*.032;
   box(o,j%2?verdant:bronze,2*w,.043,.059,0,y,.368);
   for(let d of [-1,1])box(o,j%2?verdant:edge,.029,y,.055,d*w,y*.5,.362+j*.002)
 }
 for(let d of [-1,1]){
   const side=group(o,d*.535,.034,.113);
   side.rotation.z=d*.081;
   for(let j=0;j<6;j++){
     const w=.295-j*.015;
     box(side,j%2?basalt:verdant,w,.171,.636,0,.175*j+.087,0);
     box(side,bronze,w+.022,.019,.663,0,.175*j+.017,0);
     sign(group(side,0,.175*j+.113,.326),light,4+j,.706)
   }
   box(side,edge,.285,.044,.704,0,1.083,0);
   const door=group(o,.122*d,.462,.383);
   box(door,basalt,.212,.812,.042);
   for(let j=0;j<3;j++){
     const rib=box(door,bronze,.017,.22,.018,0,-.191+j*.212,.031);
     rib.rotation.z=-d*.768
   }
   box(o,light,.014,.786,.016,d*.017,.45,.4);
 }
 for(let j=0;j<3;j++){
   box(o,j%2?edge:verdant,1.23+j*.082,.057,.913+j*.037,0,1.104+j*.052,.031)
 }
 star(o,edge,.191,0,.791,.411,8,.421);
 circle(o,bronze,.137,.022,.791,0,.435,true,30);
 star(o,light,.103,0,.791,.452,4,.32);
 for(const d of [-1,1]){
   box(o,edge,.033,.712,.037,d*.176,.577,-.318);
   box(o,bronze,.702,.081,.064,0,.904,-.315)
 }
}
function needle(root,x,z,h,lean,azimuth,lit){
 const p=group(root,x,-.05,z);p.rotation.z=lean;p.rotation.y=azimuth;
 const r=.087+h*.071;
 cyl(p,verdant,r*1.45,.136,.068,0,0,4,.916).rotation.y=PI/4;
 cyl(p,bronze,r*1.29,.041,.154,0,0,4).rotation.y=PI/4;
 cyl(p,basalt,r,h*.785,.165+h*.391,0,0,4,.579).rotation.y=PI/4;
 for(let y of [.231,.668,.9]){
   cyl(p,y>.89?edge:bronze,r*(1.136-y*.46),.026,y*h+.068,0,0,4).rotation.y=PI*.25
 }
 cyl(p,edge,r*.555,h*.222,.164+h*.886,0,0,4,.017).rotation.y=PI*.25;
 for(let j=0;j<4;j++){
   const face=polar(p,0,PI*j*.5,.174);
   for(let k=0;k<4;k++)sign(group(face,0,.126*h*(k+1),r*(.72-.044*(k+1))),lit,k+j,.47)
 }
}
function brokenArch(root,x,z,h,span,degrees,broken){
 const p=group(root,x,0,z);p.rotation.y=degrees;
 const r=span/2;
 for(const d of [-1,1]){
   const H=(broken&&d>0?.534:1)*h;
   cyl(p,basalt,.083,H,H/2,d*r,0,8,.804);
   cyl(p,bronze,.106,.054,H,d*r,0,8);
   cyl(p,verdant,.132,.105,.04,d*r,0,8);
 }
 const limit=broken?PI*.476:PI;
 for(let j=0;j<(broken?5:11);j++){
   const a=PI-PI*(j+.5)/11;
   const k=box(p,j%2?verdant:basalt,r*.315,.123,.149,cos(a)*r,h+r*sin(a),0);k.rotation.z=a-PI*.5;
 }
 node(p,new T.TorusGeometry(r+.068,.009,6,28,limit),edge,0,h).rotation.z=PI-limit;
}
function well(root){
 const rings=[];
 for(let j=0;j<3;j++){
   const o=group(root,0,.08+j*.041,.343),r=.866-j*.148;
   lathe(o,j%2?bronze:basalt,[[r+.053,-.132],[r+.053,0],[r-.068,0],[r-.068,-.127]]);
   circle(o,edge,r+.049,.012);circle(o,bronze,r-.05,.009);
   for(let i=0;i<24;i++){
      const f=polar(o,r-.006,i*TAU/24,.008);
      if(i%3===1)star(f,j===2?windows:edge,.054,0,.017,0,4,.26).rotation.x=-PI/2;
      else box(f,i%4?edge:windows,.016,.009,.07)
   }
   pack(o);rings.push(o)
 }
 const hole=group(root,0,.12,.343);
 cyl(hole,pit,.514,.059);
 for(let i=0;i<4;i++)circle(hole,i%2?magma:bronze,.464-.071*i,.007,.043-.004*i);
 pack(hole);
 const funnel=new T.ShaderMaterial({uniforms:{tick:{value:0}},
   vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float tick;varying vec2 v;
    void main(){
      float d=length(v),a=atan(v.y,v.x),s=log(max(.014,d));
      float current=a*2.+14.*s+tick*.91;
      float streak=pow(.5+.5*cos(current),17.)*(.54+.46*sin(a*3.-s*7.+tick));
      float shafts=pow(.5+.5*cos(a*21.+s*6.+tick*.33),8.);
      float bright=(.23*shafts+streak)*smoothstep(.08,.84,d);
      vec3 light=vec3(.021,.007,.028)+vec3(.25,.026,.002)*d*d*d;
      light+=vec3(.89,.241,.052)*(bright+pow(d,45.)+.94*exp(-d*29.));
      gl_FragColor=vec4(light,1.);
    }`});
 const voidFace=node(root,new T.CircleGeometry(.497,80),funnel,0,.171,.343);
 voidFace.rotation.x=-PI/2;
 const glow=halo(root,0,.325,.343,1.821,0xf72d0b,.566);
 glow.scale.y=.456;
 return (t,pulse)=>{
   rings.forEach((o,j)=>o.rotation.y=t*(j===1?-.196:.094+j*.094));
   funnel.uniforms.tick.value=t;glow.material.opacity=.128+pulse*.067+.082*sin(t*1.3)
 }
}
export function makeCity(base){
 const plate=group(base),p=group(plate);
 const symbols=material(0x330605,.29,.234,{emissive:0xff2f0a,emissiveIntensity:1.6});
 const sealTarget=group(plate,.287,.642,-1.146);
 const gateTarget=group(plate,-1.426,.369,.041);
 portal(p,-1.426,-.179,.571,symbols);
 portal(p,.287,-1.534,.915,symbols);
 stairs(p,-1.397,.912,9,.451,.098,.025,0);
 stairs(p,.287,-.498,9,.467,.083,.024,0);
 for(const d of [-1,1]){
   needle(p,.287+d*.697,-1.493,1.163,d*.166,-.119*d,symbols);
   needle(p,.287+d*.913,-1.085,.731,-d*.154,-.18*d,windows)
 }
 needle(p,1.611,-.401,1.226,-.136,.169,symbols);
 needle(p,-1.898,-.824,.841,-.238,.0,windows);
 needle(p,-2.01,.467,.62,.07,.27,windows);
 needle(p,1.958,.613,.823,.152,-.327,symbols);
 // An interrupted aqueduct, an open stair and little votive houses around the eye of the well.
 for(const pair of [[1.477,.614,.492,.432,.521,false],[1.22,1.17,.39,.451,.347,true],[-.802,-1.302,.533,.384,-.148,false],[-1.302,1.071,.363,.411,-.223,true],[-.62,1.558,.235,.35,.32,false],[-.093,1.742,.235,.32,.18,true],[.812,1.743,.243,.46,.37,true]])brokenArch(p,...pair);
 stairs(p,1.941,1.02,12,.287,.128,.067,-.28);
 stairs(p,-.884,.626,11,.218,.086,.061,-.418);
 const foundation=group(p);
 // Broken paving lets the remaining water show between buildings.
 for(let i=0;i<157;i++){
   const a=i*2.399961,r=1.03+1.385*Math.sqrt(i/157);
   const x=r*sin(a),z=r*cos(a),d=Math.hypot(x,z-.343);
   if(d<.923||rand()<.179)continue;
   const joint=polar(foundation,r,a,-.076);
   const w=range(.106,.303);
   box(joint,i%3?basalt:verdant,w,range(.091,.211),w*1.31);
   if(i%5===2||z<-.57&&i%3){
     const h=range(.081,z>0?.197:.45);
     box(joint,basalt,w*.689,h,w*.67,0,h*.48,0);
     box(joint,bronze,w*.761,.021,w*.819,0,h-.021,0);
     box(joint,windows,.014,.071,.013,0,h*.615,w*.344);
     if(i%2)cyl(joint,verdant,w*.49,.092,h+.04,0,0,4,.03).rotation.y=PI/4
   }
 }
 // A submerged foundation under the gate supports the lighthouse as the tide drops.
 cyl(p,basalt,.458,.129,.67,-1.426,-.179,9,.873);
 circle(p,bronze,.381,.018,.691,-1.426,-.179,false,36);
 const rings=well(plate);
 pack(p);
 const breach=new T.PointLight(0xff3013,1.75,2.751,2);breach.position.set(.01,.569,.329);plate.add(breach);
 const portGlow=halo(plate,.279,.487,-1.057,1.122,0xff2105,.58);
 return {sealTarget,gateTarget,update(e,t,power,deflected){
    plate.visible=e.s>=48;
    const y=1.396*e.drain+.012;
    plate.position.y=y;
    breach.intensity=(1.733+.421*sin(t*1.983))*e.drain;
    symbols.emissiveIntensity=(1.78+.237*sin(t*2.739))*(1-deflected);
    symbols.color.setRGB(.237*(1-deflected),.016,.012);
    portGlow.material.opacity=.71*e.drain*(1-deflected);
    if(plate.visible)rings(t,power);
    return Math.max(1.537,y+.718)
 }}
}
