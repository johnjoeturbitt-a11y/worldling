/* ---------- leaning in: from orbit to eye level in one unbroken zoom ----------
   In orbit the camera hangs in space and the world turns under it. Lean in and it takes hold of the ground:
   eye.f is the spot being looked at and eye.F is "up the screen", both fixed to the world. */
const U0=.42,UMIN=.0295,GDMIN=.035,GD0=.047;
const eye={on:false,near:0,l:1,gd:2,tilt:PI/2,f:[0,0,1],F:[0,1,0],h:0,fly:null,follow:0,vx:0,vy:0};
const surfH=d=>Math.max(locH(d),W.sea);
function leanIn(){if(eye.on)return;eye.f=toBody(cam.z);eye.F=toBody(cam.y);eye.on=true;eye.h=surfH(eye.f);eye.vx=eye.vy=0;cam.roll=0;cam.vy=cam.vp=0}
function leanOut(){if(!eye.on)return;eye.on=false;eye.fly=null;eye.follow=0;eye.near=0;const n=toWorld(eye.f),up=toWorld(eye.F);cam.pitch=clamp(Math.asin(clamp(n[1],-1,1)),-1.35,1.35);cam.yaw=Math.atan2(n[0],n[2]);
  const z=[Math.cos(cam.pitch)*Math.sin(cam.yaw),Math.sin(cam.pitch),Math.cos(cam.pitch)*Math.cos(cam.yaw)],x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x);cam.roll=Math.atan2(V.dot(up,x),V.dot(up,y))}
function carry(f){eye.f=f;eye.F=V.norm(V.mad(eye.F,f,-V.dot(eye.F,f)))}
function pan(dx,dy){const k=2*eye.gd/(FL*CH),r=V.cross(eye.F,eye.f),s=Math.max(.45,Math.sin(eye.tilt));carry(V.norm(V.add(eye.f,V.add(V.mul(r,-dx*k),V.mul(eye.F,dy*k/s)))))}
function twist(a){eye.F=V.norm(V.add(V.mul(eye.F,Math.cos(a)),V.mul(V.cross(eye.f,eye.F),Math.sin(a))))}
/* fly to a spot on the ground. u is how close: UMIN is among them, U0 is back in orbit */
function flyTo(d,u=.1,then){leanIn();eye.follow=0;const g=angle(eye.f,d);eye.fly={a:eye.f,b:V.norm(d),g,t:0,T:clamp(1.1+g*1.5+Math.abs(Math.log(u/Math.min(G_.user,U0)))*.35,1.2,4),u0:Math.min(G_.user,U0),u,then}}
function rise(){if(!eye.on)return;eye.follow=0;eye.fly={a:eye.f,b:eye.f,g:0,t:0,T:1.7,u0:G_.user,u:U0+.03,out:1}}
function stepEye(dt){
  if(!eye.on){if(G_.user<U0-.004&&W.mass>.99&&G_.mode!=='title')leanIn();else return}
  const y=eye.fly;
  if(y){y.t=Math.min(1,y.t+dt/y.T);const k=y.t*y.t*(3-2*y.t),up=y.g>.3?Math.sin(k*PI)*Math.min(1,y.g*.9):0;if(y.g>1e-4){const s=Math.sin(y.g),q=y.g>3.1?null:V.norm(V.add(V.mul(y.a,Math.sin((1-k)*y.g)/s),V.mul(y.b,Math.sin(k*y.g)/s)));if(q)carry(q);else carry(y.b)}
    G_.user=Math.exp(lerp(lerp(Math.log(y.u0),Math.log(y.u),k),Math.log(U0),up*.85));cam.zoom=G_.user;if(y.t>=1){eye.fly=null;y.then?.();if(y.out){G_.user=Math.max(1*(G_.back||.86),U0+.03);leanOut();return}}}
  else{if(eye.follow){const p=FK.l.find(q=>q.id===eye.follow);if(p&&FK.h){const d=FK.h.at(p.x,p.y);carry(V.norm(V.mix(eye.f,d,ease(3.5,dt))));if(eye.look){const F=lookDir(FK.h,eye.look.a),g=V.norm(V.mad(F,eye.f,-V.dot(F,eye.f)));let t=Math.atan2(V.dot(V.cross(eye.F,g),eye.f),V.dot(eye.F,g));eye.F=V.norm(V.add(V.mul(eye.F,Math.cos(t*ease(2.4,dt))),V.mul(V.cross(eye.f,eye.F),Math.sin(t*ease(2.4,dt)))));G_.user*=Math.pow(eye.look.u/G_.user,ease(2.4,dt))}}else eye.follow=0}else eye.look=null
    if(!touch.size&&(Math.abs(eye.vx)+Math.abs(eye.vy)>2)){pan(eye.vx*dt,eye.vy*dt);const k=Math.exp(-4.5*dt);eye.vx*=k;eye.vy*=k}
    if(G_.user>U0+.012&&cam.zoom>U0-.02){leanOut();return}}
  G_.user=Math.max(UMIN,G_.user);
  const R=radius(),a0=cam.distT*U0-R;eye.gd=Math.max(GDMIN,a0*Math.pow(Math.min(cam.zoom,U0)/U0,1.5));eye.l=clamp(Math.log(eye.gd/GD0)/Math.log(a0/GD0));eye.near=smooth(.8,.3,eye.l);
  const t0=lerp(.4,PI/2,smooth(.1,.93,eye.l));eye.lift=(eye.lift||0)+(overHills(t0,R)-(eye.lift||0))*ease(3.2,dt);eye.tilt=Math.min(PI/2,t0+eye.lift);
  eye.h+=(surfH(eye.f)-eye.h)*ease(5,dt)}
/* which way to look at somebody so nothing stands in front of them. Gives an angle on the town's plan */
function clearLook(h,x,y,prefer,much=.35){let best=0,bs=1e9;for(let i=0;i<20;i++){const a=i/20*TAU,c=Math.cos(a),s=Math.sin(a);let k=prefer===undefined?0:(1-Math.cos(a-prefer))*much;
    for(const o of solids(h)){const dx=x-o.x,dy=y-o.y,q=dx*c+dy*s,r=(o.r??Math.max(o.w,o.d)*1.1)+.0012;if(q<.001||q>.06)continue;const g=Math.abs(dy*c-dx*s);if(g<r&&o.k!=='stocks'&&o.t>.004+q*.62)k+=2*(1-g/r*.6)*clamp((o.t-q*.62)/.012,.3,1.5)}
    if(k<bs){bs=k;best=a}}return best}
