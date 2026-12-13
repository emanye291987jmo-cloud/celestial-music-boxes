import * as T from 'three';
import {PI,TAU,cos,sin,pow,abs,sqrt,rand,range,material,texture,gold,hi,brass,bronze,blue,ink,iron,lapis,pine,green,red,ruby,ivory,porcelain,snow,snowLight,ice,slate,copper,light,pearl,moonMat,group,node,box,ball,cyl,rod,circle,tube,relief,polar,lathe,star,sun,pack,halo} from './model.js';

export const noiseGL=`
float hash31(vec3 p){
 p = fract(p*.1031);p+=dot(p,p.zyx+31.32);
 return fract((p.x+p.y)*p.z);
}
float n3(vec3 x){
 vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x),mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x),mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fb(vec3 p){
 float v=0.0,a=.535;
 for(int i=0;i<5;i++){v+=a*n3(p);p=p.yzx*2.08+vec3(9.6,1.71,12.5);a*=.488;}
 return v;
}`;
export const globeVertex=`
varying vec3 P,N,W;
void main(){
 P=position;N=normalize(mat3(modelMatrix)*normal);W=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`;
export const faceVertex=`
varying vec2 coord;
void main(){
 coord=position.xy;
 vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
 gl_Position=projectionMatrix*(center+vec4(position.xy,0.,0.));
}`;
export function solarFire(root,height,R){
 let u={cycle:{value:0},t:{value:0},note:{value:0},radius:{value:R}};
 const plasma=new T.ShaderMaterial({uniforms:u,vertexShader:globeVertex,fragmentShader:`
 varying vec3 P,N,W;uniform float cycle,t,note;
 ${noiseGL}
 void main(){
  vec3 s=normalize(P);float mu=max(.001,dot(normalize(cameraPosition-W),normalize(N)));
  float f=fb(s*4.15+t*.028);
  vec3 w=s*13.+vec3(1.7,-2.,1.)*f*2.1;
  float g=fb(w+vec3(.0,t*.078,0.));
  float cell=fb(s*61.+g*5.+vec3(t*.13,0.,0.));
  float band=abs(sin(18.*g+8.*f+cell*6.));
  float heat=clamp(.466*g+.405*f+cell*.46+.089*band-.138,.0,1.);
  heat=pow(heat,1.42);
  vec3 col=mix(vec3(.96,.133,.009),vec3(1.,.791,.207),smoothstep(.01,.49,heat));
  col=mix(col,vec3(1.,.989,.787),smoothstep(.29,.857,heat));
  col.g+=.10*mu+.033*note;col.b+=.117*mu+.027*note;
  col=mix(col,vec3(1.,.488,.082),pow(1.-mu,2.)*.68);
  col+=vec3(.23,.52,.55)*pow(1.-mu,8.);
  gl_FragColor=vec4(col,1.);
 }`});
 const orb=node(root,new T.SphereGeometry(R,96,56),plasma,0,height);orb.castShadow=false;
 const corona=node(root,new T.PlaneGeometry(6.99,6.99),new T.ShaderMaterial({uniforms:u,vertexShader:faceVertex,transparent:true,depthWrite:false,blending:T.NormalBlending,fragmentShader:`
 varying vec2 coord;uniform float radius,t,cycle,note;
 ${noiseGL}
 void main(){
  vec2 s=coord/radius;float r=length(s);if(r>3.58||r<.966)discard;
  float d=max(.0,r-1.);
  vec2 dir=s/r;float nn=fb(vec3(dir*5.84+d*1.35,t*.1));
  float fi=fb(vec3(dir*22.+d*3.+nn,t*.137));
  float fine=n3(vec3(dir*186.,d*4.6+t*.32));
  float flame=pow(max(.0,1.-abs(d-.278*nn+.013)*7.),4.)*pow(fi,2.);
  float ray=(.29+.97*fi*fi+.272*fine)*exp(-d*(3.6-2.*nn));
  vec3 col=vec3(1.,.388,.096)*(.67*ray+.18*exp(-d*1.73)+.11*note*exp(-d*2.))
          +vec3(1.,.606,.19)*exp(-d*11.)*(.5+.74*nn+fine*.245)+vec3(1.,.35,.044)*flame;
  col*=1.-smoothstep(1.7,3.43,r);
  float a=clamp(max(col.r,max(col.g,col.b)),0.,1.);gl_FragColor=vec4(col/max(a,.0001),a);
 }`}),0,height);
 corona.raycast=()=>{};
 const keylight=new T.PointLight(0xffc371,6.9,9.8,2);keylight.position.y=height;root.add(keylight);
 return (time,travel,power)=>{
   u.t.value=time;u.cycle.value=travel;u.note.value=power;orb.rotation.y=travel*.169;
   keylight.intensity=6.9+power*1.7
 }
}
