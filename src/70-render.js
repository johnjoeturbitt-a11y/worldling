/* ---------- drawing a frame ---------- */
const cam={yaw:.35,pitch:.2,dist:7,distT:7,zoom:1,vy:0,vp:0,roll:0,sy:.12,e:[0,0,7],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const FL=1/Math.tan(20*PI/180);
let SW=1,SH=1,CW=1,CH=1,dpr=1,quality=1,G={},VP=null,ready=false,glErr='',fade=1,expo=1.02;
const HDR=()=>gl.RGBA16F;
const BK=448,CB=320,NB=512;
function* initGL(){
  gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('webgl2');
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('float');
  G={};const built=makeProgs();yield .1;
  const nz=noiseBlock();yield .3;
  G.n3=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,G.n3);gl.texStorage3D(gl.TEXTURE_3D,7,gl.RGBA8,nz.S,nz.S,nz.S);
  gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,nz.S,nz.S,nz.S,gl.RGBA,gl.UNSIGNED_BYTE,nz.out);gl.generateMipmap(gl.TEXTURE_3D);
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,k,gl.REPEAT);
  let i=0;for(const b of built){finishProg(b);if(++i%3===0)yield .3+.45*i/built.length}
  G.surf=cube(N,gl.RGBA16F);G.bake=cube(BK,gl.RGBA16F);G.glow=cube(N,gl.RGBA8);G.cl=cube(CB,gl.RGBA8);G.neb=cube(NB,gl.RGBA16F);
  G.fb=gl.createFramebuffer();G.empty=gl.createVertexArray();
  const s=cubeSphere(96);G.globe=mesh([[0,3,s.p]],s.ix);const l=cubeSphere(12);G.shell=mesh([[0,3,l.p]],l.ix);yield .85;
  G.rocks=[1,2,3].map(k=>mesh(...rockShape(k*31,3,.34)));G.moon=mesh(...rockShape(9,4,.035));G.ice=mesh(...rockShape(55,3,.26));
  G.trees=PLANTS.map(f=>mesh([...f(),[3,4,treeA[0].byteLength,1,1],[4,4,treeB[0].byteLength,1,1]]));initClose();
  G.whale=mesh(whaleShape());
  G.birds=mesh([[0,3,new Float32Array([.5,0,0,-.2,0,0,-.42,0,1.1, .5,0,0,-.42,0,-1.1,-.2,0,0])],[3,4,bA.byteLength,1,1],[4,3,bB.byteLength,1,1]]);
  { const p=[],ix=[],S=220;for(let k=0;k<4;k++){const o=p.length/3;for(let a=0;a<=S;a++)p.push(a/S,0,k,a/S,1,k);for(let a=0;a<S;a++){const q=o+a*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}G.aur=mesh([[0,3,new Float32Array(p)]],new Uint16Array(ix)) }
  { const p=[],ix=[],S=160;for(let a=0;a<=S;a++)p.push(a/S,0,0,a/S,1,0);for(let a=0;a<S;a++){const q=a*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}G.disc=mesh([[0,3,new Float32Array(p)]],new Uint16Array(ix)) }
  { const r=rng(8),n=5200,a=new Float32Array(n*4);for(let k=0;k<n*4;k++)a[k]=r();G.dust=mesh([[0,4,a]],null,gl.POINTS) }
  { const r=rng(3),n=5200,a=new Float32Array(n*4),c=new Float32Array(n*3);const tint=[[1,.78,.6],[1,.93,.84],[.95,.97,1],[.72,.83,1]];
    const bn=V.norm([.35,.8,-.45]);for(let k=0;k<n;k++){let d,g=0;do{const y=r()*2-1,t=r()*TAU,h=Math.sqrt(1-y*y);d=[h*Math.cos(t),y,h*Math.sin(t)]}while(r()>.28+.9*Math.exp(-Math.pow(V.dot(d,bn),2)*9)&&++g<9);a.set([...d,Math.pow(r(),11)*.9+.015+Math.pow(r(),3)*.13],k*4);c.set(tint[r()*4|0],k*3)}G.stars=mesh([[0,4,a],[1,3,c]],null,gl.POINTS) }
  G.dots=mesh([[0,4,(PM+500)*16,0,1],[1,4,(PM+500)*16,0,1],[2,1,(PM+500)*4,0,1]],null,gl.POINTS);
  G.samples=0;{const q=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES);if(q&&q.length)G.samples=Math.min(4,q[0])}
  while(gl.getError());
  yield .92;paintNebula();allDirty();tall.fill(1);glowDirty=1;if(sites)sites.changed=1;cloudFace=0;G.first=1;SW=0;yield 1}