const lookDir=(h,a)=>V.add(V.mul(h.X,Math.cos(a)),V.mul(h.Y,Math.sin(a)));
const lookAng=h=>Math.atan2(V.dot(eye.F,h.Y),V.dot(eye.F,h.X));
/* how much higher the camera must climb to see over the hill between it and what it's looking at */
function overHills(t0,R){if(eye.near<=0)return 0;let need=0;const far=eye.gd*Math.cos(t0);for(let i=1;i<=9;i++){const q=far*i/9,h=(surfH(V.norm(V.mad(eye.f,eye.F,-q/R)))-eye.h)*R-q*q/(2*R)+.004;need=Math.max(need,Math.atan2(h,q)+.09)}return clamp(need-t0,0,.95)*eye.near}
/* the camera itself, once stepEye has decided where to look */
function groundCam(){
  const c=cam,R=radius(),n=toWorld(eye.f),Fw=toWorld(eye.F),st=Math.sin(eye.tilt),ct=Math.cos(eye.tilt),hi=lerp(1+eye.h+.0034*eye.near,1,smooth(.55,1,eye.l)),P=V.mul(n,R*(hi+(launching?.t>0?Math.min(.16,launching.alt):0)));
  let e=V.add(P,V.add(V.mul(n,st*eye.gd),V.mul(Fw,-ct*eye.gd)));const er=V.len(e),fl=R*(1+surfH(toBody(V.norm(e)))+.009);if(er<fl)e=V.mul(e,fl/er);
  if(c.shake>0){const s=c.shake*c.shake*.022*eye.gd;e=V.add(e,[Math.sin(W.time*41)*s,Math.sin(W.time*37+1)*s,Math.sin(W.time*33+2)*s])}
  c.e=e;c.P=P;c.z=V.norm(V.sub(e,P));const y=V.add(V.mul(n,ct),V.mul(Fw,st));c.x=V.norm(V.cross(y,c.z));c.y=V.cross(c.z,c.x);c.dist=V.len(e);
  VP=M4.mul(M4.persp(FL,CW/CH,clamp(eye.gd*.13,.0045,.05),140,c.sy),M4.view(c.x,c.y,c.z,c.e))}

/* ---------- the sharp patch of ground ---------- */
const LE=.5,LN=768,HN=128;
const loc={on:0,C:[0,0,1],X:[1,0,0],Y:[0,1,0],stale:1,t:0,hs:new Float32Array(HN*HN),hC:null,hX:null,hY:null,pend:null};
function locH(d){const h=loc;if(h.hC&&loc.on){const k=V.dot(d,h.hC);if(k>.5){const x=(V.dot(d,h.hX)/(k*LE)*.5+.5)*HN-.5,y=(V.dot(d,h.hY)/(k*LE)*.5+.5)*HN-.5,i=Math.floor(x),j=Math.floor(y);if(i>=0&&j>=0&&i<HN-1&&j<HN-1){const u=x-i,v=y-j,a=h.hs,o=j*HN+i;return(a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+HN]*(1-u)+a[o+HN+1]*u)*v}}}return heightAt(d)}
function wantLoc(dt){loc.t+=dt;if(!eye.on||eye.gd>1.25){loc.on=0;return false}
  if(!loc.on||angle(loc.C,eye.f)>.1){loc.C=eye.f;loc.X=V.any(eye.f);loc.Y=V.cross(eye.f,loc.X);loc.on=1;loc.stale=1;loc.t=9;return true}return loc.stale&&loc.t>(quakes.length||rises.length||S.raising?.12:1.6)}
function bakeLoc(pock){loc.stale=0;loc.t=0;gl.bindFramebuffer(gl.FRAMEBUFFER,G.locF);gl.viewport(0,0,LN,LN);use('bakeloc',{uSurf:0,uGlow:3,uN3:1,uSea:W.sea,uPock:pock,uSize:1700,uLC:loc.C,uLX:loc.X,uLY:loc.Y,uLE:LE});tri();
  gl.bindFramebuffer(gl.FRAMEBUFFER,G.hF);gl.viewport(0,0,HN,HN);bind(5,gl.TEXTURE_2D,G.loc);use('sound',{uLoc:5});tri();
  if(loc.pend){gl.deleteSync(loc.pend.s)}gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.hB);gl.readPixels(0,0,HN,HN,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);loc.pend={s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),C:loc.C,X:loc.X,Y:loc.Y,n:0};gl.flush()}
const hRaw=new Uint8Array(HN*HN*4);
function takeHeights(){const p=loc.pend;if(!p||++p.n<2)return;const r=gl.clientWaitSync(p.s,0,0);if(r===gl.TIMEOUT_EXPIRED&&p.n<240)return;gl.deleteSync(p.s);loc.pend=null;if(r===gl.WAIT_FAILED)return;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.hB);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,hRaw);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  for(let i=0,o=0;i<HN*HN;i++,o+=4)loc.hs[i]=(hRaw[o]+hRaw[o+1]/255)/255/2-.2;loc.hC=p.C;loc.hX=p.X;loc.hY=p.Y}
/* where a ray from the screen meets real ground */
function hitGround(x,y){const d=rayAt(x,y),R=radius();let t=hitBall(cam.e,d,R*1.1);const inside=V.len(cam.e)<R*1.1;if(t<0){if(!inside)return null;t=0}if(inside)t=.004;const st=Math.max(.0016,eye.gd*.02);
  for(let i=0;i<420;i++){const p=V.mad(cam.e,d,t),r=V.len(p),b=toBody(V.mul(p,1/r)),h=R*(1+surfH(b));if(r<h){let a=t-st,c=t;for(let k=0;k<7;k++){const m=(a+c)/2,q=V.mad(cam.e,d,m),rr=V.len(q);if(rr<R*(1+surfH(toBody(V.mul(q,1/rr)))))c=m;else a=m}return toBody(V.norm(V.mad(cam.e,d,c)))}if(r>R*1.12&&V.dot(p,d)>0)return null;t+=Math.max(st,(r-h)*.4)}return null}

/* ---------- lists of things to draw ---------- */
const KMAX=6400,KF=12;
function lister(max){const m=new Map(),o={m,buf:new Float32Array(max*KF),runs:[],n:0,max,clear(){for(const a of m.values())a.length=0},add(name,d,s,alt,yaw,hash,w,col,fl=0){let a=m.get(name);if(!a)m.set(name,a=[]);a.push(d[0],d[1],d[2],s,alt,yaw,hash,w,col[0],col[1],col[2],fl)},
  pack(){let at=0;o.runs.length=0;for(const[k,a]of m){const n=Math.min(a.length/KF,max-at)|0;if(n<=0)continue;o.buf.set(n*KF===a.length?a:a.slice(0,n*KF),at*KF);o.runs.push([k,at,n]);at+=n}o.n=at}};return o}
