/* ---------- the good things ----------
   Towns that are doing well give off small lights. Gather them, and that's your belief. */
const WORDS=[[.82,'Flourishing'],[.6,'Doing well'],[.38,'Getting by'],[.18,'Struggling'],[-1,'In trouble']],wellness=h=>WORDS.find(w=>thriving(h)>=w[0])[1];
function stepThanks(h,dt){const c=civOf(h),j=thriving(h);if(c.unbowed||j<.3||W.t7<20&&!h.thanks){return}if((h.tk=(h.tk??rnd(3,8))-dt*(.35+1.1*j))<0&&(h.thanks||0)<3){h.thanks=(h.thanks||0)+1;h.tk=8.5*Math.max(1,alive().length/3)}
  if(j>.82){if((h.gold=(h.gold||0)+dt)>12&&!h.golden){h.golden=1;party(h,1);flag('golden');tell(`${h.name} is flourishing. People will talk about these years.`,'good',c)}}else if(j<.6){h.gold=0;h.golden=0}}
let streak=0,streakT=0;
/* gather everything a town is holding out to you */
function gather(h,n=1){const k=Math.min(n,h.thanks||0);if(!k)return 0;h.thanks-=k;const c=civOf(h),now=W.time;streak=now-streakT<2.2?streak+1:0;streakT=now;const v=k*(3+Math.round(2*thriving(h))+(streak>3?1:0));W.belief=Math.min(100,W.belief+v);W.stats.lights=(W.stats.lights||0)+k;c.last=W.year;sfx.glint(streak);stir(h,'cheer',3);
  if(!eye.on)motes(h.d,[1.8,1.35,.55,.8],8*k,.05);return v}

/* ---------- fireworks ---------- */
const shows=[];const party=(h,big)=>{stir(h,'cheer',big?16:9);shows.push({h,n:big?12:5,t:.2});if(shows.length>3)shows.shift()};
const FWC=[[2,.9,.5],[1.9,1.6,.6],[.7,1.5,2],[1.9,.7,1.4],[.9,2,.9]];
function stepShows(dt){for(let i=shows.length-1;i>=0;i--){const s=shows[i];if((s.t-=dt)>0)continue;if(s.n--<=0||s.h.dead){shows.splice(i,1);continue}s.t=rnd(.22,.55);const e=eye.on?eye.near:0,a=rnd(TAU),r=lerp(.075,.032,e)*Math.sqrt(rnd()),d=s.h.at(Math.cos(a)*r,Math.sin(a)*r),n=toWorld(d),up=lerp(rnd(.05,.09),rnd(.024,.036),e),at=V.mul(n,radius()*(1+surfH(d)+up)),c=pick(FWC),c2=pick(FWC),sp=lerp(.055,.019,e),N=calm?14:46,z=lerp(.011,.0021,e);
  for(let k=0;k<N;k++){const q=V.norm([rnd(-1,1),rnd(-1,1),rnd(-1,1)]),w=k%3?1:.5;puff(SPARK,at,V.mul(q,sp*w*rnd(.86,1.1)),rnd(1,1.9),z*rnd(.7,1.25),[...(k%3?c:c2),1])}puff(GLOW,at,[0,0,0],.35,lerp(.12,.03,e),[...c,.5]);sfx.pop(e)}}

/* ---------- putting things right ---------- */
function rebuild(h){let n=0;soothe(h,.3);for(const p of W.prayers)if(p.k==='rebuild'&&p.town===h.id)p.you=1;for(const b of h.b)if(b.x){b.x=0;b.e=Math.max(b.e,0);b.r=.02+Math.random()*.12;n++}h.fire=0;h.pop=Math.min(ERACAP[civOf(h).era],h.pop*1.06+3);h.food=Math.max(h.food,.6);townsChanged=1;h.map=1;motes(h.d,[1.7,1.3,.6,.9],60,.08);sfx.build?.();stir(h,'cheer',9);deed('heal',h.d,{love:.06,rad:.15,good:1});return n}
/* lift a town out of the sea without moving a single house */
function raiseTown(h){near(h.d,.13,(i,g)=>{const d=(W.sea+.011-F.H[i])*smooth(.13,.088,g);if(d>0){F.edit[i]+=d;F.H[i]+=d}});levelTown(h);h.pl=h.plots.map(p=>[p.x,p.y,p.a,p.s,p.big]);h.fl=h.fields.map(p=>[p.x,p.y,p.a,p.w,p.l,p.s]);layTown(h);h.low=0;townsChanged=1;
  if(!calm)cam.shake=Math.max(cam.shake||0,.4);sfx.build?.();deed('land',h.d,{love:.06,rad:.15,good:1})}
