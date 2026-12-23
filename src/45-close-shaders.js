/* ---------- shaders for everything built, worn, ridden or grown ---------- */
const KITIN=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aT;layout(location=3)in vec4 iA;layout(location=4)in vec4 iB;layout(location=5)in vec4 iC;layout(location=6)in vec2 aU;
uniform mat4 uVP;uniform mat3 uQ;uniform float uR,uTime,uSway,uSea,uShake,uFound,uTop;uniform vec3 uSun;uniform vec4 uDuck,uNearD;uniform vec3 uEye0;`;
/* iA: where on the globe, and size. iB: height above ground, heading, a private random number, and how built (0-1) or ruined (2) it is.
   For people iB.x is what they're doing (+16 old, +32 blessed, +64 sick, +128 masked, +256 scorched), iB.w sets them out of step, and iC.w is how far off the ground they are.
   iC: colour, and for things that aren't people whether they float.
   uDuck: buildings between you and what you're looking at sink out of the way. uNearD: trees near your feet are swapped for leafy ones. */
const kitVS=folk=>`${folk?'#define FOLK\n':''}`+HEAD+KITIN+BAKEFN+`out vec3 vN,vU,vW,vO,vNo,vR;out vec2 vUV;flat out int vT;flat out float vPt;out float vH;flat out vec4 vC;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void swing(inout vec3 p,inout vec3 n,float y,float a){p.xy=rot(p.xy-vec2(0.,y),a)+vec2(0.,y);n.xy=rot(n.xy,a);}
void main(){
  float part=floor(aT/32.+.001);int pt=int(aT-part*32.+.5);vec3 u=iA.xyz,p=aP,n=aN;float yaw=iB.y,k=1.,sink=0.;
#ifdef FOLK
  float st=mod(iB.x,16.),fl=floor(iB.x/16.+.001),ph=uTime+iB.w,leg=0.,aL=.05*sin(ph*1.7),aR=-.05*sin(ph*1.7),lift=0.,nod=.05*sin(ph*.9),lie=0.;bool tool=false,load=false,staff=mod(fl,2.)>.5;
  /* chests rise and fall. Storybook people: a big head on a short, round body, so you can read a face from up here. PERSON_TOP=1.056 */
  if(part>4.5&&part<5.5)p=(p-vec3(0.,.83,0.))*vec3(1.5,1.62,1.5)+vec3(0.,.83,0.);else if(part<.5||part>6.5&&part<7.5)p.xz*=1.14+.03*sin(ph*2.1)*step(.55,p.y);
  if(st<.5){}
  else if(st<1.5){leg=sin(ph*9.)*.6;aL=-leg*.8;aR=leg*.8;lift=abs(cos(ph*9.))*.04;yaw+=.08*sin(ph*9.);}
  else if(st<2.5){aR=1.35+sin(ph*5.5)*.95;aL=.5;leg=.12;tool=true;nod=-.18;}
  else if(st<3.5){leg=-1.45;lift=-.36;aL=aR=2.1+.45*sin(ph*1.1);nod=.25+.2*sin(ph*1.1);}
  else if(st<4.5){aL=2.7+.35*sin(ph*8.);aR=2.7-.35*sin(ph*8.);lift=abs(sin(ph*6.5))*.13;nod=.25;}
  else if(st<5.5){leg=1.45;lift=-.4;aL=aR=.75+.12*sin(ph*1.3);}
  else if(st<6.5){leg=sin(ph*15.)*.9;aL=2.5+.45*sin(ph*17.);aR=2.5-.45*sin(ph*15.);lift=abs(cos(ph*14.))*.05;}
  else if(st<7.5){lie=1.;}
  else if(st<8.5){float q=ph*(mod(floor(fl/8.),2.)>.5?13.:7.);leg=sin(q)*(q>ph*9.?.8:.5);aL=aR=1.2;lift=abs(cos(q))*.03;load=true;}
  else if(st<9.5){leg=.35*sin(ph*4.);aR=1.5+sin(ph*9.)*1.05;aL=.9;tool=true;lift=abs(sin(ph*9.))*.03;}
  else if(st<10.5){yaw+=sin(ph*.8)*2.6+ph*1.2;leg=sin(ph*8.)*.45;aL=1.5+sin(ph*4.)*1.1;aR=1.5-sin(ph*4.)*1.1;lift=abs(sin(ph*8.))*.07;}
  else if(st<11.5){aR=2.35+.08*sin(ph*3.);nod=.45;}
  else if(st<12.5){aR=1.15+.1*sin(ph*1.2);aL=1.05;tool=true;nod=-.15;}
  else if(st<13.5){aL=.45;aR=.45;nod=-.55;}
  else if(st<14.5){leg=sin(ph*11.)*.9;aL=2.2+sin(ph*13.)*.9;aR=2.2+cos(ph*12.)*.9;nod=.3*sin(ph*9.);}
  else{aL=aR=1.75;nod=-.35+.12*sin(ph*1.3);leg=.05*sin(ph*3.);}
  if(part>.5){
    if(part<1.5)swing(p,n,.47,leg);else if(part<2.5)swing(p,n,.47,st>2.5&&st<3.5||st>4.5&&st<5.5?leg:-leg);
    else if(part<3.5)swing(p,n,.78,aL);else if(part<4.5)swing(p,n,.78,aR);else if(part<5.5)swing(p,n,.84,nod);
    else if(part<6.5){if(tool)swing(p,n,.78,aR);else p=vec3(0.,.5,0.);}
    else if(part<7.5){float q=clamp((.5-p.y)*2.,0.,1.);p.x+=q*(abs(leg)*.2*(p.x>0.?1.:-1.)-.03*step(.1,abs(leg)))+q*.025*sin(ph*2.3+p.z*9.);if(lift<-.2){p.y=max(p.y,.36);}}
    else if(part<8.5){if(!load)p=vec3(0.,.5,0.);}
    else if(!staff||tool||lie>.5||lift<-.2)p=vec3(0.,.5,0.);}
  p.y=p.y*.9+lift*.9;if(lie>.5){swing(p,n,0.,1.5);p.y+=.09;}
  if(st>13.5&&st<14.5&&iC.w>.0006)swing(p,n,.5,ph*4.5);
#else
  if(part>.5){float a=uTime*(part<1.5?.9:1.3)+iB.z*9.,y=part<1.5?.77:1.35;p.yz=rot(p.yz-vec2(y,0.),a)+vec2(y,0.);n.yz=rot(n.yz,a);}
  if(iB.w>1.5){float q=.07+.24*pow(fract(sin(dot(floor(p.xz*8.)+iB.z*7.,vec2(12.9898,78.233)))*43758.5),2.);p.y=min(p.y,q);}else p.y*=iB.w;
  /* footings reach down to meet a slope */
  if(uFound>0.&&aP.y<.004&&aU.x<1.5)p.y-=uFound;
  p.xz+=vec2(sin(uTime*47.+iB.z*30.),cos(uTime*41.+iB.z*50.))*.045*uShake*p.y;
  if(uSway>0.){p.x+=(sin(uTime*1.3+iB.z*40.+u.x*9.)*.035+.012*sin(uTime*3.1+p.y*7.+iB.z*20.))*p.y*p.y*uSway;if(pt==1)p+=n*.012*sin(uTime*2.7+dot(aP,vec3(21.,17.,26.))+iB.z*50.);}
  if(uNearD.w!=0.&&(dot(u,uNearD.xyz)>abs(uNearD.w))==(uNearD.w>0.))k=0.;sink=.0012;
#endif
  vec3 t=normalize(abs(u.y)<.9?cross(u,vec3(0.,1.,0.)):cross(u,vec3(1.,0.,0.))),b=cross(u,t);float c=cos(yaw),s=sin(yaw);vec3 x=t*c+b*s,z=b*c-t*s;
  float g=bakeAt(u).a,base=max(g,uSea);if(iC.w<.5)k*=smoothstep(.0008,.0032,g-uSea);else{sink=0.;base+=.0006*sin(uTime*1.4+iB.z*20.)*step(abs(iB.x),.004);}
#ifdef FOLK
  float hi=iC.w;if(hi!=0.)k=1.;
#else
  float hi=iB.x;
  if(uDuck.w>0.){vec3 a=uDuck.xyz-uEye0;float L=length(a),r=9.,q=0.,wd=0.;for(int i=0;i<4;i++){vec3 w=uQ*u*uR*(1.+base+iA.w*uTop*(.15+.28*float(i)))-uEye0;float z=dot(w,a)/L,e=length(w-a/L*z);if(e<r){r=e;q=z;}}wd=.014*clamp(1.-q/L,0.,1.);p.y*=mix(1.,.16/max(1.,uTop),uDuck.w*smoothstep(iA.w*.78+.012+wd,iA.w*.45+.004+wd,r)*smoothstep(L*.97,L*.8,q));}
#endif
  vec3 off=(x*p.x+u*p.y+z*p.z)*iA.w*k,q=u*(1.-sink+base+hi)+off;vW=uQ*q*uR;vR=uQ*off*uR;vN=uQ*(x*n.x+u*n.y+z*n.z);vU=uQ*u;vT=pt;vPt=part;vO=aP;vNo=aN;vC=iC;vH=iB.z;vUV=aU;
#ifdef FOLK
  vC.w=fl;
#else
  vC.w=iB.w>1.5?1.:0.;
#endif
  gl_Position=uVP*vec4(vW,1.);}`;
const kitFS=folk=>`${folk?'#define FOLK\n':''}#define STEPS 3\n`+HEAD+LIGHT+GLOWFN+AIRFN+SHADOWFN+`in vec3 vN,vU,vW,vO,vNo,vR;in vec2 vUV;flat in int vT;flat in float vPt;in float vH;flat in vec4 vC;out vec4 o;
uniform vec3 uLeafA,uLeafB,uBloom,uSkyC,uGrassA,uGrassB;uniform float uAir,uCloud,uSnow,uAge,uBase;uniform samplerCube uCl;uniform sampler3D uN3;uniform mat3 uQc;
/* a picture-book paintbox: clean colours, and a few chunky marks where a photograph would have a thousand small ones */
const vec3 PAL[32]=vec3[32](vec3(.3,.155,.08),vec3(0.),vec3(.83,.74,.56),vec3(.64,.16,.08),vec3(.2,.46,.66),vec3(.43,.43,.47),vec3(.47,.255,.115),vec3(.76,.5,.15),vec3(.62,.38,.19),vec3(.16,.185,.26),vec3(.58,.195,.115),vec3(.2,.5,.72),vec3(.85,.85,.84),vec3(0.),vec3(1.,.6,.08),vec3(.5,.95,.9),vec3(1.,.5,.12),vec3(.76,.7,.6),vec3(.84,.77,.62),vec3(.72,.47,.25),vec3(.05,.035,.035),vec3(0.),vec3(0.),vec3(0.),vec3(0.),vec3(.34,.165,.08),vec3(.58,.63,.7),vec3(.78,.74,.68),vec3(.25,.125,.06),vec3(0.),vec3(.88,.84,.75),vec3(.8,.09,.06));
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float n3(vec3 p){return texture(uN3,p).r;}
/* a rounded block in each square of a grid. Only a few are picked out: a darker one is under nought, a paler one over. */
float blocks(vec2 q,float keep,float s){vec2 id=floor(q),g=abs(fract(q)-.5);float w=h1(id.x*3.7+id.y*11.3+floor(vH*31.)),m=1.-smoothstep(.1-s,.1+s,length(max(g-vec2(.36,.27),0.)));return w<keep?m*(w<keep*.5?-1.:1.):0.;}
void main(){
  vec3 n=normalize(vN),u=normalize(vU),V=normalize(uCam-vW);float cw=dot(u,uSun),day=smoothstep(-.12,.22,cw),night=smoothstep(.1,-.08,cw),up=dot(n,u);vec3 c=PAL[vT],em=vec3(0.);float h=vH,gloss=0.,wrap=.1;
  float fw=length(fwidth(vO)),fine=smoothstep(.05,.015,fw),mid=smoothstep(.12,.04,fw);bool panel=vUV.x>1.5&&vUV.x<3.5,ring=vUV.x>3.5,box=vUV.x>-.5&&vUV.x<1.5;vec2 pu=vec2(vUV.x-2.,vUV.y);
  float ang=atan(vO.z,vO.x)/6.28318,al=ring?(vUV.x-4.):abs(vNo.x)>abs(vNo.z)?vO.z:vO.x;vec2 wq=abs(vNo.y)>.75?vO.xz:vec2(al*(ring?1.7:1.),vO.y);
#ifndef FOLK
  if(vT==1){c=mix(uLeafA,uLeafB,.1+.8*fract(h*7.3));if(h>.93)c=uBloom;float k=n3(vO*1.9+h*9.);c*=mix(.72,1.2,smoothstep(-.45,.62,up+(k-.5)*.7))*(1.+.14*smoothstep(.55,.58,n3(vO*3.1+h*3.))*fine);wrap=.26;}
  else if(vT==0){c*=.9+.2*smoothstep(.0,.5,vO.y);float a=ang*9.+2.*n3(vO*1.5);c*=1.-.22*smoothstep(.36,.42,abs(fract(a)-.5))*fine;}
  else if(vT==2){float a=h1(floor(h*97.));vec3 t=a<.2?c:a<.36?vec3(.88,.62,.26):a<.5?vec3(.84,.44,.32):a<.64?vec3(.42,.62,.74):a<.77?vec3(.55,.7,.44):a<.88?vec3(.74,.56,.72):vec3(.88,.84,.78);c=mix(c,t,uAge>2.5?.85:.3);c*=.93+.12*smoothstep(0.,.8,vO.y);c*=1.+.07*blocks(wq*vec2(5.,8.)+floor(vO.y*8.)*.5,.09,.05+8.*fw)*fine;if(uBase>0.)c=mix(c*vec3(.7,.66,.7),c,smoothstep(.034-fw,.034+fw,vO.y));}
  else if(vT==19){c=mix(c,vec3(.8,.56,.33),h1(floor(h*41.)));c*=1.+.12*blocks(wq*vec2(6.,11.)+vec2(floor(vO.y*11.)*.37,0.),.2,.04+11.*fw)*mid;c=mix(c*.8,c,smoothstep(.03-fw,.03+fw,vO.y));}
  else if(vT==5&&vUV.x<-.5){c=mix(vec3(.45,.43,.46),vec3(.36,.37,.42),h);c=mix(c,c*1.28,smoothstep(.45,.6,up));}
  else if(vT==11&&ring&&vO.y<1.&&abs(vNo.y)>.9){float r=length(vO.xz),k=n3(vec3(vO.xz*2.4,uTime*.07)),w=fract(r*11.-uTime*.35+k*1.2);c=mix(vec3(.1,.5,.68),vec3(.3,.76,.84),smoothstep(.5,.54,k));c=mix(c,vec3(.93,.98,1.),smoothstep(.09,.05,abs(w-.5))*smoothstep(.02,.07,r)*.75);}
  else if(vT==5||vT==27){bool mar=vT==27;vec2 q=wq*(mar?vec2(4.5,8.):vec2(6.,10.5));q.x+=h1(floor(q.y))*.8;c=mar?c:mix(c,vec3(.56,.5,.45),h1(floor(h*29.)));c*=1.+(mar?.07:.17)*blocks(q,mar?.2:.42,.03+(mar?8.:10.)*fw)*mid;if(!mar&&uBase>0.)c=mix(c*.82,c,smoothstep(.03-fw,.03+fw,vO.y));}
  else if(vT==10){vec2 q=wq*vec2(9.,18.);q.x+=mod(floor(q.y),2.)*.5;c=mix(c,vec3(.66,.3,.18),h1(floor(h*29.)));c*=1.+.2*blocks(q,.34,.03+16.*fw)*mid;c=mix(c*.8,c,smoothstep(.03-fw,.03+fw,vO.y));}
  else if(vT==6||vT==28){float p=(abs(vNo.y)>.75?vO.x:al)*(ring?9.:12.),w=h1(floor(p)+floor(h*17.));if(vT==6){c*=1.+(w-.5)*.22*mid;c*=1.-.34*smoothstep(.43-9.*fw,.47,abs(fract(p)-.5))*mid;}}
  else if(vT==7){float a=(ring||vUV.x<-.5?ang*26.:al*15.),y=vO.y*(ring?8.:9.)+.16*abs(fract(a)-.5)*2.,f=fract(y),s=.03+9.*fw;c*=mix(1.,.93+.13*h1(floor(y)+floor(h*9.)),mid);c*=1.-.26*(1.-smoothstep(.12-s,.12+s,f))*mid;c*=1.-.13*smoothstep(.40,.46,abs(fract(a*.5+floor(y)*.31)-.5))*step(.4,f)*fine;}
  else if(vT==3){float a=h1(floor(h*71.));bool late=uAge>2.5;c=a<.3?c:a<.5?vec3(.74,.3,.08):late&&a<.66?vec3(.13,.29,.5):late&&a<.8?vec3(.1,.38,.35):late&&a<.9?vec3(.38,.19,.44):vec3(.5,.1,.13);
    float x=ring?(vUV.x-4.)*18.:al*10.,y=vO.y*9.5,r=floor(y),s=.03+9.*fw;x+=mod(r,2.)*.5;float e=fract(x)-.5,d=.4*(1.-sqrt(max(0.,1.-3.9*e*e)))+.06,w=h1(floor(x)*5.1+r*9.7);c*=1.+(w-.5)*.18*mid;c*=1.-.3*(1.-smoothstep(d-s,d+s,fract(y)))*mid;}
  else if(vT==4){vec2 q=panel?pu:fract(wq*vec2(5.,5.)),d=min(q,1.-q);float s=.003+length(fwidth(q)),fr=1.-smoothstep(.13-s,.13+s,min(d.x,d.y*1.2)),ml=1.-min(smoothstep(.03-s,.03+s,abs(q.x-.5)),smoothstep(.028-s,.028+s,abs(q.y-.56))),on=step(.2,h1(floor(vO.x*9.+20.)+floor(vO.y*8.)*7.+floor(vO.z*9.+20.)*13.+floor(h*61.)));
    vec3 gl=mix(vec3(.16,.42,.66),vec3(.42,.74,.9),q.y);gl=mix(gl,vec3(.9,.97,1.),.3*(1.-smoothstep(.07-s,.07+s,abs(q.x+q.y*.8-1.02))));float f=max(fr,ml*.95);c=mix(gl,uAge>2.5?vec3(.9,.87,.8):vec3(.38,.205,.1),f);em=mix(vec3(1.5,.82,.22),vec3(1.5,.98,.42),h1(floor(h*61.)+floor(vO.z*9.)))*night*on*(1.-f);}
  else if(vT==20&&panel){vec2 q=pu,a=vec2(q.x-.5,max(q.y-.69,0.)*1.6);float s=.003+length(fwidth(q)),e=length(a);if(e>.5)discard;float g=h1(floor(h*43.)),fr=smoothstep(.39-s,.39+s,e);
    if(uAge<.5)c=mix(vec3(.075,.045,.04),vec3(.4,.24,.12),fr);else{c=g<.24?vec3(.62,.14,.08):g<.44?vec3(.08,.36,.42):g<.6?vec3(.13,.24,.52):g<.78?vec3(.16,.4,.16):vec3(.76,.44,.07);c*=1.-.24*(1.-smoothstep(.015,.02+s,abs(abs(a.x)-.13)))*fine;c=mix(c,uAge>2.5?vec3(.9,.86,.78):vec3(.3,.16,.08),fr);c=mix(c,vec3(1.,.74,.2),1.-smoothstep(.045-s,.045+s,length((q-vec2(.76,.44))*vec2(1.,1.6))));}}
  else if(vT==11||vT==17){bool gls=vT==11;vec2 q=abs(vNo.x)>.5?vO.zy:vO.xy,r;float wd=fwidth(q.x)/max(fwidth(vUV.x),1e-6);r=vec2(ring?(vUV.x-4.)*16.:vUV.x*max(1.,floor(wd*(gls?7.:6.4)+.5)),vO.y*3.42);vec2 g=fract(r),id=floor(r);float s=.003+length(fwidth(r)),wq2=length(max(abs(g-vec2(.5,.53))-(gls?vec2(.29,.25):vec2(.2,.2)),0.)),w=1.-smoothstep(.07-s,.07+s,wq2),wf=(1.-smoothstep(.125-s,.125+s,wq2))*fine;if(abs(vNo.y)>.6||!box&&!ring){w=0.;wf=0.;}
    float a=h1(id.x*3.1+id.y*17.3+floor(h*83.)*5.7),k=h1(floor(h*31.));vec3 gl=mix(vec3(.14,.42,.7),vec3(.4,.74,.92),g.y)*(.9+.2*a);gl=mix(gl,vec3(.9,.97,1.),.24*(1.-smoothstep(.06-s,.06+s,abs(g.x+g.y*.7-.95))));
    vec3 fr=gls?mix(vec3(.72,.8,.88),vec3(.55,.7,.84),k):k<.25?vec3(.86,.62,.44):k<.45?vec3(.6,.76,.66):k<.65?vec3(.86,.76,.5):k<.82?vec3(.58,.7,.84):vec3(.84,.6,.62);c=mix(mix(fr,vec3(.95,.92,.86),wf*.8),gl,w);em=mix(vec3(1.5,.9,.32),vec3(.95,1.2,1.4),step(.75,a))*.8*w*night*step(.36,a);}
  else if(vT==13){c=vC.rgb*1.15;if(!panel&&(uAge<4.5&&abs(vNo.y)>.4||abs(vNo.y)>.4&&abs(vNo.y)<.985)){float s=6.*fw;c=mix(c,vec3(.93,.89,.8),smoothstep(.25-s,.25+s,abs(fract(al*7.+.25)-.5)));}wrap=.2;}
  else if(vT==8){float k=n3(vO*1.5+h*8.),s=fract(ang*7.);c=mix(c,vec3(.72,.5,.28),h);c=mix(c,c*vec3(.7,.62,.6),smoothstep(.55,.57,k));c*=1.-.3*smoothstep(.45,.47,abs(s-.5))*mid;}
  else if(vT==9||vT==26){if(vT==9&&abs(vNo.y)>.25&&!ring)c*=1.-.2*smoothstep(.36,.42,abs(fract(al*9.)-.5))*mid;gloss=.35;}
  else if(vT==14)gloss=.8;
  else if(vT==12)gloss=.18;
  else if(vT==30)c*=1.-.13*smoothstep(.52,.56,n3(vO*5.+h));
  else if(vT==15)em=vec3(.4,1.2,1.1)*(.5+1.*night)*(.88+.12*sin(uTime*2.+h*30.));
  else if(vT==16){float k=n3(vec3(vO.xz*3.,vO.y*2.-uTime*1.4)),y=vO.y+(k-.5)*.35;em=mix(mix(vec3(3.6,2.5,.7),vec3(3.,1.25,.2),smoothstep(.09,.11,y)),vec3(2.2,.5,.1),smoothstep(.19,.21,y))*(.9+.1*sin(uTime*13.+h*40.));c=vec3(0.);}
  else if(vT==29)c=mix(uGrassA,uGrassB,fract(h*3.7))*(1.+1.4*vO.y);
  else if(vT==31)em=ring||panel?vec3(1.5,.13,.07)*night*(.6+.4*step(0.,sin(uTime*3.+h*9.))):vec3(0.);
  /* a paler line of paint along the edges of anything square-cut, so shapes stay easy to read */
  if(box&&vT!=16&&vT!=15&&vT!=29&&vT!=1){vec2 e=min(vUV,1.-vUV)/max(fwidth(vUV),1e-5)*fw*.8;c*=1.+.2*(1.-smoothstep(.009,.013,min(e.x,e.y)))*fine;}
  if(uBase>0.)c*=1.-.2*(1.-smoothstep(0.,.09,vO.y));
#else
  float fl=vC.w;bool face=vPt>4.5&&vPt<5.5,mask=mod(floor(fl/8.),2.)>.5;
  if(vT==21){float a=fract(h*17.3);c=a<.2?vec3(.86,.5,.32):a<.4?vec3(.7,.38,.2):a<.6?vec3(.47,.235,.12):a<.8?vec3(.27,.125,.07):vec3(.93,.62,.45);if(mod(floor(fl/4.),2.)>.5)c=mix(c,vec3(.5,.68,.32),.45);wrap=.2;
    if(face&&vNo.x>.12){vec2 q=vec2(vO.z,vO.y-.93);float s=.0015+fw*.5,ax=abs(q.x),blink=step(.035,fract((uTime+h*37.)*.23));
      c=mix(c,mix(c,vec3(.95,.24,.18),.42),1.-smoothstep(.0135-s,.0135+s,length((vec2(ax,q.y)-vec2(.049,-.026))*vec2(1.,1.35))));
      vec2 e=vec2(ax-.0285,q.y);float eye=mix(length(e*vec2(1.,4.5)),length(e*vec2(1.,.66)),blink);c=mix(c,vec3(.035,.02,.025),1.-smoothstep(.0118-s,.0118+s,eye));
      c=mix(c,vec3(1.),(1.-smoothstep(.0042-s*.5,.0042+s*.5,length(vec2(q.x*sign(q.x)-.0245,q.y-.0062))))*blink);
      float mo=q.y+.034-q.x*q.x*9.;c=mix(c,vec3(.34,.07,.06),(1.-smoothstep(.0035-s,.0035+s,abs(mo)))*step(ax,.0195));}
    if(face&&mask){float b=1.-smoothstep(.03,.033,abs(vO.y-.924));vec2 q=vec2(abs(vO.z)-.0285,vO.y-.93);float ey=vNo.x>.12?1.-smoothstep(.016,.018,length(q*vec2(1.,.8))):0.;c=mix(c,vec3(.03,.026,.035),b*(1.-ey));if(b*ey>.5)c=mix(vec3(.9),vec3(.03),1.-smoothstep(.007,.009,length(q)));}}
  else if(vT==22){float a=fract(h*29.7);c=a<.35?vec3(.06,.04,.045):a<.6?vec3(.2,.095,.045):a<.78?vec3(.45,.2,.06):a<.9?vec3(.62,.18,.05):vec3(.85,.56,.16);if(mod(fl,2.)>.5)c=vec3(.74,.73,.74);c*=1.+.35*(1.-smoothstep(.007,.011,abs(vO.y-.985+.25*vO.z*vO.z)))*fine;if(face&&mask)c=mix(c,vec3(.03,.026,.035),1.-smoothstep(.03,.033,abs(vO.y-.924)));}
  else if(vT==23){c=mix(vC.rgb*1.2,vC.rgb*mix(vec3(.8,.75,.8),vec3(1.7,1.6,1.45),fract(h*11.1)),.7);if(fract(h*63.7)>.4){float y=vO.y;if(vPt>6.5&&vPt<7.5||vPt<.5)c=mix(c,mix(vec3(.95,.8,.42),vec3(.92,.88,.8),step(.5,fract(h*21.))),max(1.-smoothstep(.013,.017,abs(y-.785)),1.-smoothstep(.016,.02,abs(y-.565)))*mid);}wrap=.18;}
  else if(vT==24){float a=fract(h*41.3);c=a<.25?vec3(.36,.24,.15):a<.5?vec3(.68,.56,.4):a<.75?vec3(.17,.24,.42):vec3(.72,.55,.2);c=mix(c,vC.rgb*1.1,.25);wrap=.18;}
  else if(vT==8){c=mix(vec3(.3,.135,.065),vec3(.5,.25,.1),step(.5,fract(h*13.7)));c*=1.-.3*smoothstep(.6,.62,n3(vO*vec3(11.,8.,11.)+h*9.));}
  else if(vT==30)c*=1.-.12*smoothstep(.52,.56,n3(vO*4.+h));
  else if(vT==26||vT==14)gloss=.6;else if(vT==15)em=vec3(.4,1.2,1.1)*(.5+night);
  if(mod(floor(fl/2.),2.)>.5)em+=vec3(1.,.7,.25)*(.1+.42*pow(1.-max(dot(n,V),0.),2.));
  if(fl>15.5){c=vec3(.05,.045,.05);em=vec3(.7,.2,.04)*smoothstep(.6,.64,n3(vO*3.+uTime*.05));}
  c*=.84+.16*smoothstep(.0,.3,vO.y);
#endif
#ifndef FOLK
  if(vC.w>.5){c=mix(c*.4,vec3(.13,.11,.12),.5);em=vec3(0.);gloss=0.;}
#endif
  {float sn=smoothstep(.485,.515,up+(n3(vO*2.6+h*7.)-.5)*.2);
#ifndef FOLK
    /* a roof wears its snow as one blanket, stopping short of the edges */
    if((vT==3||vT==7)&&vUV.x>=0.&&vUV.x<=1.&&up>.15){vec2 e=min(vUV,1.-vUV);float k=min(e.x*1.4,e.y)-.05-.09*n3(vO*vec3(5.,5.,5.)+h*7.),w=fwidth(k)+.002;sn=smoothstep(-w,w,k);}
#endif
    c=mix(c,vec3(.86,.91,.98),uSnow*sn*(vT==15||vT==16?0.:1.));}
  float cs=texture(uCl,uQc*normalize(u+uSun*.045)).r,rn=dot(n,uSun),nd=ramp(rn*(1.-wrap)+wrap),sh=smoothstep(.12,.88,shadowAt(vW,n));vec3 sT=uSunCol*sunAt(.02,cw)*smoothstep(-.06,.05,cw)*(1.-uCloud*.5*smoothstep(.05,.5,cs)),sun=sT*1.62*sh;
  vec3 l=c*(sun*nd+hemi(n,u,uSkyC*uAir*.44*day,sT,day)*uAir+NIGHTC*(1.+1.5*uMid)+lamps(vW,n,cw));
  if(gloss>0.)l+=sun*gloss*.5*smoothstep(.5,.6,pow(max(dot(n,normalize(uSun+V)),0.),18.))*(.4+.6*c);
  l+=c*(uSkyC*.6+.3)*day*uAir*.3*smoothstep(.62,.78,1.-abs(dot(n,V)))*smoothstep(-.2,.4,up)*(uLeanIn*.7+.3);
#ifndef FOLK
  if(vT==1)l+=c*sun*vec3(1.1,1.15,.5)*.22*pow(max(dot(-V,uSun),0.),3.);   /* light coming through leaves */
#endif
  l+=em;vec3 ro=uCam/uR,rd=-V;vec2 s=ball(ro,rd,RT);float dist=length(vW-uCam);vec3 T,sc=scatter(ro,rd,max(s.x,0.),dist/uR,T);
  l=l*mix(vec3(1.),T,mix(.5,.25,uLeanIn))+sc*mix(.3,.12,uLeanIn);o=vec4(haze(l,dist,uSkyC*uAir,sT,day,dot(rd,uSun)),1.);}`;
Object.assign(SHADERS,{...SHADERSX,
kit:[kitVS(false),kitFS(false)],folk:[kitVS(true),kitFS(true)],
/* the same shapes seen from the sun, to find out what's in shadow */
kitshade:[kitVS(false),HEAD+`out vec4 o;void main(){o=vec4(1.);}`],folkshade:[kitVS(true),HEAD+`out vec4 o;void main(){o=vec4(1.);}`],
patchshade:[HEAD+`layout(location=0)in vec2 aP;uniform mat3 uQ;uniform mat4 uVP;uniform float uR,uSea;uniform vec2 uOff;`+BAKEFN+`void main(){vec2 p=aP+uOff*(1.-aP*aP);vec3 d=normalize(uLC+(uLX*p.x+uLY*p.y)*uLE);gl_Position=uVP*vec4(uQ*d*uR*(1.+max(bakeAt(d).a,uSea)-.0045),1.);}`,HEAD+`out vec4 o;void main(){o=vec4(1.);}`],
/* heights are read back from the card so taps and labels land on the ground you see */
sound:[QUAD,HEAD+`in vec2 vP;out vec4 o;uniform sampler2D uLoc;void main(){float h=clamp((texture(uLoc,vP*.5+.5).a+.2)*2.,0.,.9999)*255.;o=vec4(floor(h)/255.,fract(h),0.,1.);}`],
/* a shaft of light standing on the ground */
beam:[HEAD+`uniform mat4 uVP;uniform vec3 uP,uN,uCam;uniform float uH,uW;out vec2 vP;void main(){vP=vec2((gl_VertexID&1)*2-1,(gl_VertexID&2)/2);vec3 s=normalize(cross(uN,uCam-uP));gl_Position=uVP*vec4(uP+uN*uH*vP.y+s*uW*vP.x*(1.+vP.y*.6),1.);}`,
 HEAD+`in vec2 vP;out vec4 o;uniform vec3 uC;uniform float uAlpha,uTime;uniform sampler3D uN3;void main(){float x=abs(vP.x),y=vP.y,r=texture(uN3,vec3(vP.x*.35,y*.5-uTime*.05,uTime*.03)).r;
  float a=(exp(-x*x*9.)*.55+exp(-x*x*90.)*.9)*smoothstep(1.,.35,x)*pow(1.-y,1.5)*smoothstep(0.,.02,y)*(.55+.9*r);o=vec4(uC*a*uAlpha,0.);}`],
/* a shelter of light over a town */
dome:[HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uP;uniform float uS;out vec3 vN,vW;void main(){vN=aP;vW=uP+aP*uS;gl_Position=uVP*vec4(vW,1.);}`,
 HEAD+`in vec3 vN,vW;out vec4 o;uniform sampler3D uN3;uniform vec3 uCam,uC;uniform float uAlpha,uTime,uHit;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);float f=pow(1.-abs(dot(n,v)),2.5),w=texture(uN3,n*1.1+uTime*.02).b,l=smoothstep(.09,.0,abs(w-.45));
  o=vec4(uC*(f*.8+l*(.12+uHit)+.03+uHit*.3)*uAlpha,0.);}`],
