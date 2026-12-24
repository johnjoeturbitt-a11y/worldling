/* ---------- crime, and what you do about it ----------
   Every so often somebody does something they shouldn't. Sometimes you catch them red-handed.
   Sometimes there are three suspects and one clue, and it's up to you. */
const LOOT=[['the good flint','the winter furs','the last of the dried fish'],['three jars of barley','the bronze razor','the scribe’s seal'],['the smith’s new ploughshare','a purse of silver','the best goat in town'],['the abbey’s silver cup','the miller’s flour','the bishop’s hat'],['a painting that was still wet','the clockmaker’s best watch','the duke’s spoons'],['a week of mill wages','the station clock','the prize marrow'],['the café’s takings','a very small car','the museum’s smallest statue'],['a jar of someone’s memories','the key to the weather','a sleeping robot']];
/* what each trade leaves behind, and a short name for it. The clue always points at one job in the line-up, and the job is on their card. */
const CLUES={'fire-keeper':['a trail of warm ash to the door','ash'],forager:['pine needles in the empty chest','pine needles'],hunter:['an arrow left on the step','arrow'],'flint-knapper':['sharp flakes of flint under the window','flint'],'cave painter':['a red handprint on the wall','handprint'],fisher:['fish scales on the latch','fish scales'],
  farmer:['barley husks on the doorstep','husks'],potter:['wet clay on the door handle','clay'],'bronze-smith':['a splash of cooled bronze on the step','bronze'],herder:['goat hair on a nail','goat hair'],scribe:['ink spots on the doorstep','ink'],priest:['candle wax all over the floor','candle wax'],
  blacksmith:['a horseshoe nail in the lock','horseshoe nail'],soldier:['a sword-belt buckle in the flower bed','buckle'],mason:['stone dust on the windowsill','stone dust'],shepherd:['tufts of wool on a nail','wool'],
  miller:['a floury handprint on the shelf','flour'],knight:['a scrap of chain mail in the hedge','chain mail'],monk:['candle wax all over the floor','candle wax'],weaver:['a long red thread, all the way down the stairs','red thread'],merchant:['a little brass weight from a market scale','brass weight'],
  painter:['a smear of blue paint on the door','blue paint'],astronomer:['a scrap of star chart on the floor','star chart'],sailor:['a very good knot in the curtain cord','knot'],baker:['a floury handprint on the shelf','flour'],clockmaker:['a tiny cog on the carpet','cog'],'lute player':['a snapped lute string on the floor','lute string'],
  'mill hand':['cotton fluff on the stairs','cotton fluff'],engineer:['a smear of axle grease on the door','grease'],miner:['coal dust on the pillow','coal dust'],'railway guard':['a tin whistle on the mat','whistle'],nurse:['a neatly rolled bandage','bandage'],'newspaper seller':['inky thumbprints on the glass','ink'],docker:['a cargo hook in the yard','hook'],
  teacher:['chalk dust on the door handle','chalk'],doctor:['a prescription nobody could read','prescription'],driver:['tyre tracks across the lawn','tyre tracks'],scientist:['a cracked test tube','test tube'],gardener:['a trail of potting soil','soil'],guitarist:['a guitar pick under the rug','guitar pick'],builder:['brick dust on the windowsill','brick dust'],shopkeeper:['a very long receipt','receipt'],
  'ship-builder':['a heatproof tile from a hull','hull tile'],'star pilot':['a star map, folded wrong','star map'],archivist:['one spotless white glove','glove'],mender:['a tiny screwdriver on the step','screwdriver'],'weather-singer':['a small puddle, indoors','puddle'],cook:['a trail of breadcrumbs','breadcrumbs']};
