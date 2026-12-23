/* ---------- shaders ---------- */
const HEAD=`precision highp float;precision highp int;precision highp sampler3D;precision highp samplerCube;precision highp sampler2D;
`;
const LIGHT=`uniform vec3 uSun,uSunCol,uBetaR,uCam;uniform float uBetaM,uTime,uR;
const float HR=.05,HM=.02,RT=1.24;
float chap(float X,float h,float c){float k=sqrt(1.5708*(X+h));
  if(c>=0.)return k/((k-1.)*c+1.)*exp(-h);
  float x=sqrt(max(1.-c*c,0.))*(X+h),k0=sqrt(1.5708*x);
  return 2.*k0*exp(min(X-x,34.))-k/((k-1.)*-c+1.)*exp(-h);}
/* how much sunlight survives the trip through the air to height h, sun at cosine c */
vec3 sunAt(float h,float c){return exp(-(uBetaR*HR*chap(1./HR,h/HR,c)+uBetaM*1.1*HM*chap(1./HM,h/HM,c)));}
vec2 ball(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 scatter(vec3 o,vec3 d,float a,float b,out vec3 T){
  float dt=(b-a)/float(STEPS);vec2 od=vec2(0.);vec3 sR=vec3(0.),sM=vec3(0.);
  for(int i=0;i<STEPS;i++){vec3 p=o+d*(a+dt*(float(i)+.5));float r=length(p),h=max(r-1.,0.);
    vec2 q=vec2(exp(-h/HR),exp(-h/HM))*dt;od+=q*.5;
    vec3 t=sunAt(h,dot(p,uSun)/r)*exp(-(uBetaR*od.x+uBetaM*1.1*od.y));sR+=t*q.x;sM+=t*q.y;od+=q*.5;}
  T=exp(-(uBetaR*od.x+uBetaM*1.1*od.y));float m=dot(d,uSun),g=.78;
  return uSunCol*(sR*uBetaR*(.75+.75*m*m)*1.25+sM*uBetaM*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*1.1);}
`;
const FACE=`vec3 fdir(int f,vec2 p){return f==0?vec3(1.,-p.y,-p.x):f==1?vec3(-1.,-p.y,p.x):f==2?vec3(p.x,1.,p.y):f==3?vec3(p.x,-1.,-p.y):f==4?vec3(p.x,-p.y,1.):vec3(-p.x,-p.y,-1.);}
`;
const QUAD=`out vec2 vP;void main(){vP=vec2((gl_VertexID&1)*4-1,(gl_VertexID&2)*2-1);gl_Position=vec4(vP,0.,1.);}`;
const SEAFN=`uniform float uSea;uniform vec4 uMoon[3];uniform float uTide[3];uniform vec4 uRip[4];uniform float uRipA[4];
/* moon-raised tides plus the rings that spread from a splash */
float seaAt(vec3 d,vec3 w,out float crest){float s=uSea;crest=0.;
  for(int i=0;i<3;i++){float c=dot(w,normalize(uMoon[i].xyz+vec3(1e-5)));s+=uTide[i]*(1.5*c*c-.5);}
  for(int i=0;i<4;i++)if(uRipA[i]>0.){float a=acos(clamp(dot(d,uRip[i].xyz),-1.,1.)),f=uRip[i].w*.42,x=(a-f)*26.;float e=exp(-x*x*.35)*uRipA[i];s+=e*cos(x*2.2)*.011;crest+=e*max(0.,cos(x*2.2));}
  return s;}
`;
/* ground height and slope: from the sharp local patch when near it, from the whole-globe map otherwise */
const BAKEFN=`uniform samplerCube uBake;uniform sampler2D uLoc;uniform vec3 uLC,uLX,uLY;uniform float uLE;
vec4 bakeAt(vec3 d){float k=dot(d,uLC);if(uLE>0.&&k>.5){vec2 p=vec2(dot(d,uLX),dot(d,uLY))/(k*uLE);float e=max(abs(p.x),abs(p.y));
  if(e<.985){vec4 a=textureLod(uLoc,p*.5+.5,0.);return e>.9?mix(a,textureLod(uBake,d,0.),(e-.9)/.085):a;}}return textureLod(uBake,d,0.);}
`;
/* a flash of lightning, and the warm light of a town at night */
const GLOWFN=`uniform vec4 uFlash,uTL;uniform float uLeanIn,uMid;
/* light falls in soft steps, the way a picture book paints it */
float ramp(float x){return .66*smoothstep(-.03,.17,x)+.34*smoothstep(.36,.58,x);}
vec3 lamps(vec3 w,vec3 n,float cw){vec3 v=uTL.xyz-w;float d2=dot(v,v);vec3 l=vec3(1.5,.86,.36)*uTL.w*smoothstep(.12,-.12,cw)*(.35+.65*max(dot(n,normalize(v+1e-6)),0.))/(1.+d2*2600.);
  vec3 f=uFlash.xyz-w;return l+vec3(.75,.85,1.15)*uFlash.w*exp(-dot(f,f)*22.);}
`;
/* full-resolution terrain: smooths the simulated heights, then adds cliffs, crinkled coasts and small craters */
const bakeSh=loc=>[QUAD,HEAD+FACE+`in vec2 vP;out vec4 o;`+(loc?`uniform vec3 uLC,uLX,uLY;uniform float uLE;`:`uniform int uFace;`)+`uniform samplerCube uSurf,uGlow;uniform sampler3D uN3;uniform float uSea,uPock,uSize;
vec4 surf(vec3 d){vec3 a=abs(d);int f;vec2 p;
  if(a.x>=a.y&&a.x>=a.z){f=d.x>0.?0:1;p=vec2(d.x>0.?-d.z:d.z,-d.y)/a.x;}
  else if(a.y>=a.z){f=d.y>0.?2:3;p=vec2(d.x,d.y>0.?d.z:-d.z)/a.y;}
  else{f=d.z>0.?4:5;p=vec2(d.z>0.?d.x:-d.x,-d.y)/a.z;}
  vec2 t=(p*.5+.5)*${N}.-.5,k=fract(t),i=t-k,k2=k*k,k3=k2*k;
  vec2 w0=(1.-k)*(1.-k)*(1.-k)/6.,w1=(4.-6.*k2+3.*k3)/6.,w3=k3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3;
  vec2 h0=(i+w1/g0-.5)/${N}.*2.-1.,h1=(i+w3/g1+1.5)/${N}.*2.-1.;
  return (texture(uSurf,fdir(f,h0))*g0.x+texture(uSurf,fdir(f,vec2(h1.x,h0.y)))*g1.x)*g0.y+(texture(uSurf,fdir(f,vec2(h0.x,h1.y)))*g0.x+texture(uSurf,fdir(f,h1))*g1.x)*g1.y;}
float H(vec3 d){vec4 s=surf(d);float h=s.x,al=h-max(uSea,-.05),wild=1.-.86*texture(uGlow,d).b;   /* people level the ground they live on */
  vec4 a=texture(uN3,d*1.55+.13),b=texture(uN3,d.zxy*3.3+.41),c=texture(uN3,d.yzx*7.1+.7);
  float pl=mix(mix(1.,.34,smoothstep(.002,.012,al)),1.,smoothstep(.02,.045,al));h+=((a.r-.5)*.012+(b.g-.5)*.005+(c.r-.5)*.0022)*pl*wild;
  float m=smoothstep(.012,.045,al)*wild;vec4 k=texture(uN3,d*1.18+.55);float r1=1.-abs(k.a*2.-1.)*1.5,r2=1.-abs(b.a*2.-1.);
  h+=m*((r1*r1-.4)*.026+(r2*r1-.35)*.011);
  if(uPock>0.){float q=texture(uN3,d*.93+.27).b,q2=texture(uN3,d.yzx*2.05+.6).b;
    h+=uPock*((smoothstep(.12,0.,abs(q-.4))*.5-smoothstep(.38,.12,q))*.011+(smoothstep(.12,0.,abs(q2-.4))*.5-smoothstep(.38,.12,q2))*.0045);}
  `+(loc?`{vec4 e=texture(uN3,d*15.3+.2),f=texture(uN3,d.zxy*34.);float q=smoothstep(.0012,.006,al);h+=((e.r-.5)*.0011+(e.g-.5)*.0006+(f.r-.5)*.00028)*q*(.35+.65*wild);}`:``)+`return h;}
void main(){vec3 d=normalize(`+(loc?`uLC+(uLX*vP.x+uLY*vP.y)*uLE`:`fdir(uFace,vP)`)+`),t=normalize(abs(d.y)<.9?cross(d,vec3(0.,1.,0.)):cross(d,vec3(1.,0.,0.))),b=cross(d,t);
  float e=2.4/uSize,h=H(d),x=H(normalize(d+t*e)),y=H(normalize(d+b*e));
  o=vec4(normalize(d-(t*(x-h)+b*(y-h))/e*1.1),h);}`];