const LTown=lister(KMAX),LProp=lister(KMAX),LBits=lister(900),LMove=lister(400),LFolk=lister(460),LGrass=lister(700),LTree=lister(420);
const yawTo=(d,f)=>{const t=V.norm(Math.abs(d[1])<.9?V.cross(d,[0,1,0]):V.cross(d,[1,0,0])),b=V.cross(d,t);return Math.atan2(V.dot(f,b),V.dot(f,t))};
const HS=.0262,NOCOL=[.5,.45,.4];                    /* how big a house is drawn */
let glowKey='';
/* everything standing in one town, worked out once and kept until something is built, lost or won.
   Whatever is put down here is also solid, so the people walk round exactly what you see. */
const houseOf=(p,b)=>{const T=ERAB[b.e];return[p.big?T[3]:p.s>.8?T[2]:p.s>.42?T[1]:T[0],HS*(p.big?(b.e<4?1:1.12):.92+.2*p.s)]};
const dressKey=(h,c)=>[c.era,h.dead?1:0,W.idol,c.unbowed?1:0,Math.round(c.love*5),h.jail?1:0,h.graves,Math.round(thriving(h)*5),c.learn.war?1:0,c.learn.wave?1:0,W.ark&&W.ark.civ===c.id?(W.ark.gone?2:1):0,h.cap,h.b.map(b=>b.e<0?'-':b.e+(b.x?'x':'')).join('')].join();
function dress(h){
  const c=civOf(h),e=c.era,key=dressKey(h,c);if(h.kit?.key===key)return h.kit;const K=h.kit={key,town:[],prop:[],bits:[]};h.solid=[];h.nav=null;
  const place=(L,k,x,y,a,s,hash=.5,w=1)=>{const d=h.at(x,y);L.push([k,d,s,yawTo(d,V.add(V.mul(h.X,Math.cos(a)),V.mul(h.Y,Math.sin(a)))),hash,w]);solidify(h,k,x,y,a,s)};
  h.plots.forEach((p,i)=>{const b=h.b[i];if(b?.e>=0){const[k,s]=houseOf(p,b);solidify(h,k,p.x,p.y,p.a,s,b.x?.3:1)}});if(h.dead)return K;
  const r=rng(h.seed+5),town=(...a)=>place(K.town,...a),put=(...a)=>place(K.prop,...a),pol=(k,s,x,y,a,z)=>place(K.bits,k,x,y,a,HS*z,s),st=(k,q,o=0)=>{const a=streetAt(h,k,q);return[Math.cos(a)*q-Math.sin(a)*o,Math.sin(a)*q+Math.cos(a)*o,a]},joy=thriving(h);
  const near=(x,y,g)=>h.plots.some((p,i)=>h.b[i]?.e>=0&&Math.hypot(p.x-x,p.y-y)<(p.big?g+.0125:g)),dry=(x,y)=>F.H[cellOf(...h.at(x,y))]>W.sea+.002,clearOf=(x,y,q)=>!h.solid.some(o=>Math.hypot(o.x-x,o.y-y)<(o.r??Math.max(o.w,o.d))+q);
  {const a=h.sa+PI*5/4,x=Math.cos(a)*.0215,y=Math.sin(a)*.0215;if(W.idol>=0&&!c.unbowed&&e>0)town(['idolHand','idolFlame','idolEye'][W.idol],x,y,a+PI,HS*(.78+.6*Math.round(c.love*5)/5),.3);if(c.unbowed)town('defy',x,y,a+PI,HS*1.15,.4)}
  put(e<3?'fire':e<7?'fountain':'pool',0,0,0,HS*(e<3?.62:.9),.2);
  if(e>0)for(let i=0;i<Math.min(4,1+e);i++){const a=h.sa+PI/4+[PI/2,-PI/2,PI,0][i]+[.36,-.36,.47,.5][i],q=.0222,x=Math.cos(a)*q,y=Math.sin(a)*q;if(!near(x,y,.0125)&&clearOf(x,y,.005))put('stall',x,y,a+PI,HS*.8,r())}
  /* lamps and benches line the streets */
  if(e>3)for(let k=0;k<4;k++)for(let i=0;i<3;i++){const[x,y,a]=st(k,.0265+i*.021,(i%2?1:-1)*.0053);if(dry(x,y)&&clearOf(x,y,.0008))pol('lamp',r(),x,y,a,.92)}
  if(e>1)for(let k=0;k<4;k++){const[x,y,a]=st(k,.0165,.0072);if(clearOf(x,y,.003))pol('bench',r(),x,y,a+PI/2,.5)}
  if(e>0&&e<5){const a=h.sa+PI/4+PI/2;pol('well',r(),Math.cos(a)*.0135,Math.sin(a)*.0135,a,.55)}
  if(h.jail){const a=h.sa+.62;h.jailAt=[Math.cos(a)*.0125,Math.sin(a)*.0125,a+PI];pol('stocks',.5,h.jailAt[0],h.jailAt[1],a+PI,.5)}
  /* barrels, sacks, woodpiles, a few flowers, a patch of beans. Never in front of the door. */
  h.plots.forEach((p,i)=>{if(p.big||!(h.b[i]?.e>=0)||h.b[i].x)return;const q=rng(h.seed*7+i*31+3),n=q()<.75?1+(q()*2|0):0,ax=Math.cos(p.a),ay=Math.sin(p.a),pickL=[['hides','sacks','woodpile'],['pots','sacks','crate'],['barrel','woodpile','sacks'],['barrel','crate','woodpile'],['barrel','planter','crate'],['barrel','crate','bike'],['planter','bike','crate'],['planter','planter','crate']][e];
    for(let j=0;j<n;j++){const s=q()<.5?1:-1,f=.0052+q()*.003,o=s*(.0086+q()*.0012),x=p.x+ax*f-ay*o,y=p.y+ay*f+ax*o,k=pickL[q()*pickL.length|0],v=q(),w=q();if(!clearOf(x,y,.0016)||streetGap(h,x,y)<.0046)continue;pol(k,v,x,y,p.a+(w-.5)*.8,.62)}
    if(q()<.25+.6*joy){const x=p.x-ax*.0104,y=p.y-ay*.0104,k=q()<.5?'veg':'flowers';if(clearOf(x,y,.0022)&&streetGap(h,x,y)>.006&&dry(x,y))pol(k,q(),x,y,p.a+PI/2,.62)}});
  /* a town that's doing well shows it */
  if(joy>.5&&e>0)for(let k=0;k<4;k++)for(let i=k%2;i<(joy>.75?2:1);i++){const[x,y,a]=st(k,.0305+i*.0218);if(dry(x,y))pol('bunting',(k*.37+i*.21+h.seed*.013)%1,x,y,a,.62)}
  if(joy>.55)for(let i=0;i<3;i++){const a=h.sa+PI/4+[PI/2,PI,-PI/2][i],x=Math.cos(a)*.0262,y=Math.sin(a)*.0262;if(clearOf(x,y,.003))pol('flowers',r(),x,y,a+PI/2,.75)}
  if(!h.yard||Math.hypot(...h.yard)<.104){h.yard=null;for(let i=0;i<24&&!h.yard;i++){const a=h.seed+i*2.4,x=Math.cos(a)*.117,y=Math.sin(a)*.117;if(dry(x,y)&&streetGap(h,x,y)>.012&&!h.fields.some(f=>Math.hypot(f.x-x,f.y-y)<.024))h.yard=[x,y]}h.yard=h.yard||[Math.cos(h.seed)*.117,Math.sin(h.seed)*.117]}
  for(let i=0;i<h.graves;i++)put('grave',h.yard[0]+(i%3-1)*.0062,h.yard[1]+((i/3|0)-1)*.0066,h.seed%6,HS*.62,r());
  for(const f of h.fields){if(r()<.7)put('hay',f.x+Math.cos(f.a)*f.w*1.12,f.y+Math.sin(f.a)*f.w*1.12,r()*6,HS*.7,r());if(e>0)for(const s of[1,-1])for(let i=-1;i<2;i++){const x=f.x-Math.sin(f.a)*f.l*1.12*s+Math.cos(f.a)*i*.0082,y=f.y+Math.cos(f.a)*f.l*1.12*s+Math.sin(f.a)*i*.0082;if(dry(x,y)&&clearOf(x,y,.001))pol('fence',r(),x,y,f.a+PI/2,.52)}}
  /* walls once war has taught them to build walls, or the sea has. A gate stands on every street. */
  h.wall=(c.learn.war||0)>0&&e>0&&e<5;const sea=c.learn.wave>0&&h.shore,wa=streetAt(h,0,WALL);
  if(h.wall||sea)for(let i=0;i<28;i++){const a=wa+i/28*TAU,q=WALL;if(!h.wall&&(i%7===0||Math.abs(((a-h.shore.a+PI*5)%TAU)-PI)>.95))continue;const x=Math.cos(a)*q,y=Math.sin(a)*q;if(!dry(x,y))continue;put(i%7===0?'gate':e<2?'stakes':'wall',x,y,a,HS*1.02,r())}
  if(e===7&&W.ark&&W.ark.civ===c.id&&(h.cap||townsOf(c).length===1)&&!W.ark.gone){const q=h.plots.length?h.plots.reduce((m,p)=>Math.hypot(p.x,p.y)>Math.hypot(m.x,m.y)?p:m):{x:.09,y:0},l=Math.hypot(q.x,q.y)||1,x=q.x/l*.108,y=q.y/l*.108;W.ark.at=h.at(x,y);W.ark.town=h.id;town('gantry',x+.0095,y,0,HS*1.5,.1);town('ark',x,y,0,HS*1.45,.2)}
  return K}
