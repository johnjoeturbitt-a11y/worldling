/* ---------- suns, and the colours each one brings out ---------- */
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
const SUNS={
  gold:{name:'Golden sun',note:'Green forests, blue seas',css:'#ffc868',sun:[1,.93,.8],beta:[1.15,2.75,6.3],mie:1.1,sky:[.42,.66,1],rockA:'#8d7864',rockB:'#5d5450',sand:'#dcc698',gA:'#6da33a',gB:'#b3a552',wood:'#2c6a33',shal:'#2796b0',deep:'#062a55',leafA:'#3f7d36',leafB:'#6a9a3a',bloom:'#e9a9bd',neb:[[.008,.034,.072],[.018,.045,.062],[.11,.06,.07]]},
  rose:{name:'Red dwarf',note:'Plum forests, wine-dark seas',css:'#ff9470',sun:[1,.7,.5],beta:[2.3,2.5,4.3],mie:1.5,sky:[.78,.62,.85],rockA:'#8a7f86',rockB:'#4d4753',sand:'#e2c3b4',gA:'#8f3f63',gB:'#b9807a',wood:'#54203f',shal:'#3c8a9b',deep:'#141c46',leafA:'#8a2f55',leafB:'#b24c62',bloom:'#f2d3a0',neb:[[.075,.028,.04],[.03,.05,.07],[.17,.075,.06]]},
  blue:{name:'Blue-white star',note:'Amber groves, sapphire seas',css:'#a9ceff',sun:[.84,.92,1.06],beta:[.8,2.5,7.4],mie:.8,sky:[.34,.62,1],rockA:'#77716c',rockB:'#454a55',sand:'#e8dfc8',gA:'#c79a34',gB:'#cdb56b',wood:'#91571e',shal:'#2f9fd0',deep:'#0a2070',leafA:'#d19a2c',leafB:'#bf6a24',bloom:'#f5f0e4',neb:[[.02,.04,.1],[.05,.06,.095],[.09,.12,.19]]},
  jade:{name:'Pale jade star',note:'Teal jungles, emerald seas',css:'#b6f0c0',sun:[.93,1,.86],beta:[1.2,3.7,4.4],mie:1.1,sky:[.46,.9,.84],rockA:'#99685a',rockB:'#5a4450',sand:'#e9d2ab',gA:'#259079',gB:'#7faf8d',wood:'#0f5358',shal:'#2bb28a',deep:'#063c46',leafA:'#1c7f77',leafB:'#36a57f',bloom:'#ffb38a',neb:[[.016,.07,.062],[.08,.055,.035],[.07,.15,.115]]}
};
let look;
function setSun(id){const s=SUNS[id]||SUNS.gold;look={id:SUNS[id]?id:'gold',...s};for(const k of['rockA','rockB','sand','gA','gB','wood','shal','deep','leafA','leafB','bloom'])look[k]=hex(s[k]);
  document.documentElement.style.setProperty('--acc',s.css)}

/* ---------- the state of one world ---------- */
const GM1=2.46;                 /* pull of a full-sized world: a moon two radii up takes about twelve seconds a lap */
const M0=.25;                   /* mass of the first ember */
const SUN_DIR=V.norm([-.74,.4,.55]);
let W=null;
function newWorld(seed,sun){
  W={seed,sun,name:'',mass:M0,massT:M0,grow:0,growShown:-1,vol:0,volT:0,vapour:0,air:0,airT:0,dist:1.35,distT:1.35,inner:44,temp:14,sea:-1,cover:0,iceFrac:0,cloud:0,
    q:Q.axis([0,0,1],.38),w:V.mul(V.norm([-.37,.93,0]),.2),pole:[0,1,0],hold:0,
    green:0,habit:0,trees:0,hearths:[],civs:[],nextId:1,year:0,belief:0,chron:[],line:null,prayers:[],ask:null,wars:[],rel:{},truce:{},movers:[],storms:[],fires:[],cool:{},idol:-1,ark:null,soot:0,open:0,legacy:null,show:0,dir:{t:40,heat:0,last:{},born:60},vents:[],rings:[],laps:0,chapter:0,done:false,wonders:{},time:0,stats:{thrown:0},peak:0};
  makeLand(seed);F.edit.fill(0);F.life.fill(0);F.moist.fill(0);F.heat.fill(1);
  /* a little unevenness in the first glow */
  const n=perlin(seed+7);for(let i=0;i<NC;i++)F.heat[i]=clamp(.62+n.fbm(dirs[i*3]*2,dirs[i*3+1]*2,dirs[i*3+2]*2,3)*1.1,.3,1.1);
  bodies.length=0;ripples.length=0;for(const l of[calam,quakes,waves,falls,rises,bolts,beams])l.length=0;burning.fill(0);launching=null;FK.h=null;FK.l=[];FK.flock=[];townMap.h=null;townsChanged=1;grassAt=null;loc.on=0;eye.on=false;eye.near=0;eye.fly=null;eye.follow=0;compose();sites=null;setSun(sun)}
