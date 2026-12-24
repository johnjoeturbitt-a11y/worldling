/* ---------- a god's hands: blessings, which cost belief, and wrath, which is free ---------- */
const POWERS={
  rain:{g:'bless',label:'Rain',cost:10,aim:'Tap where it should rain'},
  heal:{g:'bless',label:'Heal',cost:16,aim:'Tap a town to heal its people'},
  inspire:{g:'bless',label:'Inspire',cost:24,aim:'Tap a town to send it an idea'},
  shelter:{g:'bless',label:'Shelter',cost:18,aim:'Tap a town to shield it from harm'},
  sign:{g:'bless',label:'Sign',cost:8,aim:'Tap open land to call settlers, or a town to be heard'},
  spark:{g:'bless',label:'People',cost:35,aim:'Tap green land to wake a new people'},
  bolt:{g:'wrath',label:'Bolt',wait:.5,aim:'Tap anywhere to strike it'},
  storm:{g:'wrath',label:'Storm',wait:5,aim:'Tap to raise a hurricane'},
  quake:{g:'wrath',label:'Quake',wait:6,aim:'Tap land to break it open'},
  erupt:{g:'wrath',label:'Erupt',wait:6,aim:'Tap land to raise a volcano'},
  wave:{g:'wrath',label:'Wave',wait:6,aim:'Tap the sea to send a great wave'},
  stars:{g:'wrath',label:'Starfall',wait:6,aim:'Tap a target for the falling stars'},
  plague:{g:'wrath',label:'Plague',wait:6,aim:'Tap a town to make it sick'}};
const nearTown=(d,rad=.13,dead)=>{let b=null,g=rad;for(const h of W.hearths){if(h.dead&&!dead)continue;const a=angle(h.d,d);if(a<g){g=a;b=h}}return b};
const lit={p:[0,0,0],k:0},bolts=[],beams=[],domes=[];let shakeB=0;

/* everything you do is seen. Who saw it, and what do they make of it? */
function deed(k,d,o={}){
  const good=POWERS[k]?.g==='bless'||o.good;W.did=W.year;for(const c of people()){let g=9;for(const h of townsOf(c))g=Math.min(g,angle(h.d,d));if(g>(o.rad??.5))continue;
    c.last=W.year;c.deeds[o.as||k]=(c.deeds[o.as||k]||0)+1;if(good)c.love=clamp(c.love+(o.love??.05)*(c.unbowed?1.5:1)*smooth(.6,.05,g));if(o.awe)c.fear=clamp(c.fear+o.awe*smooth(.6,.05,g))}
  hook.deed?.(k,d,o)}

function strikeBolt(d,by,e,one){   /* one: meant for a single person, so the town and the woods are spared */
  const n=toWorld(d),R=radius(),h=Math.max(heightAt(d),W.sea),a=V.mul(n,R*(1+h)),top=V.add(V.mul(n,R*1.05),V.mul(cone(n,.6),.0)),pts=[],t=V.any(n),b=V.cross(n,t);let x=0,y=0;
  for(let i=0;i<=14;i++){const k=i/14;pts.push(V.add(V.mix(top,a,k),V.add(V.mul(t,x*Math.sin(k*PI)),V.mul(b,y*Math.sin(k*PI)))));x+=rnd(-.006,.006);y+=rnd(-.006,.006)}
  bolts.push({pts,t:0,d});if(bolts.length>5)bolts.shift();lit.p=V.mul(n,R*(1+h+.02));lit.k=1;sfx.crack?.(d);
  for(let i=0;i<14;i++)puff(EMBER,a,V.mul(cone(n,1.1),rnd(.05,.2)),1.4,rnd(.003,.007),[1,.8,.5,1]);
  const w=one?null:nearTown(d,.1);if(w){const q=e||woe('bolt',d,by,3);hurt(w,.07,q);w.fire=Math.max(w.fire,2)}
  const c=cellOf(...d);if(!one&&F.life[c]>.35&&F.H[c]>W.sea&&(W.storms.every(s=>!s.rain||angle(s.d,d)>.2))&&Math.random()<(by==='you'&&!e?.85:.12))ignite(d,by);
  knock(d,.02,.06);hook.bolt?.(d,by)}

