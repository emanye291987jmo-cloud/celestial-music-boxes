import * as T from 'three';
import {TAU,PI,cos,sin,group,material,node,rod,tube,ball,star,halo,cyl,pack,texture} from './model.js';

// A shell made from station lines. The two faces of each sail share the same curved seams.
function skin(root,mat,nu,nv,fn){
 const geo=new T.BufferGeometry(),points=[],uv=[],indices=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   let u=i/nu,v=j/nv;
   points.push(...fn(u,v));uv.push(u,v);
   if(i<nu&&j<nv){
     const k=i+j*(nu+1),r=k+nu+1;
     indices.push(k,k+1,r,k+1,r+1,r);
   }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();
 return node(root,geo,mat)
}
function line(root,mat,point,width,n=22){
 tube(root,mat,Array.from({length:n+1},(_,i)=>point(i/n)),width,n)
}

const gilt=material(0xffbf56,.74,.245,{emissive:0xf68e19,emissiveIntensity:.32}),
 highlight=material(0xffe099,.56,.245,{emissive:0xffbc5a,emissiveIntensity:.46}),
 enamel=material(0x041b42,.46,.32,{side:T.DoubleSide,emissive:0x03236d,emissiveIntensity:.74}),
 flag=material(0x1970ae,.47,.28,{emissive:0x0056b4,emissiveIntensity:.45,side:T.DoubleSide});
