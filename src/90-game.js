/* ---------- the game ---------- */
const store={get:k=>{try{return JSON.parse(localStorage.getItem('worldling.'+k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem('worldling.'+k,JSON.stringify(v));return true}catch{return false}},del:k=>{try{localStorage.removeItem('worldling.'+k)}catch{}}};

const ICON={
  rock:'<path d="M9 13 17 6l11 2 6 9-3 12-11 5-11-4-3-9z" fill="#a08a78"/><path d="M31 29l-11 5-11-4-3-9 3-1 8 7 9-1 5-7 3-2z" fill="#6c5a50"/><circle cx="20" cy="15" r="3.4" fill="#7b685b"/><circle cx="27" cy="20" r="2" fill="#7b685b"/>',
  comet:'<path d="M23 12 4 36c8-3 17-6 26-15z" fill="#7fb9e6" opacity=".55"/><path d="M22 14 9 32c6-3 12-6 18-12z" fill="#d2ecff" opacity=".7"/><circle cx="27" cy="13" r="8" fill="#e6f5ff"/><path d="M32 7a8 8 0 0 1-9 13 9 9 0 0 0 9-13z" fill="#9cc6e4"/>',
  land:'<path d="M3 34 14 15l3 2 3-1 3 2 3-2 11 18z" fill="#6f5f59"/><path d="M23 18l3-2 11 18H22z" fill="#4c423f"/><path d="M14 15l3 2 3-1 3 2 3-2-2 9-2-3-2 6-3-7-2 2z" fill="#ff8a3c"/><path d="M20 12c-3-3 2-4 0-8 5 2 5 5 3 8z" fill="#ffc868"/>',
  sun:'<g stroke="#ffc868" stroke-width="2.6" stroke-linecap="round"><path d="M20 3v4M20 33v4M3 20h4M33 20h4M8 8l3 3M29 29l3 3M32 8l-3 3M8 32l3-3"/></g><circle cx="20" cy="20" r="9" fill="#ffd98a"/><path d="M28.500 17a9 9 0 0 1-15 9 11 11 0 0 0 15-9z" fill="#f2a743"/>',
  moon:'<circle cx="20" cy="20" r="14" fill="#e4e0d6"/><path d="M27 8a14 14 0 1 1-18 21A16 16 0 0 0 27 8z" fill="#a3a1a3"/><circle cx="16" cy="15" r="3.200" fill="#c5c1b8"/><circle cx="22" cy="24" r="2.300" fill="#b3afa9"/><circle cx="13" cy="22" r="1.600" fill="#c5c1b8"/>',
  seed:'<path d="M20 36V20" stroke="#5d9a45" stroke-width="3" stroke-linecap="round"/><path d="M20 23C8 24 5 15 6 9c9-1 14 4 14 14z" fill="#8cc663"/><path d="M20 19c0-9 5-14 14-13 1 8-4 14-14 13z" fill="#5fa04a"/><path d="M12 36c2-4 14-4 16 0z" fill="#7a5a44"/>',
  rain:'<path d="M10 19a7 7 0 0 1 1-14 9 9 0 0 1 17 2 6.500 6.500 0 0 1 1 12z" fill="#dfe9f2"/><path d="M29 19a6.500 6.500 0 0 0 1-11c1 5-3 8-9 8H7c1 2 2 3 4 3z" fill="#9db4c8"/><path d="M12 23l-2 6M20 23l-3 11M28 23l-2 6" stroke="#74c0ff" stroke-width="2.800" stroke-linecap="round"/>',
  heal:'<path d="M20 34C8 26 4 20 5 13c1-6 10-8 15 0 5-8 14-6 15 0 1 7-3 13-15 21z" fill="#7cc468"/><path d="M33 9c2 9-4 16-16 22l3 3c12-8 16-14 15-21 0-2-1-3-2-4z" fill="#4f9550"/><path d="M20 14v11M14.500 19.500h11" stroke="#f3ffe9" stroke-width="3" stroke-linecap="round"/>',
  inspire:'<path d="M20 2c1.500 10.500 6 15 17 17-11 2-15.500 6.500-17 17-1.500-10.500-6-15-17-17 11-2 15.500-6.500 17-17z" fill="#ffd36e"/><path d="M20 2c1.500 10.500 6 15 17 17-6 1-10 3-12.500 6L20 19z" fill="#fff0c2"/><circle cx="32" cy="32" r="2.500" fill="#ffd36e"/>',
  shelter:'<path d="M4 29a16 16 0 0 1 32 0z" fill="#ffe3a0" opacity=".45"/><path d="M4 29a16 16 0 0 1 32 0" fill="none" stroke="#ffdc88" stroke-width="2.600"/><path d="M13 29v-7l7-6 7 6v7z" fill="#e9d6b4"/><path d="M11 23l9-8 9 8-2 2-7-6-7 6z" fill="#b04a35"/><path d="M3 32h34" stroke="#8a765c" stroke-width="2.600" stroke-linecap="round"/>',
  sign:'<path d="M14 3h12l5 29H9z" fill="#ffe7ae" opacity=".4"/><path d="M17.500 3h5l2.500 29H15z" fill="#fff6dd"/><ellipse cx="20" cy="33" rx="14" ry="4" fill="#5fa04a"/><ellipse cx="20" cy="32.500" rx="6" ry="1.800" fill="#fff6dd"/>',
  spark:'<circle cx="14" cy="13" r="4.600" fill="#c98a5e"/><path d="M6 34c0-9 2-14.500 8-14.500S22 25 22 34z" fill="#c8463a"/><circle cx="27" cy="16" r="4" fill="#8a5a3c"/><path d="M20 34c0-7 2-12 7-12s7 5 7 12z" fill="#e2b04a"/>',
  bolt:'<path d="M24 2 8 22h10l-4 16 18-22H21z" fill="#ffe07a"/><path d="M24 2 21 16h11L14 38l7-17H13z" fill="#fff7d8"/>',
  storm:'<path d="M20 20c0-3 5-3 5 1 0 6-10 6-10-1 0-9 16-9 16 1 0 13-22 12-22-1" fill="none" stroke="#d7e2ee" stroke-width="4" stroke-linecap="round"/><path d="M31 21c0 13-22 12-22-1" fill="none" stroke="#8ba0b8" stroke-width="4" stroke-linecap="round"/>',
  quake:'<path d="M3 14h34v20H3z" fill="#7b6455"/><path d="M3 14h34v4H3z" fill="#6da33a"/><path d="M17 12l5 7-5 5 5 5-3 6h6l3-6-4-6 4-5-4-6z" fill="#1c1312"/><path d="M20 21l2 3-3 5 1 5h2l1-5-1-5 2-3z" fill="#ff7a35"/>',
  erupt:'<path d="M2 35 14 18h12l12 17z" fill="#5d4b47"/><path d="M26 18l12 17H24l-3-9z" fill="#413534"/><path d="M14 18h12l-3 5 2 8-4-4-2 6-2-9z" fill="#ff7a35"/><path d="M20 16C12 13 15 8 13 4c5 1 5 4 7 5 0-4 3-6 5-7-1 5 5 9-5 14z" fill="#ffb347"/>',
  wave:'<path d="M2 31C4 14 14 5 26 8c8 2 10 9 8 13-3-5-9-5-11 0-2 4 2 8 14 10v5H2z" fill="#2f8fc0"/><path d="M26 8c8 2 10 9 8 13-3-5-9-5-11 0-1-5 2-8 6-8-2-3-9-3-14 1 2-4 6-7 11-6z" fill="#e4f6ff"/><path d="M2 31c8-3 18-3 35 0v5H2z" fill="#1d5f8f"/>',
  stars:'<path d="M37 2 15 24M32 1 20 13M39 10 27 22" stroke="#ffbe6b" stroke-width="2.400" stroke-linecap="round" opacity=".75"/><circle cx="11" cy="28" r="7" fill="#8f7060"/><circle cx="9" cy="27" r="2.200" fill="#6c5348"/><circle cx="19" cy="15" r="3.400" fill="#a9887a"/><circle cx="26" cy="24" r="3" fill="#a9887a"/>',
  plague:'<path d="M9 30a7 7 0 0 1-1-13 9 9 0 0 1 16-6 8 8 0 0 1 9 11 6 6 0 0 1-3 9z" fill="#8fae4b"/><path d="M33 22a6 6 0 0 1-3 9H9c-3 0-5-2-6-4 9 2 25 4 30-5z" fill="#65802f"/><circle cx="15" cy="20" r="2.600" fill="#26310f"/><circle cx="24" cy="20" r="2.600" fill="#26310f"/><path d="M16 26h7" stroke="#26310f" stroke-width="2.200" stroke-linecap="round"/>'};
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
  {name:'People',tool:'',label:'',goal:'The land is ready. Someone will come.',tip:'',p:()=>0,val:()=>'',done:'',then:''}];
const TOOLS=CH_.slice(0,6).map(c=>c.tool);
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
  lights:['Twelve towns','See twelve towns alight on one world.'],
  metal:['Sky metal','Give a young people a fallen star they can use.'],
  caught:['Star catcher','Break up a falling star before it lands.'],
  shield:['The light held','Shelter a town through something that should have ended it.'],
  peace:['Peacemaker','Stop a war by standing in the middle of it.'],
  unbowed:['The Unbowed','Lose a people’s faith altogether.'],
  forgive:['Forgiven','Win back a people who renounced you.'],
  line:['The long line','Keep one family going for five generations.'],
  answer:['Yes, hello','Answer when they finally ask out loud.'],
  allages:['One world','Bring every people alive to the Future Age.'],
  justice:['Justice','Catch the right person five times.'],
  sheep:['Baa','Turn someone who deserves it into a sheep.'],
  mercy:['Second chance','Forgive someone, and be proved right.'],
  fling:['Airborne','Throw somebody into the sea.'],
  golden:['Golden years','See a town truly flourish.'],
  ark:['Ember to ember','Send an ark to another star.']};

