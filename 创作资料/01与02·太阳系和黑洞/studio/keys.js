import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

const garnet=material(0x690613,.28,.156,{emissive:0x5b0508,emissiveIntensity:.29});
const sapphire=new T.ShaderMaterial({vertexShader:`
 varying vec3 local,viewPos;
 void main(){
   local=position;
   vec4 eye=modelViewMatrix*vec4(position,1.);
   viewPos=eye.xyz;gl_Position=projectionMatrix*eye;
 }`,fragmentShader:`
 varying vec3 local,viewPos;
 void main(){
   vec3 N=normalize(cross(dFdx(viewPos),dFdy(viewPos)));
   vec3 V=normalize(-viewPos);
   vec3 P=normalize(local);
   vec3 R=reflect(-V,N);
   vec3 F=refract(-V,N,.57);
   float rim=pow(1.-max(dot(N,V),0.),2.);
   float facet=.5+.5*sin(8.*F.z+R.x*9.6+R.y*13.8+P.z);
   float line=pow(.5+.5*cos(14.*P.x+18.*P.z+21.*R.y),9.);
   vec3 col=mix(vec3(.009,.079,.246),vec3(.018,.404,.874),facet);
   col+=vec3(.064,.502,.668)*(.5+.5*F.y)*(.38+line+rim);
   col+=vec3(.055,.182,.297)*pow(.5+.5*sin(34.*R.x+21.*R.z),3.);
   col+=vec3(.6,.863,1.)*(.23*rim+.59*pow(max(0.,dot(R,normalize(vec3(-.73,.519,.584)))),19.));
   gl_FragColor=vec4(col,1.);
 }`});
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
function armillary(key){
 const cage=group(key),tilt=group(key),inner=group(key),heart=group(key);
 band(cage,.527,.081,.058,gold);
 for(let d of [-1,1]){
  circle(cage,hi,.566,.012,0,0,.024*d,true,92);
  circle(cage,hi,.489,.011,0,0,.023*d,true,92);
  node(cage,new T.RingGeometry(.501,.553,108),enamel,0,0,d*.03).rotation.y=d<0?PI:0;
  for(let i=0;i<72;i++){
    const a=TAU*i/72,k=group(cage);k.rotation.z=a;
    if(i%9===0){
      star(k,goldEdge,.056,0,.527,.034*d);
      ball(k,pearl,.014,0,.527,.043*d)
    }else box(k,hi,.007,i%3?.017:.039,.005,0,.529,.033*d)
  }
 }
 for(let j=0;j<4;j++){
   let p=group(cage);p.rotation.z=j*PI/2;
   cyl(p,gold,.047,.098,.543,0,0,14);ball(p,goldEdge,.044,0,.601,0);
   if(j!==1){
     cyl(p,hi,.034,.084,.643,0,0,12,.025);
     ball(p,j===0?pearl:lapis,.021,0,.682,0)
   }
 }
 band(tilt,.437,.042,.052,goldEdge);
 circle(tilt,brass,.439,.009,0,0,-.031,true,86);
 circle(tilt,hi,.438,.008,0,0,.029,true,86);
 for(let d of [-1,1])cyl(tilt,hi,.026,.099,.463*d,0,0,14);
 band(inner,.358,.047,.039,gold);
 for(let d of [-1,1]){
  circle(inner,hi,.38,.009,0,0,.019*d,true,74);
  cyl(inner,hi,.019,.096,0,d*.394,0,14).rotation.z=PI/2;
 }
 for(let i=0;i<24;i++){
  let a=TAU*i/24;ball(inner,i%3?hi:pearl,i%3?.01:.018,.358*sin(a),.358*cos(a),.024)
 }
 const gem=node(heart,new T.IcosahedronGeometry(.183,1),sapphire);
 gem.scale.set(1,1.086,1);
 const horizon=group(heart);horizon.rotation.z=.57;horizon.rotation.x=.25;
 circle(horizon,goldEdge,.21,.012,0,0,0,false,54);
 circle(horizon,hi,.222,.003,0,0,0,false,54);
 ball(horizon,pearl,.029,.207,0,.068);
 for(let d of [-1,1]){
  cyl(heart,hi,.021,.179,d*.252,0,0,12);
  cyl(heart,gold,.056,.049,d*.185,0,0,12);
  ball(heart,hi,.03,0,.243*d,0);
 }
 for(const g of [cage,tilt,inner,heart])pack(g);
 const glow=halo(key,0,0,.201,.665,0x57caff,.35);
 const fleck=halo(key,-.078,.073,.193,.191,0xc4efff,.93);
 return (spin,time,beat,power,lit)=>{
   // Each gimbal rotates around the axle of the previous ring.
   tilt.rotation.order='XYZ';tilt.rotation.y=.866+spin+.157*sin(beat*.273);
   inner.quaternion.copy(tilt.quaternion);
   inner.rotateX(1.019-2*spin+.186*sin(beat*.115));
   heart.quaternion.copy(inner.quaternion);heart.rotateY(beat*.17+spin);
   glow.material.opacity=.264+.18*power+.3*lit+.121*abs(sin(spin*.5));
   fleck.material.opacity=.56+.19*sin(time*1.68)+lit*.354;
 };
}
// Double facets meet along a raised ridge. The edges and valleys catch different lights.
function sunbeam(p,degree,span,half,curve,brilliant){
 const seg=group(p);seg.rotation.z=degree;
 const vertices=[],uv=[];
 let prev;
 for(let i=0;i<=6;i++){
  let t=i/6,x=curve*sin(PI*t),y=.296+span*t,w=half*(1-t)*(.693+.69*sin(t*PI));
  let l=[x-w,y,.0],c=[x,y,.007+.055*(1-t)],r=[x+w,y,.0],b=[x,y,-.007-.049*(1-t)];
  let row=[l,c,r,b];
  if(prev)for(let k=0;k<4;k++){
    const j=(k+1)%4;
    vertices.push(...prev[k],...prev[j],...row[j],...prev[k],...row[j],...row[k]);
    uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
  }
  prev=row;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 node(seg,g,brilliant?goldEdge:gold);
}
function eclipse(key){
 const crown=group(key),dial=group(key);
 const fire=material(0xffb23f,.51,.254,{emissive:0xff7214,emissiveIntensity:1.48});
 band(crown,.285,.087,.094,brass);circle(crown,hi,.299,.014,0,0,.061,true,94);
 for(let j=0;j<12;j++){
  const a=j*TAU/12;
  sunbeam(crown,a,j%3===0?.359:.269,.052,0,true);
  sunbeam(crown,a+PI/12,.205,.044,.027,false);
  for(let d of [-1,1]){
   const q=group(crown);q.rotation.z=a+d*.124;
   cyl(q,brass,.0107,.098,.365,0,0,8,.77);
   ball(q,goldEdge,.014,0,.416,0,1.37);
  }
  let g=group(crown);g.rotation.z=a;
  if(j%3===0){
   const sh=[[0,.318],[.036,.397],[0,.539],[-.036,.397]];
   for(let d of [-1,1])relief(g,garnet,sh,.009,0,0,d*.052,.002);
   ball(g,hi,.018,0,.648,0);
  }
 }
 for(let d of [-1,1]){
   circle(crown,hi,.322,.013,0,0,.043*d,true,96);
   circle(crown,goldEdge,.258,.012,0,0,.066*d,true,92);
   for(let k=0;k<48;k++){
    const a=k*TAU/48;
    ball(crown,k%4===0?garnet:hi,k%4===0?.017:.009,.284*sin(a),.284*cos(a),.055*d)
   }
   circle(dial,fire,.223,.027,0,0,.069*d,true,110);
   circle(dial,hi,.24,.009,0,0,.091*d,true,110);
 }
 // A fork carries the torque through both shoulders of the left-hand ray.
 for(const sign of [-1,1]){
   tube(crown,brass,[[-.627,0,0],[-.559,.044*sign,0],[-.445,.095*sign,0],[-.31,.106*sign,0]],.022,16);
   ball(crown,goldEdge,.027,-.409,.103*sign,0)
 }
 cyl(crown,gold,.063,.096,0,-.602,0,16,.83).rotation.z=-PI/2;
 circle(crown,hi,.059,.009,0,-.566,0,true,28).rotation.y=PI/2;
 const stone=node(dial,new T.SphereGeometry(.212,48,30),obsidian,.008,.009,0);
 stone.scale.z=.739;
 // A single gold bead marks the brightest edge of the eclipse.
 for(let d of [-1,1]){ball(dial,pearl,.022,-.152,-.167,.101*d);star(dial,hi,.049,-.157,-.166,.113*d)}
 pack(crown);pack(dial);
 const glow=halo(dial,-.154,-.166,.128,.51,0xff7e21,.76);
 const halo2=halo(key,0,0,-.03,1.94,0xff902c,.214);
 return (spin,time,beat,power,lit)=>{
   dial.rotation.z=.2*sin(beat*.134)+spin;
   fire.emissiveIntensity=1.4+power*.62+lit*.9+sin(time*.92)*.113;
   glow.material.opacity=.87+.35*power+.18*lit;halo2.material.opacity=.17+lit*.38+abs(sin(spin))*.37
 };
}
export function buildKey(root){
 const mount=polar(root,3.017,1.351,.828);
 connector(mount);
 const key=group(mount,0,0,1.018);key.rotation.order='YXZ';key.rotation.y=-PI/2;
 const turn=ABYSS?eclipse(key):armillary(key);
 return {key,mount,wind(spin,time,beat,power,lit){
    key.rotation.x=spin-.256;
    turn(spin,time,beat,power,lit)
 }}
}