function packTowns(){
  townsChanged=0;LTown.clear();LProp.clear();
  for(const h of W.hearths){const c=civOf(h),col=HUES[c.hue],gone=h.dead?smooth(26,60,W.year-h.dead):0;if(gone>=1)continue;const g=Math.min(1,h.age??1)*(1-gone*.6),K=dress(h);
    h.plots.forEach((p,i)=>{const b=h.b[i];if(!b||b.e<0)return;const[k,s]=houseOf(p,b),d=p.d||(p.d=h.at(p.x,p.y)),y=p.yaw??(p.yaw=yawTo(d,V.add(V.mul(h.X,Math.cos(p.a)),V.mul(h.Y,Math.sin(p.a)))));LTown.add(k,d,s*g,0,y,p.s*7.7%1,b.x?2:b.r,col)});
    for(const[L,l]of[[LTown,K.town],[LProp,K.prop]])for(const[k,d,s,y,hash,w]of l){if(k==='ark'&&launching?.t>0)continue;L.add(k,d,s*g,0,y,hash,k==='ark'?Math.max(.06,W.ark?.k||0):w,col)}}
  LTown.pack();LProp.pack();packBits();
  const key=W.hearths.map(h=>h.id+'.'+(h.dead?0:civOf(h).era+1)).join();if(key!==glowKey){glowKey=key;paintGlow()}}
/* the small stuff, only in the town you're standing in */
function packBits(){LBits.clear();const h=FK.h;if(h&&!h.dead){const col=HUES[civOf(h).hue];for(const[k,d,s,y,hash,w]of dress(h).bits)LBits.add(k,d,s,0,y,hash,w,col)}LBits.of=h;LBits.pack();LBits.up=1}
const glow=new Uint8Array(NC*4);let glowDirty=1;
function paintGlow(){glow.fill(0);glowDirty=1;tall.fill(1);loc.stale=1;loc.t=9;const hs=alive();settled.fill(0);
  for(const h of W.hearths)near(h.d,.2,(i,a)=>{const k=smooth(.19,.12,a);glow[i*4+2]=Math.max(glow[i*4+2],255*k);if(k>.05)settled[i]=1});
  for(const h of hs){const e=civOf(h).era,w=.034+.0055*e,a=[.35,.45,.5,.6,.7,.9,1,1][e],c=Math.cos(.24);for(let i=0;i<NC;i++){const q=dirs[i*3]*h.d[0]+dirs[i*3+1]*h.d[1]+dirs[i*3+2]*h.d[2];if(q>c){const x=Math.acos(Math.min(1,q))/w;glow[i*4]=Math.min(255,glow[i*4]+255*Math.exp(-x*x)*a);if(e>5)glow[i*4+1]=Math.max(glow[i*4+1],190*Math.exp(-x*x*.5))}}}
  /* lamplit roads between neighbours, over land only */
  for(let i=0;i<hs.length;i++)for(let j=i+1;j<hs.length;j++){const e=Math.min(civOf(hs[i]).era,civOf(hs[j]).era);if(e<2)continue;const a=hs[i].d,b=hs[j].d,g=angle(a,b);if(g>.62+.06*e)continue;const n=g/.006|0;for(let k=0;k<=n;k++){const d=V.norm(V.mix(a,b,k/n)),c=cellOf(...d);if(F.H[c]>W.sea+.002)glow[c*4]=Math.max(glow[c*4],62+14*e)}}}

