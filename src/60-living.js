/* ---------- trees, villages, birds, whales ---------- */
const SITES=6800;let sites=null;
function makeSites(){
  const r=rng(W.seed+3),n=perlin(W.seed+9);sites={d:new Float32Array(SITES*3),c:new Int32Array(SITES),s:new Float32Array(SITES),r:new Float32Array(SITES*3),clump:new Float32Array(SITES),sp:new Uint8Array(SITES),at:0,count:0,changed:1};
  for(let i=0;i<SITES;i++){let d;const g=TAU*(i*.6180339887%1),y=1-2*(i+.5)/SITES,h=Math.sqrt(1-y*y);
    d=V.norm([Math.cos(g)*h+(r()-.5)*.03,y+(r()-.5)*.03,Math.sin(g)*h+(r()-.5)*.03]);
    sites.d.set(d,i*3);sites.c[i]=cellOf(...d);sites.r.set([r(),r(),r()],i*3);sites.clump[i]=n.fbm(d[0]*3.5,d[1]*3.5,d[2]*3.5,3)}}
function stepTrees(k){
  if(!sites)makeSites();const s=sites;if(W.sea<-.5||W.air<.5)return;
  for(let q=0;q<k;q++){const i=s.at;s.at=(s.at+1)%SITES;const c=s.c[i],h=F.H[c],al=h-W.sea,L=F.life[c];let t=0;
    if(L>.4&&al>.004&&F.heat[c]<.1){const e=Math.max(Math.abs(F.H[nb[c*4]]-F.H[nb[c*4+1]]),Math.abs(F.H[nb[c*4+2]]-F.H[nb[c*4+3]]));
      if(e<.027&&s.clump[i]*1.3+F.moist[c]*.25+s.r[i*3]*.3>.06){t=(.018+.015*s.r[i*3+1])*smooth(.4,.75,L);
        for(const H of W.hearths)if(!H.dead&&s.d[i*3]*H.d[0]+s.d[i*3+1]*H.d[1]+s.d[i*3+2]*H.d[2]>.99455){t=0;break}
        if(s.s[i]<.001){const T=localT(c);s.sp[i]=T<11||al>.034?0:T>19&&al<.016?2:1}}}
    const o=s.s[i];if(Math.abs(o-t)>.0004){s.s[i]=t>o?Math.min(t,o+.007):Math.max(t,o-.012);s.changed=1}
    if(s.at===0){let n=0;for(let j=0;j<SITES;j++)if(s.s[j]>.004)n++;W.trees=n}}}
const treeA=[0,1,2].map(()=>new Float32Array(SITES*4)),treeB=[0,1,2].map(()=>new Float32Array(SITES*4)),treeN=[0,0,0];
function packTrees(){treeN.fill(0);const s=sites;for(let i=0;i<SITES;i++)if(s.s[i]>.004){const k=s.sp[i],o=treeN[k]++*4;
  treeA[k].set([s.d[i*3],s.d[i*3+1],s.d[i*3+2],s.s[i]*(k===0?1.12:1)],o);treeB[k].set([0,s.r[i*3]*TAU,s.r[i*3+2],1],o)}s.changed=0}

const MAXH=24;                  /* towns and ruins one world can hold */
/* birds steer by three rules: keep apart, match your neighbours, stay together */
const BIRDS=44,bA=new Float32Array(BIRDS*4),bB=new Float32Array(BIRDS*3);let birds=null,birdN=0;
function stepBirds(dt){
  const want=W.green>.3?BIRDS:W.green>.12?14:0;if(!birds&&!want)return;
  if(!birds){birds=[];for(let i=0;i<BIRDS;i++){const c=V.norm([i%2?.5:-.6,.4,.7]);birds.push({p:V.norm(V.add(c,[Math.random()*.2,Math.random()*.2,Math.random()*.2])),v:V.mul(V.any(c),.1),s:Math.random()})}}
  birdN=want;const R=radius();
  for(let i=0;i<want;i++){const b=birds[i];let c=[0,0,0],a=[0,0,0],s=[0,0,0],n=0;
    for(let j=i%2;j<want;j+=2)if(j!==i){const o=birds[j],d=V.sub(o.p,b.p),l=V.len(d);if(l<.45){c=V.add(c,o.p);a=V.add(a,o.v);n++;if(l<.055)s=V.mad(s,d,-1/(l+.004))}}
    let f=[0,0,0];if(n){f=V.mad(f,V.sub(V.mul(c,1/n),b.p),.32);f=V.mad(f,V.sub(V.mul(a,1/n),b.v),.9);f=V.mad(f,s,.012)}
    const t=W.time*.13+(i%2)*3,g=V.norm([Math.sin(t),Math.sin(t*.63+(i%2))*.7,Math.cos(t*.81)]);f=V.mad(f,V.sub(g,b.p),.018);
    b.v=V.mad(b.v,f,dt*1.6);b.v=V.mad(b.v,b.p,-V.dot(b.v,b.p));const l=V.len(b.v)||1;b.v=V.mul(b.v,lerp(l,clamp(l,.085,.15),.2)/l);b.p=V.norm(V.mad(b.p,b.v,dt));
    const h=R*(1.084+.008*Math.sin(b.s*20+W.time*.7));bA.set([b.p[0]*h,b.p[1]*h,b.p[2]*h,b.s],i*4);bB.set(b.v,i*3)}}

/* whales leap where the water is deep, on the side you are looking at */
let whale=null,whaleWait=9;
function stepWhale(dt,camDir){
  if(whale){const w=whale;w.t+=dt;w.up-=.052*dt;w.h+=w.up*dt;w.d=V.norm(V.mad(w.d,w.f,.05*dt));w.f=V.norm(V.mad(w.f,w.d,-V.dot(w.f,w.d)));
    const s=w.h>0;if(s!==w.s){w.s=s;ripple(w.d,.16);const n=toWorld(w.d),at=V.mul(n,radius()*(1+W.sea+.003));for(let i=0;i<34;i++){const d=cone(n,.7);puff(DUST,at,V.mul(d,.1+Math.random()*.16),2,.009+Math.random()*.008,[.85,.95,1,.9])}hook.whale?.(s)}
    if(w.t>5||w.h<-.05)whale=null;return}
  if(W.green<.3||W.cover<.15||W.iceFrac>.6||(whaleWait-=dt)>0)return;
  for(let k=0;k<30;k++){const d=toBody(V.norm(V.add(camDir,[(Math.random()-.5)*1.3,(Math.random()-.5)*1.3,(Math.random()-.5)*1.3])));
    if(W.sea-heightAt(d)>.012&&V.dot(toWorld(d),SUN_DIR)>.1&&localT(cellOf(...d))>0){whale={d,f:V.any(d),t:0,h:-.022,up:.074,s:false};whaleWait=14+Math.random()*16;return}}
  whaleWait=4}
/* lanterns let go at dusk */
function lamp(h,far){if(h.dead)return;const n=toWorld(h.d);puff(LAMP,V.mul(cone(n,.05),radius()*(1.004+Math.max(heightAt(h.d),W.sea))),V.mul(n,.01),far?26+Math.random()*16:13+Math.random()*7,.017+Math.random()*.008,[1.9,1,.4,1])}