/* what isn't saved */
const G_={mode:'title',tool:'rock',mild:0,carve:false,seq:0,idle:0,taught:false,msg:0,toast:0,wait:0,user:1,tz:1,saveT:0,look:null,lampT:0,start:0,hintAt:null};

/* ---------- one step of time ---------- */
let acc=0;
function step(dt){
  W.time+=dt;
  W.hold+=((S.raising?1:0)-W.hold)*ease(8,dt);
  const s=V.len(W.w);if(s>.5)W.w=V.mul(W.w,1-dt*.006);else if(s<.09)W.w=s<.01?[0,.05,0]:V.mul(W.w,1+dt*.05);
  const turn=(1-W.hold)*lerp(1,.3,eye.near);   /* days are longer when you're down among them */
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
  for(const r of ripples)r.t+=dt*(r.k?.55:1);while(ripples.length&&ripples[0].t>7)ripples.shift();
  for(const r of W.rings)r.age+=dt;
  auroraPow+=((W.chapter>=6?1:W.air>.9&&W.temp<6?.7:.0)*W.air-auroraPow)*ease(.3,dt);
  /* lanterns go up where night has just fallen */
  if(W.hearths.length&&(G_.lampT-=dt)<0){const l=alive().filter(h=>civOf(h).love>.5&&!civOf(h).unbowed);G_.lampT=eye.near>.4?.8:1.6;if(l.length){const h=pick(l);if(V.dot(toWorld(h.d),SUN_DIR)<.1)lamp(h)}}
  for(const b of bodies)if(b.kind==='comet'){for(let i=0;i<2;i++){const j=[Math.random()-.5,Math.random()-.5,Math.random()-.5];puff(DUST,V.mad(b.p,j,.05),V.add(V.mul(b.v,.55),V.add(V.mul(SUN_DIR,-.5),V.mul(j,.12))),1.5+Math.random(),.02+Math.random()*.03,[.6,.85,1.15,.42])}}
    else if(b.kind==='rock'&&b.burn>.08||b.kind==='bit'&&b.heat>.2)puff(SMOKE,b.p,V.mul(b.v,.2),.9,.03,[.7,.5,.4,.22]);
  if(W.chapter>0&&G_.mode!=='title'){const ms=moons();if(ms.length>1&&ms.every(m=>m.laps))flag('twins');
    for(const m of ms){const k=V.dot(m.p,SUN_DIR);if(k>0&&V.len(V.mad(m.p,SUN_DIR,-k))<radius()*.8)flag('eclipse')}
    if(W.chapter>3&&W.cover>.2&&W.iceFrac>.9)flag('ice');if(W.cover>.9)flag('isles');if(V.len(W.w)>TAU/8)flag('spin');if(alive().length>11)flag('lights')}
  /* the peoples live at their own speed, which slows as you lean in and almost stops while they wait for an answer */
  if(W.civs.length&&(G_.mode==='play'||G_.mode==='scene'||W.demo)){const t=dt*lerp(1,.5,eye.near)*(UI.card==='ask'||UI.card==='crime'?.1:G_.mode==='scene'?.35:UI.speed);
    stepPeoples(t);stepMovers(t);if(G_.mode==='play')stepStory(t);stepPowers(dt);stepShows(dt);stepFolk(dt*(UI.card==='ask'||UI.card==='crime'?.6:UI.speed>1?1.7:1))}
  if(launching)stepLaunch(dt)
}
step.k=0;

/* ---------- stages ---------- */
function setTool(t){G_.tool=t;G_.tz=t==='moon'?1.45:1;held.on=['rock','comet','moon'].includes(t);held.kind=held.on?t:'rock';held.s=0;held.seed=Math.random()*3|0;G_.wait=0;S.raising=false;
  if(t&&W.chapter>6){const g=POWERS[t]?.g||'world';if(UI.tab!==g){UI.tab=g;drawTools();drawTabs()}if(eye.on&&(held.on||t==='sun'))rise()}
  for(const b of $('tools').children)b.setAttribute('aria-pressed',b.dataset.t===t);
  $('sunbox').hidden=t!=='sun';$('land').hidden=!(t==='land'&&W.chapter>5);G_.idle=0;path.a=0;if(t==='sun')showBand();if(POWERS[t]&&W.chapter>6)toast(POWERS[t].aim,2800)}
function drawTools(){const el=$('tools');el.textContent='';el.classList.toggle('many',W.chapter>6);
  if(W.chapter===0||W.chapter===6)return;
  if(W.chapter<6){for(let i=0;i<=W.chapter;i++)tool(TOOLS[i],CH_[i].label)}
  else for(const t of SETS[UI.tab])tool(t,POWERS[t]?.label||CH_[TOOLS.indexOf(t)].label,POWERS[t]?.cost)
  function tool(t,label,cost){const b=document.createElement('button');b.dataset.t=t;b.innerHTML=ICON[t]+`<span>${label}</span>`+(cost?`<em>${cost}</em>`:'');b.setAttribute('aria-pressed',G_.tool===t);b.onclick=()=>{sfx.tick();setTool(W.chapter>6&&G_.tool===t?'':t);G_.taught=true};el.append(b)}}