/* paths, fields and paving, painted flat and laid over the ground */
let tcv=null,tcx=null;const TE=.145,TN=512,townMap={h:null};
function paintTown(h){
  if(!tcv){tcv=document.createElement('canvas');tcv.width=tcv.height=TN;tcx=tcv.getContext('2d',{willReadFrequently:false})}const g=tcx,S=q=>q/TE*TN/2,P=q=>(q/TE*.5+.5)*TN,e=civOf(h).era,r=rng(h.seed+9);
  /* soft edges by stacking strokes, because phones don't all have a blur */
  const blank=()=>{g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,TN,TN);g.globalCompositeOperation='lighter'},dim=h.dead?.45:1,col=(c,a)=>{const v=clamp(255*a*dim,0,255)|0;return c==='r'?`rgb(${v},0,0)`:c==='g'?`rgb(0,${v},0)`:`rgb(0,0,${v})`};
  const line=(c,a,w,f)=>{for(const[k,q]of[[1.55,.22],[1.2,.33],[.85,.5]]){g.strokeStyle=col(c,a*q);g.lineWidth=S(w*k);g.beginPath();f();g.stroke()}},blob=(c,a,x,y,R,s=.45)=>{const G2=g.createRadialGradient(P(x),P(y),S(R*s),P(x),P(y),S(R));G2.addColorStop(0,col(c,a));G2.addColorStop(.5,col(c,a*.55));G2.addColorStop(1,'#000');g.fillStyle=G2;g.beginPath();g.arc(P(x),P(y),S(R),0,TAU);g.fill()};
  const street=(k,a,b)=>()=>{for(let i=0;i<=16;i++){const q=lerp(a,b,i/16),t=streetAt(h,k,q);g[i?'lineTo':'moveTo'](P(Math.cos(t)*q),P(Math.sin(t)*q))}};
  blank();g.lineCap='round';g.lineJoin='round';
  if(!h.dead)for(const f of h.fields){g.save();g.translate(P(f.x),P(f.y));g.rotate(f.a);const w=S(f.w),l=S(f.l),k=.35+.6*f.s;for(let i=-7;i<7;i++){g.fillStyle=`rgb(${i%2?70:0},${255*(k+(i%2?-.12:.06))|0},0)`;g.fillRect(-w,i/7*l,w*2,l/7+.6)}g.restore()}
  blob('r',.95,0,0,.0275,.7);for(let k=0;k<4;k++)line('r',.8,e<3?.0062:.0078,street(k,0,.112));
  h.plots.forEach((p,i)=>{if(h.b[i].e<0)return;const l=p.big?.024:.0118,x=p.x+Math.cos(p.a)*l*.9,y=p.y+Math.sin(p.a)*l*.9;let bk=0,bg=9;for(let k=0;k<4;k++)for(let q=.018;q<.09;q+=.003){const t=streetAt(h,k,q),d=Math.hypot(Math.cos(t)*q-x,Math.sin(t)*q-y);if(d<bg){bg=d;bk=[Math.cos(t)*q,Math.sin(t)*q]}}line('r',.6,.0034,()=>{g.moveTo(P(x),P(y));g.quadraticCurveTo(P((x+bk[0])/2+(r()-.5)*.004),P((y+bk[1])/2+(r()-.5)*.004),P(bk[0]),P(bk[1]))});blob('r',e>4?.36:.62,p.x+Math.cos(p.a)*.002,p.y+Math.sin(p.a)*.002,p.big?.028:e>4?.0128:.0142,.62)});
  for(const f of h.fields){const l=Math.hypot(f.x,f.y);let bk=[f.x/l*.09,f.y/l*.09],bg=9;for(let k=0;k<4;k++){const t=streetAt(h,k,.1),d=Math.hypot(Math.cos(t)*.1-f.x,Math.sin(t)*.1-f.y);if(d<bg){bg=d;bk=[Math.cos(t)*.1,Math.sin(t)*.1]}}line('r',.5,.0026,()=>{g.moveTo(P(bk[0]),P(bk[1]));g.quadraticCurveTo(P((bk[0]+f.x*.92)/2*1.03),P((bk[1]+f.y*.92)/2*1.03),P(f.x*.91),P(f.y*.91))})}
  if(e>2){blob('b',1,0,0,.0262,.86);for(let k=0;k<4;k++)line('b',1,e>4?.0088:.0072,street(k,0,e>4?.118:.1))}
  if(e>4){line(e===5?'r':'b',1,e===5?.0056:.0105,()=>g.arc(P(0),P(0),S(RINGR),0,TAU));if(e===5){g.strokeStyle=col('b',.8);g.lineWidth=1.4;for(const q of[-.0014,.0014]){g.beginPath();g.arc(P(0),P(0),S(RINGR+q),0,TAU);g.stroke()}}}
  const send=(t)=>{bind(6,gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,tcv);gl.generateMipmap(gl.TEXTURE_2D)};send(G.town);
  /* a second sheet: the shade that gathers round the foot of things, and ground that people keep clear of grass */
  blank();for(const q of solids(h)){const R=q.r?q.r:Math.max(q.w,q.d);if(R<.0009)continue;if(q.r)blob('r',.95,q.x,q.y,R*1.55+.0016,.6);else{g.save();g.translate(P(q.x),P(q.y));g.rotate(Math.atan2(q.s,q.c));for(const[k,a]of[[.0032,.16],[.0021,.2],[.0011,.27],[.0002,.37]]){g.fillStyle=col('r',a);const w=S(q.w+k),l=S(q.d+k);g.beginPath();g.roundRect?g.roundRect(-w,-l,w*2,l*2,S(k)):g.rect(-w,-l,w*2,l*2);g.fill()}g.restore()}}
  send(G.town2);townMap.h=h;h.map=0}

/* grass, bushes and stones round your feet */
let grassAt=null,grassT=0,treeCos=2;
function packGrass(){grassAt=eye.f;LGrass.clear();LTree.clear();const h=nearTown(eye.f,.4),c=Math.cos(.17),hs=h?solids(h):[];
  for(let i=0;i<NC;i++){const q=dirs[i*3]*eye.f[0]+dirs[i*3+1]*eye.f[1]+dirs[i*3+2]*eye.f[2];if(q<c||F.H[i]<W.sea+.002)continue;const L=F.life[i],r=rng(i*7+3),d0=[dirs[i*3],dirs[i*3+1],dirs[i*3+2]];if(r()>.22)continue;
    const d=V.norm(V.add(d0,[(r()-.5)*.012,(r()-.5)*.012,(r()-.5)*.012]));if(h){const x=V.dot(d,h.X),y=V.dot(d,h.Y),l=Math.hypot(x,y);if(l<.1&&(l<.03||streetGap(h,x,y)<.009||hs.some(q=>Math.hypot(q.x-x,q.y-y)<Math.max(q.r||0,q.w||0,q.d||0)+.006))||l<.13&&h.fields.some(p=>Math.hypot(p.x-x,p.y-y)<.021))continue}
    LGrass.add(L>.35&&r()<.7?'bush':'rock',d,.013+.017*r(),0,r()*6,r(),1,NOCOL)}
  /* the woods round you, leaf by leaf */
  if(sites){const lim=[.34,.27,.21][tier],k=Math.cos(lim),near=[];for(let i=0;i<SITES;i++)if(sites.s[i]>.004){const q=sites.d[i*3]*eye.f[0]+sites.d[i*3+1]*eye.f[1]+sites.d[i*3+2]*eye.f[2];if(q>k)near.push([q,i])}near.sort((a,b)=>b[0]-a[0]);const n=[230,150,80][tier];treeCos=near.length>n?near[n][0]:k;
    for(const[q,i]of near.slice(0,n)){if(q<=treeCos)break;const s=sites.sp[i];LTree.add('leafy'+s,[sites.d[i*3],sites.d[i*3+1],sites.d[i*3+2]],sites.s[i]*(s===0?1.12:1),0,sites.r[i*3]*TAU,sites.r[i*3+2],1,NOCOL)}}
  LGrass.pack();LTree.pack();LGrass.up=LTree.up=1}