const radius=()=>Math.cbrt(W.mass);
const GM=()=>GM1*W.mass;
const toBody=v=>Q.rot(Q.inv(W.q),v), toWorld=v=>Q.rot(W.q,v);
let composed=0;
const tall=new Uint8Array(6).fill(1);   /* faces whose heights changed and need re-shading */
function compose(){const g=W.grow,a=1-g;for(let i=0;i<NC;i++)F.H[i]=F.rub[i]*a+F.cont[i]*g+F.edit[i];allDirty();tall.fill(1);composed=1;W.growShown=g;reSea(true)}
let seaTarget=-1;
function reSea(){const s=solveSea(W.vol);seaTarget=s.level;W.cover=s.cover;W.sea=W.vol>1e-6?(W.sea<-.5?s.level:lerp(W.sea,s.level,.25)):-1}

/* average warmth: sunlight by distance, whitened by ice, held in by air, plus the ember's own heat */
function warmth(){const alb=.3+.08*W.iceFrac;return 278.5*Math.pow((1-alb)/.7,.25)/Math.sqrt(W.dist)-273+9*W.air+W.inner+(W.soot||0)*1.5}
const localT=i=>{const y=dirs[i*3]*W.pole[0]+dirs[i*3+1]*W.pole[1]+dirs[i*3+2]*W.pole[2];return W.temp+36*(.33-y*y)-(W.sea>-.5?Math.max(F.H[i]-W.sea,0)*230:0)};

/* one face of the globe is advanced each frame: cooling, damp air creeping inland, plants spreading */
const faceT=new Float64Array(6),wearT=new Float64Array(6);let faceNow=0;const tally=[...Array(6)].map(()=>({ice:0,sea:0,land:0,green:0,hab:0}));
function stepFace(){
  const f=faceNow;faceNow=(f+1)%6;const dt=Math.min(W.time-faceT[f],.4);faceT[f]=W.time;if(dt<=0)return;
  const{H,heat,life,moist,fert}=F,sea=W.sea,wet=sea>-.5,t=tally[f];t.ice=t.sea=t.land=t.green=t.hab=0;
  const floor=W.chapter===0&&!W.demo?.36-.12*W.grow:0,cool=Math.exp(-dt*(wet?.16:.075)),a=f*N*N,b=a+N*N;let ch=0;const wear=wet&&W.air>.4?Math.min(.12,dt*.055*W.air):0,edit=F.edit;
  for(let i=a;i<b;i++){
    const n0=nb[i*4],n1=nb[i*4+1],n2=nb[i*4+2],n3=nb[i*4+3],h=heat[i];
    if(h>.002||floor){const g=h+(heat[n0]+heat[n1]+heat[n2]+heat[n3]-4*h)*Math.min(.18,dt*.8);heat[i]=floor+(g-floor)*(H[i]<sea?cool*cool*cool:cool);ch=1}else heat[i]=0;
    if(wear){const d=((edit[n0]+edit[n1]+edit[n2]+edit[n3])*.25-edit[i])*(settled[i]?wear*.08:wear);edit[i]+=d;H[i]+=d}   /* wind and rain round off fresh craters */
    const under=wet&&H[i]<sea;
    if(under){moist[i]+=(1-moist[i])*.5;t.sea+=wt[i];if(localT(i)<-3)t.ice+=wt[i];
      const l=life[i];if(l>0){life[i]=Math.max(0,l-dt*.6);ch=1}}
    else{const m=(moist[n0]+moist[n1]+moist[n2]+moist[n3])*.25*.9935,v=wet?m:0;if(Math.abs(v-moist[i])>.002){moist[i]=v;ch=1}
      const T=localT(i);
      const k=wet&&W.air>.5&&heat[i]<.12?smooth(-3,5,T)*smooth(46,33,T)*smooth(.03,.4,moist[i])*smooth(.085,.06,H[i]-sea):0;
      fert[i]=k;t.land+=wt[i];if(k>.25)t.hab+=wt[i];
      let l=life[i];const s=(life[n0]+life[n1]+life[n2]+life[n3])*.25;
      if(l>0||s>.01){const cap=k;l+=dt*(1.2*l*(1-l/Math.max(cap,.02))+(s-l)*3*(cap>.12?1:0));if(heat[i]>.12||k<.02)l-=dt*1.2*(l+.05);l=clamp(l,0,1);if(l<.004)l=0;if(Math.abs(l-life[i])>.0005)ch=1;life[i]=l}
      if(life[i]>.3&&k>.25)t.green+=wt[i]}
  }
  if(ch||composed)dirty[f]=1;if(wear&&(wearT[f]+=dt)>1.6){wearT[f]=0;dirty[f]=1;tall[f]=1}
  if(f===5){let ic=0,s=0,l=0,g=0,h=0;for(const q of tally){ic+=q.ice;s+=q.sea;l+=q.land;g+=q.green;h+=q.hab}
    W.iceFrac=lerp(W.iceFrac,s>0?ic/s:0,.08);W.land=l;W.green=h>0?g/h:0;W.habit=h;composed=0}
}