/* rain falling past the camera */
rain:[HEAD+`layout(location=0)in vec4 aP;uniform mat4 uVP;uniform vec3 uP,uX,uY,uZ;uniform float uTime,uS;out float vA;void main(){float y=fract(aP.y-uTime*(1.5+aP.x*.5));vec3 p=uP+(uX*(aP.x*2.-1.)+uZ*(aP.z*2.-1.))*uS+uY*(y*.9-aP.w*.05)*uS+uX*aP.w*.008*uS;vA=smoothstep(0.,.1,y)*(1.-aP.w*.8);gl_Position=uVP*vec4(p,1.);}`,
 HEAD+`in float vA;out vec4 o;uniform float uAlpha;uniform vec3 uC;void main(){o=vec4(uC,1.)*vA*uAlpha;}`],
/* one stroke of lightning */
bolt:[HEAD+`layout(location=0)in vec4 aP;uniform mat4 uVP;uniform vec3 uCam;uniform float uW;layout(location=1)in vec3 aN;out float vX;void main(){vec3 s=normalize(cross(aN,uCam-aP.xyz));vX=aP.w;gl_Position=uVP*vec4(aP.xyz+s*aP.w*uW,1.);}`,
 HEAD+`in float vX;out vec4 o;uniform float uAlpha;void main(){float x=abs(vX);o=vec4(vec3(1.4,1.8,3.)*exp(-x*x*7.)+vec3(6.,6.5,8.)*smoothstep(.3,.08,x),0.)*uAlpha;}`]
});
