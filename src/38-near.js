/* ---------- what the ground is painted with up close: shadows and a few drawn details ----------
   These pieces of shader are shared by the ground, the grass and everything standing on it. */
/* shadows from a map drawn from the sun's side. uShK: how strong, one texel, how far to step off the surface, depth slack */
const SHADOWFN=`uniform highp sampler2DShadow uSh;uniform mat4 uLVP;uniform vec4 uShK;
float shadowAt(vec3 w,vec3 n){if(uShK.x<=0.)return 1.;vec3 p=(uLVP*vec4(w+n*uShK.z*(1.7-max(dot(n,uSun),0.)),1.)).xyz;float e=max(abs(p.x),abs(p.y));if(e>.985||p.z>1.)return 1.;p=p*.5+.5;p.z-=uShK.w;
  float t=uShK.y,s=texture(uSh,p)*2.+texture(uSh,p+vec3(t,.45*t,0.))+texture(uSh,p+vec3(-.45*t,t,0.))+texture(uSh,p+vec3(-t,-.45*t,0.))+texture(uSh,p+vec3(.45*t,-t,0.));
  return mix(1.,s/6.,uShK.x*smoothstep(.985,.78,e));}
`;
/* the light a town square throws back up at you, and air that softens distance */
const AIRFN=`const vec3 NIGHTC=vec3(.03,.036,.075);
vec3 hemi(vec3 n,vec3 u,vec3 sky,vec3 sun,float day){float k=dot(n,u),g=dot(sky,vec3(.33));vec3 s=mix(sky,g*vec3(.98,.9,1.5),.5);return s*(.86+.3*k)+sun*vec3(.085,.07,.055)*(1.-.75*k)*day;}
vec3 haze(vec3 c,float dist,vec3 sky,vec3 sunc,float day,float mu){float a=.2*uLeanIn*(1.-exp(-max(dist-.09,0.)*1.5));return mix(c,(mix(sky,vec3(dot(sky,vec3(.33))),.4)*.92+sunc*(.055+.2*pow(max(mu,0.),7.)))*day+vec3(.012,.017,.03),a);}
`;
/* colours of grass, so blades and the ground under them always match */
/* a clean edge at any distance: as sharp as the screen can show and no sharper */
const CUTFN=`float cut(float e,float x){float w=fwidth(x)*.8+.0008;return smoothstep(e-w,e+w,x);}
`;
const GRASSFN=`uniform vec3 uGrassA,uGrassB,uForest;
/* two greens and a deeper one, laid down in patches with a clean edge, like cut paper */
vec3 grassTint(float moist,float life,float nAr,float nAg,float nBg,float nCg,float cool){float w=moist+(nAr-.5)*.9;vec3 g=mix(uGrassB,uGrassA,.4*cut(.38,w)+.6*cut(.58,w));g=mix(g,uForest*1.25,cut(.52,nAg*.5+nBg*.3+life*.28+moist*.1-.02)*.5);g*=.96+.09*cut(.5,nCg);return mix(g,uGrassB*.95,cool*.6);}
`;
/* five sheets of drawn detail: pebbles in earth, tufts in grass, cobbles, rock in flat planes, and wavelets. Height, slope both ways, and a mask */
const SHADERSX={detail:[`out vec2 vP;void main(){vP=vec2((gl_VertexID&1)*4-1,(gl_VertexID&2)*2-1);gl_Position=vec4(vP,0.,1.);}`,`precision highp float;precision highp int;in vec2 vP;out vec4 o;uniform int uLayer;
uint pc(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return(w>>22u)^w;}
vec2 h2(vec2 p,float P){p=mod(p,P);uint a=pc(uint(p.x)+pc(uint(p.y)+uint(P)*131u));return vec2(float(a&65535u),float(a>>16u))/65535.;}
float vn(vec2 p,float P){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i,P).x,h2(i+vec2(1,0),P).x,f.x),mix(h2(i+vec2(0,1),P).x,h2(i+vec2(1,1),P).x,f.x),f.y);}
float fb(vec2 u,float P){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(u*P,P);P*=2.;a*=.5;}return s;}
vec4 wo(vec2 p,float P,float j){vec2 i=floor(p),f=p-i,id=vec2(0.);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=h2(i+g,P),q=g+.5+(r-.5)*j-f;float d=dot(q,q);if(d<a){b=a;a=d;id=r;}else if(d<b)b=d;}return vec4(sqrt(a),sqrt(b),id);}
vec2 earth(vec2 u){float h=0.,m=.5;for(int k=0;k<2;k++){float P=k==0?9.:19.;vec4 w=wo(u*P+(k==0?0.:.4),P,.8);float r=(k==0?.14:.18)+.12*w.w;if(w.z>(k==0?.86:.82)){float d=smoothstep(r,r*.78,w.x);if(d>h){h=d;m=w.w>.6?1.:0.;}}}return vec2(h,m);}
vec2 grass(vec2 u){float h=0.,m=.5;for(int k=0;k<2;k++){float P=k==0?9.:13.;vec2 p=u*P+(k==0?0.:.5),i=floor(p),f=p-i;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=h2(i+g+float(k)*17.,P),r2=h2(i+g+float(k)*31.+5.,P);if(r2.x>.62)continue;for(int j=-1;j<2;j++){float a=1.57+float(j)*.55;vec2 d=vec2(cos(a),sin(a)),q=f-g-r;float l=.3+.1*r2.y-.06*abs(float(j)),t=clamp(dot(q,d)/l,0.,1.),w=.06*(1.-t*.75),s=length(q-d*t*l),b=smoothstep(w,w*.6,s);if(b>h){h=b;m=r.y;}}}}return vec2(h,m);}
vec2 cobble(vec2 u){vec4 w=wo(u*8.,8.,.5);float e=w.y-w.x,s=smoothstep(.07,.2,e);return vec2(s*(.8+.2*smoothstep(.2,.5,e)),.1+.9*w.z);}
vec2 rock(vec2 u){vec4 w=wo(u*5.,5.,1.);float c=smoothstep(.02,.06,w.y-w.x);return vec2(.35+.5*w.z*c,w.w);}
/* small curled strokes that say water */
vec2 waves(vec2 u){float h=0.,m=.5,P=7.;vec2 p=u*P,i=floor(p),f=p-i;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),a=h2(i+g+3.,P),b=h2(i+g+29.,P);if(b.x>.5)continue;vec2 q=f-g-a;float l=.2+.16*b.y,t=clamp(abs(q.x)/l,0.,1.),s=abs(q.y+.05-.13*t*t),w=.045*(1.-t*t*.8);float d=smoothstep(w,w*.5,s)*smoothstep(1.,.9,t);if(d>h){h=d;m=a.y;}}return vec2(h,m);}
vec2 F(vec2 u){return uLayer==4?waves(u):uLayer==0?earth(u):uLayer==1?grass(u):uLayer==2?cobble(u):rock(u);}
void main(){vec2 u=vP*.5+.5;float e=1./640.;vec2 a=F(u);float x=F(u+vec2(e,0.)).x,y=F(u+vec2(0.,e)).x,k=uLayer==1?.0:uLayer==2?.05:.04;o=vec4(a.x,.5-(x-a.x)/e*k*.5,.5-(y-a.x)/e*k*.5,a.y);}`]};
/* reading those sheets on a round world: pick the flattest side, and keep the slopes honest across the join */
const DETAILFN=`uniform highp sampler2DArray uDet;vec2 dq,dgx,dgy;vec3 dex,dey;
void detOn(vec3 d){vec3 a=abs(d),x=dFdx(d),y=dFdy(d);
  if(a.x>=a.y&&a.x>=a.z){dq=d.yz/a.x;dgx=x.yz;dgy=y.yz;dex=vec3(0.,1.,0.);dey=vec3(0.,0.,1.);}
  else if(a.y>=a.z){dq=d.xz/a.y;dgx=x.xz;dgy=y.xz;dex=vec3(1.,0.,0.);dey=vec3(0.,0.,1.);}
  else{dq=d.xy/a.z;dgx=x.xy;dgy=y.xy;dex=vec3(1.,0.,0.);dey=vec3(0.,1.,0.);}
  dq=atan(dq);dex=normalize(dex-d*dot(dex,d));dey=normalize(dey-d*dot(dey,d));}
vec4 det(float l,float s){return textureGrad(uDet,vec3(dq*s,l),dgx*s,dgy*s);}
vec4 detR(float l,float s){const mat2 R=mat2(.8,.6,-.6,.8);vec4 c=textureGrad(uDet,vec3(R*dq*s,l),R*dgx*s,R*dgy*s);c.yz=(c.yz-.5)*R+.5;return c;}
`;