/* everything that moves: travellers, traffic, crowds and flocks */
const VEH=[['cart','raft'],['cart','raft'],['cart','sail'],['cart','sail'],['cart','galleon'],['cart','steamer'],['car','liner'],['skiff','skiff']];
function packMoving(){
  LMove.clear();LFolk.clear();const close=eye.near>.02,seen=d=>!close||angle(d,eye.f)<.6;
  for(const m of W.movers){const c=W.civs[m.civ],d=moverAt(m);if(!seen(d))continue;const f=moverAt({...m,t:Math.min(1,m.t+.02)}),dir=V.norm(V.mad(V.sub(f,d),d,-V.dot(V.sub(f,d),d))),y=yawTo(d,dir),col=HUES[c.hue],sea=heightAt(d)<W.sea-.001;
    if(m.air){const a=Math.sin(clamp(m.t)*PI);LMove.add(m.era>6?'skiff':m.era>5?'plane':'balloon',d,HS*(m.era===6?1.8:1.4),.004+.05*Math.sqrt(a),y,m.s,1,col,1);continue}
    if(sea){LMove.add(VEH[m.era][1],d,HS*(m.era<2?.95:1.3),0,y,m.s,1,col,1);continue}
    if(m.k==='trade'){for(let i=0;i<(m.era<6?1:2);i++){const q=i?moverAt({...m,t:Math.max(0,m.t-.03)}):d;LMove.add(VEH[m.era][0],q,HS*(m.era>6?1:.72),m.era>6?.004:.0002,y,m.s,1,col,1)}if(close&&m.era<5)crowd(d,dir,2,m,col,1);continue}
    LMove.add('banner',d,HS*.8,0,y,m.s,1,col,1);if(close||cam.zoom<.7)crowd(d,dir,m.k==='army'?14:8,m,col,m.k==='army'?1:8)}
  const h=FK.h;if(h&&close&&!h.dead){const c=civOf(h),col=HUES[c.hue],e=c.era;
    for(const p of FK.l){if(p.in)continue;const d=h.at(p.x,p.y);if(p.sheep){LFolk.add('sheep',d,.0044,p.st===1||p.st===6||p.st===14?1:0,yawTo(d,V.add(V.mul(h.X,Math.cos(p.h)),V.mul(h.Y,Math.sin(p.h)))),p.s,p.s*30,NOCOL,p.air||p.grab?Math.max(.0007,p.z):0);continue}const a=ageOf(p),f=(a>63?1:0)+(p.blessed||p.line?2:0)+(h.sick>0&&p.s<.5?4:0)+(p.mask?8:0)+(p.burnt?16:0),y=yawTo(d,V.add(V.mul(h.X,Math.cos(p.h)),V.mul(h.Y,Math.sin(p.h)))),k=.78+.44*p.s,q=p.s*5%1;
      LFolk.add('p'+e+p.g,d,PSIZE*(a<13?.5+a*.028:.94+.14*(p.s*3%1)),p.st+16*f,y,p.s,p.s*40,q<.5?col.map(x=>x*k):q<.62?[.45*k,.36*k,.24*k]:q<.74?[.2*k,.24*k,.33*k]:q<.86?[.3*k,.36*k,.19*k]:[.42*k,.2*k,.16*k],p.air||p.grab?Math.max(.0007,p.z):p.wet?-.0036:0)}
    for(const f of FK.flock){const d=h.at(f.x,f.y);LFolk.add(e===0?'deer':'sheep',d,e===0?.0040:.0042,f.st?1:0,yawTo(d,V.add(V.mul(h.X,Math.cos(f.h)),V.mul(h.Y,Math.sin(f.h)))),f.s,f.s*30,NOCOL,0)}
    for(const v of traffic(h)){const d=h.at(v.x,v.y);LMove.add(v.k,d,v.s,v.z,yawTo(d,V.add(V.mul(h.X,Math.cos(v.a)),V.mul(h.Y,Math.sin(v.a)))),v.i*.17%1,1,v.k==='car'||v.k==='skiff'?[[.7,.08,.06],[.08,.25,.5],[.75,.72,.66],[.8,.5,.06],[.06,.07,.08]][v.i%5]:col,0)}
    if(h.shore&&e>0&&!h.siege){const s=h.shore,o=h.at(s.x+Math.cos(s.a)*.016,s.y+Math.sin(s.a)*.016);LMove.add(VEH[e][1],o,HS*1.15,0,yawTo(o,V.add(V.mul(h.X,-Math.sin(s.a)),V.mul(h.Y,Math.cos(s.a)))),.4,1,col,1)}
    if(h.siege){const m=h.siege.m,s=m.side||[1,0],a=W.civs[m.civ],n=h.at(s[0]*.1,s[1]*.1);crowd(n,V.norm(V.mad(V.sub(h.d,n),n,-V.dot(V.sub(h.d,n),n))),18,m,HUES[a.hue],9);LMove.add('banner',h.at(s[0]*.108,s[1]*.108),HS*.9,0,0,.5,1,HUES[a.hue],1)}}
  if(launching?.d&&launching.t>0){const l=launching;LMove.add('ark',l.d,HS*1.45,l.alt,0,.2,1,HUES[W.civs[l.civ].hue],1)}
  LMove.pack();LFolk.pack()}
function crowd(d,f,n,m,col,st){const s=V.cross(d,f),r=rng(m.s*1e6|0);for(let i=0;i<n;i++){const a=-.0041*(i/3|0)-.003*r(),b=(i%3-1)*.0046+(r()-.5)*.0022,q=clearDir(V.norm(V.add(d,V.add(V.mul(f,a),V.mul(s,b))))),h=r();LFolk.add('p'+m.era+(m.k==='army'?0:h*7%1<.5?0:1),q,PSIZE,st===8&&i%2?1:st,yawTo(q,f),h,h*30,col,0)}}