/* ---------- things that reshape the ground ---------- */
const jag=perlin(77);
function crater(d,size,depth,heat){
  /* rim and bowl from the energy of the blow; what is dug out lands around it, so height is conserved */
  let sum=0;const list=[];
  near(d,size*2.6,(i,a)=>{const j=1+jag(dirs[i*3]*9,dirs[i*3+1]*9,dirs[i*3+2]*9)*.3,x=a/size*j;
    const bowl=x<1?-depth*(1-x*x):0,rim=depth*.62*Math.exp(-((x-1.02)*(x-1.02))/.055),apron=x>1?depth*.16*Math.exp(-(x-1)*2.2):0,p=x<.28?depth*.35*(1-x/.28):0;
    const v=bowl+rim+apron+p;list.push(i,v);sum+=v*wt[i];
    F.heat[i]=Math.min(1.35,F.heat[i]+heat*Math.exp(-x*x*1.5));if(x<1.25)F.life[i]*=smooth(.6,1.25,x);});
  for(let k=0;k<list.length;k+=2)F.edit[list[k]]+=list[k+1];
  const m=-sum;for(let i=0;i<NC;i++)F.edit[i]+=m;
  relax(d,size*2.2)}
function relax(d,rad){near(d,rad,i=>{const e=F.edit,a=(e[nb[i*4]]+e[nb[i*4+1]]+e[nb[i*4+2]]+e[nb[i*4+3]])*.25;if(Math.abs(e[i])>.075)e[i]=lerp(e[i],a,.35);e[i]=clamp(e[i],-.085,.15)})}
/* press and hold: the crust swells under the finger */
function swell(d,dt,sign){
  const r=.15,rate=.036*dt*sign;let peak=-1,sum=0;
  near(d,r*2.2,(i,a)=>{const j=1+jag(dirs[i*3]*7+4,dirs[i*3+1]*7,dirs[i*3+2]*7)*.55,x=a/r*j,h=F.H[i],lim=sign>0?smooth(.135,.05,h-Math.max(W.sea,-.03)):smooth(-.085,-.05,h);
    const v=rate*lim*(Math.exp(-x*x*3.2)*1.15+Math.exp(-x*x*.9)*.42);F.edit[i]+=v;F.H[i]+=v;sum+=v*wt[i];if(a<.05&&h>peak)peak=h});
  const m=sum;for(let i=0;i<NC;i++){F.edit[i]-=m;F.H[i]-=m}
  composed=1;tall.fill(1);return peak}