function toFace(tex,f,size){gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,tex,0);gl.viewport(0,0,size,size)}
function tri(){gl.bindVertexArray(G.empty);gl.drawArrays(gl.TRIANGLES,0,3)}
function paintNebula(){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);use('nebula',{uN3:0,uNa:look.neb[0],uNb:look.neb[1],uNc:look.neb[2],uSeed:(W.seed%97)*.137});bind(0,gl.TEXTURE_3D,G.n3);
  for(let f=0;f<6;f++){toFace(G.neb,f,NB);set({uFace:f});tri()}G.nebFor=look.id+W.seed}
function resize(){
  CW=cv.clientWidth||1;CH=cv.clientHeight||1;dpr=Math.min(window.devicePixelRatio||1,2)*quality;const w=Math.max(2,Math.round(CW*dpr)),h=Math.max(2,Math.round(CH*dpr));
  if(w===SW&&h===SH)return;SW=w;SH=h;cv.width=w;cv.height=h;
  for(const t of G.chain||[]){gl.deleteTexture(t.t);gl.deleteFramebuffer(t.f)}if(G.ms){gl.deleteRenderbuffer(G.msc);gl.deleteFramebuffer(G.ms)}if(G.dep)gl.deleteRenderbuffer(G.dep);
  const hdr=target(w,h,gl.RGBA16F);G.chain=[hdr];let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);G.chain.push(target(a,b,gl.RGBA16F))}
  G.dep=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,G.dep);
  const tryMS=s=>{gl.bindRenderbuffer(gl.RENDERBUFFER,G.dep);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH24_STENCIL8,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH24_STENCIL8,w,h);
    G.ms=gl.createFramebuffer();G.msc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,G.msc);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA16F,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA16F,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,G.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,G.msc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,G.dep);
    return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE};
  if(!tryMS(G.samples)){gl.deleteFramebuffer(G.ms);gl.deleteRenderbuffer(G.msc);G.samples=0;tryMS(0)}}

/* camera */
function fitDist(){const px=Math.min(CW*.36,CH*(CW>CH?.25:.205));return Math.sqrt(1+Math.pow(CH*.5*FL/px,2))}
function aimCam(dt){
  const c=cam;if(eye.on){c.shake=Math.max(0,(c.shake||0)-dt*1.6);groundCam();return}c.dist+=(c.distT*Math.max(c.zoom,U0*.98)-c.dist)*ease(c.zoom<U0*1.3?9:2.4,dt);c.yaw+=c.vy*dt;c.pitch=clamp(c.pitch+c.vp*dt,-1.35,1.35);const k=Math.exp(-3.2*dt);c.vy*=k;c.vp*=k;
  const cp=Math.cos(c.pitch);c.z=[cp*Math.sin(c.yaw),Math.sin(c.pitch),cp*Math.cos(c.yaw)];c.e=V.mul(c.z,c.dist);
  if(c.shake>0){c.shake=Math.max(0,c.shake-dt*1.6);const s=c.shake*c.shake*.03;c.e=V.add(c.e,[Math.sin(W.time*41)*s,Math.sin(W.time*37+1)*s,Math.sin(W.time*33+2)*s])}
  c.x=V.norm(V.cross([0,1,0],c.z));c.y=V.cross(c.z,c.x);if(Math.abs(c.roll)>.001){const a=c.roll,x=c.x,y=c.y;c.y=V.add(V.mul(y,Math.cos(a)),V.mul(x,Math.sin(a)));c.x=V.cross(c.y,c.z);c.roll*=Math.exp(-2.2*dt)}else c.roll=0;
  VP=M4.mul(M4.persp(FL,CW/CH,.05,140,c.sy),M4.view(c.x,c.y,c.z,c.e))}
