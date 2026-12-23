/* ---------- the game ---------- */
const $=id=>document.getElementById(id);
const show=(e,on)=>{(typeof e==='string'?$(e):e).classList.toggle('off',!on)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get:k=>{try{return JSON.parse(localStorage.getItem('worldling.'+k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem('worldling.'+k,JSON.stringify(v));return true}catch{return false}},del:k=>{try{localStorage.removeItem('worldling.'+k)}catch{}}};

const ICON={
  rock:'<path d="M9 13 17 6l11 2 6 9-3 12-11 5-11-4-3-9z" fill="#a08a78"/><path d="M31 29l-11 5-11-4-3-9 3-1 8 7 9-1 5-7 3-2z" fill="#6c5a50"/><circle cx="20" cy="15" r="3.4" fill="#7b685b"/><circle cx="27" cy="20" r="2" fill="#7b685b"/>',
  comet:'<path d="M23 12 4 36c8-3 17-6 26-15z" fill="#7fb9e6" opacity=".55"/><path d="M22 14 9 32c6-3 12-6 18-12z" fill="#d2ecff" opacity=".7"/><circle cx="27" cy="13" r="8" fill="#e6f5ff"/><path d="M32 7a8 8 0 0 1-9 13 9 9 0 0 0 9-13z" fill="#9cc6e4"/>',
  land:'<path d="M3 34 14 15l3 2 3-1 3 2 3-2 11 18z" fill="#6f5f59"/><path d="M23 18l3-2 11 18H22z" fill="#4c423f"/><path d="M14 15l3 2 3-1 3 2 3-2-2 9-2-3-2 6-3-7-2 2z" fill="#ff8a3c"/><path d="M20 12c-3-3 2-4 0-8 5 2 5 5 3 8z" fill="#ffc868"/>',
  sun:'<g stroke="#ffc868" stroke-width="2.6" stroke-linecap="round"><path d="M20 3v4M20 33v4M3 20h4M33 20h4M8 8l3 3M29 29l3 3M32 8l-3 3M8 32l3-3"/></g><circle cx="20" cy="20" r="9" fill="#ffd98a"/><path d="M28.500 17a9 9 0 0 1-15 9 11 11 0 0 0 15-9z" fill="#f2a743"/>',
  moon:'<circle cx="20" cy="20" r="14" fill="#e4e0d6"/><path d="M27 8a14 14 0 1 1-18 21A16 16 0 0 0 27 8z" fill="#a3a1a3"/><circle cx="16" cy="15" r="3.200" fill="#c5c1b8"/><circle cx="22" cy="24" r="2.300" fill="#b3afa9"/><circle cx="13" cy="22" r="1.600" fill="#c5c1b8"/>',
  seed:'<path d="M20 36V20" stroke="#5d9a45" stroke-width="3" stroke-linecap="round"/><path d="M20 23C8 24 5 15 6 9c9-1 14 4 14 14z" fill="#8cc663"/><path d="M20 19c0-9 5-14 14-13 1 8-4 14-14 13z" fill="#5fa04a"/><path d="M12 36c2-4 14-4 16 0z" fill="#7a5a44"/>',
  hearth:'<path d="M5 20 20 7l15 13-3 3H8z" fill="#b04a35"/><path d="M9 21h22v14H9z" fill="#e9d6b4"/><path d="M9 21h22v3H9z" fill="#c4a884"/><path d="M16 35v-6a4 4 0 0 1 8 0v6z" fill="#ffb347"/>'};
for(const k in ICON)ICON[k]=`<svg viewBox="0 0 40 40" aria-hidden="true">${ICON[k]}</svg>`;

const pct=x=>Math.round(clamp(x)*100)+'%';
const CH_=[
  {name:'Stone',tool:'rock',label:'Rock',goal:'Fling rocks into the ember to grow it into a world.',tip:'Pull the rock back, watch the dotted path, let go.',
   p:()=>(W.mass-M0)/(1-M0),val:()=>pct((W.mass-M0)/(1-M0))+' grown',done:'Ready to hold a sea',then:'It pulls four times harder than the ember did.'},
  {name:'Sea',tool:'comet',label:'Comet',goal:'Fling comets until water covers half the world.',tip:'Comets are ice. The water runs to the lowest ground.',
   p:()=>W.cover/.5,val:()=>pct(W.cover)+' sea',done:'The seas have settled',then:'Your craters are bays and lakes now.'},
  {name:'Sky',tool:'land',label:'Land',goal:'Press and hold on the world to raise volcanoes. Their breath becomes the sky.',tip:'Keep holding until it erupts. Four will do it.',
   p:()=>W.air,val:()=>pct(W.air)+' air',done:'It can breathe',then:'Clouds, wind and a blue horizon.'},
  {name:'Warmth',tool:'sun',label:'Sun',goal:'The ember’s heat is gone and the sea is freezing. Slide the world to a mild orbit.',tip:'Slide the world into the white band.',
   p:()=>G_.mild/3,val:()=>Math.round(W.temp)+'°C',done:'Mild, with snow at the poles',then:'Not too near, not too far.'},
  {name:'Moon',tool:'moon',label:'Moon',goal:'Fling a moon sideways, so it keeps falling around the world and never into it.',tip:'Aim until the path closes into a loop.',
   p:()=>{const m=moons();return m.length?Math.max(...m.map(b=>(b.laps?1:b.ang/TAU))):0},val:()=>{const m=moons();return m.length?`First lap ${pct(Math.max(...m.map(b=>b.laps?1:b.ang/TAU)))}`:'No moon yet'},done:'The tides have begun',then:'Watch the shoreline move as the moon goes by.'},
  {name:'Life',tool:'seed',label:'Seeds',goal:'Tap land to scatter seeds until two thirds of it is green.',tip:'They spread by themselves, but can’t cross the sea.',
   p:()=>W.green/.66,val:()=>pct(W.green)+' green',done:'It’s green from shore to shore',then:'Birds have found it. Keep an eye out for whales.'},
  {name:'Hearths',tool:'hearth',label:'Hearth',goal:'Tap green land to light seven hearths. Give each one some room.',tip:'Turn to the night side to see them glow.',
   p:()=>W.hearths.length/7,val:()=>W.hearths.length+' of 7 lit',done:'',then:''}];
const TOOLS=CH_.map(c=>c.tool);
const WONDERS={
  ring:['A ring','Let a moon stray too close. Tides will pull it apart.'],
  twins:['Two moons','Keep two moons in the sky at once.'],
  eclipse:['Eclipse','Catch a moon’s shadow crossing the world.'],
  ice:['Snowball','Push the world out until nearly all its sea is frozen.'],
  isles:['Water world','Send comets until only islands are left.'],
  spin:['Short day','Clip the edge with rocks until a day lasts under eight seconds.'],
  peak:['Roof of the world','Raise a mountain as high as it will go.'],
  skim:['Skipping stone','Graze the air with a rock and see it fly back out.'],
  whale:['Breach','Tap a whale in mid-leap.'],
  lights:['Twelve hearths','Light twelve hearths on one world.']};

/* what isn't saved */
const G_={mode:'title',tool:'rock',mild:0,carve:false,seq:0,idle:0,taught:false,msg:0,toast:0,wait:0,user:1,tz:1,saveT:0,look:null,lampT:0,start:0,hintAt:null};

/* ---------- one step of time ---------- */
let acc=0;
function step(dt){
  W.time+=dt;
  W.hold+=((S.raising?1:0)-W.hold)*ease(8,dt);
  const s=V.len(W.w);if(s>.5)W.w=V.mul(W.w,1-dt*.006);else if(s<.09)W.w=s<.01?[0,.05,0]:V.mul(W.w,1+dt*.05);
  let turn=1-W.hold;
  /* in the closing scene the world turns until its villages face you, then lingers */
  if(G_.face){const k=V.dot(toWorld(G_.face),cam.z);turn=lerp(.1,Math.max(1,.7/Math.max(.05,V.len(W.w))),smooth(.86,.35,k))}
  W.q=Q.spin(W.q,W.w,dt*turn);cloudQ=Q.spin(cloudQ,V.mul(W.w,1.09),dt*turn);
  /* the poles follow the axis, so a hard knock moves the ice caps */
  let ax=toBody(V.norm(W.w));if(V.dot(ax,W.pole)<-.2)ax=V.mul(ax,-1);W.pole=V.norm(V.mix(W.pole,ax,ease(.5,dt)));
  acc+=dt;let n=0;while(acc>1/120&&n++<8){stepBodies(1/120);acc-=1/120}if(acc>.1)acc=0;
  if(W.mass<W.massT){W.mass=Math.min(W.massT,W.mass+dt*.1);W.grow=smooth(.04,1,(W.mass-M0)/(1-M0));if(Math.abs(W.grow-W.growShown)>.012||W.mass===W.massT)compose()}
  if(W.vapour>0){const r=Math.min(W.vapour,dt*.0012);W.vapour-=r;W.vol=Math.min(.062,W.vol+r)}
  if((step.k=(step.k+1)%5)===0){if(W.vol>0){const a=solveSea(W.vol);seaTarget=a.level;W.cover=a.cover;if(W.sea<-.5)W.sea=a.level-.004}}
  if(W.sea>-.5)W.sea+=(seaTarget-W.sea)*ease(2.2,dt);
  W.air+=(W.airT-W.air)*ease(1.1,dt);if(W.airT-W.air<.002)W.air=W.airT;
  W.dist+=(W.distT-W.dist)*ease(2.6,dt);
  if(W.chapter>=3)W.inner=Math.max(0,W.inner-dt*6);
  W.temp+=(warmth()-W.temp)*ease(1.3,dt);
  const wet=smooth(0,.45,W.cover);W.cloud+=(clamp(W.air*wet*(.5+.08*Math.sin(W.time*.05))*smooth(-60,0,W.temp+20)+W.vapour*18*W.air,0,.95)-W.cloud)*ease(.35,dt);
  stepVents(dt);stepPuffs(dt);stepFace();stepTrees(210);stepBirds(dt);stepWhale(dt,cam.z);
  for(const r of ripples)r.t+=dt;while(ripples.length&&ripples[0].t>7)ripples.shift();
  for(const r of W.rings)r.age+=dt;
  for(const h of W.hearths)if(h.age<1){h.age=Math.min(1,h.age+dt*.7);packVillages()}
  auroraPow+=(((W.chapter>=6||G_.mode==='finale')?1:W.air>.9&&W.temp<6?.7:.0)*W.air-auroraPow)*ease(.3,dt);
  /* lanterns go up where night has just fallen */
  if(W.hearths.length&&(G_.lampT-=dt)<0){const big=G_.mode==='finale';G_.lampT=big?.05:1.6;const h=W.hearths[Math.random()*W.hearths.length|0];if(V.dot(toWorld(h.d),SUN_DIR)<.1)lamp(h,big)}
  for(const b of bodies)if(b.kind==='comet'){for(let i=0;i<2;i++){const j=[Math.random()-.5,Math.random()-.5,Math.random()-.5];puff(DUST,V.mad(b.p,j,.05),V.add(V.mul(b.v,.55),V.add(V.mul(SUN_DIR,-.5),V.mul(j,.12))),1.5+Math.random(),.02+Math.random()*.03,[.6,.85,1.15,.42])}}
    else if(b.kind==='rock'&&b.burn>.08||b.kind==='bit'&&b.heat>.2)puff(SMOKE,b.p,V.mul(b.v,.2),.9,.03,[.7,.5,.4,.22]);
  if(W.chapter>0&&G_.mode!=='title'){const ms=moons();if(ms.length>1&&ms.every(m=>m.laps))flag('twins');
    for(const m of ms){const k=V.dot(m.p,SUN_DIR);if(k>0&&V.len(V.mad(m.p,SUN_DIR,-k))<radius()*.8)flag('eclipse')}
    if(W.chapter>3&&W.cover>.2&&W.iceFrac>.9)flag('ice');if(W.cover>.9)flag('isles');if(V.len(W.w)>TAU/8)flag('spin');if(W.hearths.length>11)flag('lights')}
}
step.k=0;

/* ---------- stages ---------- */
function setTool(t){G_.tool=t;G_.tz=t==='moon'?1.45:1;held.on=['rock','comet','moon'].includes(t);held.kind=held.on?t:'rock';held.s=0;held.seed=Math.random()*3|0;G_.wait=0;S.raising=false;
  for(const b of $('tools').children)b.setAttribute('aria-pressed',b.dataset.t===t);
  $('sunbox').hidden=t!=='sun';$('land').hidden=!(t==='land'&&W.chapter>6);G_.idle=0;path.a=0;if(t==='sun')showBand()}
function drawTools(){const k=Math.min(W.chapter,6),el=$('tools');el.textContent='';
  if(k===0){return}
  for(let i=0;i<=k;i++){const b=document.createElement('button');b.dataset.t=TOOLS[i];b.innerHTML=ICON[TOOLS[i]]+`<span>${CH_[i].label}</span>`;b.onclick=()=>{sfx.tick();setTool(TOOLS[i]);G_.taught=true};el.append(b)}}
function drawSteps(){$('steps').innerHTML=CH_.map((c,i)=>`<i class="${i<W.chapter?'did':i===W.chapter?'now':''}"></i>`).join('');$('steps').setAttribute('aria-label',W.chapter>6?'All seven stages complete':`Stage ${W.chapter+1} of 7`)}
let hud={};
function drawHud(){
  const c=CH_[W.chapter],k=[W.chapter,W.name,Object.keys(W.wonders).length].join();
  if(hud.k!==k){hud.k=k;drawSteps();
    if(c){$('chap').textContent=c.name;$('goal').textContent=c.goal;$('meter').hidden=false}
    else{const n=Object.keys(W.wonders).length;$('chap').textContent=W.name||'Your world';$('goal').textContent=n<10?`${n} of 10 wonders found. Tap the ringed planet for hints.`:'All ten wonders found.';$('meter').hidden=true}}
  if(c){const p=clamp(c.p()),v=c.val();if(Math.abs((hud.p??-1)-p)>.002){hud.p=p;$('bar').firstElementChild.style.transform=`scaleX(${p})`}if(hud.v!==v){hud.v=v;$('val').textContent=v}}
  if(!$('sunbox').hidden){const t=Math.round(W.temp)+'°C';if(hud.t!==t){hud.t=t;$('deg').textContent=t}}}
function enter(i,quiet){W.chapter=i;G_.taught=false;G_.idle=quiet?0:-1;G_.mild=0;hud={};drawTools();const c=CH_[i];setTool(c?c.tool:'rock');drawHud();if(c&&!quiet)say('',c.tip,5200);save()}
function finishStage(){
  const c=CH_[W.chapter];G_.seq=1;G_.taught=true;sfx.done();
  if(W.chapter===6){finale();return}
  say(c.done,c.then,4200);sparkle();setTimeout(()=>{if(G_.mode==='play'&&G_.seq){G_.seq=0;enter(W.chapter+1)}},4300)}
function sparkle(){for(let i=0;i<130;i++){const n=V.norm([Math.random()-.5,Math.random()-.5,Math.random()-.5]);puff(LAMP,V.mul(n,radius()*1.06),V.mul(n,.16+Math.random()*.2),2.4+Math.random()*2.2,.014+Math.random()*.012,[1.5,1.2,.75,.9])}}
function say(h,p,ms=3600){const e=$('say');e.children[0].textContent=h;e.children[0].hidden=!h;e.children[1].textContent=p;show(e,true);G_.msg=performance.now()+ms}
function toast(t,ms=2600){$('toast').textContent=t;show('toast',true);G_.toast=performance.now()+ms}
hook.wonder=k=>{sfx.wonder();toast(`Wonder found: ${WONDERS[k][0]}`,4600);hud.k=null;sparkle()};

/* what happens when things land */
hook.strike=(b,E,depth)=>{
  const pan=0;if(b.kind==='bit'){if(depth>.003)hiss(.03,.4,2400,900);else tone(120,.06,.3,{to:60});return}
  if(depth>.003)sfx.splash(E);sfx.boom(depth>.003?E*.4:E);if(b.kind==='comet'&&depth<=.003)hiss(.12,1.6,3200,700,.4);
  if(!calm)cam.shake=Math.min(1,.35+E*.25)*(b.kind==='moon'?1.6:1);
  if(b.kind==='moon'){toast('The moon came down. A new sea begins as a scar.',4200)}
  if(G_.mode==='play')save()};
hook.ring=()=>{sfx.ring();flag('ring');if(W.chapter===4)say('A ring!','Too close, and the tides pulled it apart. Aim a little wider for a moon.',5200)};
hook.lap=m=>sfx.lap(m.laps+m.seed);
hook.tap=(b,m)=>{burst({p:b.p,kind:'bit',v:b.v},V.norm(V.sub(b.p,m.p)),.6,0);sfx.boom(.2);toast('A mark on the moon')};
hook.lost=b=>{if(b.kind==='moon'&&G_.mode==='play')toast('That moon drifted off. Try a gentler throw.')};
hook.vent=()=>{sfx.vent();if(!calm)cam.shake=.5;G_.taught=true};
hook.whale=up=>{hiss(up?.05:.08,.9,1800,600,.6)};

/* ---------- the sling ---------- */
const slingY=()=>held.kind==='moon'?.735:CW>CH?.76:.782;
const maxPull=()=>Math.min(130,CH*.17);
const pull={on:false,x:0,y:0,p:0};
function slingAt(){
  const d=rayAt(CW/2,CH*slingY()),off=V.len(V.mad(cam.e,d,-V.dot(cam.e,d))),r=Math.max(off*1.02,Math.min(held.kind==='moon'?2.15:2.2,cam.dist*.74));
  return V.mad(cam.e,d,Math.max(.5,hitBall(cam.e,d,r)))}
function slingVel(p0){
  const L=Math.hypot(pull.x,pull.y)||1,ux=-pull.x/L,uy=pull.y/L,n=V.norm(V.mul(p0,-1)),y=V.norm(V.mad(cam.y,n,-V.dot(cam.y,n))),up=V.norm(V.add(V.mul(y,.62),V.mul(n,.78)));
  const sp=held.kind==='moon'?.5+.88*pull.p:(.5+1.15*pull.p)*(.45+.55*Math.sqrt(W.mass));
  /* rocks and comets: a short pull lands near the middle, a long one near the edge, and a full one just misses */
  if(held.kind!=='moon'){const a=Math.asin(Math.min(.95,radius()/V.len(p0)))*1.3*Math.pow(pull.p,.9);return V.mul(V.add(V.mul(n,Math.cos(a)),V.mul(V.add(V.mul(cam.x,ux),V.mul(y,uy)),Math.sin(a))),sp)}
  /* a sideways moon throw is kept level, which is what makes an orbit easy to find */
  const lift=held.kind==='moon'&&Math.abs(uy)<.3?0:uy;
  return V.mul(V.norm(V.add(V.mul(cam.x,ux),V.mul(up,lift))),sp)}
let aimed=null;
function stepSling(dt){
  if(!held.on){path.a*=.8;$('deck').style.opacity='';return}
  const can=G_.mode==='play'&&!(held.kind==='moon'&&(moons().length>2||bodies.some(b=>b.kind==='moon'&&!b.laps)));
  if(G_.wait>0)G_.wait-=dt;held.s+=((can&&G_.wait<=0?1:0)-held.s)*ease(7,dt);
  const p0=slingAt(),z=-V.dot(V.sub(p0,cam.e),cam.z),k=2*z/FL/CH;held.q=Q.spin(held.q,[.3,.5,.1],dt);
  if(pull.on){
    held.p=V.add(p0,V.add(V.mul(cam.x,pull.x*k),V.mul(cam.y,-pull.y*k)));
    if(pull.p>.08){const v=slingVel(p0),r=predict(held.kind,held.p,v,held.kind==='moon'?30:11);aimed={v,r};let t,col;const R=radius();
      if(r.end==='hit'){t=held.kind==='moon'?'It will crash into the world':'';col=held.kind==='comet'?[.75,.92,1.15]:held.kind==='moon'?[1.2,.55,.4]:[1.15,.95,.7];
        const n=V.norm(r.at);path.hit=n;path.hr=V.len(r.at)+.012;path.hs=held.kind==='moon'?.42:.2*Math.max(.7,R)}
      else{path.hit=null;if(held.kind==='moon'){if(r.end==='orbit'&&r.min<ROCHE*R){t='Too close: tides will break it into a ring';col=[1.2,.85,.45]}else if(r.end==='orbit'&&r.max<8){t=`Stable orbit, ${Math.round(r.t)} seconds a lap`;col=[.6,1.25,.75]}else{t='It will drift away';col=[.6,.65,.8]}}
        else{t=r.end==='orbit'?'It will circle the world':'It will miss';col=[.6,.65,.8]}}
      path.pts=r.pts;path.col=col;path.a+=(1-path.a)*ease(16,dt);
      if($('aim').textContent!==t)$('aim').textContent=t;show('aim',!!t);$('deck').style.opacity=.12}
    else{path.a*=.7;path.hit=null;aimed=null;show('aim',false)}}
  else{$('deck').style.opacity='';held.p=V.mad(p0,cam.y,Math.sin(W.time*1.7)*.012);path.a*=Math.exp(-dt*5);if(path.a<.05)path.hit=null}}
function letGo(){
  pull.on=false;show('aim',false);if(!aimed||pull.p<=.08)return;
  const b=launch(held.kind,held.p,aimed.v,held.seed);b.sq=held.q;held.s=0;held.seed=Math.random()*3|0;G_.wait=held.kind==='moon'?1:.45;G_.taught=true;G_.idle=-6;sfx.fling(pull.p);aimed=null;if(!$('say').classList.contains('off'))G_.msg=0}

/* ---------- touch ---------- */
const touch=new Map();let mode='',downAt=0,moved=0,spot=null,lastMove=0,pinch=0,pressT=0;
const hitWorld=(x,y)=>{const d=rayAt(x,y),r=radius(),t=hitBall(cam.e,d,r*1.012);return t>0?toBody(V.norm(V.mad(cam.e,d,t))):null};
cv.addEventListener('pointerdown',e=>{
  if(G_.mode==='title'||G_.mode==='name')return;startSound();try{cv.setPointerCapture(e.pointerId)}catch{}
  touch.set(e.pointerId,[e.clientX,e.clientY]);G_.idle=Math.min(G_.idle,0);
  if(touch.size===2){if(mode==='pull'){pull.on=false;show('aim',false);aimed=null}S.raising=false;mode='pinch';const[a,b]=[...touch.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);return}
  if(touch.size>2)return;
  downAt=performance.now();moved=0;cam.vy=cam.vp=0;const x=e.clientX,y=e.clientY;
  if(G_.mode==='finale'){mode='spin';return}
  if(held.on&&held.s>.6){const s=toScreen(held.p);if(Math.hypot(x-s[0],y-s[1])<72){mode='pull';pull.on=true;pull.x=pull.y=pull.p=0;pull.ox=x;pull.oy=y;pull.tick=0;return}}
  spot=hitWorld(x,y);mode=spot&&G_.tool==='land'?'press':'spin';pressT=downAt});
cv.addEventListener('pointermove',e=>{
  const o=touch.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY,dx=x-o[0],dy=y-o[1];o[0]=x;o[1]=y;moved+=Math.hypot(dx,dy);
  if(mode==='pinch'&&touch.size>1){const[a,b]=[...touch.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0)G_.user=clamp(G_.user*pinch/d,.42,1.7);pinch=d;turn(dx*.5,dy*.5);return}
  if(mode==='pull'){pull.x=x-pull.ox;pull.y=y-pull.oy;const m=maxPull(),l=Math.hypot(pull.x,pull.y),c=Math.min(1,l/m);if(l>m){pull.x*=m/l;pull.y*=m/l}pull.p=clamp((l-10)/(m-10));const k=Math.floor(c*8);if(k!==pull.tick){pull.tick=k;sfx.pull(c)}return}
  if(mode==='press'){if(!S.raising){if(moved>11){mode='spin'}}else spot=hitWorld(x,y)||spot;return}
  if(mode==='spin')turn(dx,dy)});
function turn(dx,dy){const k=2.9/Math.min(CW,CH*.62)*clamp(cam.zoom,.5,1.1),now=performance.now(),dt=Math.max(8,now-lastMove)/1000;lastMove=now;cam.yaw-=dx*k;cam.pitch=clamp(cam.pitch+dy*k,-1.35,1.35);
  cam.vy=lerp(cam.vy,clamp(-dx*k/dt,-5,5),.4);cam.vp=lerp(cam.vp,clamp(dy*k/dt,-4,4),.4)}
function lift(e){
  if(!touch.has(e.pointerId))return;touch.delete(e.pointerId);
  if(mode==='pinch'){if(touch.size===0)mode='';else{mode='spin';moved=99}return}
  const now=performance.now();
  if(mode==='pull'){if(e.type==='pointercancel'){pull.on=false;show('aim',false);aimed=null}else letGo()}
  else if(mode==='press'){if(!S.raising&&moved<11)toast('Keep holding to raise the land');S.raising=false;W.composeLater=1}
  else if(mode==='spin'){if(now-lastMove>90)cam.vy=cam.vp=0;if(moved<11&&now-downAt<700&&e.type!=='pointercancel')tapAt(e.clientX,e.clientY)}
  mode=''}
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
cv.addEventListener('wheel',e=>{e.preventDefault();G_.user=clamp(G_.user*Math.exp(e.deltaY*.0012),.42,1.7)},{passive:false});
for(const k of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(k,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(e.target===cv)e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(k){cam.vy+=k[0]*.6;cam.vp+=k[1]*.5}if(e.key==='Escape')closeSheets()});

function tapAt(x,y){
  if(G_.mode!=='play')return;
  if(whale){const s=toScreen(V.mul(toWorld(whale.d),radius()*(1+W.sea+whale.h)));if(Math.hypot(s[0]-x,s[1]-y)<46){flag('whale');return}}
  const d=hitWorld(x,y);if(!d)return;const c=cellOf(...d),h=F.H[c],T=localT(c);
  if(G_.tool==='seed'){
    if(W.sea>-.5&&h<W.sea+.001){sfx.no();return toast('Seeds need dry land')}
    if(T<-3){sfx.no();return toast('Too cold for seeds here')}
    if(F.fert[c]<.12){sfx.no();return toast(F.moist[c]<.1?'Too dry here. Try nearer the coast.':'Nothing will grow on this ground')}
    const n=toWorld(d);sfx.seed();for(let i=0;i<20;i++){const q=cone(n,.09);puff(SEED,V.mul(q,radius()*(1.12+Math.random()*.1)),V.mul(cone(n,.9),.05),3,.013,[.9,1.35,.55,1])}
    setTimeout(()=>near(d,.085,i=>{if(F.H[i]>W.sea&&F.fert[i]>.12)F.life[i]=Math.max(F.life[i],.42)}),420);G_.taught=true;G_.idle=-7;return}
  if(G_.tool==='hearth'){
    if(h<W.sea+.002){sfx.no();return toast('Hearths need dry land')}
    if(F.life[c]<.25){sfx.no();return toast('Light it somewhere green')}
    if(W.hearths.some(q=>V.dot(q.d,d)>Math.cos(.3))){sfx.no();return toast('Too close to another hearth')}
    if(W.hearths.length>=MAXH){return toast('Every valley has a light')}
    W.hearths.push({d,seed:Math.random()*1e6|0,age:.02});packVillages();sfx.hearth(W.hearths.length);G_.taught=true;G_.idle=-7;save();return}
  if(held.on&&!G_.taught)toast(held.kind==='moon'?'Pull the moon sideways, then let go':'Pull back on the '+held.kind+' below, then let go')}

/* ---------- hints ---------- */
function findSpot(ok){let best=null,bs=-9;for(let i=0;i<260;i++){const n=V.norm(V.add(cam.z,[(Math.random()-.5)*1.5,(Math.random()-.5)*1.5,(Math.random()-.5)*1.5])),d=toBody(n);if(!ok(cellOf(...d)))continue;const s=V.dot(n,cam.z)+.3*V.dot(n,SUN_DIR);if(s>bs){bs=s;best=d}}return bs>.55?best:null}
function stepHint(dt){
  const h=$('hand');if(G_.mode!=='play'||G_.taught||G_.seq||touch.size||(G_.idle+=dt)<1.2){if(!touch.size&&G_.taught&&!G_.seq&&G_.mode==='play'&&W.chapter<7&&(G_.idle+=dt)>16){G_.taught=false;G_.idle=1}show(h,false);G_.hintAt=null;return}
  let x,y,cl;const t=G_.tool;
  if(held.on){if(held.s<.7){show(h,false);return}[x,y]=toScreen(held.p);cl=t==='moon'?'side':'pull'}
  else if(t==='sun'){show(h,false);return}
  else{if(!G_.hintAt||V.dot(toWorld(G_.hintAt),cam.z)<.45){G_.hintAt=findSpot(t==='land'?c=>F.H[c]>W.sea+.004&&F.H[c]<.05:t==='seed'?c=>F.fert[c]>.4&&F.life[c]<.1:c=>F.life[c]>.5&&!W.hearths.some(q=>q.d[0]*dirs[c*3]+q.d[1]*dirs[c*3+1]+q.d[2]*dirs[c*3+2]>.94))}
    if(!G_.hintAt){show(h,false);return}[x,y]=toScreen(V.mul(toWorld(G_.hintAt),radius()));cl=t==='land'?'press':'tap'}
  h.style.transform=`translate(${x}px,${y}px)`;if(!h.classList.contains(cl)){h.className='hud '+cl}show(h,true)}

/* ---------- finale ---------- */
function finale(){
  G_.mode='finale';G_.seq=1;show('top',false);show('deck',false);held.on=false;$('hand').classList.add('off');G_.start=performance.now();G_.lampT=0;
  /* swing round to the night side, with the sun just behind the edge of the world */
  const f=V.norm([-SUN_DIR[0],0,-SUN_DIR[2]]);G_.look={yaw:Math.atan2(f[0],f[2])+.12,pitch:-.15,zoom:1.08};
  let best=-1;for(const a of W.hearths){let s=0;for(const b of W.hearths)s+=Math.max(0,V.dot(a.d,b.d)-.3);if(s>best){best=s;G_.face=a.d}}
  setTimeout(()=>say('Seven hearths','Lanterns rise wherever night has fallen',5200),1800);
  setTimeout(()=>{if(G_.mode!=='finale')return;G_.mode='name';$('nForm').hidden=false;$('nDone').hidden=true;$('nHead').textContent='It’s alive';$('nText').hidden=false;$('name').value=W.name||newName();show('naming',true)},13500)}
function newName(){const a=['Ova','Tir','El','Mar','Sol','Ily','Bre','Ka','Nim','Ora','Fen','Lu','Aru','Hal','Wen','Io','Sere','Tal'],b=['la','rin','wen','ora','lis','mere','dune','ea','una','eth','ira','lo','vell','aris'];const r=Math.random;return a[r()*a.length|0]+b[r()*b.length|0]+(r()<.18?b[r()*b.length|0]:'')}
function facts(){const d=TAU/Math.max(.02,V.len(W.w)),m=moons().length;return[['Sea',pct(W.cover)],['Air',pct(W.air)],['Average',Math.round(W.temp)+'°C'],['Day',Math.round(d)+' s'],['Moons',m],['Rings',W.rings.length],['Green land',pct(W.green)],['Trees',(W.trees||0).toLocaleString('en-GB')]]}
const list=(el,f)=>{el.textContent='';for(const[k,v]of f){const d=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;d.append(a,b);el.append(d)}};
function portrait(){ /* a small picture for the title screen, taken from the sunny side */
  const k={...cam},h=held.on;try{const px=220,s=quality;held.on=false;cam.yaw=Math.atan2(SUN_DIR[0],SUN_DIR[2])+.75;cam.pitch=.25;cam.dist=fitDist()*1.02;cam.shake=0;aimCam(0);render(0);
    const o=document.createElement('canvas');o.width=o.height=px;const c=toScreen([0,0,0]),e=toScreen(V.mul(cam.x,radius()*1.22)),r=Math.abs(e[0]-c[0])*SW/CW;o.getContext('2d').drawImage(cv,c[0]*SW/CW-r,c[1]*SH/CH-r,r*2,r*2,0,0,px,px);quality=s;return o.toDataURL('image/jpeg',.82)}
  catch{return''}finally{Object.assign(cam,k);held.on=h;aimCam(0)}}
$('nForm').onsubmit=e=>{e.preventDefault();W.name=$('name').value.trim()||newName();$('name').blur();W.chapter=7;W.done=true;
  const sky=store.get('sky')||[];sky.unshift({n:W.name,s:look.id,i:portrait()});store.set('sky',sky.slice(0,12));save(true);
  $('nHead').textContent=W.name;$('nText').hidden=true;$('nForm').hidden=true;$('nDone').hidden=false;list($('nFacts'),facts());
  $('nMore').textContent=sky.length<2?'All your tools stay with you, ten wonders are waiting in the almanac, and three new suns are open.':'It has joined your other worlds on the title screen.';sfx.done()};
$('roll').onclick=()=>{sfx.tick();$('name').value=newName()};
$('nStay').onclick=()=>{show('naming',false);G_.mode='play';G_.seq=0;G_.face=null;G_.look={yaw:.1,pitch:.2,zoom:1,till:7};enter(7,true);G_.taught=true;show('top',true);show('deck',true)};
$('nNew').onclick=()=>{show('naming',false);pickSun()};

/* ---------- sheets ---------- */
function closeSheets(){for(const s of['almanac','choose'])show(s,false);if(G_.mode==='name'&&$('naming').classList.contains('off'))show('naming',true)}
for(const b of document.querySelectorAll('.x'))b.onclick=()=>{sfx.tick();closeSheets()};
$('shut').onclick=()=>closeSheets();
$('book').onclick=()=>{startSound();sfx.tick();$('aName').textContent=W.name||'Your world so far';list($('facts'),facts());
  const u=$('won');u.textContent='';for(const k in WONDERS){const li=document.createElement('li');if(W.wonders[k])li.className='got';li.innerHTML='<i></i><span><b></b><span></span></span>';li.querySelector('b').textContent=WONDERS[k][0];li.querySelector('span span').textContent=WONDERS[k][1];u.append(li)}
  $('saved').textContent=store.get('save')?'Saved on this device as you go.':'This browser isn’t letting the game save, so keep the page open.';show('almanac',true)};
$('another').onclick=()=>{show('almanac',false);pickSun()};
function pickSun(){const n=(store.get('sky')||[]).length,el=$('suns');el.textContent='';$('chooseNote').textContent=(W.chapter>0&&!W.done&&G_.mode!=='title'||store.get('save')&&!W.done)?'This replaces the world you’re building now. The sun’s light decides the colour of everything that grows.':'Its light decides the colour of everything that grows.';
  for(const k in SUNS){const s=SUNS[k],b=document.createElement('button'),ok=k==='gold'||n>0;b.disabled=!ok;b.innerHTML=`<i style="background:radial-gradient(circle at 40% 36%,#fff,${s.css} 46%,${s.css}aa 68%,transparent 72%)"></i><b>${s.name}</b><span>${ok?s.note:'Opens when you finish a world'}</span>`;if(!ok)b.style.opacity=.5;b.onclick=()=>{show('choose',false);begin(k)};el.append(b)}
  show('choose',true)}
$('snd').onclick=()=>{startSound();setSound(!S.on);store.set('sound',S.on);drawSnd()};
function drawSnd(){$('sndOn').toggleAttribute('hidden',!S.on);$('sndOff').toggleAttribute('hidden',S.on);$('snd').setAttribute('aria-label',S.on?'Sound on':'Sound off')}

/* sun slider: right is nearer. The white band marks a mild climate for the air this world has. */
const DN=.72,DF=1.5,distOf=t=>DF-(DF-DN)*t,slotOf=d=>(DF-d)/(DF-DN),MILD=[8,20];
function showBand(){const f=T=>Math.pow(278.5/(T+273-9*W.airT),2),a=slotOf(f(MILD[0]+1)),b=slotOf(f(MILD[1]-1));$('band').style.left=`calc(17px + (100% - 34px)*${a} - 7px)`;$('band').style.width=`calc((100% - 34px)*${b-a} + 14px)`;$('dist').value=slotOf(W.distT)}
$('dist').addEventListener('input',e=>{W.distT=distOf(+e.target.value);G_.taught=true;startSound()});
$('dist').addEventListener('change',()=>save());
$('up').onclick=()=>{G_.carve=false;seg()};$('down').onclick=()=>{G_.carve=true;seg()};
const seg=()=>{$('up').setAttribute('aria-pressed',!G_.carve);$('down').setAttribute('aria-pressed',G_.carve)};

/* ---------- keeping a world between visits ---------- */
const pack=(a,k)=>{const b=new Uint8Array(new Int16Array(a.length).map((_,i)=>clamp(a[i]*k,-32767,32767)).buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)};
const unpack=(s,a,k)=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);const q=new Int16Array(b.buffer);for(let i=0;i<a.length;i++)a[i]=q[i]/k};
let saveSoon=0;
function save(now){saveSoon=now?-1:Math.max(saveSoon,1.2);if(now)writeSave()}
function writeSave(){
  saveSoon=0;if(!W||G_.mode==='title')return;
  const{seed,sun,name,mass,massT,grow,vol,vapour,air,airT,distT,inner,temp,q,w,pole,chapter,done,wonders,time,rings}=W;
  store.set('save',{v:1,seed,sun,name,mass,massT,grow,vol:vol+vapour,air,airT,distT,inner,temp,q,w,pole,chapter,done,wonders,time,rings,
    hearths:W.hearths.map(h=>({d:h.d,seed:h.seed})),vents:W.vents.map(v=>({d:v.d,gas:v.gas,age:v.age})),moons:moons().map(m=>({p:m.p,v:m.v,seed:m.seed,laps:m.laps||0,ang:m.ang})),e:pack(F.edit,30000),l:pack(F.life,30000)})}