/* settlers dig, fill and terrace: the ground a town stands on settles to a gentle slope */
const settled=new Uint8Array(NC);
function levelTown(h){
  const X=V.any(h.d),Y=V.cross(h.d,X),sea=Math.max(W.sea,-1),L=[];let n=0,a=0,sx=0,sy=0,xx=0,yy=0;
  near(h.d,.2,(i,g)=>{const x=dirs[i*3]*X[0]+dirs[i*3+1]*X[1]+dirs[i*3+2]*X[2],y=dirs[i*3]*Y[0]+dirs[i*3+1]*Y[1]+dirs[i*3+2]*Y[2],z=F.H[i];L.push([i,x,y,g]);if(g<.1&&z>sea){n++;a+=z;sx+=x*z;sy+=y*z;xx+=x*x;yy+=y*y}});if(n<8)return;
  a/=n;a=clamp(a,sea+.007,sea+.05);const lim=s=>clamp(s,-.09,.09),gx=lim(sx/xx),gy=lim(sy/yy);
  for(const[i,x,y,g]of L){const z=F.H[i];if(z<sea+.0004)continue;const t=Math.max(a+gx*x+gy*y,sea+.0045),k=.9*smooth(.195,.115,g)*smooth(sea+.0004,sea+.005,z),d=(t-z)*k;F.edit[i]+=d;F.H[i]+=d}
  h.flat=1;composed=1;tall.fill(1);allDirty()}
const ripples=[];
function ripple(d,amp){ripples.push({d,t:0,a:Math.min(amp,1.3)});if(ripples.length>4)ripples.shift()}

/* ---------- bodies in flight ---------- */
const bodies=[];let launching=null;
let bodyId=1;
const KIND={rock:{r:.085,m:1},comet:{r:.062,m:.45},moon:{r:.17,m:9},bit:{r:.03,m:.08}};
const moons=()=>bodies.filter(b=>b.kind==='moon'&&b.free);
const MOON_PULL=.016;           /* a moon's own gravity, as a share of the world's */
function accel(p,list,self,out){
  const r2=p[0]*p[0]+p[1]*p[1]+p[2]*p[2],g=-GM()/(r2*Math.sqrt(r2));out[0]=p[0]*g;out[1]=p[1]*g;out[2]=p[2]*g;
  for(const m of list)if(m!==self){const x=m.p[0]-p[0],y=m.p[1]-p[1],z=m.p[2]-p[2],d=x*x+y*y+z*z+.012,k=GM1*MOON_PULL/(d*Math.sqrt(d));out[0]+=x*k;out[1]+=y*k;out[2]+=z*k}
  return out}
const airAt=r=>W.air>.02?W.air*Math.exp(-(r/radius()-1)/.05):0;
const A=[0,0,0];
/* leapfrog: keeps orbits closed for hours instead of slowly winding in or out */
function kick(b,list,dt){
  accel(b.p,list,b,A);const v=b.v;v[0]+=A[0]*dt*.5;v[1]+=A[1]*dt*.5;v[2]+=A[2]*dt*.5;
  b.p[0]+=v[0]*dt;b.p[1]+=v[1]*dt;b.p[2]+=v[2]*dt;
  accel(b.p,list,b,A);v[0]+=A[0]*dt*.5;v[1]+=A[1]*dt*.5;v[2]+=A[2]*dt*.5;
  if(b.kind!=='moon'){const r=V.len(b.p),rho=airAt(r);if(rho>.004){const s=V.len(v),k=Math.exp(-rho*s*dt*(b.kind==='bit'?1.6:.5));v[0]*=k;v[1]*=k;v[2]*=k;b.burn=Math.min(1.4,rho*s*s*1.3)}else b.burn=(b.burn||0)*.9}}
const groundR=p=>{const d=toBody(V.norm(p)),h=heightAt(d);return radius()*(1+Math.max(h,W.sea))};
/* the same sums, run ahead of time, draw the dotted path */
function predict(kind,p,v,secs){
  const b={kind,p:[...p],v:[...v],r:KIND[kind].r,burn:0},list=moons().map(m=>({p:[...m.p],v:[...m.v],kind:'moon'})),pts=[],R=radius(),dt=1/60;
  let ang=0,last=V.norm(p),min=9,max=0,end='away',t=0;const q0=W.q;
  for(let i=0;i<secs*60;i++){
    for(const m of list)kick(m,[],dt);
    kick(b,list,dt);t+=dt;const r=V.len(b.p);min=Math.min(min,r);max=Math.max(max,r);if(i%4===3)pts.push([...b.p]);
    const u=V.norm(b.p);ang+=Math.acos(clamp(V.dot(u,last),-1,1));last=u;
    if(r<R*1.12+b.r){const d=Q.rot(Q.inv(Q.spin(q0,V.mul(W.w,1),t*(1-W.hold))),u);if(r-b.r*.5<R*(1+Math.max(heightAt(d),W.sea))){end='hit';b.hitDir=d;break}}
    if(r>13){end='away';break}
    if(ang>TAU){end='orbit';break}
  }
  if(end==='away'&&max<13&&ang<TAU){const e=V.dot(v,v)/2-GM()/V.len(p);end=e<0?'orbit':'away'}
  return{pts,end,t,min,max,at:b.p,dir:b.hitDir,speed:V.len(b.v)}}