function drawSteps(n=7,at=W.chapter,what='Stage'){$('steps').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<at?'did':i===at?'now':''}"></i>`).join('');$('steps').setAttribute('aria-label',`${what} ${Math.max(0,at)+1} of ${n}`)}
let hud={};
function bar(p,v){p=clamp(p);if(Math.abs((hud.p??-1)-p)>.002){hud.p=p;$('bar').firstElementChild.style.transform=`scaleX(${p})`}if(hud.v!==v){hud.v=v;$('val').textContent=v}}
function drawHud(){
  const c=CH_[W.chapter];
  if(c){const k=''+W.chapter;if(hud.k!==k){hud.k=k;drawSteps();$('chap').textContent=c.name;$('goal').textContent=c.goal;$('meter').hidden=W.chapter===6}bar(c.p(),c.val())}
  else if((hud.t2=(hud.t2||0)+1)%6===1||!hud.k){const g=goalNow();if(hud.e!==g.e||!hud.k){hud.e=g.e;drawSteps(8,g.e,'Age')}hud.k='live';if(hud.g!==g.g){hud.g=g.g;$('goal').textContent=g.g}if(hud.n!==g.t){hud.n=g.t;$('chap').textContent=g.t}$('meter').hidden=g.p<0;if(g.p>=0)bar(g.p,g.v)}
  if(!$('sunbox').hidden){const t=Math.round(W.temp)+'°C';if(hud.t!==t){hud.t=t;$('deg').textContent=t}}}
function enter(i,quiet){W.chapter=i;G_.taught=false;G_.idle=quiet?0:-1;G_.mild=0;hud={};UI.tab='world';UI.calls='-';drawTools();drawTabs();const c=CH_[i];setTool(c?c.tool:'');drawHud();if(c?.tip&&!quiet)say('',c.tip,5200);if(i===6)G_.fireT=quiet?.6:2.2;save()}
function finishStage(){
  const c=CH_[W.chapter];G_.seq=1;G_.taught=true;sfx.done();
  say(c.done,c.then,4200);sparkle();setTimeout(()=>{if(G_.mode==='play'&&G_.seq){G_.seq=0;enter(W.chapter+1)}},4300)}
function sparkle(){for(let i=0;i<130;i++){const n=V.norm([Math.random()-.5,Math.random()-.5,Math.random()-.5]);puff(LAMP,V.mul(n,radius()*1.06),V.mul(n,.16+Math.random()*.2),2.4+Math.random()*2.2,.014+Math.random()*.012,[1.5,1.2,.75,.9])}}
function say(h,p,ms=3600){const e=$('say');e.children[0].textContent=h;e.children[0].hidden=!h;e.children[1].textContent=p;show(e,true);G_.msg=performance.now()+ms}
function toast(t,ms=2600,c){const e=$('toast');e.textContent=t;e.style.setProperty('--c',c||'transparent');e.classList.toggle('dot',!!c);show('toast',true);G_.toast=performance.now()+ms}
hook.wonder=k=>{sfx.wonder();toast(`Wonder found: ${WONDERS[k][0]}`,4600);hud.k=null;sparkle()};

/* what happens when things land */
hook.strike=(b,E,depth)=>{
  const pan=0;if(b.kind==='bit'){if(depth>.003)hiss(.03,.4,2400,900);else tone(120,.06,.3,{to:60});return}
  if(depth>.003)sfx.splash(E);sfx.boom(depth>.003?E*.4:E);if(b.kind==='comet'&&depth<=.003)hiss(.12,1.6,3200,700,.4);
  if(!calm)cam.shake=Math.min(1,.35+E*.25)*(b.kind==='moon'?1.6:1);
  if(b.kind==='moon'){toast('The moon came down. A new sea begins as a scar.',4200)}
  if(b.wild){const p=W.prayers.find(q=>q.body===b.id),h=byId(b.wild);if(p){if(h?.shield>0||angle(h?.d||[0,1,0],toBody(V.norm(b.p)))>.3)p.caught=1;else p.hit=1}}
  if(G_.mode==='play')save()};
hook.ring=()=>{sfx.ring();flag('ring');if(W.chapter===4)say('A ring!','Too close, and the tides pulled it apart. Aim a little wider for a moon.',5200)};
hook.lap=m=>sfx.lap(m.laps+m.seed);
hook.tap=(b,m)=>{burst({p:b.p,kind:'bit',v:b.v},V.norm(V.sub(b.p,m.p)),.6,0);sfx.boom(.2);const w=b.wild&&W.prayers.find(q=>q.body===b.id);if(w){w.caught=1;tell('The moon stepped in front of the falling star.','good');flag('caught')}else toast('A mark on the moon')};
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
  const can=G_.mode==='play'&&!eye.on&&!UI.card&&!(held.kind==='moon'&&(moons().length>2||bodies.some(b=>b.kind==='moon'&&!b.laps)));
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
const touch=new Map();let mode='',downAt=0,moved=0,spot=null,lastMove=0,pinch=0,pang=0,pressT=0;
const zoomMin=()=>W.mass>.99?UMIN:U0;
const hitWorld=(x,y)=>{if(eye.on)return hitGround(x,y);const d=rayAt(x,y),r=radius(),t=hitBall(cam.e,d,r*1.012);return t>0?toBody(V.norm(V.mad(cam.e,d,t))):null};
cv.addEventListener('pointerdown',e=>{
  if(G_.mode==='scene')skipCue();if(G_.mode==='title'||G_.mode==='name'||G_.mode==='scene')return;startSound();if(eye.fly&&!eye.fly.out){eye.fly=null}eye.vx=eye.vy=0;try{cv.setPointerCapture(e.pointerId)}catch{}
  if(mode==='hold')return;touch.set(e.pointerId,[e.clientX,e.clientY]);hold.tried=0;G_.idle=Math.min(G_.idle,0);
  if(touch.size===2){if(mode==='pull'){pull.on=false;show('aim',false);aimed=null}S.raising=false;mode='pinch';const[a,b]=[...touch.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);pang=Math.atan2(b[1]-a[1],b[0]-a[0]);return}
  if(touch.size>2)return;
  downAt=performance.now();moved=0;cam.vy=cam.vp=0;const x=e.clientX,y=e.clientY;
  if(held.on&&held.s>.6){const s=toScreen(held.p);if(Math.hypot(x-s[0],y-s[1])<72){mode='pull';pull.on=true;pull.x=pull.y=pull.p=0;pull.ox=x;pull.oy=y;pull.tick=0;return}}
  spot=hitWorld(x,y);mode=spot&&G_.tool==='land'&&!UI.card?'press':'spin';pressT=downAt});
cv.addEventListener('pointermove',e=>{
  const o=touch.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY,dx=x-o[0],dy=y-o[1];o[0]=x;o[1]=y;moved+=Math.hypot(dx,dy);
  if(mode==='pinch'&&touch.size>1){const[a,b]=[...touch.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0)G_.user=clamp(G_.user*Math.pow(pinch/d,eye.on?1.25:1),zoomMin(),1.7);pinch=d;if(eye.on){const g=Math.atan2(b[1]-a[1],b[0]-a[0]);let q=g-pang;if(q>PI)q-=TAU;if(q<-PI)q+=TAU;twist(q);pang=g;eye.follow=0;pan(dx*.5,dy*.5)}else{pang=Math.atan2(b[1]-a[1],b[0]-a[0]);turn(dx*.5,dy*.5)}return}
  if(mode==='hold')return;
  if(mode==='pull'){pull.x=x-pull.ox;pull.y=y-pull.oy;const m=maxPull(),l=Math.hypot(pull.x,pull.y),c=Math.min(1,l/m);if(l>m){pull.x*=m/l;pull.y*=m/l}pull.p=clamp((l-10)/(m-10));const k=Math.floor(c*8);if(k!==pull.tick){pull.tick=k;sfx.pull(c)}return}
  if(mode==='press'){if(!S.raising){if(moved>11){mode='spin'}}else spot=hitWorld(x,y)||spot;return}
  if(mode==='spin')turn(dx,dy)});