/* the ground and the sea. The same picture is drawn twice: the whole globe, and a finely meshed patch wherever the camera is low */
const planetSh=patch=>[HEAD+(patch?`layout(location=0)in vec2 aP;uniform vec2 uOff;`:`layout(location=0)in vec3 aP;`)+`uniform mat3 uQ;uniform mat4 uVP;uniform float uR,uSink;`+BAKEFN+SEAFN+`out vec3 vD,vW;
void main(){`+(patch?`vec2 p=aP+uOff*(1.-aP*aP);`:``)+`vec3 d=`+(patch?`normalize(uLC+(uLX*p.x+uLY*p.y)*uLE)`:`aP`)+`;vec3 w=uQ*d;float c;float h=bakeAt(d).a,s=seaAt(d,w,c);`+(patch?``:`h-=.03*smoothstep(uSink,uSink+.004,dot(d,uLC))*step(.001,uLE);s-=.03*smoothstep(uSink,uSink+.004,dot(d,uLC))*step(.001,uLE);`)+`vD=d;vW=w*uR*(1.+max(h,s));gl_Position=uVP*vec4(vW,1.);}`,
 '#define STEPS 5\n'+HEAD+LIGHT+SEAFN+`in vec3 vD,vW;out vec4 o;uniform samplerCube uSurf,uGlow,uCl;`+BAKEFN+GLOWFN+CUTFN+GRASSFN+(patch?AIRFN+SHADOWFN+DETAILFN+`uniform sampler2D uTown,uTown2;uniform vec4 uTC;uniform vec3 uTX,uTY;uniform float uPave;`:``)+`uniform sampler3D uN3;uniform mat3 uQ,uQc;
uniform float uTemp,uAir,uCloud,uGrow,uDetail,uBio;uniform vec3 uPole,uRockA,uRockB,uSand,uShal,uDeep,uSkyC;uniform vec4 uRing;uniform vec2 uRingAB;
float shade(vec3 d,float h,vec3 L){float c=dot(d,L);if(c<=.0||c>.8)return 1.;vec3 t=normalize(L-d*c);float g=c/sqrt(1.-c*c),s=1.;
  for(int i=1;i<=6;i++){float x=.004+.0042*float(i*i),y=h+x*g+x*x*.5,z=max(texture(uBake,normalize(d+t*x)).a,uSea);s=min(s,1.-clamp((z-y)/(.22*x+.002),0.,1.));}return mix(s,1.,smoothstep(.4,.8,c));}
vec3 hot(float t){t=clamp(t,0.,1.3);return vec3(3.7,.52,.05)*t*t+vec3(1.1,1.75,.5)*pow(t,6.);}
void main(){
  vec3 d=normalize(vD),W=normalize(vW),L=uSun,Lo=L*uQ,Vv=normalize(uCam-vW);
  vec4 bk=bakeAt(d),sf=texture(uSurf,d);vec3 n=normalize(bk.xyz);float h=bk.a,heat=sf.y,life=sf.z,moist=sf.w;
  vec4 nA=texture(uN3,d*1.7),nB=texture(uN3,d.yzx*5.3+.3),nC=texture(uN3,d*13.);vec4 nD=texture(uN3,d.zxy*31.);`+(patch?`vec4 nE=texture(uN3,d*27.);float fd=length(vW-uCam),fn=smoothstep(.85,.28,fd);
  vec4 tw=vec4(0.),t2=vec4(0.);vec2 tp=vec2(0.);{float k=dot(d,uTC.xyz);if(uTC.w>0.&&k>.9){tp=vec2(dot(d,uTX),dot(d,uTY))/k;vec2 p=(tp+(nE.gr-.5)*.0046)/uTC.w;if(max(abs(p.x),abs(p.y))<.985){tw=texture(uTown,p*.5+.5);t2=texture(uTown2,tp/uTC.w*.5+.5);}}}
  detOn(d);vec4 eD=det(0.,62.),gD=det(1.,54.),rD=detR(3.,17.),kD=vec4(0.);if(tw.b>.02)kD=texture(uDet,vec3(tp*118.,2.));`:``)+`
  float crest,sea=seaAt(d,W,crest),dep=sea-h,wet=smoothstep(-.0003,.0004,dep),alt=h-max(sea,-.05);
  float lat=dot(d,uPole),tl=uTemp+36.*(.33-lat*lat)-max(alt,0.)*230.*step(-.5,uSea);
  float slope=(1.-dot(n,d))`+(patch?`*(1.-.72*texture(uGlow,d).b)`:``)+`,cW=dot(W,L);
  /* dry land */
  vec3 rock=mix(uRockA*1.2,uRockB*1.12,cut(.49,nA.r*.62+nB.r*.38));rock*=.95+.1*cut(.5,nC.r);rock=mix(rock,rock*vec3(1.14,1.05,.96)+.03,cut(.042,alt+(nB.g-.5)*.02));
  rock*=mix(1.,.78,cut(.15,slope+(nC.r-.5)*.05));rock*=mix(1.,.84,cut(.3,slope+(nC.g-.5)*.08));vec3 c=rock;
  float bare=1.-smoothstep(.1,.5,uGrow);c=mix(c,vec3(.075,.055,.075)*(.85+.4*cut(.5,nC.r)),bare*.85);
  float hasSea=step(-.5,uSea),shore=alt+(nB.g-.5)*.006;
  c=mix(c,uSand*(.97+.07*cut(.5,nC.g)),hasSea*(1.-cut(.005,shore))*(1.-cut(.17,slope)));
  float lf=cut(.33,life+(nB.r-.5)*.5+(nC.g-.5)*.12)*(1.-cut(.32,slope+(nC.r-.5)*.1))*cut(.0018,alt);
  vec3 gr=grassTint(moist,life,nA.r,nA.g,nB.g,nC.g,smoothstep(10.,1.,tl));`+(patch?`
  /* close to: each kind of ground is a flat colour with a clean, wandering edge and a few things drawn on it */
  float wob=(nE.b-.5)*.2,dirt=cut(.27,tw.r+wob*.3),pave=cut(.36,tw.b),crop=cut(.1,tw.g);vec2 nm=(rD.yz-.5)*.8*(1.-pave);
  c*=mix(1.,.93+.15*rD.a,fn);float soil=1.-smoothstep(.12,.16,slope);c=mix(c,mix(c,mix(vec3(.5,.45,.45),vec3(.95,.89,.8),step(.5,eD.a)),.45),eD.r*.8*fn*soil);nm*=1.-soil*.8;
  gr*=1.+.13*gD.r*fn*(gD.a>.4?1.:-.9);
  float open=1.-smoothstep(.16,.34,dirt*.3+tw.r*.7+pave+crop+wob*.3);float gl2=lf*open;lf=mix(gl2,cut(.46,gl2+wob*.4),fn);
  c*=1.-.13*cut(.2,gl2+wob*.4)*(1.-lf)*fn;
  vec3 tr=mix(uSand,vec3(.74,.5,.29),.62)*.92;tr*=.96+.08*cut(.48,nD.b);tr=mix(tr,mix(vec3(.6,.45,.34),vec3(.95,.87,.75),step(.5,eD.a)),eD.r*.6*fn);
  c=mix(c,gr,lf);c=mix(c,tr,dirt*(1.-pave)*(1.-lf));
  if(crop>0.){float s=tw.g;vec3 cr=mix(vec3(.4,.25,.13),mix(uGrassA*vec3(1.05,1.15,.8),vec3(.74,.47,.1),smoothstep(.5,.7,s)),smoothstep(.18,.24,s+(gD.r-.5)*.1));c=mix(c,cr,crop);}
  if(pave>0.){vec3 st=mix(vec3(.62,.56,.5),mix(vec3(.3,.31,.38),vec3(.68,.71,.77),smoothstep(.75,1.,uPave)),smoothstep(.42,.6,uPave));float ck=mix(1.,.0,smoothstep(.42,.62,uPave)),gp=smoothstep(.2,.5,kD.r);
    vec3 pv=mix(st*mix(1.,.66,ck),st*mix(1.,.9+.22*kD.a,ck),gp);c=mix(c,pv,pave);nm=mix(nm,(kD.yz-.5)*1.1*ck,pave);}
  c*=mix(1.,.8,smoothstep(.0011,.0007,alt)*hasSea);   /* wet at the water's edge */
  float ao=1.-t2.r*.4;`:`c=mix(c,gr,lf);`)+`
  float sn=(1.-cut(-1.3,tl+(nB.r-.5)*9.+(nC.r-.5)*3.))*(1.-cut(.33,slope))*max(uAir,hasSea*.7);c=mix(c,vec3(.86,.91,.98),sn);
  vec3 nl=normalize(n+(nD.rga-.5)*.03*uDetail+(nC.rga-.5)*.05`+(patch?`+(dex*nm.x+dey*nm.y)*fn*(1.-.75*sn)*.6`:``)+`);
  /* water */
  float t=uTime;vec3 col;
  float day=smoothstep(-.12,.22,cW);
  vec3 sT=sunAt(max(max(h,sea),0.),cW)*smoothstep(-.06,.05,cW);
  float ecl=1.;for(int i=0;i<3;i++)if(uMoon[i].w>0.){vec3 m=uMoon[i].xyz-vW;float k=dot(m,L);if(k>0.){float q=length(m-L*k)/uMoon[i].w;ecl=min(ecl,mix(.06,1.,smoothstep(.55,1.45,q)));}}
  if(uRing.w>0.){float k=-dot(vW,uRing.xyz)/dot(L,uRing.xyz);if(k>0.){float r=length(vW+L*k),x=(r-uRingAB.x)/(uRingAB.y-uRingAB.x);if(x>0.&&x<1.)ecl*=1.-uRing.w*.62*smoothstep(0.,.1,x)*smoothstep(1.,.9,x)*(.55+.45*texture(uN3,vec3(x*1.7,.3,.6)).r);}}
  vec3 cd=normalize(uQc*(W+L*.045));float cs=texture(uCl,cd).r;float shadeC=1.-uCloud*.5*smoothstep(.05,.5,cs);
  vec3 sun=uSunCol*sT*ecl*shadeC*1.62;
  vec3 amb=mix(uSkyC,vec3(.6,.56,.95),.4)*(.34*uAir*day)*mix(1.,.8,uCloud*cs)+vec3(.024,.03,.06)*(.5+.6*smoothstep(-.4,.5,dot(d,uCam*uQ/length(uCam))))*(1.+1.5*uMid);
  float sh=shade(d,h,Lo),nd=dot(nl,Lo);`+(patch?`nd=mix(nd,nd*.86+.14,uLeanIn);sh*=smoothstep(.12,.88,shadowAt(vW,normalize(uQ*n)));amb=mix(amb,hemi(nl,d,uSkyC*uAir*.44*day,uSunCol*sT*ecl*shadeC,day)*uAir+NIGHTC*(1.+1.2*uMid),uLeanIn)*ao;sh*=mix(1.,ao,.3);`:``)+`nd=ramp(nd)*max(smoothstep(-.02,.3,cW),uLeanIn);sh=smoothstep(.1,.8,sh);
  vec3 land=c*(sun*nd*sh+amb*(.75+.25*dot(n,d))+lamps(vW,normalize(uQ*nl),cW));
  /* glowing rock: solid when fresh, retreating into cracks as it cools */
  if(heat>.004){float k1=abs(texture(uN3,d*.92+nB.rga*.035+vec3(0.,t*.0008,0.)).g*2.-1.),k2=abs(texture(uN3,d.zxy*2.1+nC.gar*.02-t*.001).a*2.-1.);
    float vein=1.-smoothstep(0.,.05+heat*.34,min(k1,k2*1.5+.05)+(nC.r-.5)*.1),pool=smoothstep(.6,1.1,heat+(nA.r-.5)*.5+(nB.r-.5)*.25);
    float e=clamp(max(vein*smoothstep(0.,.35,heat),pool),0.,1.);land=mix(land,land*.3,smoothstep(.0,.5,heat));land+=hot(e*(.42+.5*heat)+pool*.12)*(.55+.9*nC.r)*(1.+.14*sin(t*.9+nA.r*20.));land+=vec3(.5,.07,.01)*heat*heat*.35;}
  col=land;
  if(wet>0.){
    vec3 g1=texture(uN3,d*7.+vec3(t*.011,-t*.007,t*.004)).rga-.5,g2=texture(uN3,d.yzx*17.-vec3(t*.013,t*.009,-t*.011)).gar-.5,g=g1*.8+g2*.45;g-=d*dot(g,d);
    `+(patch?`g+=(texture(uN3,d.zxy*90.+vec3(t*.05,-t*.04,t*.03)).rga-.5)*.5*fn;`:``)+`vec3 wn=normalize(d+g*.085),R=normalize(L+Vv)*uQ;float ndv=max(dot(wn,Vv*uQ),0.);
    vec3 tr=exp(-max(dep,0.)*vec3(700.,420.,330.)),bed=mix(uSand*.85,rock,.25);
    float sd=exp(-max(dep+(nB.r-.5)*.003,0.)*95.)*3.6,st3=(floor(sd)+smoothstep(.36,.64,fract(sd)))/3.6;vec3 bod=mix(mix(uDeep,uShal,.4)*1.3,uShal*1.3+vec3(0.,.03,.02),st3);
    float wl=max(dot(wn,Lo),0.);
    vec3 wa=(bed*tr+bod*(1.-tr))*(sun*`+(patch?`mix(1.,sh,.7)*`:``)+`(wl*.9+.1*day)+amb*1.3);
    float sp=max(dot(wn,R),0.);
    wa+=uSunCol*sT*ecl*shadeC*(smoothstep(.42,.52,pow(sp,150.)*(.55+.9*nC.r))*mix(.3,.35,uMid)+smoothstep(.3,.6,pow(sp,22.))*mix(.13,.07,uMid));
    `+(patch?`{vec4 wv=detR(4.,30.);wa+=wv.r*smoothstep(-.2,.5,sin(t*.7+wv.a*23.))*smoothstep(.002,.006,dep)*(sun*wl+amb)*.3*fn;}`:``)+`
    float fr=.02+.98*pow(1.-ndv,5.);wa=mix(wa,uSkyC*uAir*day*1.35*(.5+.5*uSunCol),fr*.6);
    float band=sin(dep*1150.+t*.9-nB.r*9.+nA.g*14.),foam=step(dep,.0062)*smoothstep(.86,.93,band*.5+.5+(nC.r-.5)*.25)*.75+smoothstep(.0009,.0006,dep+(nD.r-.5)*.0006)+crest*.9*smoothstep(.5,.56,nC.r+crest*.2);
    wa=mix(wa,vec3(.93,.97,1.)*(sun*wl+amb*1.2),clamp(foam,0.,1.)*.85);
    float it=tl+(nB.r-.5)*7.+(nA.r-.5)*8.+(nC.r-.5)*3.,ice=1.-cut(-2.6,it);
    if(ice>0.){float ck=cut(.028,abs(nB.g-.5))*cut(.022,abs(nC.g-.5)+.03*step(nB.r,.47)),rim=cut(-3.3,it);vec3 ic=mix(mix(vec3(.6,.8,.92),vec3(.76,.89,.96),cut(.5,nB.r)),vec3(.38,.64,.82),(1.-ck)*.7);ic=mix(ic,vec3(.93,.97,1.),rim);
      wa=mix(wa,ic*(sun*max(dot(normalize(d+(nC.rga-.5)*.22),Lo),0.)+amb*1.25),ice*.96);}
    /* at night, living shallows glow */
    float nt=smoothstep(.02,-.2,cW);wa+=vec3(.02,.34,.42)*nt*uAir*smoothstep(.016,.0,dep)*(.35+.65*smoothstep(.2,.9,band*.5+.5))*smoothstep(.45,.7,nA.a*.6+nC.r*.4)*uBio*.4;
    col=mix(col,wa,wet);
  }
  float nt=smoothstep(.06,-.16,cW);vec3 gl=texture(uGlow,d).rgb;
  col+=mix(vec3(2.4,1.25,.42),vec3(1.7,1.75,1.7),gl.g)*nt*(1.-wet)*gl.r*(.25+1.6*smoothstep(.45,.72,nD.r*.6+nC.g*.5))*(1.-.97*uMid);
  /* from lower down it's the ground itself you see, lit by windows and lanterns */
  col+=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.1,1.,.85),.45)*mix(vec3(1.7,.9,.36),vec3(1.35,1.15,.85),gl.g)*nt*(1.-wet)*smoothstep(0.,.9,gl.r)*1.15*uMid*(1.-.75*uLeanIn);
  {vec3 f=uFlash.xyz-vW;col+=vec3(.1,.12,.17)*uFlash.w*exp(-dot(f,f)*14.);}vec3 ro=uCam/uR,rd=-Vv;float t1=length(vW-uCam)/uR;vec2 s=ball(ro,rd,RT);vec3 T;vec3 sc=scatter(ro,rd,max(s.x,0.),t1,T);
  col=col*mix(vec3(1.),T,mix(.5,.25,uLeanIn))+sc*mix(.3,.12,uLeanIn);
  `+(patch?`col=haze(col,fd,uSkyC*uAir,uSunCol*sT*shadeC,day,dot(rd,L));`:``)+`o=vec4(col,1.);}`];