function loadSave(s){
  try{newWorld(s.seed,s.sun);F.heat.fill(s.chapter===0?.75*(1-s.grow):0);Object.assign(W,s,{hearths:s.hearths.map(h=>({...h,age:1})),dist:s.distT,massT:s.massT,vapour:0,growShown:-1});
    unpack(s.e,F.edit,30000);unpack(s.l,F.life,30000);W.sea=-1;W.hold=0;W.iceFrac=0;for(let i=0;i<6;i++)faceT[i]=W.time;compose();if(W.vol>0){const a=solveSea(W.vol);W.sea=seaTarget=a.level;W.cover=a.cover}
    for(const m of s.moons){const b=launch('moon',m.p,m.v,m.seed);b.laps=m.laps;b.ang=m.ang;b.age=9}
    settle(26);packVillages();if(s.chapter>6)W.name=s.name;return true}catch(e){return false}}
/* let climate and forests find their balance without anyone watching */
function settle(k){F.moist.fill(.55);for(let j=0;j<k;j++)for(let f=0;f<6;f++){faceT[f]=W.time-.3;faceNow=f;stepFace()}W.temp=warmth();W.cloud=W.air*smooth(0,.45,W.cover)*.5;if(W.air>.5){makeSites();for(let j=0;j<8;j++)stepTrees(SITES);packTrees()}}