function hull(p){
 // u runs from the transom to the prow, v from the keel to the gunwale.
 function rail(u,v,s){
  const q=2*u-1,c=Math.pow(Math.max(0,sin(PI*(.118+.882*u))),.81);
  return [q*(.373+.173*v)+.036*u*v*v,
    -.026+.186*v+.062*q*q+.044*u**6+.019*(1-u)**7,
    s*(.026+.083*sin(v*1.78))*c]
 }
 const aft=rail(0,1,1);
 skin(p,enamel,8,8,(u,v)=>{let [x,y,z]=rail(0,v,1);return [x,y,(2*u-1)*z]});
 skin(p,enamel,40,5,(u,v)=>{let [x,y,z]=rail(u,1,1);return [x,y,(2*v-1)*z]});
 for(const s of [-1,1]){
   skin(p,enamel,42,14,(u,v)=>rail(u,v,s));
   for(let [v,w] of [[0,.013],[.117,.005],[.786,.006],[1,.014]]){
     line(p,v===1?highlight:gilt,u=>rail(u,v,s),w,36)
   }
   line(p,gilt,v=>rail(.002,v,s),.009);
   line(p,gilt,v=>rail(.992,v,s),.012);
   for(let j=0;j<9;j++){
     let u=.091+.096*j,[x,y,z]=rail(u,.46,s);
     if(j===4)star(p,highlight,.046,x,y,z+s*.008,4,.31);
     else {
       ball(p,gilt,.017,x,y,z+s*.002,1,.46);
       ball(p,highlight,.008,x,y,z+s*.011)
     }
   }
   line(p,gilt,u=>{
     const [x,y,z]=rail(.034+u*.912,.48+.196*sin(10*PI*u),s);return [x,y,z+s*.008]
   },.0037,68);
   rod(p,gilt,.004,[-.066,.88,0],[-.379,.19,s*.105]);
   rod(p,gilt,.0037,[-.075,.771,0],[.14,.17,s*.12]);
   rod(p,gilt,.005,[.422,.186,s*.066],[.213,.19,s*.113]);
 }
 rod(p,gilt,.011,[.32,.161,0],[.721,.325,0]);
 rod(p,highlight,.0044,[.394,.116,0],[.71,.319,0]);
 ball(p,highlight,.014,.72,.325,0);
 rod(p,gilt,.011,[-.02,.157,0],[-.079,.943,0]);
 rod(p,gilt,.0042,[-.073,.863,0],[.68,.304,0]);
 rod(p,gilt,.0042,[-.073,.863,0],[aft[0],aft[1],0]);
 rod(p,gilt,.008,[aft[0],aft[1],-aft[2]],[aft[0],aft[1],aft[2]]);
 ball(p,highlight,.019,-.079,.948,0);
 const flame=material(0xffeda5,.16,.28,{emissive:0xffad28,emissiveIntensity:3.58});
 const x=-.538;
 rod(p,gilt,.009,[x,.211,0],[x,.344,0]);
 cyl(p,gilt,.044,.022,.276,x,0,8);
 cyl(p,flame,.034,.077,.32,x,0,8,.874);
 cyl(p,gilt,.05,.045,.377,x,0,8,.17);
 ball(p,highlight,.011,x,.407,0);
 for(let a=0;a<4;a++)cyl(p,gilt,.0035,.084,.32,x+.03*sin(a*PI/2),.03*cos(a*PI/2),5);
 pack(p)
}
function sails(p){
 const linen=texture(256,512,(c,w,h)=>{
   const sheen=c.createLinearGradient(0,0,w,h);
   for(const [x,v] of [[0,'#f8c576'],[.18,'#ffefd2'],[.42,'#fff6d7'],[.63,'#e8f2ff'],[1,'#fff7cf']])sheen.addColorStop(x,v);
   c.fillStyle=sheen;c.fillRect(0,0,w,h);
   c.fillStyle='#9d65282e';
   for(let j=0;j<128;j++)c.fillRect(0,4*j,w,.73);
   for(let j=0;j<64;j++)c.fillRect(4*j,0,.45,h);
   c.fillStyle='#b9833e7a';c.fillRect(6,0,4,h);c.fillRect(w-10,0,4,h);
   c.fillRect(0,h-24,w,4);c.fillRect(0,h-15,w,2)
 });
 const silk=material(0xffefd5,.19,.44,{emissive:0xffecc9,emissiveIntensity:.502,side:T.DoubleSide,map:linen,emissiveMap:linen});
 for(let side of [-1,1]){
   const aft=side<0;
   const panel=(u,v)=>{
     const x0=(aft?-.099:-.023)+.054*v+.068*sin(PI*v);
     const breadth=(aft?.39:.421)*(.036+.964*v**.77)+(aft?-.068:.09)*sin(PI*v);
     const edge=u*breadth;
     return [x0+side*edge,
       (aft?.84:.752)-(aft?.623:.512)*v+(aft?.056:.097)*u*v+.039*sin(u*PI)*v*v-.017*sin(PI*v),
       (aft?1:-1)*(.021+sin(u*PI)*.103+.039*sin(PI*v))*v**.54+edge*(aft?.065:-.122)]
   };
   skin(p,silk,19,22,panel);
   for(let edge of [0,1])line(p,gilt,v=>panel(edge,v),.0084);
   line(p,highlight,u=>panel(u,1),.0093);
   for(let v of [.407,.715])line(p,gilt,u=>panel(u,v),.0021,12);
   for(let u of [.32,.68])line(p,highlight,v=>panel(u,v),.00165,15);
   const [x,y,z]=panel(.5,.604);
   star(p,gilt,aft?.052:.04,x,y,z+(aft?.005:-.005),4,.245);
   star(p,gilt,aft?.044:.035,x,y,z+(aft?.005:-.005),4,.215).rotation.z=PI*.25;
   rod(p,gilt,.005,[-.025,.198,0],panel(1,1))
 }
 pack(p)
}
function pennant(p){
 const wave=(u,v)=>[-.079-u*.34,.944-.092*u+.026*sin(TAU*u)-v*(.081-.072*u),.043*sin(TAU*u)];
 skin(p,flag,26,5,wave);line(p,highlight,u=>wave(u,0),.004);line(p,gilt,u=>wave(u,1),.0035);
 pack(p)
}