function turn(dx,dy){if(eye.on){if(moved>9)eye.follow=0;pan(dx,dy);const now=performance.now(),dt=Math.max(8,now-lastMove)/1000;lastMove=now;eye.vx=lerp(eye.vx,clamp(dx/dt,-2600,2600),.4);eye.vy=lerp(eye.vy,clamp(dy/dt,-2600,2600),.4);return}
  const k=2.9/Math.min(CW,CH*.62)*clamp(cam.zoom,.5,1.1),now=performance.now(),dt=Math.max(8,now-lastMove)/1000;lastMove=now;cam.yaw-=dx*k;cam.pitch=clamp(cam.pitch+dy*k,-1.35,1.35);
  cam.vy=lerp(cam.vy,clamp(-dx*k/dt,-5,5),.4);cam.vp=lerp(cam.vp,clamp(dy*k/dt,-4,4),.4)}
function lift(e){
  if(!touch.has(e.pointerId))return;touch.delete(e.pointerId);
  if(mode==='pinch'){if(touch.size===0)mode='';else{mode='spin';moved=99}return}
  const now=performance.now();
  if(mode==='hold')putDown(e.type==='pointercancel');
  else if(mode==='pull'){if(e.type==='pointercancel'){pull.on=false;show('aim',false);aimed=null}else letGo()}
  else if(mode==='press'){if(!S.raising&&moved<11)toast('Keep holding to raise the land');S.raising=false;W.composeLater=1}
  else if(mode==='spin'){if(now-lastMove>90)cam.vy=cam.vp=eye.vx=eye.vy=0;if(moved<11&&now-downAt<700&&e.type!=='pointercancel')tapAt(e.clientX,e.clientY)}
  mode=''}
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
cv.addEventListener('wheel',e=>{e.preventDefault();if(G_.mode!=='play')return;if(eye.fly&&!eye.fly.out)eye.fly=null;G_.user=clamp(G_.user*Math.exp(clamp(e.deltaY,-160,160)*(eye.on?.0021:.0014)),zoomMin(),1.7)},{passive:false});
for(const k of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(k,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(e.target===cv)e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(k){if(eye.on){eye.vx+=k[0]*260;eye.vy+=k[1]*260;eye.follow=0}else{cam.vy+=k[0]*.6;cam.vp+=k[1]*.5}}if((e.key==='q'||e.key==='e')&&eye.on)twist(e.key==='q'?.12:-.12);if((e.key==='-'||e.key==='='||e.key==='+')&&G_.mode==='play')G_.user=clamp(G_.user*(e.key==='-'?1.15:.87),zoomMin(),1.7);if(e.key==='Escape'){closeSheets();if(UI.card&&UI.card!=='ask')closeCard()}});

/* ---------- picking somebody up ----------
   Hold a finger on a person and they come with it. Let go gently to set them down, or flick to throw. */
const hold={p:null,tried:0,vx:0,vy:0};
const folkAt=(x,y,r)=>eye.on&&eye.near>.25&&FK.h&&!FK.h.dead?FK.l.filter(p=>!(p.in&&!p.go)).map(p=>{const s=headAt(p,FK.h,.5);return{p,s,g:Math.hypot(s[0]-x,s[1]-y)}}).filter(o=>o.s[2]>0&&o.g<(o.p.lost?44:r)).sort((a,b)=>a.g-b.g)[0]:null;
function pickUp(p){hold.p=p;hold.vx=hold.vy=0;mode='hold';eye.follow=0;eye.vx=eye.vy=0;Object.assign(p,{grab:1,go:0,path:null,ent:0,in:0,air:0,jail:0,wet:0,st:14,glad:0});p.z=p.z||.0004;W.taughtHold=1;sfx.lift();navigator.vibrate?.(12);speak(p,p.sheep?'Baa!':pick(['Whoa!','Put me down!','I can see my house!','Is this about the turnips?','Higher!']))}
function stepHold(dt){
  if(mode==='spin'&&!hold.tried&&eye.on&&eye.near>.4&&!eye.fly&&!G_.tool&&touch.size===1&&moved<10&&performance.now()-downAt>230){hold.tried=1;if(!UI.card||UI.card==='person'){const[x,y]=[...touch.values()][0],o=folkAt(x,y,36);if(o&&!o.p.lost&&!o.p.held&&!(FK.h.jail&&o.p.jail)){closeCard();pickUp(o.p)}}}
  const p=hold.p;if(!p)return;const h=FK.h;if(!h||!FK.l.includes(p)||mode!=='hold'){p.grab=0;if(h&&FK.l.includes(p))fling(p,0,0,0);hold.p=null;return}
  const[x,y]=[...touch.values()][0]||[CW/2,CH/2];p.z+=(.0062-p.z)*ease(9,dt);p.st=14;
  const m=46;if(x<m||x>CW-m||y<130||y>CH-130)pan((x<m?1:x>CW-m?-1:0)*300*dt,(y<130?1:y>CH-130?-1:0)*300*dt);
  const s1=headAt(p,h,p.z/PSIZE+.6),s0=headAt(p,h,0),d=hitGround(x,y+clamp(s0[1]-s1[1],0,CH*.3)-8);if(!d)return;const k=V.dot(d,h.d);if(k<.9)return;let u=V.dot(d,h.X)/k,v=V.dot(d,h.Y)/k;const l=Math.hypot(u,v);if(l>.148){u*=.148/l;v*=.148/l}
  const e=ease(20,dt),dx=(u-p.x)*e,dy=(v-p.y)*e;p.x+=dx;p.y+=dy;const q=ease(14,dt);hold.vx+=(dx/dt-hold.vx)*q;hold.vy+=(dy/dt-hold.vy)*q}
function putDown(soft){const p=hold.p,h=FK.h;hold.p=null;if(!p)return;p.grab=0;if(!h)return;const sp=Math.hypot(hold.vx,hold.vy);if(soft||sp<.02){p.z=Math.min(p.z,.0032);p.flung=0;fling(p,0,0,0);return}const k=Math.min(1,.085/sp);p.flung=1;p.lx=undefined;fling(p,hold.vx*k,hold.vy*k,.024+.034*Math.min(1,sp/.12));sfx.fling(.4);hiss(.05,.4,700,2200,.8)}
function tapAt(x,y){
  if(G_.mode!=='play')return;
  for(const b of bodies)if(b.wild){const s=toScreen(b.p);if(s[2]>0&&Math.hypot(s[0]-x,s[1]-y)<48)return shatter(b)}
  {const o=folkAt(x,y,40),q=o?.p.crook&&crimeAt(FK.h);if(q&&!G_.tool)return openCrime(q,o.p)}
  if(UI.card){const was=UI.card;closeCard();if(was!=='person'&&was!=='town')return}
  const near1=folkAt(x,y,30);
  if(near1&&near1.p.lost){const q=W.prayers.find(z=>z.child===near1.p.id);if(q){sfx.heal();const d=FK.h.at(near1.p.x,near1.p.y);beam(d,[1.6,1.3,.7],5,.005,.3);foundChild(FK.h,q);return}}
  if(near1&&!G_.tool)return openPerson(near1.p);
  if(whale){const s=toScreen(V.mul(toWorld(whale.d),radius()*(1+W.sea+whale.h)));if(Math.hypot(s[0]-x,s[1]-y)<46){flag('whale');return}}
  const d=hitWorld(x,y);if(!d)return;const c=cellOf(...d),h=F.H[c],T=localT(c);
  if(POWERS[G_.tool]){const no=invoke(G_.tool,d);if(no){sfx.no();toast(no)}else{G_.idle=-7;hud.k=null}return}
  if(!G_.tool||held.on&&eye.on){const t=nearTown(d,eye.on?.1:.17,true);if(t){sfx.tick();if(eye.on&&eye.near>.4&&FK.h===t&&!t.dead)openTown(t);else flyTo(t.d,.11)}else if(!eye.on&&W.chapter>6&&!G_.tool)flyTo(d,.2);return}
  if(G_.tool==='seed'){
    if(W.sea>-.5&&h<W.sea+.001){sfx.no();return toast('Seeds need dry land')}
    if(T<-3){sfx.no();return toast('Too cold for seeds here')}
    if(F.fert[c]<.12){sfx.no();return toast(F.moist[c]<.1?'Too dry here. Try nearer the coast.':'Nothing will grow on this ground')}
    const n=toWorld(d);sfx.seed();for(let i=0;i<20;i++){const q=cone(n,.09);puff(SEED,V.mul(q,radius()*(1.12+Math.random()*.1)),V.mul(cone(n,.9),.05),3,.013,[.9,1.35,.55,1])}
    setTimeout(()=>near(d,.085,i=>{if(F.H[i]>W.sea&&F.fert[i]>.12)F.life[i]=Math.max(F.life[i],.42)}),420);G_.taught=true;G_.idle=-7;return}
  if(held.on&&!G_.taught)toast(held.kind==='moon'?'Pull the moon sideways, then let go':'Pull back on the '+held.kind+' below, then let go')}