function rayAt(px,py){const nx=px/CW*2-1,ny=1-py/CH*2;return V.norm(V.add(V.mul(cam.z,-1),V.add(V.mul(cam.x,nx*CW/CH/FL),V.mul(cam.y,(ny-cam.sy)/FL))))}
function hitBall(o,d,r){const b=V.dot(o,d),c=V.dot(o,o)-r*r,h=b*b-c;return h<0?-1:-b-Math.sqrt(h)}
function toScreen(p){const w=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return[(VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12])/w*.5*CW+CW/2,CH/2-(VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/w*.5*CH,w]}

let cloudFace=0,cloudQ=[0,0,0,1],bakedSea=-9,bakedPock=-1;const upl=new Float32Array(N*N*4);
function refresh(max){
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  const all=G.first,pock=1-smooth(.1,.9,W.air);
  if(G.nebFor!==look.id+W.seed)paintNebula();
  if(Math.abs(bakedSea-W.sea)>.0006||Math.abs(bakedPock-pock)>.03){tall.fill(1);bakedSea=W.sea;bakedPock=pock}
  let n=0;for(let q=0;q<6;q++){const f=(refresh.i=(refresh.i+1)%6);if(!dirty[f])continue;if(n>=max&&!all)break;n++;dirty[f]=0;
    const{H,heat,life,moist}=F;for(let i=f*N*N,k=0,e=i+N*N;i<e;i++){upl[k++]=H[i];upl[k++]=heat[i];upl[k++]=life[i];upl[k++]=moist[i]}
    bind(0,gl.TEXTURE_CUBE_MAP,G.surf);gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,0,0,0,N,N,gl.RGBA,gl.FLOAT,upl)}
  if(glowDirty){glowDirty=0;bind(0,gl.TEXTURE_CUBE_MAP,G.glow);for(let f=0;f<6;f++)gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,glow.subarray(f*N*N*4,(f+1)*N*N*4))}
  bind(0,gl.TEXTURE_CUBE_MAP,G.surf);bind(1,gl.TEXTURE_3D,G.n3);bind(3,gl.TEXTURE_CUBE_MAP,G.glow);
  n=0;for(let q=0;q<6;q++){const f=(refresh.j=(refresh.j+1)%6);if(!tall[f])continue;if(n>=max&&!all)break;if(!n)use('bake',{uSurf:0,uGlow:3,uN3:1,uSea:W.sea,uPock:pock,uSize:BK});n++;tall[f]=0;loc.stale=1;toFace(G.bake,f,BK);set({uFace:f});tri()}
  if(wantLoc(refresh.dt||.016)){bind(0,gl.TEXTURE_CUBE_MAP,G.surf);bakeLoc(pock);bind(1,gl.TEXTURE_3D,G.n3)}
  if(W.air>.03||all){const st=new Float32Array(16),qi=Q.inv(cloudQ);W.storms.slice(-4).forEach((s,i)=>st.set([...Q.rot(qi,toWorld(s.d)),s.w*(s.rain?-1:1)],i*4));use('cloudbake',{uN3:1,uTime:W.time,uCloud:W.cloud,uStorm:st});for(let q=0;q<(all?6:1);q++){toFace(G.cl,cloudFace,CB);set({uFace:cloudFace});tri();cloudFace=(cloudFace+1)%6}}
  G.first=0}
refresh.i=0;refresh.j=0;