// A constellation travels in the wake. The last lights settle towards the rotating atlas.
function makeWake(root){
 const n=11,m=146,points=new Float32Array(n*3),rgb=new Float32Array(n*3);
 const motes=new Float32Array(m*3),colors=new Float32Array(m*3);
 function geom(v,c){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));
  g.setAttribute('color',new T.BufferAttribute(c,3));return g
 }
 const ink=geom(points,rgb),spray=geom(motes,colors);
 const dot=texture(64,64,c=>{
  const v=c.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'#fff');
  v.addColorStop(.26,'#fff');v.addColorStop(.41,'#fff7');v.addColorStop(1,'#fff0');c.fillStyle=v;c.fillRect(0,0,64,64)
 });
 const medium={vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false};
 const track=new T.Line(ink,new T.LineBasicMaterial({...medium,opacity:.64}));
 const beads=new T.Points(ink,new T.PointsMaterial({...medium,map:dot,size:.148}));
 const foam=new T.Points(spray,new T.PointsMaterial({...medium,map:dot,size:.055}));
 for(let o of [track,beads,foam]){root.add(o);o.frustumCulled=false;o.raycast=()=>{}}
 const trace=(a,h,q)=>{
   let f=a-.252-q*.674;
   return [2.264*sin(f)+.104*q*sin(19*q)-.371*q*cos(a),1.85+(h+.191-1.85)*(1-q**1.58)+.045*sin(q*PI*7),1.045*cos(f)-.11]
 };
 return (a,h,t,power)=>{
   for(let i=0;i<n;i++){
     const q=i/(n-1),[x,y,z]=trace(a,h,q);
     points.set([x,y+.041*sin(i*4.183),z],3*i);
     const k=(1-q)**.57*(.92+.39*sin(t*3-i*1.92)+power*.37);
     rgb.set([(1.58-.71*q)*k,1.06*k,(.53+q)*k],3*i)
   }
   for(let i=0;i<m;i++){
     const q=i/m,[x,y,z]=trace(a,h,q),r=.125*sin(49.17*i);
     motes.set([x+r*cos(i*7.1),y+r*sin(i*7.19),z+r*sin(i*.91)],i*3);
     const k=(.3+.29*sin(t*2.3+i*73.653))*(1-q);
     colors.set([k,k*.78,k*.53],i*3)
   }
   for(let g of [ink,spray]){g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true}
 }
}
export function makeVoyager(root){
 const cradle=group(root),craft=group(cradle),body=group(craft),canvas=group(craft),colors=group(craft,-.079,.944);
 hull(body);sails(canvas);
 mirror(body);mirror(canvas);
 const flagp=group(colors,.079,-.944);pennant(flagp);
 const lamp=halo(craft,-.538,.321,0,.433,0xffad36,1.04);
 const wake=makeWake(root);
 const glimmer=halo(root,0,1.815,0,1.4,0xffaa54,.24);
 glimmer.scale.y=.447;
 let state;
 return {detail:()=>state,update(t,song,at,power,reduced){
   const period=song.seconds,phase=at/period;
   const a=-.739+(reduced?0:phase*TAU*2);
   const x=2.264*sin(a),z=1.045*cos(a)-.11;
   const tide=.039*sin(t*1.7)+.034*sin(a*3+.311);
   const h=2.642+z*.29+tide;
   cradle.position.set(x,h,z);
   cradle.rotation.y=Math.atan2(1.045*sin(a),2.264*cos(a));
   craft.rotation.z= .088+.031*sin(t*1.677)+.034*cos(a*2);
   craft.rotation.x=.08*sin(t*1.43+.72)-.116*sin(a);
   craft.scale.setScalar(1.01);
   colors.rotation.y=.26*sin(t*3.8)+.15*sin(t*6);
   canvas.rotation.y=.065*sin(t*1.741)+.034*sin(t*3.147);
   lamp.material.opacity=.998+.168*sin(t*3.441)+power*.636;
   glimmer.position.set(x-.445*cos(cradle.rotation.y),1.818,z+.445*sin(cradle.rotation.y));
   glimmer.material.opacity=.264+power*.11;
   wake(a,h,t,power);
   state={x,h,z,course:a}
 }}
}

// Project just the hull and pearl canvas onto the enamel. The curved, satin finish
// compresses the mirror image, and the brass rims occlude it normally.
function mirror(part){
 for(const piece of [...part.children]){
   if(!(piece.material===enamel||piece.material.map))continue;
   const mat=new T.ShaderMaterial({
    uniforms:{silk:{value:piece.material===enamel?0:1}},
    transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`varying vec3 pos;
    void main(){
      vec3 p=(modelMatrix*vec4(position,1.)).xyz;
      float d=.195*max(0.,p.y-1.746);
      p.y=1.746-d;
      pos=mix(p,cameraPosition,d/max(.015,cameraPosition.y-p.y));
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`,
    fragmentShader:`varying vec3 pos;uniform float silk;
    void main(){
      float edge=1.-smoothstep(2.21,2.549,length(pos.xz));
      float fac=.78+.22*sin(127.*pos.x+47.*pos.z);
      vec3 tint=mix(vec3(.008,.052,.116),vec3(.905,.761,.476),silk);
      gl_FragColor=vec4(tint,fac*edge*mix(.18,.194,silk));
    }`});
   const reflected=new T.Mesh(piece.geometry,mat);
   reflected.raycast=()=>{};reflected.frustumCulled=false;reflected.renderOrder=-1;
   part.add(reflected)
 }
}