const ROCHE=1.48;               /* closer than this, tides beat a moon's own grip */
function launch(kind,p,v,seed){
  const k=KIND[kind],b={id:bodyId++,kind,p:[...p],v:[...v],r:k.r*(kind==='rock'?.85+Math.random()*.4:1),m:k.m,free:true,age:0,burn:0,heat:0,seed:seed??(Math.random()*3|0),
    sq:Q.axis(V.norm([Math.random()-.5,Math.random()-.5,Math.random()-.5]),Math.random()*6),sw:V.mul(V.norm([Math.random()-.5,Math.random()-.5,Math.random()-.5]),kind==='moon'?.12:1.4),ang:0,last:V.norm(p),skim:0};
  bodies.push(b);W.stats.thrown++;return b}

function strike(b){
  const R=radius(),n=V.norm(b.p),d=toBody(n),c=cellOf(...d),sp=V.len(b.v),E=.5*b.m*sp*sp,depth=W.sea>-.5?Math.max(0,W.sea-F.H[c]):0,moon=b.kind==='moon';
  /* an off-centre blow turns the world: angular momentum, shared out over its mass */
  if(b.kind!=='bit'){const L=V.mul(V.cross(b.p,b.v),b.m*.012/(W.mass*R*R+.12));W.w=V.add(W.w,L);const s=V.len(W.w);if(s>1.5)W.w=V.mul(W.w,1.5/s)}
  const damp=Math.exp(-depth*26),size=(moon?.5:b.kind==='bit'?.035:.135)*Math.pow(clamp(E/1.1,.25,4),.2)*(b.r/KIND[b.kind].r)*(b.kind==='comet'?.8:1)*(W.mass<.6&&!moon?1.2:1);
  if(b.kind!=='bit'||depth<.004)crater(d,size,(moon?.07:b.kind==='bit'?.006:.03)*lerp(.3,1,damp),(b.kind==='comet'?.4:b.kind==='bit'?.25:1.1)*lerp(.05,1,damp));
  if(depth>.003){ripple(d,moon?1.3:b.kind==='bit'?.15:.6*Math.sqrt(E));}
  compose();burst(b,n,E,depth);
  if(b.kind==='comet')W.vapour+=.00225;
  if(b.kind==='rock'&&W.chapter===0)W.massT=Math.min(1,W.massT+(1-M0)/9*(b.r/KIND.rock.r));
  if(b.kind==='bit'&&W.chapter===0)W.massT=Math.min(1,W.massT+.004);
  impactOn(b,E,depth,size);hook.strike(b,E,depth,size)}

/* a moon that strays inside the limit is pulled into a ring */
function shred(m){
  const n=V.norm(V.cross(m.p,m.v)),x=V.norm(m.p),z=V.cross(n,x);
  W.rings.push({n,x,z:V.mul(z,1),a:Math.max(1.5,Math.min(1.72,V.len(m.p)+.1))*radius(),w:.5,age:0});if(W.rings.length>2)W.rings.shift();
  hook.ring(m)}

