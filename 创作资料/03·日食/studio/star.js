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