/* ---------- drawing them ---------- */
function kitVAO(max){const v=gl.createVertexArray();gl.bindVertexArray(v);[[0,3],[1,3],[2,1],[6,2]].forEach(([l,n],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,G.kb[i]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0)});const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,max*KF*4,gl.DYNAMIC_DRAW);for(let i=3;i<6;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{v,b}}
function initClose(){
  buildKit();G.kb=kitGeo.map(a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b});
  for(const L of[LTown,LProp,LBits,LMove,LFolk,LGrass,LTree])L.g=kitVAO(L.max);initGround();
  const t=target(LN,LN,gl.RGBA16F);G.loc=t.t;G.locF=t.f;const h=target(HN,HN,gl.RGBA8);G.hF=h.f;G.hB=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,G.hB);gl.bufferData(gl.PIXEL_PACK_BUFFER,HN*HN*4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);loc.pend=null;loc.on=0;loc.stale=1;
  for(const k of['town','town2']){G[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G[k]);gl.texStorage2D(gl.TEXTURE_2D,8,gl.RGBA8,TN,TN);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}townMap.h=null;
  { const K=208,p=new Float32Array((K+1)*(K+1)*2),ix=new Uint32Array(K*K*6),w=s=>s*(.2+.8*s*s);let o=0;for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){p[o++]=w(i/K*2-1)*.985;p[o++]=w(j/K*2-1)*.985}o=0;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=j*(K+1)+i;ix[o++]=a;ix[o++]=a+1;ix[o++]=a+K+1;ix[o++]=a+1;ix[o++]=a+K+2;ix[o++]=a+K+1}G.patch=mesh([[0,2,p]],ix) }
  { const r=rng(6),n=700,a=new Float32Array(n*8);for(let i=0;i<n;i++){const x=r(),y=r(),z=r();a.set([x,y,z,0,x,y,z,1],i*8)}G.rain=mesh([[0,4,a]],null,gl.LINES) }
  G.bolt=mesh([[0,4,new Float32Array(30*4),0,1],[1,3,new Float32Array(30*3),0,1]],null,gl.TRIANGLE_STRIP);LTown.up=LProp.up=1;townsChanged=1;grassAt=null}
function drawList(L,dyn,only){if(!L.n)return;gl.bindVertexArray(L.g.v);gl.bindBuffer(gl.ARRAY_BUFFER,L.g.b);if(dyn||L.up){gl.bufferSubData(gl.ARRAY_BUFFER,0,L.buf,0,L.n*KF);L.up=0}for(const[k,at,n]of L.runs){if(only&&only!==k)continue;const s=KIT[k];if(L===LTown)set({uTop:s.top});for(let i=0;i<3;i++)gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,KF*4,at*KF*4+i*16);gl.drawArraysInstanced(gl.TRIANGLES,s.o,s.n,n)}}
function drawTrees(uni){const b=look;for(let k=0;k<3;k++)if(treeN[k]){if(uni)set(k===0?{uLeafA:b.wood,uLeafB:b.leafA}:{uLeafA:b.leafA,uLeafB:b.leafB});draw(G.trees[k],null,treeN[k])}}
/* uniforms that say where the sharp patch is */
const patchU=()=>({uLoc:5,uTown:6,uLC:loc.C,uLX:loc.X,uLY:loc.Y,uLE:loc.on?LE:0,uSink:Math.cos(Math.atan(LE)*.9),uLeanIn:eye.on?eye.near:0,uMid:eye.on?smooth(1,.85,eye.l):0,uOff:loc.on&&eye.on?(k=>[clamp(V.dot(eye.f,loc.X)/k/LE,-.24,.24),clamp(V.dot(eye.f,loc.Y)/k/LE,-.24,.24)])(Math.max(.5,V.dot(eye.f,loc.C))):[0,0]});
let packT=0;
function prepClose(dt){
  takeHeights();if(townsChanged&&(packT-=dt)<0){packT=.045;packTowns();LTown.up=LProp.up=1}
  const h=eye.on&&eye.gd<1.4?nearTown(eye.f,.3,true):null;if(h!==FK.h&&!(eye.fly&&eye.fly.g>.4&&eye.fly.t<.6))settleFolk(h);if(LBits.of!==FK.h)packBits();
  if(loc.on){const t=FK.h;if(t&&(townMap.h!==t||t.map))paintTown(t);if((!grassAt||angle(grassAt,eye.f)>.035||(grassT+=dt)>6)&&eye.gd<.75){grassT=0;packGrass()}}
  /* eyes adjust: brighter at night, darker under a storm */
  let a=0;for(const s of W.storms)a=Math.max(a,s.w*(s.rain?.6:1)*smooth(.24,.1,angle(s.d,eye.f)));const up1=eye.on?V.dot(toWorld(eye.f),SUN_DIR):1,nt=eye.nt=smooth(.1,-.2,up1);expo+=((1.02+(.62*nt+.2*smooth(.95,.3,up1)*(1-nt))*eye.near)*(1-.42*a*smooth(0,.5,eye.near))-expo)*ease(2.2,dt);
  packMoving()}