/* ---------- opening ---------- */
function showpiece(){ /* a finished world, so the title screen shows where this is going */
  newWorld(4021,'gold');Object.assign(W,{mass:1,massT:1,grow:1,vol:.0145,air:1,airT:1,dist:1,distT:1,inner:0,time:40,chapter:6});F.heat.fill(0);compose();{const a=solveSea(W.vol);W.sea=seaTarget=a.level;W.cover=a.cover}
  settle(34);for(let i=0;i<NC;i++)F.life[i]=F.fert[i]>.2&&F.H[i]>W.sea?F.fert[i]*.95:0;settle(4);
  W.rings=[];const r=rng(12);for(let i=0;i<400&&W.hearths.length<9;i++){const d=V.norm([r()-.5,r()-.5,r()-.5]),c=cellOf(...d);if(F.life[c]>.5&&F.H[c]<W.sea+.03&&!W.hearths.some(h=>V.dot(h.d,d)>.93))W.hearths.push({d,seed:i,age:1})}
  packVillages();const v=Math.sqrt(GM()/2.3);launch('moon',[1.2,.5,-1.9],V.mul(V.norm(V.cross([.15,1,.1],[1.2,.5,-1.9])),v),1);W.demo=true}
function blackout(fn){G_.fade=0;setTimeout(()=>{fn();G_.fade=1},650)}
function begin(sun){
  startSound();sfx.done();show('title',false);show('top',false);show('deck',false);show('say',false);
  blackout(()=>{newWorld(Math.random()*1e9|0,sun);P.n=0;whale=null;birds=null;birdN=0;treeN.fill(0);houseN=0;glow.fill(0);glowDirty=1;auroraPow=0;G.first=1;for(let i=0;i<6;i++)faceT[i]=0;
    Object.assign(cam,{yaw:.12,pitch:.2,vy:0,vp:0});G_.user=1;G_.look=G_.face=null;G_.mode='play';G_.seq=0;enter(0);show('top',true);show('deck',true);cam.dist=11})}