/* ---------- fire in the woods ---------- */
const burning=new Uint8Array(NC);
function ignite(d,by){const c=cellOf(...d);if(burning[c]||F.H[c]<W.sea||F.life[c]<.15)return false;burning[c]=1;const e=woe('fire',d,by,14);W.fires.push({c,t:0,e});return true}
function stepFires(dt){
  const f=W.fires;if(!f.length)return;for(let i=f.length-1;i>=0;i--){const q=f[i],c=q.c;q.t+=dt;q.e.t=Math.min(q.e.t,q.e.life-2);F.heat[c]=Math.max(F.heat[c],.42*smooth(3.2,1.2,q.t));
    const wet=W.storms.some(s=>s.rain&&s.d[0]*dirs[c*3]+s.d[1]*dirs[c*3+1]+s.d[2]*dirs[c*3+2]>.978);
    if(f.length<240&&!wet&&Math.random()<dt*1.15*smooth(38,18,W.time-q.e.at)){const j=nb[c*4+(Math.random()*4|0)];if(!burning[j]&&F.H[j]>W.sea&&F.life[j]>.3&&Math.random()<.95-F.moist[j]*.62){burning[j]=1;f.push({c:j,t:0,e:q.e})}}
    if(q.t>3.4||wet&&q.t>.5){burning[c]=0;F.life[c]=wet?F.life[c]*.6:.03;f.splice(i,1);continue}
    if(Math.random()<dt*2.2){const d=[dirs[c*3],dirs[c*3+1],dirs[c*3+2]],n=toWorld(d),p=V.mul(n,radius()*(1+Math.max(F.H[c],W.sea)+.004));puff(SMOKE,p,V.mul(cone(n,.5),.035),2.4,rnd(.012,.03),[.28,.25,.24,.34]);puff(EMBER,p,V.mul(cone(n,.5),rnd(.04,.1)),.9,rnd(.003,.007),[1,.6,.2,1]);
      const h=nearTown(d,.085);if(h&&Math.random()<.4){h.fire=3;hurt(h,.028,q.e)}}}}

/* ---------- weather that moves ---------- */
function newStorm(d,by,rain){const s={d,v:V.norm(V.mad(V.cross([0,1,0],d),V.any(d),.4)),t:0,life:rain?16:24,w:0,rain:rain?1:0,by,next:1.2,e:rain?null:woe('storm',d,by,27)};W.storms.push(s);if(W.storms.length>4)W.storms.shift();return s}
function stepStorms(dt){
  for(let i=W.storms.length-1;i>=0;i--){const s=W.storms[i];s.t+=dt;s.w=smooth(0,2.6,s.t)*smooth(s.life,s.life-4,s.t);if(s.t>s.life){W.storms.splice(i,1);continue}
    s.v=V.norm(V.mad(s.v,s.d,-V.dot(s.v,s.d)));s.d=V.norm(V.mad(s.d,s.v,(s.rain?.004:s.sp||.016)*dt));
    if((s.next-=dt)>0)continue;
    if(s.rain){s.next=1;near(s.d,.17,(i2,a)=>{if(F.H[i2]>W.sea){F.moist[i2]=Math.min(1,F.moist[i2]+.2);if(F.fert[i2]>.1)F.life[i2]=Math.min(1,Math.max(F.life[i2],.25)+.12)}});for(const h of alive())if(angle(h.d,s.d)<.2){h.dry=0;h.food=Math.min(1,h.food+.11);h.fire=0}}
    else{s.next=rnd(.45,1.3);const X=V.any(s.d),Y=V.cross(s.d,X),a=rnd(TAU),r=.03+.13*Math.sqrt(rnd()),d=V.norm(V.add(s.d,V.add(V.mul(X,Math.cos(a)*r),V.mul(Y,Math.sin(a)*r))));if(s.t>2)strikeBolt(d,s.by,s.e);
      for(const h of alive()){const g=angle(h.d,s.d);if(g<.21)hurt(h,.055*s.w*smooth(.22,.1,g),s.e)}}}}