/* nudge the whole world to where one town would be comfortable */
function nudge(h){const c=cellOf(...h.d),want=clamp(14-(localT(c)-W.temp),9.5,18.5),k=278.5*Math.pow((1-(.3+.08*W.iceFrac))/.7,.25);W.distT=clamp(Math.pow(k/(want+273-9*W.air-W.inner-(W.soot||0)*1.5),2),DN,DF);if(!$('sunbox').hidden)showBand();sfx.heal()}

/* ---------- catastrophes: one big thing at a time, always with a warning ---------- */
const OMENS={
  storm:{w:h=>h.shore||W.cover>.4?2:1.1,life:17,say:h=>`A hurricane is heading for ${h.name}`,title:'A hurricane',go(h,p){},start(h,p){const s=newStorm(V.norm(V.add(h.d,V.mul(V.any(h.d),.52))),'nature');s.v=V.norm(V.sub(h.d,s.d));s.sp=.0205;s.life=37;sfx.thunder()}},
  wave:{w:h=>h.shore?2.4:0,life:16,say:h=>`The sea is drawing back from ${h.name}`,title:'A great wave',start(){},go(h){const a=h.shore?.a??0;newWave(h.at(Math.cos(a)*.5,Math.sin(a)*.5),'nature',1.15)}},
  quake:{w:()=>1.4,life:15,say:h=>`The ground is trembling under ${h.name}`,title:'An earthquake',start(){},tick(h,p,dt){if(Math.random()<dt*.5&&!calm&&eye.on&&eye.near>.3)cam.shake=Math.max(cam.shake||0,.2)},go(h){newQuake(V.norm(V.add(h.d,V.mul(V.any(h.d),rnd(.15,.2)))),'nature')}},
  lava:{w:()=>1.3,life:16,say:h=>`The hill by ${h.name} is smoking`,title:'A volcano',start(h,p){let b=null,s=-9;for(let i=0;i<16;i++){const a=i/16*TAU,d=h.at(Math.cos(a)*.2,Math.sin(a)*.2),q=heightAt(d)-W.sea,v=(q>.002?1:0)+q*8-(alive().some(o=>o!==h&&angle(o.d,d)<.3)?1:0);if(v>s){s=v;b=d}}p.at=b},tick(h,p,dt){if(p.at&&Math.random()<dt*14){const n=toWorld(p.at);puff(SMOKE,V.mul(n,radius()*(1.004+Math.max(heightAt(p.at),W.sea))),V.mul(cone(n,.3),rnd(.03,.07)),2.6,rnd(.02,.045),[.4,.34,.32,.4])}},go(h,p){eruption(p.at||h.d,'nature')}},
  stars:{w:h=>W.year>30?1.9:.8,life:21,say:h=>`Falling stars are heading for ${h.name}`,title:'Falling stars',start(h,p){p.left=5;p.next=0},tick(h,p,dt){if(p.left>0&&(p.next-=dt)<0){p.next=1.7;const b=wildStar(h);b.r*=.52;b.shower=1;if(p.left<5){const a=rnd(TAU),r=rnd(.05,.2);b.aim=h.at(Math.cos(a)*r,Math.sin(a)*r)}p.left--}},go(){}}};
function omen(h,what){if(W.prayers.some(p=>p.k==='omen'))return null;if(!what){const o=Object.keys(OMENS).map(k=>[k,OMENS[k].w(h)*(k===W.dir.lastOmen?.15:1)]);let s=o.reduce((a,x)=>a+x[1],0)*Math.random();for(const[k,w]of o)if((s-=w)<=0){what=k;break}what=what||'quake'}W.dir.lastOmen=what;return pray('omen',h,{what,life:OMENS[what].life})}
/* how many people there are now, and a party when there are a lot more */
const MILES=[40,80,150,300,500,800,1200,2000,3000,5000];
function stepMiles(){const n=alive().reduce((a,h)=>a+h.pop,0),k=W.mile||0;if(k<MILES.length&&n>=MILES[k]){let j=k;while(j<MILES.length&&n>=MILES[j])j++;W.mile=j;hook.mile?.(MILES[j-1])}}