function resume(){G_.user=1;startSound();sfx.done();show('title',false);G_.mode='play';G_.look=null;enter(W.chapter,true);G_.taught=W.chapter>6;show('top',true);show('deck',true)}
function titleScreen(){
  const s=store.get('save'),sky=store.get('sky')||[];let has=false;if(s&&s.v===1)has=loadSave(s);if(!has)showpiece();
  $('begin').disabled=false;$('begin').textContent=has?(W.name?`Return to ${W.name}`:'Continue'):'Begin';$('fresh').hidden=!has;
  $('begin').onclick=()=>has?resume():begin('gold');$('fresh').onclick=()=>{startSound();sky.length?pickSun():confirmFresh()};
  const el=$('sky');el.textContent='';el.hidden=!sky.length;G_.sky=sky.length>0;for(const w of sky)if(/^data:image\/jpeg/.test(w.i||'')){const f=document.createElement('figure'),i=document.createElement('img'),c=document.createElement('figcaption');i.src=w.i;i.alt='';c.textContent=w.n;f.append(i,c);el.append(f)}}
function confirmFresh(){pickSun()}

/* ---------- the loop ---------- */
const dbg={fast:false};let last=0,raf=0;const perf_={t:0,n:0,prev:0,lock:false};
function watchSpeed(dt){ /* if frames are slow, draw fewer pixels; if that doesn't help, it wasn't the pixels */
  if(perf_.lock||document.hidden)return;perf_.t+=dt;if(++perf_.n<50)return;const a=perf_.t/perf_.n;perf_.t=perf_.n=0;if(perf_.skip){perf_.skip--;return}
  if(perf_.prev){if(a>perf_.prev*.93){quality=perf_.was;perf_.lock=true;return}perf_.prev=0}
  if(a>.0225&&quality>.55){perf_.was=quality;perf_.prev=a;quality=Math.max(.5,quality*.82)}}