const SHADERS={
bake:bakeSh(false),bakeloc:bakeSh(true),
/* clouds are painted onto their own globe, a face at a time */
cloudbake:[QUAD,HEAD+FACE+`in vec2 vP;out vec4 o;uniform int uFace;uniform sampler3D uN3;uniform float uTime,uCloud;uniform vec4 uStorm[4];
void main(){vec3 d=normalize(fdir(uFace,vP));float t=uTime,add=0.,dark=0.;
  for(int i=0;i<4;i++){float w=uStorm[i].w,m=abs(w);if(m<.01)continue;vec3 S=uStorm[i].xyz;float a=acos(clamp(dot(d,S),-1.,1.));if(a>.7)continue;
    if(w>0.){vec3 X=normalize(cross(S,vec3(.31,.83,.47))),Y=cross(S,X);float ph=atan(dot(d,Y),dot(d,X)),arm=cos(2.*ph+a*30.-t*1.5);add+=m*(.62*exp(-a*a*34.)+.34*arm*exp(-a*a*15.)*smoothstep(.02,.12,a)-.95*smoothstep(.034,.012,a));
      float tw=m*2.6*exp(-a*6.);d=normalize(d*cos(tw)+cross(S,d)*sin(tw)+S*dot(S,d)*(1.-cos(tw)));}
    else add+=m*.5*exp(-a*a*55.);dark+=m*exp(-a*a*(w>0.?26.:60.))*(w>0.?1.:.45);}
  vec3 w=texture(uN3,d*.55+vec3(t*.0021,0.,t*.0013)).rga-.5,q=d*vec3(.8,1.,.8)+w*.17;
  vec3 w2=texture(uN3,q*2.1+t*.0017).gar-.5;
  float a=texture(uN3,q*1.05-vec3(0.,t*.0011,0.)).r,b=1.-texture(uN3,q*1.9+w2*.16+t*.002).b,c=texture(uN3,q*4.1+w2*.2).r,e=1.-texture(uN3,q*4.6+w2*.12).b;
  float n=a*.86+(b-.5)*.52+(c-.5)*.06+(e-.5)*.1+.045+add;
  float lat=abs(d.y);n+=.05*cos(lat*9.4);
  float th=mix(.86,.37,uCloud);
  o=vec4(smoothstep(th-.02,th+.26,n),clamp(dark,0.,1.),0.,1.);}`],
/* the galaxy behind everything */
nebula:[QUAD,HEAD+FACE+`in vec2 vP;out vec4 o;uniform int uFace;uniform sampler3D uN3;uniform vec3 uNa,uNb,uNc;uniform float uSeed;
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*texture(uN3,p).r;p=p.yzx*2.03+.17;a*=.5;}return s;}
void main(){vec3 d=normalize(fdir(uFace,vP)),k=normalize(vec3(.35,.8,-.45));
  vec3 p=d*.42+uSeed;vec3 w=vec3(fb(p+.3),fb(p.zxy+.7),fb(p.yzx+.11))-.485;
  float n=fb(p*1.1+w*.8),m=fb(p.zxy*1.7+w*.9+.4),u=fb(p*3.1+w*.6);
  float band=exp(-pow(dot(d,k)+(n-.485)*1.3,2.)*7.);
  float g=smoothstep(.4,.72,n)*(.35+band),dust=smoothstep(.45,.62,m);
  vec3 c=vec3(.0045,.0065,.013);
  c+=uNa*g*(.3+.7*smoothstep(.4,.66,u))*.55;c+=uNb*band*band*(.12+.5*smoothstep(.42,.66,m));c+=uNc*pow(smoothstep(.5,.8,u*.55+n*.55),2.)*band*.8;
  c*=1.-.72*dust*band*smoothstep(.62,.4,u);
  o=vec4(c,1.);}`],
sky:[QUAD,HEAD+`in vec2 vP;out vec4 o;uniform samplerCube uNeb;uniform vec3 uRX,uRY,uRZ,uSun,uSunCol;uniform float uSunSize,uTime;uniform sampler3D uN3;
void main(){vec3 d=normalize(uRZ+vP.x*uRX+vP.y*uRY);vec3 c=texture(uNeb,d).rgb;
  float a=acos(clamp(dot(d,uSun),-1.,1.))/uSunSize;
  if(a<14.){vec3 r=normalize(d-uSun*dot(d,uSun)+1e-6);float f=texture(uN3,r*.55+vec3(uTime*.004)).r*.6+texture(uN3,r*1.3-uTime*.006).g*.4;
    float disc=smoothstep(1.04,.96,a),limb=sqrt(max(0.,1.-a*a));
    c+=uSunCol*(disc*(3.4+4.6*limb)+vec3(1.,.8,.55)*(.32*exp(-max(a-1.,0.)*(1.9+f*3.4))*(1.-disc)+.03*exp(-a*.36)));}
  o=vec4(c,1.);}`],
stars:[`layout(location=0)in vec4 aD;layout(location=1)in vec3 aC;uniform mat4 uVP;uniform float uTime,uPx;uniform vec3 uCam;out vec3 vC;
void main(){vec4 p=uVP*vec4(uCam+aD.xyz*50.,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);float t=.82+.18*sin(uTime*(1.+fract(aD.x*91.)*2.)+aD.y*70.);
  gl_PointSize=(1.2+aD.w*2.6)*uPx;vC=aC*t*(.25+aD.w*1.7);}`,
 HEAD+`in vec3 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)+.35*max(0.,1.-d)*step(.6,vC.r);o=vec4(vC*a,0.);}`],
planet:planetSh(false),patch:planetSh(true),
/* clouds: a few steps through a thin shell, lit from the sun's side */
clouds:[HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform float uR,uTop;out vec3 vW;void main(){vW=aP*uR*uTop;gl_Position=uVP*vec4(vW,1.);}`,
 '#define STEPS 5\n'+HEAD+LIGHT+`in vec3 vW;out vec4 o;uniform samplerCube uCl;uniform sampler3D uN3;uniform mat3 uQc;uniform float uTop,uAir;uniform vec3 uSkyC;uniform vec4 uMoon[3],uFlash;uniform float uThin;
void main(){vec3 ro=uCam/uR,rd=normalize(vW-uCam);const float lo=1.036;vec2 a=ball(ro,rd,uTop),b=ball(ro,rd,lo);float in0=length(ro),t0=max(a.x,0.),t1=b.x<b.y?b.x:a.y;if(in0<lo){vec2 g=ball(ro,rd,1.);if(g.x<g.y&&g.x>0.)discard;t0=b.y;t1=a.y;}else if(in0<uTop&&!(b.x<b.y&&b.x>0.))t1=a.y;
  t1=min(t1,t0+.3);float K=7.,dt=(t1-t0)/K,al=0.,dk=0.;vec3 c=vec3(0.);
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  for(float i=0.;i<K;i++){vec3 p=ro+rd*(t0+dt*(i+.38+.24*j));float r=length(p);vec3 w=p/r,q=uQc*w;float y=(r-lo)/(uTop-lo);
    vec2 dg=texture(uCl,q).rg;float d=dg.x;if(d<.01)continue;
    d-=(texture(uN3,q*5.).r-.42)*.42*(1.-d*.6);
    float m=smoothstep(0.,.13,d*.98-y);if(m<=0.)continue;
    float s1=texture(uCl,uQc*normalize(w+uSun*.03)).r,s2=texture(uCl,uQc*normalize(w+uSun*.075)).r,cw=dot(w,uSun);
    float lit=exp(-(max(s1-y,0.)*2.1+max(s2-y-.1,0.)*1.5));lit=mix(lit,smoothstep(.25,.6,lit),.7);
    float A=1.-exp(-m*dt*78.);vec3 T=sunAt(r-1.,cw)*smoothstep(-.14,.1,cw);
    float e=1.;for(int k=0;k<3;k++)if(uMoon[k].w>0.){vec3 v=uMoon[k].xyz-w*uR;float g=dot(v,uSun);if(g>0.)e=min(e,mix(.1,1.,smoothstep(.55,1.45,length(v-uSun*g)/uMoon[k].w)));}
    vec3 L=uSunCol*T*e*(1.02*lit+.14)+mix(uSkyC,vec3(.7,.64,1.),.5)*.5*uAir*smoothstep(-.15,.3,cw)*(.5+.5*y)+vec3(.012,.015,.024);
    L*=1.-.88*dg.y;dk+=dg.y*A*(1.-al);vec3 fv=uFlash.xyz/uR-p;L+=vec3(.8,.9,1.3)*uFlash.w*exp(-dot(fv,fv)*18.);c+=L*A*(1.-al);al+=A*(1.-al);if(al>.97)break;}
  if(al<.003)discard;
  vec2 s=ball(ro,rd,RT);vec3 T;vec3 sc=scatter(ro,rd,max(s.x,0.),t0+.01,T);
  o=vec4(c*T+sc*(al-dk*.8)*.75,al)*.96*mix(uThin,min(1.,uThin*1.6),clamp(dk,0.,1.));}`],
air:[HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform float uR;out vec3 vW;void main(){vW=aP*uR*1.255;gl_Position=uVP*vec4(vW,1.);}`,
 '#define STEPS 10\n'+HEAD+LIGHT+`in vec3 vW;out vec4 o;void main(){vec3 ro=uCam/uR,rd=normalize(vW-uCam);vec2 s=ball(ro,rd,RT);if(s.y<s.x)discard;vec2 g=ball(ro,rd,.995);
  float e=g.x<g.y&&g.x>0.?g.x:s.y;vec3 T,c=scatter(ro,rd,max(s.x,0.),e,T);float a=1.-dot(T,vec3(.3333)),g2=dot(c,vec3(.33));c=max(mix(vec3(g2),c,1.4),0.);o=vec4(c*.9,a);}`],
/* loose bodies: rocks, ice, moons, whales */
body:[HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aT;uniform mat4 uVP,uM;out vec3 vW,vN,vO;out float vT;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vO=aP;vT=aT;gl_Position=uVP*w;}`,
 HEAD+`in vec3 vW,vN,vO;in float vT;out vec4 o;uniform sampler3D uN3;uniform vec3 uSun,uSunCol,uA,uB,uCam,uSkyC;uniform float uR,uKind,uHeat,uAir,uSeed,uFadeIn,uFill;uniform mat4 uM;
float CS(float e,float x){float w=fwidth(x)+.004;return smoothstep(e-w,e+w,x);}
void main(){vec3 n=normalize(vN),p=vO*mix(.55,.42,step(.5,uKind))+uSeed;vec4 a=texture(uN3,p),b=texture(uN3,p.zxy*2.7+.2);vec3 c;
  if(uKind>2.5){c=vT>5.5?vec3(.78,.84,.88):vec3(.075,.13,.2);c*=.8+.4*b.r;}
  else{ /* two flat greys, and craters drawn as a dark dish with a pale lip */
    c=mix(uA,uB,CS(.5,a.r*.6+b.r*.4))*1.05;float f=texture(uN3,uKind>.5?p*1.5:p*2.2).b,f2=texture(uN3,p.yzx*3.1).b;
    c*=1.+.2*(1.-CS(.4,f));c*=1.-.34*(1.-CS(.31,f));c*=1.-.16*(1.-CS(.26,f2));
    if(uKind>.5&&uKind<1.5)c=mix(c,c*vec3(.62,.64,.74),CS(.54,texture(uN3,vO*.33+uSeed).r));}
  float k=dot(vW,uSun),sh=1.;vec3 tint=vec3(1.);if(k<0.){float q=length(vW-uSun*k)/uR;sh=smoothstep(.96,1.05,q);tint=mix(vec3(.2,.045,.02)*uAir,vec3(1.),sh);}
  float nd=max(dot(n,uSun),0.);nd=.42*CS(.04,nd)+.4*CS(.34,nd)+.1*nd;vec3 up=normalize(vW);
  vec3 l=c*(uSunCol*(uKind>.5&&uKind<1.5?1.75:2.4)*nd*tint+uSkyC*uAir*.12*max(0.,-dot(n,up))*smoothstep(-.3,.6,dot(up,uSun))+vec3(.02,.023,.032)*(1.+.8*max(dot(n,normalize(uCam-vW)),0.)));
  if(uKind>1.5&&uKind<2.5)l+=c*uSunCol*.35*pow(1.-max(dot(n,normalize(uCam-vW)),0.),2.);
  if(uKind>2.5){vec3 h=normalize(uSun+normalize(uCam-vW));l+=uSunCol*tint*pow(max(dot(n,h),0.),60.)*.8;}
  l+=c*uFill*(.35+.65*max(dot(n,normalize(uCam-vW)),0.));l+=vec3(3.4,.9,.14)*uHeat*(.35+smoothstep(.45,.7,b.a)*1.5);
  o=vec4(l*uFadeIn,1.);}`],
birds:[HEAD+`layout(location=0)in vec3 aP;layout(location=3)in vec4 iA;layout(location=4)in vec3 iB;uniform mat4 uVP;uniform float uTime;out float vS;out vec3 vU;
void main(){vec3 u=normalize(iA.xyz),f=normalize(iB-u*dot(iB,u)),s=cross(u,f);float w=sin(uTime*9.+iA.w*50.)*.5+.25*sin(uTime*1.1+iA.w*9.);vec3 p=aP;p.y+=abs(p.z)*w;
  float z=clamp((uVP*vec4(iA.xyz,1.)).w*.9,.045,1.);   /* seen from a street, a bird is a bird */
  gl_Position=uVP*vec4(iA.xyz+(f*p.x+u*p.y+s*p.z)*.0125*z,1.);vS=.8+w*.35;vU=u;}`,
 HEAD+`in float vS;in vec3 vU;out vec4 o;uniform vec3 uSun,uSunCol;void main(){o=vec4(vec3(.8,.82,.86)*vS*(uSunCol*1.3*smoothstep(-.1,.3,dot(vU,uSun))+.03),1.);}`],
aurora:[HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform mat3 uQ;uniform vec3 uX,uY,uZ;uniform float uR,uTime;out vec2 vP;out vec3 vU;out float vK;
void main(){float a=aP.x*6.28318,k=aP.z;float col=.36+.09*k+.05*sin(a*3.+uTime*.07+k*2.)+.03*sin(a*7.-uTime*.11+k*4.)+.012*sin(a*19.+uTime*.3);col=k>1.5?3.14159-col+.12:col;
  vec3 d=uX*sin(col)*cos(a)+uZ*sin(col)*sin(a)+uY*cos(col);vU=uQ*d;vP=aP.xy;vK=k;gl_Position=uVP*vec4(vU*uR*(1.045+.15*aP.y),1.);}`,
 HEAD+`in vec2 vP;in vec3 vU;in float vK;out vec4 o;uniform sampler3D uN3;uniform vec3 uSun;uniform float uTime,uPow;
void main(){float a=vP.x*6.28318;vec3 q=vec3(cos(a),sin(a),vK*.7);float r=texture(uN3,vec3(q.xy*2.6,uTime*.012+vK)).g,s=texture(uN3,vec3(q.xy*7.,uTime*.03)).a,m=texture(uN3,vec3(q.xy*.45,uTime*.006+vK*.3)).r;
  float y=clamp(vP.y,0.,1.),i=smoothstep(.3,.75,r*.6+s*.45)*smoothstep(.36,.62,m)*smoothstep(0.,.07,y)*pow(1.-y,1.6)*(.7+.6*s);
  float n=smoothstep(.12,-.3,dot(normalize(vU),uSun));vec3 c=mix(vec3(.12,1.,.55),vec3(.45,.25,1.),smoothstep(.15,.8,y));c=mix(c,vec3(1.,.3,.55),smoothstep(.06,0.,y)*.4);
  o=vec4(c*i*n*uPow*1.7,0.);}`],