/* break up a falling star with a touch */
function shatter(b){const i=bodies.indexOf(b);if(i<0)return;bodies.splice(i,1);b.free=false;const p=W.prayers.find(q=>q.body===b.id),n=V.norm(b.p);burst({p:b.p,kind:'bit',v:b.v},n,2.4,0);for(let k=0;k<26;k++)puff(EMBER,b.p,V.add(V.mul(b.v,.5),V.mul(V.norm([rnd(-1,1),rnd(-1,1),rnd(-1,1)]),rnd(.2,.8))),3,rnd(.012,.03),[1,.6,.25,1]);sfx.boom(1);sfx.wonder();if(!calm)cam.shake=.5;if(p){p.caught=1;const h=byId(p.town);if(h)tell(`You caught the star that was falling on ${h.name}.`,'good',civOf(h))}flag('caught');if(b.shower)W.belief=Math.min(100,W.belief+3)}

/* ---------- hints ---------- */
function findSpot(ok){let best=null,bs=-9;for(let i=0;i<260;i++){const n=V.norm(V.add(cam.z,[(Math.random()-.5)*1.5,(Math.random()-.5)*1.5,(Math.random()-.5)*1.5])),d=toBody(n);if(!ok(cellOf(...d)))continue;const s=V.dot(n,cam.z)+.3*V.dot(n,SUN_DIR);if(s>bs){bs=s;best=d}}return bs>.55?best:null}
function stepHint(dt){
  const h=$('hand');if(G_.mode!=='play'||W.chapter>5||eye.on||G_.taught||G_.seq||touch.size||(G_.idle+=dt)<1.2){if(!touch.size&&G_.taught&&!G_.seq&&G_.mode==='play'&&W.chapter<7&&(G_.idle+=dt)>16){G_.taught=false;G_.idle=1}show(h,false);G_.hintAt=null;return}
  let x,y,cl;const t=G_.tool;
  if(held.on){if(held.s<.7){show(h,false);return}[x,y]=toScreen(held.p);cl=t==='moon'?'side':'pull'}
  else if(t==='sun'){show(h,false);return}
  else{if(!G_.hintAt||V.dot(toWorld(G_.hintAt),cam.z)<.45){G_.hintAt=findSpot(t==='land'?c=>F.H[c]>W.sea+.004&&F.H[c]<.05:c=>F.fert[c]>.4&&F.life[c]<.1)}
    if(!G_.hintAt){show(h,false);return}[x,y]=toScreen(V.mul(toWorld(G_.hintAt),radius()));cl=t==='land'?'press':'tap'}
  h.style.transform=`translate(${x}px,${y}px)`;if(!h.classList.contains(cl)){h.className='hud '+cl}show(h,true)}

/* ---------- scenes: a short list of things to happen, one after another ---------- */
const cue=(t,fn)=>{(G_.cues=G_.cues||[]).push({t,fn})};
function stepCues(dt){const q=G_.cues;if(!q||!q.length)return;G_.cueT=(G_.cueT||0)+dt;while(q.length&&q[0].t<=G_.cueT)q.shift().fn();if(!q.length)G_.cueT=0}
function skipCue(){const q=G_.cues;if(q?.length>1&&q[0].t-G_.cueT>.4&&!eye.fly){G_.cueT=q[0].t;G_.msg=1}}
function hush(){G_.seq=1;show('top',false);show('deck',false);show('aim',false);held.on=false;show('hand',false);closeCard();show('deck',false);G_.toast=0;show('toast',false);UI.q.length=0}

/* the moment the game turns: someone is down there */
function fireScene(){
  const h=firstFire();if(!h){G_.fireT=4;$('goal').textContent='Nobody could live here yet. They need green land in mild weather.';return}
  G_.mode='scene';hush();G_.cueT=0;G_.cues=[];const g=W.legacy,c=civOf(h);let p;G_.look={d:h.d,zoom:.8,till:99};
  cue(1.4,()=>g?say('An ark','It came all the way from '+g.world+'. They’ve found you again.',4600):say('What’s that?','There’s a light down there, and you didn’t make it.',4600));
  cue(5.6,()=>{G_.look=null;sfx.hearth(0);flyTo(h.d,.058)});
  cue(10.4,()=>{p=startLine(h);const P=p?pron(p):{s:'she'};if(p)eye.follow=p.id;say(p?p.n:c.name,g?`${cap1(P.s)} lit the first fire here with your ember.`:`${cap1(P.s)} lit a fire, and now ${P.s}’s wondering who made the stars.`,5600)});
  cue(16.6,()=>{G_.mode='name';$('nForm').hidden=false;$('nDone').hidden=true;$('nHead').textContent='Name your world';$('nText').hidden=false;$('nText').textContent=`${p?p.n:'Someone'} looks up and asks what this place is called. What’s the answer?`;$('name').value=W.name||newName();show('naming',true)})}

/* the ark: how an age ends */
hook.launch=(c,h)=>{const d=W.ark?.at||h.d;G_.mode='scene';hush();G_.cueT=0;G_.cues=[];launching={d,t:-5.5,alt:0,v:0,civ:c.id};for(const q of alive())stir(q,'look',26);flyTo(d,.082);cue(1.2,()=>say('The ark','Everyone has come to watch.',4200))};
function stepLaunch(dt){const l=launching;l.t+=dt;if(l.t<0)return;if(!l.on){l.on=1;townsChanged=1;sfx.ship()}
  l.v+=dt*(.006+l.t*.013);l.alt+=l.v*dt;const n=toWorld(l.d),p=V.mul(n,radius()*(1+surfH(l.d)+l.alt+.001)),k=lerp(1,3.4,smooth(.02,.8,l.alt));
  if(!calm)cam.shake=Math.max(cam.shake||0,.42*smooth(5,0,l.t));
  for(let i=0;i<3;i++)if(Math.random()<dt*50){const v=V.mul(cone(V.mul(n,-1),.35),rnd(.03,.09)*k);puff(EMBER,p,v,rnd(.5,1.2),rnd(.003,.007)*k,[1,.75,.4,1]);puff(SMOKE,p,V.mul(cone(n,1.3),rnd(.01,.05)),3.4,rnd(.01,.022)*k,[.8,.76,.72,.4])}
  if(l.up&&!l.side&&!eye.on){l.side=1;G_.look={yaw:cam.yaw+1.1,pitch:.25,zoom:1.2,till:30}}
  if(l.t>4.4&&!l.up){l.up=1;G_.back=1.15;rise();G_.back=0}
  if(l.t>12.5){launching=null;G_.look=null;W.ark.gone=1;townsChanged=1;flag('ark');tell(`The ark left for another star, with your ember aboard.`,'good',W.civs[l.civ]);arkEnd(W.civs[l.civ])}}