const FOUND=.32;
/* everything standing on the ground, drawn the same way whether it's for your eyes or the sun's */
function drawStanding(lists,sh,kit,near){
  const k=sh?'kitshade':'kit',g=eye.on?eye.near:0;use(k,{...kit,uSway:1,uFound:0,uBase:0,uDuck:[0,0,0,0],uNearD:near?[...eye.f,-treeCos]:[0,0,0,0]});
  if(!sh){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
  if(sites&&treeN[0]+treeN[1]+treeN[2]){set({uNearD:near?[...grassAt,treeCos]:[0,0,0,0]});drawTrees(!sh)}gl.disable(gl.CULL_FACE);set({uNearD:[0,0,0,0]});
  if(near){if(!sh){const b=look;for(const s of[0,1,2]){set(s===0?{uLeafA:b.wood,uLeafB:b.leafA}:{uLeafA:b.leafA,uLeafB:b.leafB});drawList(LTree,0,'leafy'+s)}}else drawList(LTree);drawList(LGrass)}
  set({uSway:0,uFound:FOUND*g+.001,uBase:1,uDuck:kit.uDuck0});drawList(LTown);set({uDuck:[0,0,0,0],uFound:.06*g+.001,uBase:0});if(sh||eye.near>.02||cam.zoom<.6)drawList(LProp);if(near)drawList(LBits);set({uFound:0});drawList(LMove,1);
  if(LFolk.n){use(sh?'folkshade':'folk',{...kit,uSway:0});drawList(LFolk,1)}}
/* look down from the sun and note how far its light gets */
function drawShadows(base){
  base.uShK=[0,0,0,0];base.uSh=8;base.uDet=7;base.uLVP=VP;if(!eye.on||!loc.on||eye.near<=.01)return;const L=SUN_DIR,up=toWorld(eye.f),sun=V.dot(up,L),k=smooth(-.02,.1,sun)*smooth(0,.25,eye.near);if(k<.01)return;
  const S=clamp(eye.gd*1.55+.045,.12,.52),D=.75,lx=V.norm(V.cross([0,1,0],L)),ly=V.cross(L,lx),fw=toWorld(eye.F),P=V.add(cam.P,V.mul(fw,S*.34)),t=2*S/G.shN,sx=Math.round(V.dot(P,lx)/t)*t,sy=Math.round(V.dot(P,ly)/t)*t,sz=V.dot(P,L);
  const M=new Float32Array([lx[0]/S,ly[0]/S,-L[0]/D,0,lx[1]/S,ly[1]/S,-L[1]/D,0,lx[2]/S,ly[2]/S,-L[2]/D,0,-sx/S,-sy/S,sz/D,1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,G.shF);gl.viewport(0,0,G.shN,G.shN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.colorMask(false,false,false,false);gl.clear(gl.DEPTH_BUFFER_BIT);
  bind(0,gl.TEXTURE_CUBE_MAP,G.bake);bind(5,gl.TEXTURE_2D,G.loc);bind(8,gl.TEXTURE_2D,null);
  const q={...base,uVP:M,uBake:0};gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.4,2);use('patchshade',q);draw(G.patch);drawStanding(0,1,{...q,uDuck0:duckAt(),uEye0:cam.e},eye.gd<.75);
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);base.uLVP=M;base.uShK=[k*(1-.6*W.cloud*.6),1.15/G.shN,t*1.1,.00042/(D*2)*S/.12];bind(8,gl.TEXTURE_2D,G.sh)}
const duckAt=()=>eye.on?[...cam.P,smooth(.6,.97,eye.near)*smooth(.11,.08,eye.gd)*(UI.card==='ask'?0:1)]:[0,0,0,0];
function drawClose(base,ground){
  const h=FK.h&&townMap.h===FK.h?FK.h:null,b=look,near2_=eye.near>.02&&loc.on;bind(7,gl.TEXTURE_2D_ARRAY,G.det);bind(8,gl.TEXTURE_2D,G.sh);bind(9,gl.TEXTURE_2D,G.town2);
  const town={uTown2:9,uTC:h?[...h.d,TE]:[0,1,0,0],uTX:h?h.X:[1,0,0],uTY:h?h.Y:[0,0,1],uPave:h?[0,0,0,.3,.42,.55,.68,1][civOf(h).era]:0};
  if(loc.on){gl.enable(gl.CULL_FACE);use('patch',{...base,...ground,...town});draw(G.patch);gl.disable(gl.CULL_FACE)}
  gl.vertexAttrib4f(5,0,0,0,0);
  const kit={...base,uCl:4,uN3:1,uEye0:cam.e,uDuck0:duckAt(),uLeafA:b.leafA,uLeafB:b.leafB,uBloom:b.bloom,uGrassA:b.gA,uGrassB:b.gB,uAge:h?civOf(h).era:3,uSnow:eye.on?smooth(.5,-4,localT(cellOf(...eye.f)))*smooth(1.05,.8,eye.l):0};
  drawStanding(0,0,kit,near2_&&eye.gd<.75&&grassAt);if(near2_)drawBlades({...base,...ground,...town},h)}
const PRAYC={rain:[.5,.9,1.6],heal:[.6,1.5,.5],fire:[1.7,.7,.25],cold:[.7,1.1,1.6],heat:[1.7,.8,.3],star:[1.9,.5,.3],omen:[2.2,.45,.2],crime:[1.5,.35,.7],rebuild:[1.3,1,.6],smite:[1.8,.25,.2],child:[1.7,1.3,.6]};
function drawLights(base){
  const R=radius(),up=d=>R*(1+surfH(d)),orb=lerp(1,.35,eye.near),shaft=(d,c,a,w,h)=>{const n=toWorld(d);if(V.dot(n,cam.z)<-.25&&!eye.on)return;set({uP:V.mul(n,up(d)-.002),uN:n,uH:h,uW:w,uC:c,uAlpha:a});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  gl.blendFunc(gl.ONE,gl.ONE);if(beams.length||W.prayers.length){use('beam',{...base,uN3:1});gl.bindVertexArray(G.empty);for(const p of W.prayers){const h=byId(p.town);if(h)shaft(h.d,PRAYC[p.k]||[1.5,1.2,.7],(.42+.14*Math.sin(W.time*2.2))*smooth(0,1.5,p.t)*orb*(p.k==='crime'||p.k==='rebuild'?smooth(.5,.15,eye.near):lerp(1,.4,eye.near)),.03,.5)}for(const b of beams)shaft(b.d,b.c,smooth(0,.6,b.t)*smooth(b.life,b.life-1.6,b.t)*lerp(1.1,.6,eye.near),b.w,b.h)}
  const sh=alive().filter(h=>h.shield>0);if(sh.length){use('dome',{...base,uN3:1,uC:[1.1,.95,.5]});for(const h of sh){const n=toWorld(h.d);set({uP:V.mul(n,up(h.d)-.012),uS:.115*R,uAlpha:smooth(75,73.5,h.shield)*smooth(0,3,h.shield)*lerp(1,.6,eye.near),uHit:h.hit||0});draw(G.shell)}}
  if(bolts.length){use('bolt',{...base});const p=new Float32Array(120),t=new Float32Array(90);for(const b of bolts){const n=b.pts.length;for(let i=0;i<n;i++){const q=b.pts[i],f=V.norm(V.sub(b.pts[Math.min(n-1,i+1)],b.pts[Math.max(0,i-1)]));p.set([...q,-1,...q,1],i*8);t.set([...f,...f],i*6)}refill(G.bolt,0,p,n*8);refill(G.bolt,1,t,n*6);set({uW:lerp(.011,.0032,eye.near)*(1-.25*eye.near),uAlpha:Math.max(0,1-b.t/.45)*(b.t%.12<.07?1:.4)});draw(G.bolt,n*2)}}
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  if(eye.near>.3){let a=0;for(const s of W.storms)a=Math.max(a,s.w*smooth(.21,.12,angle(s.d,eye.f)));if(a>.03){const n=toWorld(eye.f),F2=toWorld(eye.F),x=V.cross(F2,n);use('rain',{...base,uP:V.mul(n,up(eye.f)),uX:x,uY:n,uZ:F2,uS:Math.max(.09,eye.gd*1.15),uAlpha:a*.34*smooth(.3,.7,eye.near),uC:[.5,.6,.75]});draw(G.rain)}}}