/* ---------- the ground opens ---------- */
const quakes=[];
function newQuake(d,by){const e=woe('quake',d,by,7),X=V.any(d),Y=V.cross(d,X),a=rnd(PI),path=[[0,d]];
  for(const s of[1,-1]){let p=d,q=V.norm(V.add(V.mul(X,Math.cos(a)*s),V.mul(Y,Math.sin(a)*s)));for(let i=1;i<9;i++){q=V.norm(V.mad(V.add(q,V.mul(V.cross(p,q),rnd(-.55,.55))),p,0));q=V.norm(V.mad(q,p,-V.dot(p,q)));p=V.norm(V.mad(p,q,.024));path.push([i,p])}}
  path.sort((a,b)=>a[0]-b[0]);quakes.push({e,path,i:0,t:0,d,by});shakeB=1;if(!calm)cam.shake=1;sfx.quake?.();
  if(FK.h&&angle(FK.h.d,d)<.45)stumble();
  for(const h of alive()){const g=angle(h.d,d);if(g<.5)hurt(h,.95*Math.exp(-g*g/.045),e)}
  if(heightAt(d)<W.sea)newWave(d,by,.6)}
function stepQuakes(dt){shakeB=Math.max(0,shakeB-dt*.42);for(let i=quakes.length-1;i>=0;i--){const q=quakes[i];q.t+=dt;if(!calm)cam.shake=Math.max(cam.shake||0,.75*smooth(2.4,0,q.t));let ch=0;
  while(q.i<q.path.length&&q.t>q.path[q.i][0]*.13){const[k,p]=q.path[q.i++],w=1-k/11;ch=1;near(p,.045,(c,a)=>{const j=1+jag(dirs[c*3]*23,dirs[c*3+1]*23,dirs[c*3+2]*23)*.6,x=a/.017*j,v=-.021*w*Math.exp(-x*x*1.7)+.0065*w*Math.exp(-(x-1.7)*(x-1.7)*1.6);F.edit[c]=clamp(F.edit[c]+v,-.085,.15);F.heat[c]=Math.max(F.heat[c],w*.95*Math.exp(-x*x*3));if(x<.9)F.life[c]*=.25});
    const n=toWorld(p),at=V.mul(n,radius()*(1+Math.max(heightAt(p),W.sea)+.004));for(let z=0;z<5;z++){puff(SMOKE,at,V.mul(cone(n,.9),rnd(.03,.12)),2.4,rnd(.02,.05),[.5,.42,.36,.3]);puff(EMBER,at,V.mul(cone(n,.8),rnd(.08,.25)),1.4,rnd(.004,.009),[1,.55,.2,1])}}
  if(ch)compose();if(q.i>=q.path.length&&q.t>3)quakes.splice(i,1)}}

/* ---------- the sea gets up ---------- */
const waves=[];
function newWave(d,by,k=1){const r={d,t:0,a:0,sp:.42,k:3.3*k};ripples.push(r);if(ripples.length>4)ripples.shift();waves.push({r,k,e:woe('wave',d,by,13),hit:new Set()});sfx.wave?.();
  const n=toWorld(d),at=V.mul(n,radius()*(1+W.sea+.004));for(let i=0;i<70*k;i++)puff(DUST,at,V.mul(cone(n,.6),rnd(.1,.45)),3,rnd(.006,.014),[.8,.92,1,.9])}
function stepWaves(dt){for(let i=waves.length-1;i>=0;i--){const w=waves[i],r=w.r,front=r.t*.42;r.a=r.k*Math.exp(-front*.85)*smooth(0,.35,r.t);
  for(const h of alive())if(!w.hit.has(h.id)){const g=angle(h.d,w.r.d);if(front>g-.05){w.hit.add(h.id);if(!h.shore)continue;const al=heightAt(h.d)-W.sea,co=smooth(.17,.04,Math.hypot(h.shore.x,h.shore.y));hurt(h,w.k*1.05*Math.exp(-front*.8)*smooth(.036,.008,al)*lerp(.45,1,co),w.e);sfx.splash(.8);if(!calm)cam.shake=Math.max(cam.shake||0,.5)}}
  if(front>1.5)waves.splice(i,1)}}