function stepBodies(dt){
  const ms=moons();
  for(let i=bodies.length-1;i>=0;i--){const b=bodies[i];if(!b.free)continue;
    kick(b,ms,dt);b.age+=dt;if(b.wild)guide(b,dt);b.sq=Q.spin(b.sq,b.sw,dt);b.heat*=1-dt*.5;
    const r=V.len(b.p),R=radius();
    if(r<R*1.13+b.r&&r-b.r*.55<groundR(b.p)){bodies.splice(i,1);strike(b);continue}
    /* a people who've turned against you, and can reach, will shoot down what you throw */
    if(b.kind==='rock'&&!b.wild&&r<R*1.45&&W.civs.length&&!b.seen){b.seen=1;const g=toBody(V.norm(b.p));for(const h of W.hearths)if(!h.dead&&civOf(h).unbowed&&civOf(h).era>5&&angle(h.d,g)<.7){bodies.splice(i,1);b.free=false;hook.shot?.(b,h);break}if(!b.free)continue}
    if(b.kind==='moon'){
      const u=V.norm(b.p);b.ang+=Math.acos(clamp(V.dot(u,b.last),-1,1));b.last=u;
      if(b.ang>TAU){b.ang-=TAU;b.laps=(b.laps||0)+1;hook.lap(b)}
      if(r<ROCHE*R&&b.age>.4&&V.dot(b.p,b.v)>-0.02){bodies.splice(i,1);shred(b);continue}
    }else{ if(r<R*1.16)b.skim=1;else if(b.skim&&r>R*1.4){b.skim=0;if(W.air>.3)flag('skim')}
      for(const m of ms)if(V.len(V.sub(b.p,m.p))<m.r+b.r*.6){bodies.splice(i,1);hook.tap(b,m);b.free=false;break}}
    if(r>15||b.age>120&&b.kind!=='moon'){const j=bodies.indexOf(b);if(j>=0)bodies.splice(j,1);if(b.kind!=='moon'||W.chapter===4)hook.lost(b)}
  }}
const hook={strike(){},ring(){},lap(){},tap(){},lost(){},vent(){}};
const flag=k=>{if(!W.wonders[k]&&W.chapter>0){W.wonders[k]=1;hook.wonder?.(k)}};

/* ---------- loose sparks, dust, steam, seeds, lanterns ---------- */
const PM=2200,P={n:0,p:new Float32Array(PM*3),v:new Float32Array(PM*3),k:new Uint8Array(PM),t:new Float32Array(PM),l:new Float32Array(PM),s:new Float32Array(PM),c:new Float32Array(PM*4)};
const EMBER=0,DUST=1,STEAM=2,GLOW=3,SEED=4,LAMP=5,SMOKE=6,SPARK=7;
function puff(k,p,v,life,size,c){let i;if(P.n<PM)i=P.n++;else i=Math.random()*PM|0;
  P.p.set(p,i*3);P.v.set(v,i*3);P.k[i]=k;P.t[i]=0;P.l[i]=life;P.s[i]=size;P.c.set(c,i*4);return i}
function cone(n,spread){const t=V.any(n),b=V.cross(n,t),a=Math.random()*TAU,s=Math.sqrt(Math.random())*spread;return V.norm(V.add(n,V.add(V.mul(t,Math.cos(a)*s),V.mul(b,Math.sin(a)*s))))}
function burst(b,n,E,depth){
  const at=V.mul(n,V.len(b.p)*1.005),big=b.kind==='moon',e=Math.min(3,Math.sqrt(E));
  if(depth>.003){for(let i=0;i<(big?260:70)*e;i++){const d=cone(n,.7);puff(STEAM,V.mad(at,d,.02),V.mul(d,(.18+Math.random()*.42)*e),1.6+Math.random()*1.6,.035+Math.random()*.06,[.85,.93,1,.3])}
    for(let i=0;i<60*e;i++){const d=cone(n,.5);puff(DUST,at,V.mul(d,(.3+Math.random()*.6)*e),4,.014,[.8,.92,1,.9])}}
  else{const ice=b.kind==='comet';
    for(let i=0;i<(big?420:b.kind==='bit'?9:110)*e;i++){const d=cone(n,1.1);puff(EMBER,V.mad(at,d,.015),V.mul(d,(.35+Math.random()*Math.random()*1.35)*e*Math.sqrt(W.mass)),3+Math.random()*3,.012+Math.random()*.022,ice?[.6,.85,1.2,1]:[1,.55,.2,1])}
    for(let i=0;i<(big?90:b.kind==='bit'?2:26)*e;i++){const d=cone(n,1.4);puff(ice?STEAM:SMOKE,V.mad(at,d,.02),V.mul(d,(.08+Math.random()*.25)*e),2+Math.random()*2,.07+Math.random()*.1,ice?[.9,.95,1,.26]:[.3,.24,.2,.3])}
    if(b.kind==='rock'||big)for(let i=0;i<(big?7:3);i++){const d=cone(n,1.2),k=launch('bit',V.mad(at,n,.09),V.mul(d,Math.sqrt(GM()/radius())*(.35+Math.random()*.42)));k.r=.016+Math.random()*.02;k.heat=1.2}
  }
  for(let i=0;i<3;i++)puff(GLOW,V.mad(at,n,.03),[0,0,0],.55,.5*e*(.5+.4*i),depth>.003?[.5,.8,1,.5]:[1.6,.8,.32,.65])}