function arkEnd(c){
  const L=W.line,y=Math.round(W.year);store.set('legacy',{world:W.name,civ:c.name,temper:c.temper,god:c.god});G_.mode='name';G_.cues=[];
  $('nForm').hidden=true;$('nDone').hidden=false;$('nHead').textContent='They took your fire with them';$('nText').hidden=false;
  $('nText').textContent=L&&!L.over?`${y} years after ${L.first} lit the first fire, ${L.n} carried it to another star. ${L.gen>1?`That’s ${L.gen} generations of one family, and you knew them all.`:''}`:`${y} years after the first fire, the ${c.name} carried it to another star.`;
  list($('nFacts'),[['Years',y],['Towns',alive().length],['Peoples',people().length],['Generations',L?.gen||0],['Prayers answered',W.answered||0],['Disasters sent',W.wrath||0]]);
  $('nMore').textContent='Somewhere out there is another drifting ember. You can meet them on it, or stay and look after this world.';$('nNew').textContent='Follow the ark';$('nStay').textContent='Stay here';show('naming',true);sfx.done();save(true)}
function newName(){const a=['Ova','Tir','El','Mar','Sol','Ily','Bre','Ka','Nim','Ora','Fen','Lu','Aru','Hal','Wen','Io','Sere','Tal'],b=['la','rin','wen','ora','lis','mere','dune','ea','una','eth','ira','lo','vell','aris'];const r=Math.random;return a[r()*a.length|0]+b[r()*b.length|0]+(r()<.18?b[r()*b.length|0]:'')}
function facts(){const d=TAU/Math.max(.02,V.len(W.w)),m=moons().length;return[...(W.civs.length?[['Year',Math.round(W.year)],['People',people1(alive().reduce((a,h)=>a+h.pop,0))],['Prayers answered',W.answered||0],['Disasters sent',W.wrath||0]]:[]),['Sea',pct(W.cover)],['Air',pct(W.air)],['Average',Math.round(W.temp)+'°C'],['Day',Math.round(d)+' s'],['Moons',m],['Rings',W.rings.length],['Green land',pct(W.green)],['Trees',(W.trees||0).toLocaleString('en-GB')]]}
const list=(el,f)=>{el.textContent='';for(const[k,v]of f){const d=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;d.append(a,b);el.append(d)}};
function portrait(){ /* a small picture for the title screen, taken from the sunny side */
  const k={...cam},h=held.on,on=eye.on,nr=eye.near;try{eye.on=false;eye.near=0;const px=220,s=quality;held.on=false;cam.yaw=Math.atan2(SUN_DIR[0],SUN_DIR[2])+.75;cam.pitch=.25;cam.dist=fitDist()*1.02;cam.shake=0;aimCam(0);render(0);
    const o=document.createElement('canvas');o.width=o.height=px;const c=toScreen([0,0,0]),e=toScreen(V.mul(cam.x,radius()*1.22)),r=Math.abs(e[0]-c[0])*SW/CW;o.getContext('2d').drawImage(cv,c[0]*SW/CW-r,c[1]*SH/CH-r,r*2,r*2,0,0,px,px);quality=s;return o.toDataURL('image/jpeg',.82)}
  catch{return''}finally{Object.assign(cam,k);held.on=h;eye.on=on;eye.near=nr;aimCam(0)}}
$('nForm').onsubmit=e=>{e.preventDefault();const typed=tidyName($('name').value);
  if(typed&&rudeName(typed)){const n=newName();$('name').value=n;$('nMsg').textContent=`They’d rather not call it that. They suggest ${n}, or you can type another.`;if(document.activeElement===$('name'))$('name').select();sfx.tick();return}
  $('nMsg').textContent='';W.name=typed||newName();$('name').blur();W.chapter=7;W.done=true;
  const sky=store.get('sky')||[];sky.unshift({n:W.name,s:look.id,i:portrait()});store.set('sky',sky.slice(0,12));store.del('legacy');
  tell(`They named the world ${W.name}.`,'town',people()[0]);show('naming',false);G_.mode='play';G_.seq=0;eye.follow=0;enter(7,true);show('top',true);show('deck',true);sfx.done();say('',matchMedia('(pointer:coarse)').matches?'Drag to look around. Pinch to rise back to the sky, or lean in close.':'Drag to look around. Scroll to rise back to the sky, or lean in close.',6400);save(true)};
$('roll').onclick=()=>{sfx.tick();$('nMsg').textContent='';$('name').value=newName()};
$('name').addEventListener('input',()=>$('nMsg').textContent='');
$('nStay').onclick=()=>{show('naming',false);G_.mode='play';G_.seq=0;enter(7,true);G_.taught=true;show('top',true);show('deck',true)};
$('nNew').onclick=()=>{show('naming',false);pickSun()};