/* ---------- stars, mountains and sickness ---------- */
const falls=[];
function starfall(d,by){falls.push({d,n:11,t:0,by,e:woe('star',d,by,8)});sfx.fall?.()}
function stepFalls(dt){for(let i=falls.length-1;i>=0;i--){const f=falls[i];if((f.t-=dt)>0)continue;f.t=rnd(.12,.42);if(f.n--<=0){falls.splice(i,1);continue}
  const X=V.any(f.d),Y=V.cross(f.d,X),a=rnd(TAU),r=.13*Math.sqrt(rnd()),d=V.norm(V.add(f.d,V.add(V.mul(X,Math.cos(a)*r),V.mul(Y,Math.sin(a)*r)))),n=toWorld(d),R=radius(),side=V.norm(V.add(V.mul(V.any(n),.55),n)),p=V.mad(V.mul(n,R*1.01),side,.62+rnd(.2)),b=launch('bit',p,V.mul(side,-1.5));W.stats.thrown--;b.r=rnd(.009,.017);b.star=f.e;b.heat=1.3}}
const rises=[];
function eruption(d,by){rises.push({d,t:0,by,e:woe('lava',d,by,9),done:0});sfx.vent();if(!calm)cam.shake=.8;shakeB=.7}
function stepRises(dt){for(let i=rises.length-1;i>=0;i--){const v=rises[i];v.t+=dt;if(v.t<1.9){swell(v.d,dt*1.35,1);v.hot=(v.hot||0)+dt;const n=toWorld(v.d);if(Math.random()<dt*40)puff(SMOKE,V.mul(cone(n,.05),radius()*(1.01+Math.max(heightAt(v.d),W.sea))),V.mul(n,.1),1.8,.04,[.5,.42,.38,.3])}
  else if(!v.done){v.done=1;const q=addVent(v.d);q.gas=Math.max(q.gas,.3);q.age=0;for(const h of alive()){const g=angle(h.d,v.d);if(g<.36)hurt(h,1.05*Math.exp(-g*g/.021),v.e)}near(v.d,.09,(c,a)=>{F.life[c]*=smooth(.03,.09,a);F.heat[c]=Math.max(F.heat[c],1.1*smooth(.075,.02,a))});
    const n=toWorld(v.d),at=V.mul(n,radius()*(1+Math.max(heightAt(v.d),W.sea)+.01));for(let k=0;k<7;k++){const b=launch('bit',V.mad(at,n,.05),V.mul(cone(n,.75),rnd(.42,.85)));W.stats.thrown--;b.r=rnd(.009,.018);b.heat=1.3;b.star=v.e}burst({p:at,kind:'rock',v:n,bomb:1},n,1.1,0);sfx.boom(1.2);if(!calm)cam.shake=1}
  else if(v.t>30){rises.splice(i,1);for(const h of alive())if(angle(h.d,v.d)<.4){h.food=1;tell(`Ash from the mountain has made the fields of ${h.name} rich.`,'good',civOf(h))}}}}

function stepPowers(dt){stepStorms(dt);stepFires(dt);stepQuakes(dt);stepWaves(dt);stepFalls(dt);stepRises(dt);stepWoes(dt);lit.k*=Math.exp(-dt*9);if(lit.k<.02)lit.k=0;
  for(const b of bolts)b.t+=dt;while(bolts.length&&bolts[0].t>.45)bolts.shift();for(let i=beams.length-1;i>=0;i--)if((beams[i].t+=dt)>beams[i].life)beams.splice(i,1);
  for(const k in W.cool)if(W.cool[k]>0)W.cool[k]-=dt;
  /* sickness hangs in the air; smoke rises from factories and burning roofs */
  for(const h of W.hearths){if(h.dead){if(h.dead&&W.year-h.dead<5&&Math.random()<dt*5)fume(h,[.2,.18,.17,.4],.05);continue}
    if(h.sick>0&&Math.random()<dt*7)fume(h,[.35,.5,.16,.16],.012);if(h.fire>0){if(Math.random()<dt*16)fume(h,[.2,.18,.17,.45],.05);if(Math.random()<dt*18)fume(h,0,.05)}
    const e=civOf(h).era;if((e===5||e===6&&h.id%3===0)&&Math.random()<dt*(eye.near>.4?3.2:1.6)){const i=h.b.findIndex((b,k)=>b.e===5&&!b.x&&h.plots[k].s>.6);if(i>=0){const p=h.plots[i],d=h.at(p.x-.006,p.y),n=toWorld(d);puff(SMOKE,V.mul(n,radius()*(1+Math.max(heightAt(d),W.sea)+.036)),V.mul(cone(n,.3),.016),4,.011,[.22,.2,.2,.42])}}}}
