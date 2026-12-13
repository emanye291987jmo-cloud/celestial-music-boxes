// A constant seeded cloud field on its own layer, so nightfall never blocks a frame.
export function redSky(canvas){
 const width=canvas.width=Math.min(1440,Math.max(1,Math.round(innerWidth*1.25))),height=canvas.height=Math.max(1,Math.round(width*innerHeight/Math.max(1,innerWidth)));
 const c=canvas.getContext('2d'),pix=c.createImageData(width,height);
 let bits=78394;
 const random=()=>((bits=Math.imul(16807,bits)>>>0)/4294967296);
 const map=Float32Array.from({length:65536},random),{floor,abs,cos,sin,sqrt,pow}=Math;
 function noise(x,y){
   let a=floor(x),b=floor(y);x-=a;y-=b;
   x=x*x*(3-2*x);y=y*y*(3-2*y);
   const left=a&255,right=(a+1)&255,k=(b&255)*256,l=((b+1)&255)*256;
   return (map[k+left]*(1-x)+map[k+right]*x)*(1-y)+(map[l+left]*(1-x)+map[l+right]*x)*y
 }
 function fb(x,y){
   let v=0;
   for(let w=.53;w>.009;w*=.523){
    v+=noise(x,y)*w;
    const z=x*1.71-y*1.19+6.28;
    y=x*1.19+y*1.71;x=z
   }
   return v
 }
 const aspect=width/height;
 for(let j=0,i=0;j<height;j++)for(let k=0;k<width;k++,i+=4){
    const x=(k/width-.51)*Math.min(aspect,1.81),y=j/height-.36;
    const turbulence=fb(3.61*x+14.18,4.3*y+6.24);
    const d=y+.53*(turbulence-.42)+.142*sin(x*4.9)-.187*x;
    const mist=fb(6.87*x+3*turbulence,9.76*d);
    const curl=fb(15.42*x-4.149*mist,16.8*d+mist*2.37);
    const range=Math.exp(-abs(d-.107)*3.82);
    const intensity=pow(Math.max(0,.047+.453*mist+.487*curl),2.88)*range;
    const bloom=Math.exp(-x*x*2.956-y*y*6.044)*(.509+.61*mist);
    const vignette=.38+.62*Math.max(0,1.14-y*y*3.5-x*x*.97);
    const grain=random()*4;
    pix.data[i]=7+grain+(intensity*409+34*bloom+range*11)*vignette;
    pix.data[i+1]=3+grain+intensity*22*vignette;
    pix.data[i+2]=10+grain+(intensity*35+7*bloom)*vignette;
    pix.data[i+3]=255
 }
 c.putImageData(pix,0,0);
 const planet=(x,y,r)=>{
   x*=width;y*=height;r*=Math.min(width,height);
   c.save();c.translate(x,y);c.rotate(-.47);
   const tint=c.createRadialGradient(-.274*r,.142*r,0,0,0,1.03*r);
   for(const [q,v] of [[0,'#06040a'],[.74,'#0b040a'],[.917,'#240709'],[.969,'#670d0b'],[1,'#fb6541']])tint.addColorStop(q,v);
   c.fillStyle=tint;c.beginPath();c.arc(0,0,r,0,6.29);c.fill();
   const dark=c.createLinearGradient(-r,-r,r,.45*r);
   dark.addColorStop(0,'#080407');dark.addColorStop(.603,'#0b0308ec');dark.addColorStop(1,'#2703091c');
   c.fillStyle=dark;c.fill();c.restore()
 };
 c.globalAlpha=.607;
 if(aspect>1.18){planet(.146,.305,.077);planet(.209,.252,.022);planet(.832,.205,.047)}
 else{planet(.17,.234,.062);planet(.851,.224,.026)}
 for(let i=0;i<width*height/530;i++){
   const x=random()*width,y=random()*.824*height,z=random()**6;
   c.globalAlpha=.103+.461*random()*Math.min(1,(.862-y/height)*3);
   c.fillStyle=z>.87?'#ffe19e':'#fa9f88';
   c.fillRect(x,y,.57+z*1.29,.57+z*1.29);
   if(z>.962){
     const shine=c.createRadialGradient(x,y,0,x,y,13);
     shine.addColorStop(0,'#ff6d3bba');shine.addColorStop(1,'#ff492300');
     c.fillStyle=shine;c.fillRect(x-13,y-13,26,26)
   }
 }
 c.globalAlpha=1
}

export const smooth=(lo,hi,x)=>{const f=Math.min(1,Math.max(0,(x-lo)/(hi-lo)));return f*f*(3-2*f)};
export function chronology(p){
 const s=p*60,dim=smooth(15,41,s);
 const solar=s<40?.961*Math.max(0,(s-15)/25):.961+.039*Math.min(1,(s-40)/5);
 const opening=smooth(45,48.12,s),red=smooth(43.62,47.4,s);
 const drain=smooth(48,55,s),growth=smooth(54,59.84,s);
 const name=s>=59.94?'永夜':s>=55?'苏醒':s>=48?'退潮':s>=45?'睁眼':s>=40?'钻石环':s>15.01?'偏食':'白昼';
 return {s,solar,dim,opening,red,drain,growth,name,light:smooth(55.35,57.04,s)}
}