/* ---------- sheets ---------- */
function closeSheets(){for(const s of['almanac','choose'])show(s,false);if(G_.mode==='name'&&$('naming').classList.contains('off'))show('naming',true)}
for(const b of document.querySelectorAll('.sheet .x'))b.onclick=()=>{sfx.tick();closeSheets()};
$('shut').onclick=()=>closeSheets();
$('book').onclick=()=>{startSound();sfx.tick();closeCard();drawAlmanac();show('almanac',true);$('almanac').scrollTop=0};
$('another').onclick=()=>{show('almanac',false);pickSun()};
/* worlds you can start from once you've met your first people */
const KINDS={ember:['An ember','Build it all yourself'],isles:['Islands','Mostly sea'],great:['One great land','Room to roam'],ice:['Winter world','Cold, with thin green coasts'],dust:['Dry world','Small seas, warm winds']};
function pickSun(){const n=(store.get('sky')||[]).length,el=$('suns'),lg=store.get('legacy');el.textContent='';G_.kind='ember';
  $('chooseNote').textContent=lg?`The ark from ${lg.world} is on its way to whichever one you choose.`:(W.chapter>0&&G_.mode!=='title'||store.get('save'))?`This replaces ${W.name&&W.chapter>6&&!W.demo?W.name:'the world you’re building now'}.`:'Its light decides the colour of everything that grows.';
  const ks=$('kinds');ks.hidden=!n;ks.textContent='';for(const k in KINDS){const b=document.createElement('button');b.innerHTML='<b></b><span></span>';b.firstChild.textContent=KINDS[k][0];b.lastChild.textContent=KINDS[k][1];b.setAttribute('aria-pressed',k==='ember');b.onclick=()=>{sfx.tick();G_.kind=k;for(const q of ks.children)q.setAttribute('aria-pressed',q===b)};ks.append(b)}
  for(const k in SUNS){const s=SUNS[k],b=document.createElement('button'),ok=k==='gold'||n>0;b.disabled=!ok;b.innerHTML=`<i style="background:radial-gradient(circle at 40% 36%,#fff,${s.css} 46%,${s.css}aa 68%,transparent 72%)"></i><b>${s.name}</b><span>${ok?s.note:'Opens when you name a world'}</span>`;if(!ok)b.style.opacity=.5;b.onclick=()=>{show('choose',false);begin(k,G_.kind)};el.append(b)}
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
const LIVING=['civs','nextId','year','belief','chron','line','rel','truce','wars','movers','idol','ark','soot','open','t7','dir','legacy','did','wrath','answered','taughtPray','taughtAsk','taughtLights','taughtHold','mile','just','lastCrime'];
const TOWN=['id','d','seed','civ','name','pop','food','sick','safe','shield','dead','born','log','graves','next','b','cap','dry','last','asked','sickBy','sickLost','yard','work','flat','jail','vice','thanks','gold','golden','worn','brk'];
const PERSON=['id','n','g','b','end','job','at','s','x','y','home','line','hero','met','lost','held','st','blessed','kin','crook','sheep','jail'];
const to5=v=>Math.round(v*1e5)/1e5;
const pickKeys=(o,l)=>{const r={};for(const k of l)if(o[k]!==undefined)r[k]=o[k];return r};
function writeSave(){
  saveSoon=0;if(!W||W.demo||G_.mode==='title'||G_.mode==='scene'||G_.mode==='name'&&W.chapter<7)return;
  const{seed,sun,name,mass,massT,grow,vol,vapour,air,airT,distT,inner,temp,q,w,pole,chapter,done,wonders,time,rings}=W;
  const folkOf=h=>(FK.h===h?FK.l:h.folk||[]).filter(p=>p.line||p.hero||p.met||p.lost).sort((a,b)=>(b.line||b.crook||b.lost||b.sheep?1:0)-(a.line||a.crook||a.lost||a.sheep?1:0)).slice(0,14).map(p=>pickKeys(p,PERSON));
  store.set('save',{v:2,seed,sun,name,mass,massT,grow,vol:vol+vapour,air,airT,distT,inner,temp,q,w,pole,chapter,done,wonders,time,rings,...pickKeys(W,LIVING),prayers:W.prayers.filter(p=>p.k!=='star'&&p.k!=='omen'&&!p.done).map(p=>({...p,el:undefined,lk:undefined})),
    hearths:W.hearths.map(h=>({...pickKeys(h,TOWN),pl:h.plots.map(p=>[p.x,p.y,p.a,p.s,p.big].map(to5)),fl:h.fields.map(p=>[p.x,p.y,p.a,p.w,p.l,p.s].map(to5)),folk:folkOf(h)})),vents:W.vents.map(v=>({d:v.d,gas:v.gas,age:v.age})),moons:moons().map(m=>({p:m.p,v:m.v,seed:m.seed,laps:m.laps||0,ang:m.ang})),e:pack(F.edit,30000),l:pack(F.life,30000)})}
/* names saved before there was any check on them: a rude one is quietly swapped, in the chronicle too */
function keepName(s){const was=s.name;if(!was||!rudeName(was))return was;s.name=newName();for(const e of s.chron||[])if(e&&typeof e.t==='string')e.t=e.t.split(was).join(s.name);store.set('save',s);return s.name}
{const l=store.get('legacy'),k=store.get('sky');if(l?.world&&rudeName(l.world)){l.world=newName();store.set('legacy',l)}if(Array.isArray(k)&&k.some(q=>q?.n&&rudeName(q.n))){for(const q of k)if(q?.n&&rudeName(q.n))q.n=newName();store.set('sky',k)}}
function loadSave(s){
  try{newWorld(s.seed,s.sun);const old=s.v===1,blank=W;F.heat.fill(s.chapter===0?.75*(1-s.grow):0);Object.assign(W,s,{hearths:[],dist:s.distT,massT:s.massT,vapour:0,growShown:-1});
    if(old)for(const k of[...LIVING,'prayers'])W[k]=blank[k];delete W.e;delete W.l;
    unpack(s.e,F.edit,30000);unpack(s.l,F.life,30000);W.sea=-1;W.hold=0;W.iceFrac=0;for(let i=0;i<6;i++)faceT[i]=W.time;compose();if(W.vol>0){const a=solveSea(W.vol);W.sea=seaTarget=a.level;W.cover=a.cover}
    for(const m of s.moons){const b=launch('moon',m.p,m.v,m.seed);b.laps=m.laps;b.ang=m.ang;b.age=9}
    settle(26);if(s.chapter>6)W.name=keepName(s);
    /* worlds saved before there were peoples: their villages grow up into them */
    if(old){if(s.chapter===6)W.chapter=6;if(s.chapter>6){adopt(s.hearths);if(W.hearths.length)startLineAt(W.hearths[0]);else W.chapter=6;G_.grown=1}}
    else{for(const h of s.hearths){const q={...h,age:1,fire:0,hit:0,build:2};if(!q.flat)levelTown(q);layTown(q);W.hearths.push(q);for(const p of q.folk||[])folkId=Math.max(folkId,p.id+1),p.w=0,p.go=0,p.h=0}if(W.line)folkId=Math.max(folkId,W.line.id+1);for(const p of W.prayers)prayId=Math.max(prayId,p.id+1);if(W.ark&&!W.ark.gone)W.ark.asked=0;for(const k in W.dir.last)if(W.dir.last[k]==null)delete W.dir.last[k]}
    townsChanged=1;return true}catch(e){console.error(e);return false}}
/* let climate and forests find their balance without anyone watching */
function settle(k){F.moist.fill(.55);for(let j=0;j<k;j++)for(let f=0;f<6;f++){faceT[f]=W.time-.3;faceNow=f;stepFace()}W.temp=warmth();W.cloud=W.air*smooth(0,.45,W.cover)*.5;if(W.air>.5){makeSites();for(let j=0;j<8;j++)stepTrees(SITES);packTrees()}}

/* ---------- opening ---------- */
function showpiece(){ /* a finished world, so the title screen shows where this is going */
  newWorld(4021,'gold');Object.assign(W,{mass:1,massT:1,grow:1,vol:.0145,air:1,airT:1,dist:1,distT:1,inner:0,time:40,chapter:6});F.heat.fill(0);compose();{const a=solveSea(W.vol);W.sea=seaTarget=a.level;W.cover=a.cover}
  settle(34);for(let i=0;i<NC;i++)F.life[i]=F.fert[i]>.2&&F.H[i]>W.sea?F.fert[i]*.95:0;settle(4);
  W.rings=[];const r=rng(12),old=[];for(let i=0;i<900&&old.length<9;i++){const d=V.norm([r()-.5,r()-.5,r()-.5]),c=cellOf(...d);if(F.life[c]>.5&&F.H[c]<W.sea+.03&&!old.some(h=>V.dot(h.d,d)>.93))old.push({d})}
  adopt(old);W.civs.forEach((c,i)=>{c.era=[6,4,5,3][i];c.know=.2;for(const h of townsOf(c)){h.pop=ERACAP[c.era]*.8;for(const b of h.b){b.e=c.era;b.r=1}}});townsChanged=1;W.soot=0;
  const v=Math.sqrt(GM()/2.3);launch('moon',[1.2,.5,-1.9],V.mul(V.norm(V.cross([.15,1,.1],[1.2,.5,-1.9])),v),1);W.demo=true}
/* a world that has already cooled, for anyone who'd rather begin with the people */
function readyWorld(kind){const K={isles:[.0245,1],great:[.0085,1.01],ice:[.0125,1.17],dust:[.0055,.93]}[kind];Object.assign(W,{mass:1,massT:1,grow:1,vol:K[0],air:1,airT:1,dist:K[1],distT:K[1],inner:0,time:40,chapter:6});F.heat.fill(0);compose();{const a=solveSea(W.vol);W.sea=seaTarget=a.level;W.cover=a.cover}
  settle(34);for(let i=0;i<NC;i++)F.life[i]=F.fert[i]>.2&&F.H[i]>W.sea?F.fert[i]*.95:0;settle(8);const p=[1.2,.5,-1.9];launch('moon',p,V.mul(V.norm(V.cross([.15,1,.1],p)),Math.sqrt(GM()/2.3)),1).laps=1}
function blackout(fn){G_.fade=0;setTimeout(()=>{fn();G_.fade=1},650)}
function begin(sun,kind='ember'){
  startSound();sfx.done();show('title',false);show('top',false);show('deck',false);show('say',false);
  blackout(()=>{newWorld(Math.random()*1e9|0,sun);W.legacy=store.get('legacy');P.n=0;G_.cues=[];G_.grown=0;setSpeed(1);whale=null;birds=null;birdN=0;treeN.fill(0);glow.fill(0);glowKey='';glowDirty=1;auroraPow=0;G.first=1;for(let i=0;i<6;i++)faceT[i]=0;
    Object.assign(cam,{yaw:.12,pitch:.2,vy:0,vp:0});G_.user=1;G_.look=null;G_.mode='play';G_.seq=0;if(kind!=='ember')readyWorld(kind);enter(kind==='ember'?0:6);show('top',true);show('deck',true);cam.dist=11})}
function resume(){G_.user=1;startSound();sfx.done();show('title',false);G_.mode='play';G_.look=null;enter(W.chapter,true);G_.taught=W.chapter>6;show('top',true);show('deck',true);if(G_.grown){G_.grown=0;say('While you were away',`Your villages have become ${people().length>1?people().length+' peoples':'a people'}. Tap a town to go down and meet them.`,7000)}}
function titleScreen(){
  const s=store.get('save'),sky=store.get('sky')||[];let has=false;if(s&&(s.v===1||s.v===2))has=loadSave(s);if(!has)showpiece();
  $('begin').disabled=false;$('begin').textContent=has?(W.name&&W.chapter>6?`Return to ${W.name}`:'Continue'):'Begin';$('fresh').hidden=!has;
  $('begin').onclick=()=>has?resume():begin('gold');$('fresh').onclick=()=>{startSound();sky.length?pickSun():confirmFresh()};
  const el=$('sky');el.textContent='';el.hidden=!sky.length;G_.sky=sky.length>0;for(const w of sky)if(/^data:image\/jpeg/.test(w.i||'')){const f=document.createElement('figure'),i=document.createElement('img'),c=document.createElement('figcaption');i.src=w.i;i.alt='';c.textContent=w.n;f.append(i,c);el.append(f)}}
function confirmFresh(){pickSun()}

/* ---------- the loop ---------- */
const dbg={fast:false};let last=0,raf=0;const perf_={t:0,n:0,prev:0,lock:false};
function watchSpeed(dt){ /* if frames are slow, draw fewer pixels; if that doesn't help, it wasn't the pixels */
  if(perf_.lock||document.hidden)return;perf_.t+=dt;if(++perf_.n<50)return;const a=perf_.t/perf_.n;perf_.t=perf_.n=0;if(perf_.skip){perf_.skip--;return}
  if(perf_.prev){if(a>perf_.prev*.93){quality=perf_.was;perf_.lock=true;return}perf_.prev=0}
  if(a>.0225&&eye.near>.3&&tier<2){setTier(tier+1);perf_.skip=1;return}
  if(a>.0225&&quality>.55){perf_.was=quality;perf_.prev=a;quality=Math.max(.5,quality*.82)}}
function frame(dt){
  if(S.raising&&spot){const h=swell(spot,dt,G_.carve&&W.chapter>6?-1:1),al=h-Math.max(W.sea,-.05);if(!G_.carve){if(al>.05)addVent(spot);if(al>.116&&W.chapter>2)flag('peak')}
    if(Math.random()<dt*30){const n=toWorld(spot);puff(SMOKE,V.mul(cone(n,.07),radius()*(1.01+Math.max(h,W.sea))),V.mul(n,.06),1.3,.05,[.6,.5,.42,.22])}}
  if(mode==='press'&&!S.raising&&performance.now()-pressT>170&&moved<11){S.raising=true;G_.idle=-6}
  stepHold(dt);step(dt);
  const l=G_.look;if(l&&touch.size&&l.till)G_.look=null;else if(l){if(l.till&&(l.till-=dt)<0)G_.look=null;if(l.d){const n=toWorld(l.d);l.yaw=Math.atan2(n[0],n[2]);l.pitch=clamp(Math.asin(clamp(n[1],-1,1)),-1.2,1.2)}const k=ease(l.d?1.5:.55,dt);let a=(l.yaw-cam.yaw)%TAU;if(a>PI)a-=TAU;if(a<-PI)a+=TAU;cam.yaw+=a*k;cam.pitch+=(l.pitch-cam.pitch)*k;G_.user+=(l.zoom-G_.user)*k}
  if(G_.mode==='title'){G_.user=G_.sky?1.2:1;cam.yaw+=dt*.045;cam.pitch+=(.22-cam.pitch)*ease(.6,dt)}
  cam.sy+=((G_.mode==='title'?(G_.sky?.1:.02):G_.mode==='name'?.42:UI.card?(CW>CH?.12:.26):G_.mode==='scene'?.02:.055)-cam.sy)*ease(1.6,dt);
  cam.distT=fitDist()*lerp(.74,1,smooth(M0,1,W.mass));stepCues(dt);cam.zoom+=(G_.user*(eye.on?1:G_.tz)-cam.zoom)*ease(6,dt);stepEye(dt);aimCam(dt);stepSling(dt);
  fade+=((G_.fade??1)-fade)*ease(6,dt);
  if(G_.mode==='play'&&!G_.seq&&W.chapter<7){if(W.chapter===3){const ok=W.temp>MILD[0]&&W.temp<MILD[1]&&W.inner===0&&W.iceFrac<.45;G_.mild=clamp(G_.mild+(ok?dt:-dt*2),0,3)}
    if(W.chapter===6){if((G_.fireT-=dt)<0)fireScene()}else if(CH_[W.chapter].p()>=.995&&!S.raising&&!pull.on)finishStage()}
  const now=performance.now();if(G_.msg&&now>G_.msg){G_.msg=0;show('say',false)}else if(!G_.msg&&!$('say').classList.contains('off'))show('say',false);if(G_.toast&&now>G_.toast){G_.toast=0;show('toast',false)}
  {const v=G_.mode==='play'?(eye.on?1:smooth(.92,.6,cam.zoom/G_.tz)).toFixed(2):'0';if(hud.veil!==v){hud.veil=v;$('veil').style.opacity=v}}
  if(G_.mode==='play')drawHud();stepUI(dt);stepHint(dt);stepSound();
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
window.worldling={dbg,headAt,gems,hold,closeCard,openTown,openPerson,omen,startCrime,crimeAt,judge,openCrime,goJudge,help,HELP,OMENS,CRIMES,thriving,party,gather,rebuild,navOf,solids,gapTo,traffic,folkAt,pickUp,putDown,sentence,setTier,PR,strain,breaking,suspects,sayOf,clueOf,CLUES,JOBS,TONGUE,rudeName,raiseTown,settleFolk,drawCrime,PRAY,heir,wild(){HAPPEN.star.go(alive()[0])},moment(k){const c=people()[0],h=townsOf(c)[0],m=MOMENTS[k].make(c,h);if(!m)return"";W.ask={k,...m,civ:c.id};hook.ask(W.ask);return m.title},touchTowns(){townsChanged=1;for(const h of W.hearths)h.map=1},get G(){return G},lit,eye,UI,FK,hook,flyTo,rise,invoke,pray,tell,openAsk,openPerson,openTown,loc,alive,people,newPeople,newTown,ageUp,startWar,showpiece,readyWorld,adopt,shatter,writeSave,townsOf,civOf,byId,visitLine,setTab,enterLive(){enter(7,true)},step,stepUI,habit,get launching(){return launching},get W(){return W},F,cam,frame,G_,bodies,P,launch,predict,enter,store,S,stop(){cancelAnimationFrame(raf)},perf_,near,cellOf,localT,moons,get quality(){return quality},set quality(v){quality=v},tapAt,toScreen,toWorld,held,setTool,begin,get ripples(){return ripples},fitDist,redo(){G.first=1}};
}
</script>
</body>
</html>