function fume(h,c,up){const a=rnd(TAU),r=.07*Math.sqrt(rnd()),d=h.at(Math.cos(a)*r,Math.sin(a)*r),n=toWorld(d),p=V.mul(n,radius()*(1+Math.max(heightAt(d),W.sea)+.008));if(c)puff(SMOKE,p,V.mul(cone(n,.4),up),2.6,rnd(.012,.024),c);else puff(EMBER,p,V.mul(cone(n,.4),rnd(.03,.09)),1,rnd(.002,.005),[1,.6,.2,1])}

/* ---------- using them ---------- */
const beam=(d,c,life=6,w=.02,h=.75)=>{beams.push({d,c,life,w,h,t:0});if(beams.length>10)beams.shift()};
function motes(d,c,n=40,r=.07){for(let i=0;i<n;i++){const q=V.norm(V.add(d,V.mul([rnd(-1,1),rnd(-1,1),rnd(-1,1)],r))),u=toWorld(q);puff(LAMP,V.mul(u,radius()*(1.002+Math.max(heightAt(q),W.sea))),V.mul(u,rnd(.01,.05)),rnd(2,5),rnd(.004,.01),c)}}
/* returns a reason it can't be done, or nothing */
function invoke(k,d,price){   /* price: what it costs, when it's cheaper than usual */
  const P0=POWERS[k],P=price===undefined?P0:{...P0,cost:price},i=cellOf(...d),land=F.H[i]>W.sea+.001,h=nearTown(d,.14),c=h&&civOf(h);
  if(P.cost&&W.belief<P.cost)return'Not enough belief. Gather the lights over your towns.';if(W.cool[k]>0)return'Not yet';
  switch(k){
    case'rain':newStorm(d,'you',1);sfx.rain?.();deed(k,d,{love:.05,rad:.35});for(const q of alive())if(angle(q.d,d)<.2)stir(q,'dance',9);break;
    case'heal':{if(!h)return'Tap a town';const was=h.sick>0;if(was)cure(h,true);h.safe=60;soothe(h,.3);h.pop=Math.min(h.pop*1.12+2,ERACAP[c.era]*1.3);motes(h.d,[.9,1.7,.7,.9]);sfx.heal?.();stir(h,'pray',7);deed(k,d,{love:was?.2:.07,rad:.3});if(was)tell(`You laid your hand on ${h.name}, and the plague left it.`,'good',c);break}
    case'inspire':{if(!h)return'Tap a town';beam(h.d,[1.6,1.2,.5],5,.016);c.spark=14;const m=pick(MAKES[c.era].filter(x=>!c.made.includes(x)).concat(c.made.length>3?['a better '+pick(['roof','lamp','oven','road'])]:[]))||'a new song';const q=hook.hero?.(h,m);if(!c.made.includes(m))c.made.push(m);if(c.era<7)c.know=Math.min(.995,c.know+.17);tell(`${q||'Someone'} of ${h.name} woke in the night with an idea: ${m}.`,'idea',c);sfx.wonder();stir(h,'cheer',7);deed(k,d,{love:.05,rad:.3});break}
    case'shelter':if(!h)return'Tap a town';h.shield=75;sfx.heal?.();stir(h,'look',6);deed(k,d,{love:.05,rad:.25});break;
    case'sign':{
      if(h){beam(h.d,[1.5,1.3,.8],9,.02);sfx.choir?.();stir(h,'pray',9);const w=warsOf(c);if(w.length){for(const q of w){c.gift={...c.gift,met:1};const o=W.civs[q.a===c.id?q.b:q.a];o.gift={...o.gift,met:1};endWar(q,'you')}deed(k,d,{love:.1,rad:.9});flag('peace');break}
        c.gift={...c.gift,met:1};for(const o of people())if(o!==c&&W.rel[relKey(o.id,c.id)]!==undefined){addRel(o,c,.3)}deed(k,d,{love:.09,rad:.3});break}
      if(!land)return'The light needs land to stand on';let b=null,g=1.3;for(const q of alive()){const a=angle(q.d,d);if(a<g&&q.pop>12&&!civOf(q).unbowed){g=a;b=q}}
      if(!b)return'No one near enough to see it';if(habit(d,civOf(b))<.15)return'Nobody could live here';if(!roomFor(d,.2))return'Too close to another town';if(alive().length>=16)return'The world is full for now';
      beam(d,[1.5,1.3,.8],14,.022);sfx.choir?.();sendSettlers(b,d,1);stir(b,'look',8);deed(k,d,{love:.04,rad:1.3});break}
    case'spark':{if(!land||habit(d,null)<.25)return'They’d need green land and mild weather';if(!roomFor(d,.2))return'Too close to another town';if(people().length>=5)return'Five peoples is all one world can hold';beam(d,[1.8,.9,.4],7,.022);motes(d,[1.8,1,.4,1]);const era=Math.max(0,Math.min(...people().map(q=>q.era),2)-1);const n=newPeople(d,{love:.72,era});if(!n)return'The world is full for now';sfx.hearth(1);tell(`You breathed on the earth, and the ${n.name} stood up.`,'good',n);break}
    case'bolt':strikeBolt(d,'you');deed(k,d,{rad:.25,awe:.05});break;
    case'storm':newStorm(d,'you',0);sfx.thunder?.();deed(k,d);break;
    case'quake':newQuake(d,'you');deed(k,d);break;
    case'erupt':if(!land)return'Raise it on land';eruption(d,'you');deed(k,d,{as:'lava'});break;
    case'wave':if(land)return'Waves start in the sea';newWave(d,'you');deed(k,d,{rad:.9});break;
    case'stars':starfall(d,'you');deed(k,d,{as:'star'});break;
    case'plague':if(!h)return'Tap a town';if(h.shield>0){h.hit=1;return'The light keeps it out'}if(h.safe>0){return'They’ve only just got over it'}h.sick=.1;h.sickBy='you';c.love=clamp(c.love-.16);c.fear=clamp(c.fear+.25);W.belief=Math.min(100,W.belief+4);sfx.ill?.();tell(`Something you did has made ${h.name} sick.`,'dark',c);deed(k,d);break}
  if(P.cost)W.belief-=P.cost;W.cool[k]=P.wait||.4;flagWrath(P);save();return}