/* Everybody in the line-up talks about the clue, and guilty or not they draw from the same lines, so what they say proves nothing. # is the clue. */
const SAYS=['#? Could be anyone’s.','I saw the # too. It gave me the shivers.','#? Don’t look at me like that.','Ask whoever left the #. I was asleep.','If I’d done it, I’d have cleaned up the #.','#? I’ve never stolen so much as a turnip.','I noticed the # first. That’s not suspicious, is it?','The #? Somebody’s trying to get me in trouble.','Everyone’s talking about the #. I was out dancing. Badly.','You see everything, don’t you? Then you know about the #.','My mother told me about the #. She thinks it was me too.','#, is it? I cry when I step on a snail.'];
const clueOf=q=>CLUES[q.clue]||CLUES[culprit(q,byId(q.town))?.job]||['muddy footprints by the door','footprints'];
const sayOf=(q,i)=>{const t=SAYS[q.say?.[i]??(q.id*5+i*7)%SAYS.length],w=clueOf(q)[1];return t.replace(/^#/,cap1(w)).replace('#',w)};
const mixed=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const CRIMES={
  thief:{w:()=>3,say:(h,q)=>`A thief is loose in ${h.name}`,do:'Catch them',head:p=>`${p.n} is getting away`,text:(p,q)=>`${p.n} grabbed ${q.loot} and ran. The watch can’t keep up.`,quote:['“You’ll never catch me!”','“It was just lying there!”','“They won’t miss it!”']},
  who:{w:()=>2.4,say:h=>`Who robbed ${h.name}?`,do:'Judge',head:p=>p.n,text:(p,q)=>`Someone took ${q.loot} in the night, and left ${clueOf(q)[0]}.`},
  arson:{w:h=>civOf(h).era>0&&h.pop>22?1.3:0,say:h=>`Someone is burning ${h.name}`,do:'Stop them',head:p=>`${p.n} has a torch`,text:p=>`${p.n} is setting fire to houses, one after another, and won’t say why.`,quote:['“It’s so pretty.”','“Bigger! It has to be bigger!”','“They laughed at my roof.”']},
  vandal:{w:h=>W.idol>=0&&civOf(h).era>0&&!civOf(h).unbowed?1.5:0,say:h=>`Your statue in ${h.name} has a moustache`,do:'Find them',head:p=>`${p.n} drew it`,text:p=>`${p.n} climbed your statue last night and gave you a moustache. The whole square has seen it.`,quote:['“I think it suits you.”','“It was going to be a beard.”','“Everyone’s a critic.”']},
  fake:{w:h=>civOf(h).era>0&&!civOf(h).unbowed?1.4:0,say:h=>`Someone in ${h.name} says they’re you`,do:'Meet them',head:p=>`${p.n}, “god”`,text:(p,q,h)=>`${p.n} is telling ${h.name} that ${pron(p).s}’s ${civOf(h).god}, and selling jars of holy tears. It’s pond water.`,quote:['“Kneel! Half price today!”','“I made the moon, you know.”','“Ah. You’re… you’re actually up there.”']}};
const crimeAt=h=>W.prayers.find(q=>q.k==='crime'&&q.town===h.id&&!q.done);
const folkOfTown=h=>FK.h===h?FK.l:(h.folk=h.folk||[]);
const culprit=(q,h)=>folkOfTown(h).find(p=>p.id===q.guilty);
const suspects=(q,h)=>q.who.map(id=>folkOfTown(h).find(p=>p.id===id)).filter(Boolean);
function startCrime(h,q){
  const c=civOf(h),l=folkOfTown(h),what=q.what||(()=>{const o=Object.keys(CRIMES).map(k=>[k,CRIMES[k].w(h)*(k===W.lastCrime?.2:1)]);let s=o.reduce((a,x)=>a+x[1],0)*Math.random();for(const[k,w]of o)if((s-=w)<=0)return k;return'thief'})();
  q.what=W.lastCrime=what;q.loot=what==='thief'||what==='who'?pick(LOOT[c.era]):'';q.who=[];q.names=[];q.burnt=0;if(what==='arson')q.life=80;
  const add=ok=>{let p=pick(l.filter(z=>{const a=ageOf(z);return a>16&&a<62&&!z.line&&!z.lost&&!z.crook&&!z.sheep&&!z.jail&&!z.hero&&(!ok||ok(z)&&!q.names.includes(z.n))}));if(!p){const j=JOBS[c.era].filter(z=>!ok||ok({job:z[0],at:z[1]}));const w=pick(j.length?j:JOBS[c.era]);p=newPerson(h,{age:rnd(19,48),job:w[0],at:w[1]});if(ok&&q.names.includes(p.n))p.n=pick(TONGUE[c.temper][2].filter(n=>!q.names.includes(n)&&!l.some(z=>z.n===n)).concat(TONGUE[c.temper][2].filter(n=>!q.names.includes(n))).slice(0,6));const a=rnd(TAU);p.x=Math.cos(a)*.03;p.y=Math.sin(a)*.03;l.push(p)}p.crook=q.id;p.met=1;q.who.push(p.id);q.names.push(p.n);return p};
  if(what==='who'){const jobs=JOBS[c.era].map(j=>j[0]),g=add(z=>CLUES[z.job]&&jobs.includes(z.job));q.guilty=g.id;q.clue=g.job;const used=[g.at],w=CLUES[g.job][1];for(let i=0;i<2;i++)used.push(add(z=>jobs.includes(z.job)&&!used.includes(z.at)&&CLUES[z.job]?.[1]!==w).at);mixed(q.who);q.say=mixed(SAYS.map((_,i)=>i)).slice(0,3)}
  else q.guilty=add().id;setRoles(h,q)}
/* who's running, who's chasing, who's standing in line */
function setRoles(h,q=crimeAt(h)){
  if(FK.h!==h)return;for(const p of FK.l){if(!q||!q.who.includes(p.id))p.crook=0;p.stand=0;p.chase=0;p.mask=p.crook&&q.what!=='who'&&q.what!=='fake'?1:0;p.loot=p.crook&&q.what==='thief'?1:0}if(!q)return;
  const L=suspects(q,h);if(!L.length){const i=W.prayers.indexOf(q);if(i>=0)W.prayers.splice(i,1);return}
  for(const p of L){p.in=0;p.ent=0;p.go=0;p.path=null;p.w=0}
  let a=h.sa+PI/4+PI,cx=Math.cos(a),cy=Math.sin(a);   /* a clear side of the square */
  q.look=a=clearLook(h,cx*.0165,cy*.0165,a);const ox=-Math.sin(a),oy=Math.cos(a);a+=PI;
  if(q.what==='who')L.forEach((p,i)=>{const o=(i-1)*.0042;p.dock=freeSpot(h,cx*.0165+ox*o,cy*.0165+oy*o,p);p.faceTo=a});
  else if(q.what==='fake'||q.what==='vandal'){const p=L[0];p.dock=freeSpot(h,cx*.0165,cy*.0165,p);p.faceTo=a}
  else{const w=FK.l.filter(p=>!p.crook&&!p.line&&!p.sheep&&!p.jail&&!p.held&&ageOf(p)>16&&ageOf(p)<60).sort((x,y)=>(y.at==='guard'?1:0)-(x.at==='guard'?1:0)).slice(0,q.what==='thief'?3:2);for(const p of w){p.chase=q.guilty;p.in=0;p.ent=0;p.go=0;p.path=null;p.ch=rnd(.6)}}}
/* what they do each moment. True means they're standing still on purpose. */
function crimeStep(p,h,dt,n){
  const q=crimeAt(h);if(!q){p.crook=0;p.stand=0;p.chase=0;p.mask=0;p.loot=0;return false}if(p.ent)return false;
  if(p.chase){const t=FK.l.find(z=>z.id===p.chase);if(!t)return p.chase=0,false;if((p.ch-=dt)<0){p.ch=rnd(.7,1.1);const l=Math.hypot(t.x-p.x,t.y-p.y);if(l>.0040)goTo(p,t.x,t.y,4,.5,2);else{p.go=0;p.st=4;p.w=.6}}return false}
  if(!p.crook)return false;
  if(q.what==='thief'||q.what==='arson'){if(!p.go){const a=rnd(TAU),r=rnd(.028,.083),s=freeSpot(h,Math.cos(a)*r,Math.sin(a)*r,p);goTo(p,s[0],s[1],q.what==='arson'?2:0,.2,2)}return false}
  if(h.mood?.k==='flee'||!p.dock)return false;
  const l=Math.hypot(p.dock[0]-p.x,p.dock[1]-p.y);if(l>.003){p.stand=0;if(!p.go)goTo(p,p.dock[0],p.dock[1],0,9,l>.009?2:1);return false}
  p.go=0;p.path=null;p.stand=1;p.st=q.what==='fake'?4:0;face(p,p.faceTo,ease(6,dt));return true}
/* arson gets worse while you think about it */
function stepCrime(q,h,dt){if(q.what!=='arson'||q.done)return;if((q.nextFire=(q.nextFire??9)-dt)<0&&q.burnt<4){q.nextFire=13;const l=h.b.map((b,i)=>i).filter(i=>h.b[i].e>=0&&!h.b[i].x&&!h.plots[i].big);if(l.length>3){q.burnt++;const i=pick(l),p=h.plots[i];h.b[i].x=1;h.fire=Math.max(h.fire,7);townsChanged=1;hook.fallen?.(h,i,'fire');sfx.crack2?.();const d=h.at(p.x,p.y);if(FK.h===h){const n=toWorld(d),at=V.mul(n,radius()*(1+surfH(d)+.006));for(let k=0;k<26;k++)puff(EMBER,at,V.mul(cone(n,.8),rnd(.02,.09)),1.2,rnd(.0015,.004),[1,.6,.2,1])}}}}

/* ---------- judgement ---------- */
const VICE=h=>h.vice??(h.vice=.15);
function judge(q,p,how){
  const h=byId(q.town);if(!h||q.done)return'';const c=civOf(h),right=p.id===q.guilty,n=p.n,P=pron(p),g=right?p:culprit(q,h),back=q.what==='fake'?'Every jar was poured out on the road.':q.what==='vandal'?'Your statue has been scrubbed clean.':q.what==='arson'?'The last of the fires is out.':`${h.name} got ${q.loot} back.`;let t='',tone='good';q.done=1;
  for(const z of FK.l)z.chase=0;
  if(how==='strike'){const d=h.at(p.x,p.y);strikeBolt(d,'you',null,1);kill(p,h);c.fear=clamp(c.fear+.07);W.wrath=(W.wrath||0)+1}
  else if(how==='sheep'){p.sheep=1;p.go=0;p.path=null;p.w=rnd(1,2);p.st=0;if(FK.h===h){const d=h.at(p.x,p.y);motes(d,[1.5,1.2,1.9,1],34,.006)}sfx.baa()}
  else if(how==='jail'){h.jail={id:p.id,n,t:70};p.jail=1;p.go=0;p.path=null;townsChanged=1;h.map=1}
  if(right){
    if(how==='forgive'){if(Math.random()<.68){h.vice=Math.max(0,VICE(h)-.16);c.love=clamp(c.love+.07);t=`${n} wept, put it right, and never did it again. ${back}`;flag('mercy')}else{h.vice=Math.min(1,VICE(h)+.14);t=`${n} thanked you, and was at it again by the end of the week.`;tone='dark'}}
    else{h.vice=Math.max(0,VICE(h)-({strike:.36,sheep:.32,jail:.24,fling:.3}[how]||.2));c.love=clamp(c.love+(how==='strike'?.01:.05));
      t=how==='strike'?`One bolt. ${back} Nobody in ${h.name} is stealing anything this year.`:how==='sheep'?`${n} is a sheep now. ${back} The children take turns feeding ${P.o}.`:how==='jail'?`${n} is in the stocks. ${back} Everyone has been saving their old cabbages.`:`${n} flew farther than anyone in ${h.name} ever has. ${back}`;
      if(q.what==='arson'&&how==='strike')t=`One bolt. ${back} ${h.name} can sleep.`;if(q.what==='vandal'||q.what==='fake')t=t.replace(' Nobody in '+h.name+' is stealing anything this year.','')}
    W.just=(W.just||0)+1;if(W.just>4)flag('justice');if(how==='sheep')flag('sheep');if(tone==='good')party(h,0)}
  else{const G2=g?pron(g):{s:'they'};c.love=clamp(c.love-({strike:.13,sheep:.07,jail:.05,fling:.06}[how]||.03));if(how==='strike')c.fear=clamp(c.fear+.12);h.vice=Math.min(1,VICE(h)+.08);tone='dark';
    t=`${n} was innocent. ${g?`It was ${g.n}, the ${g.job}, and now ${G2.s==='they'?'they’re':G2.s+'’s'} gone.`:''}${how==='sheep'?` ${n} is taking it well, for a sheep.`:''}`;if(g){for(const l of[FK.l,h.folk||[]]){const i=l.indexOf(g);if(i>=0)l.splice(i,1)}}}
  tell({strike:`You struck down ${n}, a ${p.job} of ${h.name}`,sheep:`You turned ${n}, a ${p.job} of ${h.name}, into a sheep`,jail:`You put ${n} of ${h.name} in the stocks`,fling:`You threw ${n}, a ${p.job}, across ${h.name}`,forgive:`You forgave ${n}, a ${p.job} of ${h.name}`}[how]+(right?'.':', who had done nothing.'),tone,c);UI.q.pop();
  q.tone=tone;answer(q,right,1);if(right)hook.just?.(h);setRoles(h);save();return t}
/* sheep can be turned back, and the stocks open at the end of the day */
function freeJail(h){const l=folkOfTown(h);for(const p of l)if(p.jail){p.jail=0;p.st=0;p.w=0;p.go=0;p.path=null}h.jail=0;townsChanged=1;h.map=1}