ringdust:[HEAD+`layout(location=0)in vec4 aS;uniform mat4 uVP;uniform vec3 uX,uY,uZ;uniform float uA,uW,uAge,uTh,uGM,uPx,uR;out float vB;out vec3 vW;
void main(){float s=smoothstep(0.,14.,uAge),a=uA+(aS.x-.5)*uW*(.12+.88*s),th=uTh+(aS.y-.5)*.22*exp(-uAge*.2)+sqrt(uGM/(a*a*a))*uAge+aS.y*6.28318*smoothstep(8.,40.,uAge)*.35;
  float z=(aS.z-.5)*(.16*exp(-uAge*.16)*sin(th*1.+aS.y*30.)+.012);vW=(uX*cos(th)+uZ*sin(th))*a+uY*z;vec4 p=uVP*vec4(vW,1.);gl_Position=p;gl_PointSize=clamp((.0065+.015*aS.w*aS.w*aS.w*aS.w)*uPx/p.w,1.,9.);vB=.35+.65*aS.w;}`,
 HEAD+`in float vB;in vec3 vW;out vec4 o;uniform vec3 uSun,uSunCol,uA3;uniform float uR,uAlpha;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=dot(vW,uSun),s=k<0.?smoothstep(.97,1.03,length(vW-uSun*k)/uR):1.;
  float a=smoothstep(1.,.4,d)*uAlpha;o=vec4(uA3*(uSunCol*1.05*s+.025)*vB*a,a);}`],
