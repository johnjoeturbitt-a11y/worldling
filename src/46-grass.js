/* ---------- storybook grass, crops, flowers and pebbles ----------
   A square of tufts that keeps up with you. The card decides where each one grows from the same maps that colour the ground, so nothing is stored. */
Object.assign(SHADERS,{blades:[HEAD+`layout(location=0)in vec4 aP;uniform mat4 uVP;uniform mat3 uQ;uniform float uR,uTime,uSea,uTemp,uCell,uGrown,uPeb,uSnow;uniform int uN;uniform vec2 uAt;uniform vec3 uFC,uFX,uFY,uTX,uTY,uPole,uSand,uRockA,uCam;uniform vec4 uTC;uniform samplerCube uSurf;uniform sampler3D uN3;uniform sampler2D uTown,uTown2;
`+BAKEFN+`float cut(float e,float x){return step(e,x);}
`+GRASSFN+`out vec3 vC,vU,vW,vN;out float vY,vL;
uint pc(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return(w>>22u)^w;}
vec4 rnd4(ivec2 g,uint k){uint a=pc(uint(g.x+40000)+pc(uint(g.y+40000)+k)),b=pc(a);return vec4(float(a&65535u),float(a>>16u),float(b&65535u),float(b>>16u))/65535.;}
void main(){int id=gl_InstanceID;ivec2 g=ivec2(id%uN,id/uN)-uN/2+ivec2(uAt);vec4 r=rnd4(g,1u),q=rnd4(g,7u);vec2 p=(vec2(g)+r.xy)*uCell;vec3 d=normalize(uFC+uFX*p.x+uFY*p.y);
  vec4 bk=bakeAt(d),sf=textureLod(uSurf,d,0.);float alt=bk.a-max(uSea,-.05),slope=1.-dot(normalize(bk.xyz),d),lat=dot(d,uPole),tl=uTemp+36.*(.33-lat*lat)-max(alt,0.)*230.;
  vec4 tw=vec4(0.),t2=vec4(0.);vec2 tp=vec2(0.);if(uTC.w>0.){float k=dot(d,uTC.xyz);tp=vec2(dot(d,uTX),dot(d,uTY))/(k*uTC.w);if(k>.9&&max(abs(tp.x),abs(tp.y))<.985){tw=textureLod(uTown,tp*.5+.5,0.);t2=textureLod(uTown2,tp*.5+.5,0.);}}
  float edge=1.-smoothstep(.8,1.,max(abs(float(g.x)-uAt.x),abs(float(g.y)-uAt.y))/float(uN)*2.),k=0.,H=1.,wide=1.,fl=0.;vec3 c,u=d,top;float wind=uTime*1.7+dot(p,vec2(95.,60.)),bend=.18+.16*sin(wind)+.1*sin(wind*2.3+r.z*6.);
  vec4 nA=textureLod(uN3,d*1.7,0.),nB=textureLod(uN3,d.yzx*5.3+.3,0.),nC=textureLod(uN3,d*13.,0.);
  if(uPeb>.5){k=step(r.z,.1+.5*smoothstep(.1,.5,tw.r)*(1.-tw.b)+.5*smoothstep(.004,.0014,alt)*step(-.5,uSea)+.3*smoothstep(.1,.3,slope))*(1.-smoothstep(.25,.5,tw.b))*step(.0004,alt)*(1.-smoothstep(.3,.6,t2.r));float s=.00012+.00034*q.x*q.x*q.x+.00008*q.y;k*=s/.001*step(q.w,.55);c=mix(mix(uSand,vec3(.8,.76,.72),.5),mix(uRockA,vec3(.5,.5,.54),.5),step(.5,q.z));top=c;H=.7;bend=0.;}
  else{float lf=smoothstep(.1,.5,sf.z+(nB.r-.5)*.5+(nC.g-.5)*.18)*(1.-smoothstep(.2,.42,slope))*smoothstep(.001,.0034,alt)*smoothstep(-4.,2.,tl),bare=smoothstep(.06,.34,tw.r+tw.b)+smoothstep(.45,.8,t2.r);
    c=grassTint(sf.w,sf.z,nA.r,nA.g,nB.g,nC.g,smoothstep(10.,1.,tl));float tall=smoothstep(.5,.56,nB.r*.6+nC.r*.4),clump=smoothstep(.44,.5,textureLod(uN3,d*61.,0.).r);k=step(r.z,lf*(1.-bare)*(.16+.8*clump*(.45+.55*tall)))*(.75+.4*q.x+.3*tall*q.y);top=c*mix(vec3(1.2,1.2,1.),vec3(1.42,1.34,.98),q.z);
    if(tw.g>.15){float s=smoothstep(.45,.8,tw.g);k=step(r.z,1.2)*(1.15+.35*q.x)*smoothstep(.15,.3,tw.g);H=1.95;c=mix(uGrassA*.9,vec3(.62,.4,.1),s);top=mix(uGrassA*vec3(1.35,1.6,.9),vec3(1.05,.74,.2),s);wide=1.1;}
    else if(q.w>.9){fl=1.;k=step(.35,k)*(1.05+.35*q.x);float a=fract(q.w*131.);top=a<.3?vec3(1.05,1.,.92):a<.5?vec3(1.1,.75,.12):a<.7?vec3(.85,.13,.1):a<.85?vec3(.55,.3,.95):vec3(1.,.45,.6);if(aP.w<.5){fl=0.;top=c*1.2;H=.72;}else{c=aP.y<.2?vec3(1.05,.72,.1):top;}}}
  k*=uGrown*edge;vec3 t=normalize(abs(u.y)<.9?cross(u,vec3(0.,1.,0.)):cross(u,vec3(1.,0.,0.))),b=cross(u,t);float a=r.w*6.2832+aP.w*1.31,ca=cos(a),sa=sin(a);vec3 x=t*ca+b*sa,z=b*ca-t*sa;
  vec3 off;if(uPeb>.5){off=(x*aP.x+u*(aP.y*H-.12)+z*aP.z)*.001*k;vN=uQ*normalize(x*aP.x+u*(aP.y+.25)+z*aP.z);}
  else{float y=aP.y,h=.00125*H*(.75+.5*fract(aP.w*.37+r.w));off=(x*(aP.x*.00021*wide+(aP.w-2.)*.00021)+z*((fract(aP.w*.618)-.5)*.0005+y*y*h*(bend+.35*(fract(aP.w*.77+q.z)-.3)))+x*y*y*(aP.w-2.)*.00022+t*y*y*h*bend*.6+u*y*h)*k;
    if(fl>.5){float pa=r.w*6.2832+aP.w*1.5708,cp=cos(pa),sp=sin(pa),hh=.00125*.72*(.75+.5*fract(r.w));vec3 pd=t*cp+b*sp,pq=b*cp-t*sp;off=(u*hh*.98+t*hh*bend*.35+pd*y*.00046+pq*aP.x*(y<.2?.0001:.00025)+u*y*(1.-y)*.0003)*k;}vN=uQ*u;}
  float base=max(bk.a,uSea);vW=(uQ*(d*(1.+base-.00008)+off))*uR;vU=uQ*u;vY=aP.y;vC=mix(c,top,uPeb>.5?1.:aP.y*aP.y*.55+aP.y*.45);vC=mix(vC,vec3(.72,.78,.86),smoothstep(.5,-3.,tl)*.85*step(uPeb,.5)*aP.y);vL=k;gl_Position=uVP*vec4(vW,1.);}`,
 '#define STEPS 3\n'+HEAD+LIGHT+GLOWFN+AIRFN+SHADOWFN+`in vec3 vC,vU,vW,vN;in float vY,vL;out vec4 o;uniform float uAir,uCloud,uPeb;uniform vec3 uSkyC;uniform samplerCube uCl;uniform mat3 uQc;
void main(){if(vL<.02)discard;vec3 u=normalize(vU),n=normalize(vN),V=normalize(uCam-vW);float cw=dot(u,uSun),day=smoothstep(-.12,.22,cw),cs=texture(uCl,uQc*normalize(u+uSun*.045)).r,sh=smoothstep(.12,.88,shadowAt(vW,u));
  vec3 sT=uSunCol*sunAt(.02,cw)*smoothstep(-.06,.05,cw)*(1.-uCloud*.5*smoothstep(.05,.5,cs));float root=uPeb>.5?1.:.9+.1*vY,nd=ramp(uPeb>.5?dot(n,uSun)*.9+.1:max(cw,0.)*.86+.14),back=uPeb>.5?0.:pow(max(dot(-V,uSun),0.),3.)*vY*.25;
  vec3 l=vC*(sT*1.62*sh*(nd+back)*root+(hemi(n,u,uSkyC*uAir*.44*day,sT,day)*uAir+NIGHTC*(1.+1.2*uMid))*root+lamps(vW,u,cw));
  vec3 ro=uCam/uR,rd=-V;vec2 s=ball(ro,rd,RT);float dist=length(vW-uCam);vec3 T,sc=scatter(ro,rd,max(s.x,0.),dist/uR,T);l=l*mix(vec3(1.),T,mix(.5,.25,uLeanIn))+sc*mix(.3,.12,uLeanIn);o=vec4(haze(l,dist,uSkyC*uAir,sT,day,dot(rd,uSun)),1.);}`]});