const dP=new Float32Array((PM+500)*4),dC=new Float32Array((PM+500)*4),dK=new Float32Array(PM+500);let dN=0;
function dot(p,size,c,a,k){if(dN>=PM+500)return;const o=dN*4;dP[o]=p[0];dP[o+1]=p[1];dP[o+2]=p[2];dP[o+3]=size;dC[o]=c[0];dC[o+1]=c[1];dC[o+2]=c[2];dC[o+3]=a;dK[dN++]=k}
function model(q,p,s){const m=Q.mat(q);return new Float32Array([m[0]*s,m[1]*s,m[2]*s,0,m[3]*s,m[4]*s,m[5]*s,0,m[6]*s,m[7]*s,m[8]*s,0,p[0],p[1],p[2],1])}
const MOONC=[[[.62,.6,.57],[.36,.35,.36]],[[.66,.5,.4],[.36,.26,.24]],[[.56,.62,.68],[.33,.36,.42]]];
const held={on:false,kind:'rock',p:[0,0,0],q:[0,0,0,1],s:0,seed:0};       /* what is waiting in the sling */
const path={pts:[],hit:null,col:[1,1,1],a:0};
let auroraPow=0;

function paintBody(b,p,r,q,heat,f,fill=0){
  const k=b.kind==='moon'?1:b.kind==='comet'?2:0,m=b.kind==='moon'?G.moon:b.kind==='comet'?G.ice:G.rocks[b.seed%3],c=k===1?MOONC[b.seed%3]:k===2?[[.72,.84,.93],[.42,.56,.7]]:[look.rockA,look.rockB];
  set({uM:model(q,p,r),uKind:k,uA:c[0],uB:c[1],uHeat:heat,uSeed:b.seed*.37+.1,uFadeIn:f,uFill:fill});draw(m)}