function frame(dt){
  if(S.raising&&spot){const h=swell(spot,dt,G_.carve&&W.chapter>6?-1:1),al=h-Math.max(W.sea,-.05);if(!G_.carve){if(al>.05)addVent(spot);if(al>.116&&W.chapter>2)flag('peak')}
    if(Math.random()<dt*30){const n=toWorld(spot);puff(SMOKE,V.mul(cone(n,.07),radius()*(1.01+Math.max(h,W.sea))),V.mul(n,.06),1.3,.05,[.6,.5,.42,.22])}}
  if(mode==='press'&&!S.raising&&performance.now()-pressT>170&&moved<11){S.raising=true;G_.idle=-6}
  step(dt);
  const l=G_.look;if(l&&touch.size&&l.till)G_.look=null;else if(l){if(l.till&&(l.till-=dt)<0)G_.look=null;const k=ease(.55,dt);let a=(l.yaw-cam.yaw)%TAU;if(a>PI)a-=TAU;if(a<-PI)a+=TAU;cam.yaw+=a*k;cam.pitch+=(l.pitch-cam.pitch)*k;G_.user+=(l.zoom-G_.user)*k}
  if(G_.mode==='title'){G_.user=G_.sky?1.2:1;cam.yaw+=dt*.045;cam.pitch+=(.22-cam.pitch)*ease(.6,dt)}
  cam.sy+=((G_.mode==='title'?(G_.sky?.1:.02):G_.mode==='name'?.42:G_.mode==='finale'?-.02:.055)-cam.sy)*ease(1.6,dt);
  cam.distT=fitDist()*lerp(.74,1,smooth(M0,1,W.mass));cam.zoom+=(G_.user*G_.tz-cam.zoom)*ease(6,dt);aimCam(dt);stepSling(dt);
  fade+=((G_.fade??1)-fade)*ease(6,dt);
  if(G_.mode==='play'&&!G_.seq&&W.chapter<7){if(W.chapter===3){const ok=W.temp>MILD[0]&&W.temp<MILD[1]&&W.inner===0&&W.iceFrac<.45;G_.mild=clamp(G_.mild+(ok?dt:-dt*2),0,3)}
    if(CH_[W.chapter].p()>=.995&&!S.raising&&!pull.on)finishStage()}
  const now=performance.now();if(G_.msg&&now>G_.msg){G_.msg=0;show('say',false)}else if(!G_.msg&&!$('say').classList.contains('off'))show('say',false);if(G_.toast&&now>G_.toast){G_.toast=0;show('toast',false)}
  {const v=G_.mode==='play'?smooth(.92,.6,cam.zoom/G_.tz).toFixed(2):'0';if(hud.veil!==v){hud.veil=v;$('veil').style.opacity=v}}
  if(G_.mode==='play')drawHud();stepHint(dt);stepSound();
  if(saveSoon>0&&(saveSoon-=dt)<=0)writeSave();if((G_.saveT+=dt)>20){G_.saveT=0;writeSave()}
  if(!dbg.fast)render(dt)}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!ready)return;watchSpeed(dt);frame(dt)}