ringdisc:[HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uX,uY,uZ;uniform float uA,uW;out vec3 vW;out float vX;
void main(){vX=aP.y;float a=aP.x*6.28318,r=uA+(aP.y-.5)*uW;vW=(uX*cos(a)+uZ*sin(a))*r;gl_Position=uVP*vec4(vW,1.);}`,
 HEAD+`in vec3 vW;in float vX;out vec4 o;uniform sampler3D uN3;uniform vec3 uSun,uSunCol,uA3,uCam,uY;uniform float uR,uAlpha;
void main(){float k=dot(vW,uSun),s=k<0.?smoothstep(.97,1.03,length(vW-uSun*k)/uR):1.;float b=texture(uN3,vec3(vX*1.7,.3,.6)).r*.6+texture(uN3,vec3(vX*5.3,.1,.2)).g*.4;b=.12+.88*smoothstep(.36,.66,b);
  b*=smoothstep(0.,.08,vX)*smoothstep(1.,.93,vX)*(1.-.85*smoothstep(.035,.0,abs(vX-.66)));float a=b*.46*uAlpha;
  float fw=pow(max(0.,-dot(normalize(uCam-vW),uSun)),3.);
  o=vec4(mix(uA3,uA3*vec3(.72,.66,.62),smoothstep(.35,.6,texture(uN3,vec3(vX*.9,.7,.1)).r))*(uSunCol*(.85+.7*fw)*s*(.35+.65*abs(dot(uY,uSun)))+.02)*a,a);}`],
dots:[HEAD+`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in float aK;uniform mat4 uVP;uniform float uPx;out vec4 vC;out float vK;
void main(){vec4 p=uVP*vec4(aP.xyz,1.);gl_Position=p;gl_PointSize=clamp(aP.w*uPx/p.w,1.,180.);vC=aC;vK=aK;}`,
 HEAD+`in vec4 vC;in float vK;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=vK>1.5?smoothstep(1.,.72,d):(exp(-d*d*4.5)-.011)*vC.a;if(vK>1.5)a*=vC.a;o=vec4(vC.rgb*a,a*(vK<.5?1.:vK>1.5?1.:0.));}`],
mark:[HEAD+`uniform mat4 uVP;uniform vec3 uP,uX,uZ;uniform float uS;out vec2 vP;void main(){vP=vec2((gl_VertexID&1)*2-1,(gl_VertexID&2)-1);gl_Position=uVP*vec4(uP+(uX*vP.x+uZ*vP.y)*uS,1.);}`,
 HEAD+`in vec2 vP;out vec4 o;uniform vec3 uC;uniform float uTime,uAlpha,uFill;void main(){float r=length(vP),a=atan(vP.y,vP.x)+uTime*.6;float p=.82+.05*sin(uTime*4.);
  float l=smoothstep(.055,.02,abs(r-p))*smoothstep(-.35,.1,cos(a*4.))+smoothstep(.09,.03,r)+.16*smoothstep(p,.1,r)+uFill*smoothstep(.05,.02,abs(r-.55));o=vec4(uC*l*uAlpha,0.);}`],
/* finishing: glow, tone, grain */
down:[QUAD,HEAD+`in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec2 uPxl;uniform float uCut;vec3 g(vec2 p){vec3 c=min(texture(uT,p).rgb,vec3(24.));return uCut>0.?c*smoothstep(uCut*.55,uCut*1.6,max(c.r,max(c.g,c.b))):c;}
void main(){vec2 u=vP*.5+.5;o=vec4((g(u)*4.+g(u+uPxl)+g(u-uPxl)+g(u+vec2(uPxl.x,-uPxl.y))+g(u+vec2(-uPxl.x,uPxl.y)))/8.,1.);}`],
up:[QUAD,HEAD+`in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec2 uPxl;uniform float uK;void main(){vec2 u=vP*.5+.5,h=uPxl;vec3 c=vec3(0.);
  c+=texture(uT,u+vec2(-h.x*2.,0.)).rgb+texture(uT,u+vec2(h.x*2.,0.)).rgb+texture(uT,u+vec2(0.,h.y*2.)).rgb+texture(uT,u-vec2(0.,h.y*2.)).rgb;
  c+=2.*(texture(uT,u+h).rgb+texture(uT,u-h).rgb+texture(uT,u+vec2(h.x,-h.y)).rgb+texture(uT,u+vec2(-h.x,h.y)).rgb);o=vec4(c/12.*uK,1.);}`],
final:[QUAD,HEAD+`in vec2 vP;out vec4 o;uniform sampler2D uT,uG;uniform float uTime,uFade,uExp,uNear;
/* printed, not filmed: hues stay clean as they brighten, with no grain and barely any falloff at the corners */
void main(){vec2 u=vP*.5+.5;vec3 c=texture(uT,u).rgb+texture(uG,u).rgb*mix(1.,.7,uNear);c=max(c*uExp*(1.-.07*dot(vP,vP))-.0008,0.);
  float m=max(max(c.r,max(c.g,c.b)),1e-4),k=1.-exp(-m*1.42);vec3 a=mix(c/m*k,vec3(k),.8*smoothstep(1.3,6.,m));float l=dot(a,vec3(.2126,.7152,.0722));a=max(mix(vec3(l),a,1.18),0.);a=pow(clamp(a,0.,1.),vec3(1./2.2));a=mix(a,a*a*(3.-2.*a),.3);
  a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.004;o=vec4(a*uFade,1.);}`]
};