function render(dt){
  resize();refresh.dt=dt;if(eye.on)wantLoc(0);refresh(2);prepClose(dt);
  const R=radius(),b=look,air=smooth(0,1,W.air),lum=lerp(1,1/(W.dist*W.dist),.3),sc=b.sun.map(x=>x*lum);
  const ms=moons(),um=new Float32Array(12),ut=new Float32Array(3);for(let i=0;i<3;i++){const m=ms[i];if(m){const d=V.len(m.p);um.set([...m.p,m.r],i*4);ut[i]=Math.min(.0075,.0042*Math.pow(2.1/d,3))*smooth(0,6,m.age)}else um.set([0,1,0,0],i*4)}
  const ur=new Float32Array(16),ua=new Float32Array(4);ripples.forEach((r,i)=>{ur.set([...r.d,r.t],i*4);ua[i]=r.k?r.a:r.a*Math.exp(-r.t*.55)*smooth(0,.15,r.t)});
  const qm=Q.mat(W.q),qc=Q.mat(Q.inv(cloudQ)),ring=W.rings[W.rings.length-1],ra=ring?smooth(6,34,ring.age):0;
  const base={uVP:VP,uCam:cam.e,uSun:SUN_DIR,uSunCol:sc,uBetaR:b.beta.map(x=>x*air*1.05),uBetaM:b.mie*air*1.05,uTime:W.time,uR:R,uSkyC:b.sky,uAir:air,uMoon:um,uTide:ut,uRip:ur,uRipA:ua,uSea:W.sea,uQ:qm,uQc:qc,uCloud:W.cloud,uTemp:W.temp,uPole:W.pole,uGrow:W.grow,
    uRing:ring?[...ring.n,ra]:[0,1,0,0],uRingAB:ring?[ring.a-ring.w/2,ring.a+ring.w/2]:[0,1],...patchU(),uFlash:[...lit.p,lit.k*(eye.on?lerp(7,3.2,eye.near):7)],uTL:FK.h&&!FK.h.dead?[...V.mul(toWorld(FK.h.d),R*(1+surfH(FK.h.d)+.011)),Math.max(eye.near,eye.on?.6*smooth(1,.8,eye.l):0)*(.9+.1*Math.sin(W.time*9)+.06*Math.sin(W.time*23))*(civOf(FK.h).era>4?1.15:.78)]:[0,0,0,0],uShake:shakeB,uThin:eye.on?(V.len(cam.e)<R*1.036?.8:smooth(.7,1.75,eye.gd)):1,uDetail:smooth(9,4,cam.dist),uBio:smooth(.3,.7,W.green),uPx:SH*FL*.5,uTop:1.07};
  drawShadows(base);gl.bindFramebuffer(gl.FRAMEBUFFER,G.ms);gl.viewport(0,0,SW,SH);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  /* sky */
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);bind(0,gl.TEXTURE_CUBE_MAP,G.neb);bind(1,gl.TEXTURE_3D,G.n3);
  use('sky',{...base,uNeb:0,uN3:1,uRX:V.mul(cam.x,CW/CH/FL),uRY:V.mul(cam.y,1/FL),uRZ:V.sub(V.mul(cam.y,-cam.sy/FL),cam.z),uSunSize:.038/Math.sqrt(W.dist)});tri();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);use('stars',{...base,uPx:SH/900+.35});draw(G.stars);
  /* solid things */
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  bind(0,gl.TEXTURE_CUBE_MAP,G.bake);bind(2,gl.TEXTURE_CUBE_MAP,G.surf);bind(3,gl.TEXTURE_CUBE_MAP,G.glow);bind(4,gl.TEXTURE_CUBE_MAP,G.cl);bind(5,gl.TEXTURE_2D,G.loc);bind(6,gl.TEXTURE_2D,G.town);
  const ground={uBake:0,uN3:1,uSurf:2,uGlow:3,uCl:4,uRockA:b.rockA,uRockB:b.rockB,uSand:b.sand,uGrassA:b.gA,uGrassB:b.gB,uForest:b.wood,uShal:b.shal,uDeep:b.deep};base.uBake=0;
  use('planet',{...base,...ground});gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(G.globe);gl.disable(gl.CULL_FACE);
  if(sites&&sites.changed){packTrees();for(let k=0;k<3;k++)if(treeN[k]){refill(G.trees[k],3,treeA[k],treeN[k]*4);refill(G.trees[k],4,treeB[k],treeN[k]*4)}}
  drawClose(base,ground);
  use('body',{...base,uN3:1});
  for(const o of bodies)paintBody(o,o.p,o.r,o.sq,(o.heat||0)*.8+(o.burn||0),1);
  if(held.on&&held.s>.01)paintBody(held,held.p,KIND[held.kind].r*held.s,held.q,0,1,.4);
  if(whale){const w=whale,n=toWorld(w.d),f=toWorld(w.f),v=V.norm(V.add(V.mul(f,.05),V.mul(n,w.up))),u=V.norm(V.mad(n,v,-V.dot(n,v))),z=V.cross(v,u),p=V.mul(n,R*(1+W.sea+w.h)),s=.085;
    set({uM:new Float32Array([v[0]*s,v[1]*s,v[2]*s,0,u[0]*s,u[1]*s,u[2]*s,0,z[0]*s,z[1]*s,z[2]*s,0,...p,1]),uKind:3,uHeat:0,uSeed:0,uFadeIn:1,uFill:0});draw(G.whale)}
  if(birdN){use('birds',base);refill(G.birds,3,bA,birdN*4);refill(G.birds,4,bB,birdN*3);draw(G.birds,null,birdN)}
  /* see-through things, back to front */
  gl.enable(gl.BLEND);gl.depthMask(false);gl.enable(gl.CULL_FACE);
  if(air>.004){gl.cullFace(gl.FRONT);use('air',base);draw(G.shell);gl.cullFace(gl.BACK)}
  if((W.cloud>.02||W.storms.length)&&air>.02&&base.uThin>.01){if(V.len(cam.e)<R*1.07)gl.cullFace(gl.FRONT);use('clouds',{...base,uCl:4,uN3:1});draw(G.shell);gl.cullFace(gl.BACK)}
  gl.disable(gl.CULL_FACE);
  const pole=auroraFrame(W.pole);if(auroraPow>.01){gl.blendFunc(gl.ONE,gl.ONE);use('aurora',{...base,uN3:1,uX:pole[0],uY:pole[1],uZ:pole[2],uPow:auroraPow});draw(G.aur);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
  for(const r of W.rings){const c={uX:r.x,uY:r.n,uZ:r.z,uA:r.a,uW:r.w,uAge:r.age,uTh:0,uGM:GM(),uA3:[.92,.84,.74]};
    use('ringdisc',{...base,...c,uN3:1,uAlpha:smooth(8,36,r.age)});draw(G.disc);use('ringdust',{...base,...c,uAlpha:lerp(1,.5,smooth(10,40,r.age))});draw(G.dust)}
  drawLights(base);
  /* points of light */
  dN=0;fillDots();if(dN){refill(G.dots,0,dP,dN*4);refill(G.dots,1,dC,dN*4);refill(G.dots,2,dK,dN);use('dots',base);draw(G.dots,dN)}
  if(path.hit){const n=path.hit,x=V.any(n),z=V.cross(n,x);gl.blendFunc(gl.ONE,gl.ONE);use('mark',{...base,uP:V.mul(n,path.hr),uX:x,uZ:z,uS:path.hs||.15,uC:path.col,uAlpha:path.a,uFill:0});gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(G.empty);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  /* finish */
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,G.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,G.chain[0].f);gl.blitFramebuffer(0,0,SW,SH,0,0,SW,SH,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,G.ms);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);
  const c=G.chain;for(let i=1;i<c.length;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,c[i].f);gl.viewport(0,0,c[i].w,c[i].h);bind(0,gl.TEXTURE_2D,c[i-1].t);use('down',{uT:0,uPxl:[1/c[i-1].w,1/c[i-1].h],uCut:i===1?lerp(1.8,lerp(3.3,1.5,eye.nt||0),eye.near):0});tri()}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  for(let i=c.length-1;i>1;i--){gl.bindFramebuffer(gl.FRAMEBUFFER,c[i-1].f);gl.viewport(0,0,c[i-1].w,c[i-1].h);bind(0,gl.TEXTURE_2D,c[i].t);use('up',{uT:0,uPxl:[.5/c[i].w,.5/c[i].h],uK:.85});tri()}
  gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,SW,SH);bind(0,gl.TEXTURE_2D,c[0].t);bind(1,gl.TEXTURE_2D,c[1].t);use('final',{uT:0,uG:1,uTime:W.time,uFade:fade,uExp:expo,uNear:eye.on?eye.near:0});tri()}