function die(m){$('title').hidden=true;$('fail').hidden=false;$('fail').textContent=m}
async function boot(){
  newWorld(1,'gold');W.stats=W.stats||{};
  try{const it=initGL();for(let r=it.next();!r.done;r=it.next()){$('begin').textContent=`Gathering dust… ${Math.round(r.value*100)}%`;await new Promise(q=>setTimeout(q,0))}}
  catch(e){console.error(e);die(/webgl2|float/.test(e.message)?'This browser can’t draw 3D worlds. On an iPhone, update to iOS 15 or later and try again.':'The world failed to load: '+e.message);return}
  const so=store.get('sound');if(so===false)setSound(false);drawSnd();titleScreen();G.first=1;ready=true}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;writeSave()});
cv.addEventListener('webglcontextrestored',()=>{try{for(const _ of initGL());ready=true}catch(e){die('The picture was lost. Reload to carry on from your save.')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){writeSave();S.ctx?.suspend?.().catch?.(()=>{})}else{last=performance.now();if(S.ctx&&S.on)S.ctx.resume?.().catch?.(()=>{})}});
addEventListener('pagehide',writeSave);
/* keep the naming panel above the phone's keyboard */
visualViewport?.addEventListener('resize',()=>{const k=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop);$('naming').style.bottom=(k>80?k:0)+'px'});
raf=requestAnimationFrame(loop);boot();
window.worldling={dbg,get W(){return W},F,cam,frame,G_,bodies,P,launch,predict,enter,store,S,stop(){cancelAnimationFrame(raf)},perf_,near,cellOf,localT,moons,get quality(){return quality},set quality(v){quality=v},tapAt,toScreen,toWorld,held,setTool,begin,get ripples(){return ripples},fitDist,redo(){G.first=1}};
}
</script>
</body>
</html>