function stepPuffs(dt){
  const g=GM(),R=radius(),{p,v,k,t,l,c}=P,sea=W.sea;
  for(let i=0;i<P.n;i++){
    t[i]+=dt;const o=i*3;
    if(t[i]>l[i]){const j=--P.n;if(i<j){for(let q=0;q<3;q++){p[o+q]=p[j*3+q];v[o+q]=v[j*3+q]}for(let q=0;q<4;q++)c[i*4+q]=c[j*4+q];k[i]=k[j];t[i]=t[j];l[i]=l[j];P.s[i]=P.s[j];i--}continue}
    const x=p[o],y=p[o+1],z=p[o+2],r=Math.sqrt(x*x+y*y+z*z)||1,ty=k[i];
    if(ty===GLOW)continue;
    if(ty===LAMP){ /* warm air is lighter: up, sideways with the wind, and round */
      const up=.05*Math.max(0,1-(r/R-1)*.8)+.012,ax=W.w;const wx=(ax[1]*z-ax[2]*y),wy=(ax[2]*x-ax[0]*z),wz=(ax[0]*y-ax[1]*x);
      v[o]+=((x/r)*up+wx*.6-v[o])*dt*.8;v[o+1]+=((y/r)*up+wy*.6+Math.sin(t[i]+i)*.006-v[o+1])*dt*.8;v[o+2]+=((z/r)*up+wz*.6-v[o+2])*dt*.8}
    else if(ty===SPARK){const f=Math.exp(-dt*1.9),g2=.011;v[o]=v[o]*f-x/r*dt*g2;v[o+1]=v[o+1]*f-y/r*dt*g2;v[o+2]=v[o+2]*f-z/r*dt*g2}
    else if(ty===STEAM||ty===SMOKE){const f=Math.exp(-dt*1.5);v[o]=v[o]*f+x/r*dt*.02;v[o+1]=v[o+1]*f+y/r*dt*.02;v[o+2]=v[o+2]*f+z/r*dt*.02}
    else{const a=-g/(r*r*r)*dt;v[o]+=x*a;v[o+1]+=y*a;v[o+2]+=z*a}
    p[o]+=v[o]*dt;p[o+1]+=v[o+1]*dt;p[o+2]+=v[o+2]*dt;
    if((ty===EMBER||ty===DUST||ty===SEED)&&r<R*(1+Math.max(sea,-.02)+.004)&&t[i]>.12){
      if(ty===SEED&&v[o]!==0){v[o]=v[o+1]=v[o+2]=0;l[i]=t[i]+.35}else if(ty!==SEED)l[i]=Math.min(l[i],t[i]+.12);
      v[o]=v[o+1]=v[o+2]=0;p[o]=x;p[o+1]=y;p[o+2]=z}
  }}

/* ---------- volcanoes ---------- */
function addVent(d){
  for(const v of W.vents)if(V.dot(v.d,d)>Math.cos(.24)){if(v.gas<.02&&v.age>6){v.gas=.09;v.age=0}return v}
  const v={d,gas:.27,age:0,heat:1};W.vents.push(v);hook.vent(v);return v}
function stepVents(dt){
  for(const v of W.vents){v.age+=dt;if(v.gas<=0)continue;
    const g=Math.min(v.gas,dt*.036);v.gas-=g;W.airT=Math.min(1,W.airT+g);
    const n=toWorld(v.d),h=Math.max(heightAt(v.d),W.sea),at=V.mul(n,radius()*(1+h+.004)),k=smooth(0,.6,v.age)*smooth(0,.05,v.gas);
    if(Math.random()<.2)near(v.d,.035,i=>{F.heat[i]=Math.max(F.heat[i],k)});
    for(let i=0;i<3;i++)if(Math.random()<k*dt*48){const d=cone(n,.3);puff(EMBER,at,V.mul(d,.42+Math.random()*.42),2.5,.013+Math.random()*.014,[1,.5,.16,1])}
    if(Math.random()<k*dt*24){const d=cone(n,.25);puff(SMOKE,V.mad(at,n,.02),V.mul(d,.16+Math.random()*.12),3.6,.07+Math.random()*.07,[.55,.5,.5,.24])}
  }}