function auroraFrame(y){const x=V.any(y);return[x,y,V.cross(y,x)]}

function fillDots(){
  const{p,t,l,s,c,k}=P;
  for(let i=0;i<P.n;i++){const o=i*3,q=i*4,u=t[i]/l[i],pos=[p[o],p[o+1],p[o+2]];let a=c[q+3],r=c[q],g=c[q+1],b=c[q+2],z=s[i],kd=1;const r0=V.len(pos)||1;
    switch(k[i]){
      case EMBER:{const h=1-u;r*=.4+2.6*h*h;g*=.12+2.2*h*h*h;b*=.05+1.8*h*h*h*h;a*=Math.min(1,h*3);break}
      case DUST:a*=1-u;{const d=.1+.9*smooth(-.2,.3,V.dot(pos,SUN_DIR)/r0);r*=d;g*=d;b*=d}kd=0;break;
      case STEAM:case SMOKE:{a*=Math.sin(Math.min(1,u*1.05)*PI)*1;z*=1+u*2.2;const d=.05+1.1*smooth(-.2,.35,V.dot(pos,SUN_DIR)/r0);r*=d*look.sun[0];g*=d*look.sun[1];b*=d*look.sun[2];kd=0;break}
      case SPARK:{const h=1-u;a*=Math.min(1,h*2.2)*(u>.55?.55+.45*Math.sin(t[i]*46+i*7):1);r=r*(.5+.9*h)+.8*h*h*h;g=g*(.5+.9*h)+.8*h*h*h;b=b*(.5+.9*h)+.8*h*h*h;break}
      case GLOW:a*=(1-u)*(1-u);z*=1+u*.8;break;
      case SEED:a*=1-u*.4;break;
      case LAMP:if(eye.near>0)z=Math.min(z,lerp(.03,.0032,eye.near));a*=smooth(0,.06,u)*smooth(1,.72,u)*(.8+.2*Math.sin(t[i]*7+i));break}
    dot(pos,z,[r,g,b],a,kd);if(k[i]===LAMP)dot(pos,z*4.5,[r,g*.8,b*.6],a*.13,1)}
  /* hearth fires, and the torches of anyone travelling */
  for(const h of W.hearths){if(h.dead)continue;const e=civOf(h).era,n=toWorld(h.d);if(!eye.on&&V.dot(n,cam.z)<-.2)continue;const q=V.mul(n,radius()*(1.0+(e<3?.0045:.012)+surfH(h.d))),nt=smooth(.15,-.15,V.dot(n,SUN_DIR)),f=.85+.15*Math.sin(W.time*9+h.seed),k=lerp(G_.mode==='scene'&&!launching?2.3:1,.24,eye.near),c=e>5?[1.5,1.7,1.7]:[2.6,1.25,.4];
    if(eye.near<.5||e<3)dot(q,.022*f*k,c,lerp(.35,1,nt)*(h.age??1),1);dot(q,.15*f*lerp(1,.4,eye.near),e>5?[.8,.95,1]:[1.4,.62,.2],(.04+.3*nt)*(h.age??1)*lerp(1,.5,eye.near),1);
    if(h.sick>0&&eye.near<.5)dot(q,.1,[.5,.9,.2],.22+.06*Math.sin(W.time*3),1)}
  if(eye.near<.6)for(const m of W.movers){const d=moverAt(m),n=toWorld(d);dot(V.mul(n,radius()*(1.006+Math.max(heightAt(d),W.sea)+(m.air?.04:0))),m.k==='army'?.028:.017,m.k==='army'?[2.4,.3,.15]:m.k==='settlers'?[1.6,1.3,.6]:[1,.95,.8],m.k==='army'?.8:.5,1)}
  if(eye.near>.2&&FK.h&&W.line&&!W.line.over&&W.line.town===FK.h.id){const p=FK.l.find(q=>q.line);if(p&&!(p.in&&!p.go)){const d=FK.h.at(p.x,p.y);dot(V.mul(toWorld(d),radius()*(1+surfH(d)+PSIZE*1.45)),.0042,[1.9,1.4,.6],.75,1)}}
  if(eye.near>.2&&FK.h)for(const p of FK.l)if(p.lost){const d=FK.h.at(p.x,p.y),q=V.mul(toWorld(d),radius()*(1+surfH(d)+PSIZE*.8));dot(q,.013*(1+.3*Math.sin(W.time*4)),[1.9,1.4,.6],.5,1);dot(q,.05,[1.5,1.1,.5],.16,1)}
  if(launching?.d&&launching.t>0){const p=V.mul(toWorld(launching.d),radius()*(1+surfH(launching.d)+launching.alt));dot(p,.05,[2.6,1.5,.6],.9,1);dot(p,.16,[1.8,.9,.4],.4,1)}
  /* heads of comets and heated rocks */
  for(const b of bodies){if(b.wild)dot(b.p,b.r*(5+Math.sin(W.time*8)),[2,.5,.25],.7,1);if(b.kind==='comet')dot(b.p,b.r*5.5,[.45,.75,1.1],.5,1);if(b.burn>.05)dot(b.p,b.r*(4+3*b.burn),[2,.9,.35],Math.min(.8,b.burn*.7),1)}
  if(held.on&&held.kind==='comet'&&held.s>.1)dot(held.p,.3*held.s,[.45,.75,1.1],.4,1);
  if(path.a>.01){const n=path.pts.length;for(let i=0;i<n;i++){const u=i/n,f=(i+W.time*7)%4<1.2?1:.55;dot(path.pts[i],.021-.008*u,path.col,path.a*f*(1-.65*u),2)}}}