function flagWrath(P){if(P.g==='wrath')W.wrath=(W.wrath||0)+1}

/* ---------- rocks, comets and moons land on people too ---------- */
function impactOn(b,E,depth,size){
  if(!W.hearths.length)return;const d=toBody(V.norm(b.p)),big=b.kind==='moon'?1:b.kind==='bit'?.32:1,blown=knock(d,b.kind==='bit'?.035:.09,b.kind==='bit'?.075:.13),rad=size*(b.kind==='moon'?2.4:1.5),e=b.star||(b.kind==='bit'?null:woe('star',d,b.wild?'nature':'you',5));if(!e)return;
  for(const h of alive()){const g=angle(h.d,d);if(g<rad+.05)hurt(h,big*1.1*smooth(rad+.05,rad*.45,g)*(depth>.003?.3:1),e)}
  if(b.kind==='bit')return;if(depth>.003&&E>.5&&b.kind!=='comet'&&!b.shower)newWave(d,b.wild?'nature':'you',b.kind==='moon'?1.4:.45);
  if(!b.wild)deed('star',d,{rad:.55,awe:.1,as:b.kind==='comet'?'rain':'star'});
  if(b.kind==='rock'&&depth<.003)for(const c of people()){let g=9;for(const h of townsOf(c))g=Math.min(g,angle(h.d,d));if(g<.46){const nw=!c.gift?.star;c.gift={...c.gift,star:1,iron:1};c.metY=-9;c.last=W.year;if(nw&&c.era<3){c.love=clamp(c.love+.06);tell(`The ${c.name} dig bright metal out of the fallen star.`,'good',c);flag('metal')}}}}
