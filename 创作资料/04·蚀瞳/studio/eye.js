// Analytic iris on a corneal sphere. The light from the last diamond survives in its surface.
export const eyeGL=`
uniform vec2 gaze;
uniform float blood,aperture,seam;
vec3 pupil(vec2 p,float diskR,float edgeWidth){
 vec3 nightInk=vec3(.012,.002,.006);
 float height=sqrt(max(0.,1.-p.x*p.x))*(.061+.91*aperture);
 float lid=height*(1.-.46*p.x*p.x);
 float boundary=lid-abs(p.y+.021*(1.-p.x*p.x));
 float opening=smoothstep(-edgeWidth,edgeWidth,boundary)*smoothstep(.0,.132,aperture);
 float slit=exp(-abs(p.y+.021)*96.)*(1.-smoothstep(.42,.92,abs(p.x)));
 vec2 look=gaze;
 vec2 u=p-look*(1.-.247*dot(p,p));
 float d=length(u);
 vec2 radial=u/max(.00001,d);
 float phi=atan(u.y,u.x),theta=tick*.143;
 float sclera=smoothstep(.41,.965,diskR);
 float breath=sin(tick*1.03)+.332*sin(tick*2.09);
 // Fibres warp around the pupil's pointed ends, with independent waves in the outer and inner iris.
 float broad=fb(vec3(radial*5.21,d*1.37+theta*.29));
 float curl=.085*sin(phi*3.+d*7.+theta)+.153*(broad-.438)+.018*sin(d*17.+3.*phi-theta);
 vec2 fan=vec2(cos(phi+curl),sin(phi+curl));
 float f1=n3(vec3(fan*27.,d*3.173+theta*.21));
 float f2=n3(vec3(fan*77.,d*5.116+.8*f1-theta*.16));
 float f3=n3(vec3(fan*132.,d*9.+f1*1.14+theta*.09));
 float striae=clamp(.266*broad+.427*f1+.41*f2+.218*f3,0.,1.);
 float width=.17+.017*breath+.031*(1.-aperture);
 float q=abs(u.x)+width*pow(abs(u.y)/.71,1.86)-width;
 float gap=abs(q);
 float black=1.-smoothstep(-.009,.012,q);
 float skirt=smoothstep(.003,.284,q);
 float scallop=d-.48-.194*(broad-.5)-.086*(f1-.5);
 float serration=.76*exp(-abs(scallop)*16.)*(.443+f2*.67);
 float sparkle=pow(f2,6.)+.42*pow(f3,5.);
 float shine=pow(striae,2.32)*1.64+.26*serration+.152*sparkle;
 shine*=.761+.324*skirt;
 float aura=exp(-gap*7.92)*(.644+f1*.698);
 vec3 fire=mix(vec3(.13,.001,.009),vec3(1.157,.054,.031),shine);
 fire+=vec3(.367,.055,.024)*(aura+serration*shine);
 fire+=vec3(.428,.307,.089)*pow(max(0.,shine-.341),2.)*(.21+.97*aura+.31*serration);
 float velvet=1.-smoothstep(.783,1.03,diskR);
 fire*=velvet*(1.-.49*sclera);
 fire+=vec3(.986,.152,.033)*exp(-gap*88.)*(.36+.64*f2);
 fire=mix(fire,vec3(.003,.001,.006),black);
 fire+=vec3(.1,.009,.005)*exp(-abs(1.-diskR)*33.);
 vec3 lidColor=nightInk+vec3(.247,.013,.012)*exp(-abs(boundary)*16.)*aperture;
 vec3 rgb=mix(lidColor,fire,opening);
 rgb+=vec3(1.,.125,.036)*slit*(1.-smoothstep(.002,.155,aperture))*seam;
 rgb+=vec3(.708,.052,.014)*exp(-abs(boundary)*63.)*aperture;
 // Double catchlight and caustic on the spherical outer surface.
 vec2 lens=p-vec2(.484,.42)-look*.174;
 float gloss=exp(-length(lens)*20.);
 float spark=1.-smoothstep(.034,.057,length(lens));
 float minor=1.-smoothstep(.012,.024,length(lens+vec2(.099,-.043)));
 float curved=exp(-abs(length(p-vec2(.013,-.025))-.791)*37.)*smoothstep(.419,.882,p.y)*.181;
 rgb+=opening*((vec3(1.,.861,.656)*(gloss*.951+spark+minor*.86+curved))+
   vec3(.161,.205,.235)*pow(max(0.,dot(vec3(p,sqrt(max(.0,1.-diskR*diskR))),vec3(-.428,.671,.596))),26.));
 return rgb;
}`;
export const flareGL=`
 if(blood>.0001){
    float glow=.64+.17*sin(.493*tick+3.*angle);
    float bend=angle+.245*distance+sin(5.*angle+tick*.263)*.122*distance;
    vec2 arc=vec2(cos(bend),sin(bend));
    float fog=fb(vec3(arc*9.,distance*1.04-tick*.225));
    float hot=pow(fog,2.4)+.28*pow(detail,3.);
    float radialLight=exp(-distance*(3.763-2.04*fat));
    vec3 red=vec3(1.,.028,.008)*(hot*1.47+.48*wisps+.096)*radialLight;
    red+=vec3(1.,.095,.018)*exp(-distance*12.7)*(.35+fine*.6);
    red+=vec3(1.,.337,.078)*exp(-abs(r-1.)*97.)*(.5+.78*detail);
    red+=vec3(.717,.069,.016)*exp(-abs(distance-.106*fog)*91.)*pow(fine,4.);
    red*=smoothstep(.986,1.019,r)*(1.-smoothstep(2.28,3.741,r));
    float pre=smoothstep(.0,.292,blood);
    vec3 old=spill*mix(vec3(1.),vec3(1.4,.045,.018),pre);
    spill=mix(old,red,smoothstep(.006,.516,blood));
    if(r<=1.+aa)result=mix(result,pupil(p,r,aa)*inside,smoothstep(.091,.38,blood));
 }`;