/* how much this phone can take: 0 is everything, 2 is the least. It only ever steps down, and only if frames are slow. */
let tier=0;const GRASSN=[104,76,52],PEBN=[46,36,24],SHN=[2048,1536,1024];
function initGround(){
  /* fine detail, painted once */
  const D=512,t=G.det=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,D,D,5);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  {const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.viewport(0,0,D,D);use('detail');for(let l=0;l<5;l++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,l);set({uLayer:l});tri();gl.flush()}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  /* five blades to a tuft: x across, y up, w which blade */
  {const p=[],ix=[];for(let b=0;b<5;b++){const o=p.length/4;p.push(-1,0,0,b,1,0,0,b,-.78,.5,0,b,.78,.5,0,b,0,1,0,b);ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}G.tuft=mesh([[0,4,new Float32Array(p)]],new Uint16Array(ix))}
  {const g=ico(0),r=rng(3),v=g.v.map(d=>{const k=.8+.4*r();return[d[0]*k,d[1]*k,d[2]*k,0]});G.peb=mesh([[0,4,flatF(v)]],new Uint16Array(g.f.flat()))}
  initShade()}
function initShade(){if(G.sh){gl.deleteTexture(G.sh);gl.deleteFramebuffer(G.shF)}const n=G.shN=SHN[tier];G.sh=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.sh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  G.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,G.sh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function setTier(t){if(t===tier)return;tier=t;if(G.sh)initShade();grassAt=null}
/* the field of tufts is pinned to the town, or to the ground patch where there's no town, so it never slides */
function drawBlades(u,h){
  const grown=smooth(.3,.17,eye.gd)*smooth(.2,.6,eye.near);if(grown<.02||W.green<.01&&!h)return;const C=h?h.d:loc.C,X=h?h.X:loc.X,Y=h?h.Y:loc.Y,k=V.dot(eye.f,C);if(k<.8)return;
  const cell=.00128*[1,1.16,1.38][tier],b=look,n=toBody(cam.z),f=V.norm(V.mad(eye.f,V.norm(V.mad(n,eye.f,-V.dot(n,eye.f))),-.004)),kk=V.dot(f,C),at=[Math.round(V.dot(f,X)/kk/cell),Math.round(V.dot(f,Y)/kk/cell)];
  const v={...u,uCl:4,uFC:C,uFX:X,uFY:Y,uAt:at,uCell:cell,uGrown:grown,uPeb:0,uN:GRASSN[tier]};use('blades',v);draw(G.tuft,null,GRASSN[tier]**2);
  const c2=cell*2.1;set({uPeb:1,uCell:c2,uAt:[Math.round(V.dot(f,X)/kk/c2),Math.round(V.dot(f,Y)/kk/c2)],uN:PEBN[tier]});draw(G.peb,null,PEBN[tier]**2)}
