/* ---------- the living age, on screen ---------- */
const $=id=>document.getElementById(id);
const show=(e,on)=>{(typeof e==='string'?$(e):e).classList.toggle('off',!on)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SETS={world:['rock','comet','land','sun','moon','seed'],bless:['rain','heal','inspire','shelter','sign','spark'],wrath:['bolt','storm','quake','erupt','wave','stars','plague']};
const PIP='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0c.5 3.600 2.400 5.500 6 6-3.600.5-5.500 2.400-6 6-.5-3.600-2.400-5.500-6-6 3.600-.5 5.500-2.400 6-6z" fill="currentColor"/></svg>';
const UI={tab:'world',speed:1,card:null,think:0,q:[],calls:'',bel:-1,tags:[],bubs:[],bubT:1,open:0};
const people1=n=>Math.round(n).toLocaleString('en-GB'),inPlay=()=>G_.mode==='play'&&W.chapter>6;

/* ---------- tools in three sets ---------- */
function setTab(t,quiet){if(UI.tab!==t||!$('tools').childElementCount){UI.tab=t;drawTools()}for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===t);if(!quiet)setTool('')}
function drawTabs(){const on=W.chapter>6;$('row').hidden=!on;if(!on)return;$('tabs').hidden=!W.open;for(const b of $('tabs').children){const k=b.dataset.t;b.hidden=k==='bless'&&!(W.open&1)||k==='wrath'&&!(W.open&2);b.setAttribute('aria-pressed',k===UI.tab)}}
function drawBelief(){const b=Math.floor(W.belief);if(b!==UI.bel){UI.bel=b;$('bel').textContent=b}
  if(UI.tab!=='world'&&W.chapter>6)for(const e of $('tools').children){const P=POWERS[e.dataset.t],no=P.cost?W.belief<P.cost:W.cool[e.dataset.t]>0;if(e.no!==no){e.no=no;e.classList.toggle('poor',no)}}}
$('speed').onclick=()=>{sfx.tick();setSpeed(UI.speed===1?3:1)};
function setSpeed(s){UI.speed=s;$('speed').textContent=s+'×';$('speed').setAttribute('aria-label',s===1?'Speed up time':'Slow time down');$('speed').classList.toggle('hot',s>1)}
$('updown').onclick=()=>{sfx.tick();if(eye.on)rise();else visitLine()};
function visitLine(){const L=W.line,h=L&&!L.over&&byId(L.town)||alive().sort((a,b)=>b.pop-a.pop)[0];if(!h)return toast('Nobody lives here yet');setTool('');flyTo(h.d,.062,()=>{const p=FK.l.find(q=>q.line);if(p)openPerson(p)})}
function drawUpDown(){const k=eye.on?'up':'down';if(UI.ud===k)return;UI.ud=k;$('updown').innerHTML=k==='up'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13V3M8 6.500 12 2.800l4 3.700"/><path d="M4 21a8.600 8.600 0 0 1 16 0"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7.500" r="3.700"/><path d="M4.800 20.500a7.300 7.300 0 0 1 14.400 0"/></svg>';$('updown').setAttribute('aria-label',k==='up'?'Rise back to the sky':'Go down to the family you follow')}

/* ---------- what's being asked of you: a line of text to go and look, and a button that just does it ---------- */
const SIGNAT=h=>invoke('sign',h.d),SHIELD=h=>invoke('shelter',h.d,12);
const HELP={rain:['Send rain',10,h=>invoke('rain',h.d)],heal:['Heal them',16,h=>invoke('heal',h.d)],fire:['Send rain',10,h=>invoke('rain',h.d)],cold:['Warm the world',0,h=>nudge(h)],heat:['Cool the world',0,h=>nudge(h)],peace:['Stop the war',8,SIGNAT],smite:['Strike them',0,(h,p)=>{const f=byId(p.foe);return f?invoke('bolt',f.d):0}],child:['Light the way',8,SIGNAT],star:['Shield',12,SHIELD],omen:['Shield',12,SHIELD],voice:['Answer',8,SIGNAT],hunger:['Send rain',10,h=>invoke('rain',h.d)],sea:['Raise the land',8,h=>{W.belief-=8;raiseTown(h)}],rebuild:['Rebuild',8,h=>{W.belief-=8;rebuild(h)}]};
const CALLC={rain:'#7cc4ff',heal:'#a5e26e',fire:'#ff9a4d',cold:'#a7dcff',heat:'#ffb14d',star:'#ff6a55',omen:'#ff6a55',crime:'#ff8fb0',smite:'#ff7a6b',child:'#ffdf8a',rebuild:'#ffd08a',hunger:'#e8c26a',sea:'#6fd0e0'};
const TICK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.6 6.6 12 13 4.6"/></svg>';
function drawCalls(){
  const k=inPlay()&&UI.card!=='crime'&&UI.card!=='told'?(W.ask&&UI.card!=='ask'?'a'+W.ask.k:'')+W.prayers.map(p=>p.id+(p.safe?'s':'')).join():'';const el=$('calls');
  if(UI.calls!==k){UI.calls=k;const had=new Set([...el.children].map(e=>e.key));el.textContent='';
    const add=(key,t,c,look,act)=>{const d=document.createElement('div'),b=document.createElement('button'),i=document.createElement('i'),s=document.createElement('span');d.key=key;d.className='call'+(had.has(key)?' old':'');d.style.setProperty('--c',c);s.textContent=t;b.append(i,s);b.className='look';b.onclick=()=>{sfx.tick();look()};d.append(b);if(act)d.append(act);el.append(d);return d};
    const go=(t,cost,fn,cls)=>{const b=document.createElement('button');b.className='do '+(cls||'');b.append(t);if(cost){const e=document.createElement('em');e.innerHTML=PIP;e.append(cost);b.append(e);b.cost=cost}b.onclick=fn;return b};
    if(k){if(W.ask&&UI.card!=='ask')add('a'+W.ask.k,W.ask.title,'#ffc868',()=>openAsk(),go('Decide',0,()=>{sfx.tick();openAsk()}));
      for(const p of W.prayers){const h=byId(p.town);if(!h)continue;let act;if(p.k==='crime')act=go(CRIMES[p.what].do||'Judge',0,()=>{sfx.tick();goJudge(p)});else if(p.safe){act=document.createElement('b');act.className='safe';act.innerHTML=TICK;act.append('Shielded')}else{const H=HELP[p.k];act=go(H[0],H[1],()=>help(p),p.k==='omen'||p.k==='star'?'hot':'')}
        p.el=add(p.id,PRAY[p.k].say(h,p),CALLC[p.k]||'#ffe2ac',()=>heed(p),act);p.lk=-1}}}
  const poor=Math.floor(W.belief);if(UI.poor!==poor){UI.poor=poor;for(const b of el.querySelectorAll('.do'))b.classList.toggle('poor',b.cost>W.belief)}
  for(const p of W.prayers)if(p.el){const l=Math.ceil((1-p.t/p.life)*60)/60;if(p.lk!==l){p.lk=l;p.el.style.setProperty('--k',l)}}}
/* the one-tap answer */
function help(p){const h=byId(p.town),H=HELP[p.k];if(!h||!H)return;if(H[1]>W.belief){sfx.no();$('gems').classList.remove('hey');void $('gems').offsetWidth;$('gems').classList.add('hey');return toast(`That takes ${H[1]} belief. Tap the lights over your towns to gather more.`,4200)}
  const no=H[2](h,p);if(typeof no==='string'){sfx.no();return toast(no)}UI.poor=-1;const at=p.k==='smite'&&byId(p.foe)||h;
  if(!eye.on)G_.look={d:at.d,zoom:G_.user,till:2.6};else if(FK.h!==at||eye.near<.2)flyTo(at.d,clamp(G_.user,.1,.2));save()}
/* go to where the trouble is */
function heed(p){const h=byId(p.town);if(!h)return;const P=PRAY[p.k];closeCard();if(p.k==='crime')return goJudge(p);setTool('');
  if(p.k==='star'||p.k==='omen'&&p.what==='stars'){rise();G_.look={d:h.d,zoom:1.15,till:3};toast('Tap the falling stars to break them up',4200);return}
  if(P.tool==='sun'){setTool('sun');toast(p.k==='cold'?'Slide the world nearer the sun':'Slide the world farther from the sun');return}
  const at=p.k==='smite'?byId(p.foe)||h:h;flyTo(at.d,p.k==='child'?.13:p.k==='fire'||p.k==='omen'?.2:.12,()=>{if(p.k==='child')toast('Look for a small light among the trees, then tap it',5200)})}

/* ---------- crime: go down, look them in the eye, decide ---------- */
const GLYPH={sheep:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 27v7M18 29v6M25 29v6M30 27v7" stroke="#4a4038" stroke-width="3" stroke-linecap="round"/><path d="M11 28a6 6 0 0 1-2-11 6 6 0 0 1 8-6 7 7 0 0 1 11-1 6 6 0 0 1 7 7 6 6 0 0 1-2 11 7 7 0 0 1-9 2 8 8 0 0 1-13-2z" fill="#f4eee0"/><path d="M33 28a7 7 0 0 1-9 2 8 8 0 0 1-13-2c8 1 17 0 22-9a6 6 0 0 1 0 9z" fill="#cfc5b2"/><path d="M5 17c0-4 3-6 6-6s5 2 5 6-2 8-5 8-6-4-6-8z" fill="#4a4038"/><path d="M4 13c-2 0-3 1-3 3 2 1 4 0 5-1z" fill="#4a4038"/><circle cx="9" cy="17" r="1.300" fill="#fff"/></svg>',
  jail:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 14h4v22H7zM29 14h4v22h-4z" fill="#6b4a30"/><rect x="3" y="12" width="34" height="12" rx="2" fill="#b07c48"/><path d="M3 18h34" stroke="#6b4a30" stroke-width="1.600"/><circle cx="20" cy="18" r="4.600" fill="#3a271a"/><circle cx="10.500" cy="18" r="2.300" fill="#3a271a"/><circle cx="29.500" cy="18" r="2.300" fill="#3a271a"/><circle cx="33" cy="7" r="3" fill="#d8493a"/><path d="M33 4c1-2 2-2 3-2" stroke="#6ea84a" stroke-width="1.600" stroke-linecap="round" fill="none"/></svg>',
  mercy:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 22V11a2.500 2.500 0 0 1 5 0v8-13a2.500 2.500 0 0 1 5 0v12-13a2.500 2.500 0 0 1 5 0v13-10a2.500 2.500 0 0 1 5 0v15l2-3c1.600-2.200 5-.6 3.800 2L30 33c-1.500 3-4 4-7 4h-4C12 37 9 32 9 27z" fill="#f0c79a"/><path d="M30 33c-1.500 3-4 4-7 4h-4c-4 0-6.500-1.600-8-4 6 2 14 1 18-6l5.800-6.500c1 .600 1.300 1.700.8 2.800z" fill="#cf9c6c"/></svg>',
  next:'<svg viewBox="0 0 40 40" fill="none" stroke="#f8f1e4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="13" r="5"/><path d="M4 32a9.500 9.500 0 0 1 18 0"/><path d="M25 20h11M31 14.500 36.500 20 31 25.500"/></svg>'};
const tile=(icon,label,cost,fn)=>{const b=document.createElement('button');b.className='tile';b.innerHTML=icon;const s=document.createElement('span');s.textContent=label;b.append(s);if(cost){const e=document.createElement('em');e.innerHTML=PIP;e.append(cost);b.append(e);if(W.belief<cost)b.disabled=true}b.onclick=fn;return b};
function goJudge(q){const h=byId(q.town);if(!h||q.done)return;setTool('');if(eye.on&&FK.h===h&&eye.near>.6)return openCrime(q);flyTo(h.d,.047,()=>{if(FK.h!==h)settleFolk(h);openCrime(q)})}
function openCrime(q,p){const h=byId(q.town);if(!h||q.done||FK.h!==h)return;const L=suspects(q,h);p=p||(q.what==='who'?L[1]||L[0]:culprit(q,h));if(!p)return;UI.crime=q;UI.who=p;openCard('crime');show('toast',false);G_.toast=0;frameOn(p,q);drawCrime()}
/* close in on somebody, from wherever nothing is in the way */
function frameOn(p,q){const h=FK.h;if(p.jail){dress(h);if(h.jailAt){p.x=h.jailAt[0];p.y=h.jailAt[1];p.h=h.jailAt[2]}}eye.follow=p.id;eye.vx=eye.vy=0;eye.look={u:.0345,a:p.dock&&q?.look!==undefined?q.look:clearLook(h,p.x,p.y,p.jail?p.h+PI:lookAng(h),p.jail?1.5:.35)}}
function drawCrime(){const q=UI.crime,p=UI.who,h=byId(q.town),C=CRIMES[q.what],who=q.what==='who',i=q.who.indexOf(p.id),say2=who?sayOf(q,i):C.quote[q.id%C.quote.length];
  fillCard(C.head(p,h),`${cap1(p.job)}, ${ageOf(p)}${who?`. Suspect ${i+1} of ${q.who.length}`:''}`,C.text(p,q,h),say2.replace(/[“”]/g,''),[tile(ICON.bolt,'Strike down',0,()=>sentence('strike')),tile(GLYPH.sheep,'Make a sheep',6,()=>sentence('sheep',6)),tile(GLYPH.jail,'The stocks',0,()=>sentence('jail')),
    who?tile(GLYPH.next,'Next suspect',0,()=>{sfx.tick();const L=suspects(q,h);openCrime(q,L[(L.indexOf(p)+1)%L.length])}):tile(GLYPH.mercy,'Forgive',0,()=>sentence('forgive'))])}
function sentence(how,cost=0){const q=UI.crime,p=UI.who;if(!q||q.done||!p||W.belief<cost)return;W.belief-=cost;const right=p.id===q.guilty,t=judge(q,p,how);if(how==='strike')eye.follow=0;else frameOn(p);UI.crime=null;
  fillCard(right?how==='forgive'?q.tone==='dark'?'Too kind':'Forgiven':{strike:'Justice',sheep:'Baa',jail:'In the stocks'}[how]:'The wrong one','',t,'',[btn('Go on',()=>closeCard(),{main:1})]);UI.card='told';$('card').dataset.k='told';if(right&&q.tone!=='dark')sfx.done();else sfx.toll()}

/* ---------- cards ---------- */
function openCard(k){UI.card=k;show('card',true);show('deck',false);$('card').dataset.k=k;UI.think=5}
function closeCard(){if(!UI.card)return;UI.crime=null;$('cM').hidden=true;if(UI.card==='ask'&&W.ask)W.ask.seen=1;UI.card=null;UI.who=null;show('card',false);if(G_.mode==='play')show('deck',true)}
const btn=(t,fn,o={})=>{const b=document.createElement('button');b.textContent=t;if(o.cost){const e=document.createElement('em');e.innerHTML=PIP;e.append(o.cost);b.append(e);if(W.belief<o.cost)b.disabled=true}if(o.main)b.className='main';b.onclick=fn;return b};
function fillCard(h,sub,text,quote,acts){$('cH').textContent=h;$('cS').textContent=sub||'';$('cS').hidden=!sub;$('cT').textContent=text||'';$('cT').hidden=!text;$('cQ').textContent=quote?`“${quote}”`:'';$('cQ').hidden=!quote;const a=$('cA');a.textContent='';a.append(...acts);a.hidden=!acts.length;$('cM').hidden=true}
function openAsk(){const a=W.ask;if(!a)return;const h=a.h&&!a.h.dead?a.h:null;setTool('');
  if(h&&!(eye.on&&FK.h===h&&eye.near>.5))flyTo(h.d,.115);openCard('ask');sfx.choir(.7);
  fillCard(a.title,h?`${h.name}, year ${Math.round(W.year)}`:'',a.text,'',a.opts.map(([t,cost,fn],i)=>btn(t,()=>{if(W.ask!==a)return;if(cost){if(W.belief<cost)return;W.belief-=cost}sfx.done();W.ask=null;const r=fn();save();if(!r){UI.card=null;closeCard();show('card',false);if(G_.mode==='play')show('deck',true);return}fillCard(a.title,'',r,'',[btn('Go on',()=>closeCard(),{main:1})]);UI.card='told'},{cost,main:i===0})))}
function openPerson(p){const h=FK.h;if(!h||!p)return;UI.who=p;p.met=1;openCard('person');drawPerson();eye.follow=p.id}
function drawPerson(){const p=UI.who,h=FK.h;if(!p||!h)return closeCard();const c=civOf(h),a=ageOf(p);
  fillCard(p.n,`${p.sheep?'Sheep, once a '+p.job:p.hero&&!p.line?p.job+', dreamer of '+p.hero:a<13?'child':p.job}, ${a}. ${h.name}, ${ERAS[c.era]}`,lifeOf(p,h),thought(p,h),p.sheep?[btn('Turn back',()=>{p.sheep=0;p.w=0;const d=h.at(p.x,p.y);motes(d,[1.5,1.2,1.9,1],30,.006);sfx.heal();speak(p,'I can still taste grass.');closeCard();save()},{main:1})]:p.jail?[btn('Let them go',()=>{freeJail(h);c.love=clamp(c.love+.02);sfx.heal();speak(p,'Thank you. Thank you.');closeCard();save()},{main:1})]:[
    btn('Bless',()=>blessOne(p),{cost:6,main:1}),...(W.open&2?[btn('Strike down',()=>strikeOne(p))]:[]),btn(h.name,()=>openTown(h))])}
function blessOne(p){const h=FK.h;if(!h||W.belief<6)return;W.belief-=6;const c=civOf(h),d=h.at(p.x,p.y);p.blessed=1;p.end+=8;if(p.line){W.line.end=p.end}c.love=clamp(c.love+.035);beam(d,[1.6,1.3,.7],4,.004,.3);motes(d,[1.8,1.4,.6,1],16,.008);p.st=4;p.go=0;p.w=4;sfx.heal();stir(h,'look',5);tell(`A light found ${p.n} of ${h.name}, and nobody else.`,'good',c);UI.think=9;save()}
function strikeOne(p){const h=FK.h;if(!h)return;const c=civOf(h),d=h.at(p.x,p.y);strikeBolt(d,'you',null,1);deed('bolt',d,{rad:.25,awe:.14});c.love=clamp(c.love-.06);const n=p.n,line=p.line;closeCard();eye.follow=0;kill(p,h);tell(`You struck down ${n}, a ${p.job} of ${h.name}.`,'dark',c);if(line){const r=heir('struck');hook.line(n,r,'struck')}save()}
function openTown(h){UI.who=null;eye.follow=0;openCard('town');const c=civOf(h),m=mood(c),L=[];if(h.sick>0)L.push('There is plague here.');if(h.dry>0)L.push('It hasn’t rained in weeks.');if(h.cold)L.push('It’s too cold to farm.');if(h.hot)L.push('It’s too hot to farm.');if(h.siege)L.push('It’s under attack.');if(breaking(h))L.push('They can’t take much more. If the next cry for help goes unanswered, they’ll leave for good.');else if(h.worn>.4)L.push('They’re worn out, and could use a hand.');if(VICE(h)>.5)L.push('Nobody leaves a door unlocked.');else if(VICE(h)<.07)L.push('Hardly anyone locks a door.');
  const k=Object.keys(c.learn);const hist=h.log.slice(-3).reverse().map(e=>`${WOE[e.k].n}, year ${e.y}${e.n?` (${e.n} dead)`:''}`);
  fillCard(h.name,`${wellness(h)}. ${people1(h.pop)} of the ${c.name}`,[...L,m[1],k.length?`Living through trouble has taught them ${words(k.map(x=>WOE[x]?.learn).filter(Boolean).slice(0,4))}.`:'',hist.length?`Remembered here: ${hist.join('; ')}.`:''].filter(Boolean).join(' '),'',[btn('Throw a feast',()=>feast(h),{cost:12,main:1}),btn('Back',()=>closeCard())]);const M=$('cM');M.textContent='';M.hidden=false;for(const[n,v]of[['Food',h.food],['Love',c.unbowed?0:c.love],['Safety',1-VICE(h)],['Hope',1-(h.worn||0)]]){const d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('i');s.textContent=n;b.style.setProperty('--k',clamp(v).toFixed(2));d.append(s,b);M.append(d)}}
function feast(h){if(W.belief<12)return;W.belief-=12;const c=civOf(h);c.love=clamp(c.love+.06);c.last=W.year;h.vice=Math.max(0,VICE(h)-.06);h.thanks=Math.min(3,(h.thanks||0)+1);closeCard();party(h,1);stir(h,'dance',16);sfx.done();tell(`You lit up the sky over ${h.name}, and they danced until morning.`,'good',c);UI.q.pop();save()}
const words=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
for(const b of $('tabs').children)b.onclick=()=>{sfx.tick();setTab(b.dataset.t)};
$('cX').onclick=()=>{sfx.tick();closeCard()};

/* ---------- news ---------- */
const LOUD={dark:3,end:3,line:3,age:0,town:2,good:2,idea:1,learn:1};
hook.tell=(t,k,c)=>{if(G_.mode!=='play'||W.chapter<7)return;const l=LOUD[k]??1;if(!l)return;UI.q.push({t,l,c:c?HUECSS[c.hue]:''});if(UI.q.length>3){let i=0;UI.q.forEach((q,j)=>{if(q.l<UI.q[i].l)i=j});UI.q.splice(i,1)}};
function stepNews(){if(!UI.q.length||G_.toast||G_.msg)return;const n=UI.q.shift();toast(n.t,2400+n.t.length*32,n.c)}
hook.age=c=>{if(!inPlay())return;if(c===leader()||c.era>5){sfx.age();sparkle();say(ERAS[c.era],ARRIVE[c.era],5600);hud.k=null}else toast(`The ${c.name} enter the ${ERAS[c.era]}`,3600,HUECSS[c.hue]);if(people().every(q=>q.era>6)&&c.era===7)flag('allages');save()};
hook.pray=(p,h)=>{if(!inPlay())return;setSpeed(1);if(p.k==='omen'){say(OMENS[p.what].title,p.what==='stars'?'Tap them out of the sky, or shield the town.':p.what==='quake'?`Shield ${h.name} before the ground gives way.`:p.what==='lava'?`Shield ${h.name} before it blows.`:`Shield ${h.name} before it gets there.`,5200);if(!eye.on)G_.look={d:h.d,zoom:Math.min(G_.user,1),till:2.4}}};
hook.mile=n=>{if(!inPlay())return;for(const h of alive())if(!civOf(h).unbowed)h.thanks=3;sfx.age();say(`${people1(n)} people`,`That’s how many now call ${W.name||'this world'} home.`,5000);for(const h of alive().slice(0,3))party(h,1);sparkle();save()};
hook.landed=(p,h,wet)=>{if(!p.flung)return;p.flung=0;const c=civOf(h),q=p.crook&&crimeAt(h);if(wet)flag('fling');if(q){const t=judge(q,p,'fling');UI.q.unshift({t,l:3,c:HUECSS[c.hue]});return}
  const kid=ageOf(p)<13;c.fear=clamp(c.fear+.015);c.love=clamp(c.love+(kid?.01:-.012));speak(p,p.sheep?'Baa!':pick(wet?['It’s freezing!','I can’t swim! Oh. I can.','My good shoes!']:kid?['Again! Again!','I was flying!','Do it again!']:['What was that for?','I saw my own house!','Never again.','I think I left my stomach up there.']))};
/* thrown too hard, or caught by a falling star */
hook.broke=(p,h)=>{const by=p.flung,c=civOf(h),n=p.n;p.flung=0;if(p.line&&!by){p.st=7;p.w=2;return}const q=by&&p.crook&&crimeAt(h);if(q){judge(q,p,'fling');kill(p,h);return}kill(p,h);if(UI.who===p)closeCard();if(by){c.love=clamp(c.love-.05);c.fear=clamp(c.fear+.08);tell(`You threw ${n}, a ${p.job} of ${h.name}, and ${pron(p).s} didn’t get up.`,'dark',c)}if(p.line){const r=heir('struck');hook.line?.(n,r,'struck')}};
hook.prayed=(p,h,yes)=>{p.el=null};
hook.ask=a=>{if(!inPlay())return;setSpeed(1);a.t=0;sfx.choir(.5);if(!W.taughtAsk||a.k==='ark'){W.taughtAsk=1;UI.autoAsk=2.5}};
hook.unbowed=c=>{if(!inPlay())return;flag('unbowed');sfx.ill();say('The Unbowed',`The ${c.name} have turned their backs on you.`,5200)};
hook.gone=c=>{if(inPlay()){sfx.toll();say(`The ${c.name} are gone`,'Only their stones are left.',5200)}};
hook.fall=(h,k)=>{if(!inPlay())return;sfx.toll();if(UI.card)closeCard()};
hook.fallen=(h,i,k)=>{const p=h.plots[i],d=h.at(p.x,p.y),n=toWorld(d),at=V.mul(n,radius()*(1+surfH(d)+.006));for(let q=0;q<(eye.near>.3?7:2);q++)puff(SMOKE,at,V.mul(cone(n,1),rnd(.01,.04)),2.2,rnd(.008,.018),[.5,.45,.4,.34])};
hook.breaking=h=>{if(!inPlay())return;sfx.toll();setSpeed(1);if(!eye.on&&!UI.card)G_.look={d:h.d,zoom:Math.min(G_.user,1),till:2.2}};
hook.war=()=>{if(inPlay()){setSpeed(1);sfx.drum()}};
hook.peace=(a,b,why)=>{if(inPlay()&&why==='you')sfx.done()};
hook.battle=h=>{if(inPlay()){sfx.drum();toast(`An army has reached ${h.name}`,3600,HUECSS[civOf(h).hue])}};
hook.shield=()=>{if(inPlay()&&W.time-(UI.shT||-9)>1){UI.shT=W.time;bell(10,.06);bell(13,.05,.08)}};
hook.shieldGone=()=>{};
hook.after=(e,h,lost)=>{if(!inPlay())return;if(lost>40)sfx.toll();const w=Object.keys(e.towns).map(id=>byId(+id)).filter(q=>q&&!q.dead&&q.b.filter(b=>b.x).length>1).sort((a,b)=>b.b.filter(x=>x.x).length-a.b.filter(x=>x.x).length)[0];if(w)pray('rebuild',w)};
hook.town=(h,by,n)=>{if(!inPlay())return;sfx.hearth(alive().length);hud.k=null};
hook.bolt=(d,by)=>{if(!calm&&eye.near>.4&&angle(d,eye.f)<.2)cam.shake=Math.max(cam.shake||0,.45)};
hook.line=(old,r,why)=>{if(!inPlay())return;if(UI.who&&!r)closeCard();if(!r)return;sfx.toll();const c=civOf(r.t);if(why==='age')toast(`${old} has died, aged ${W.line.past.at(-1).d-W.line.past.at(-1).b}. ${r.p.n} keeps the fire now.`,5200,HUECSS[c.hue]);else toast(`${old} is dead. ${r.p.n}, ${Math.max(1,ageOf(r.p))}, is all that’s left of the family.`,6200,HUECSS[c.hue]);if(W.line.gen>4)flag('line');if(UI.card==='person')closeCard()};
hook.people=()=>{hud.k=null};
hook.shot=(b,h)=>{const at=b.p;burst({p:at,kind:'bit',v:b.v},V.norm(at),1.4,0);const a=V.mul(toWorld(h.d),radius()*(1+surfH(h.d)));bolts.push({pts:Array.from({length:12},(_,i)=>V.mix(a,at,i/11)),t:0,d:h.d});sfx.boom(.7);if(inPlay())toast(`${h.name} shot your rock out of the sky`,3800,HUECSS[civOf(h).hue])};

/* ---------- names over towns, and thoughts over people ---------- */
const pool=(n,cls,l)=>{while(l.length<n){const e=document.createElement('div');e.className=cls+' off';$('tags').append(e);l.push(e)}return l};
function speak(p,t){const B=UI.bubs,b=B.find(q=>q.p===p)||B.find(q=>!q.p)||B[0];if(!b||!FK.h)return;b.p=p;b.hid=FK.h.id;b.t=2.8;b.textContent=t;b.classList.remove('off')}
/* things to tap: lights of thanks, and badges over anyone in trouble */
const GEMN=12,gems=[],BADGE={run:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/><circle cx="12" cy="19.300" r="2.200" fill="currentColor"/></svg>',who:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 8.500a4.500 4.500 0 1 1 6.600 4c-1.400.8-2.100 1.600-2.100 3" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/><circle cx="12" cy="20" r="2" fill="currentColor"/></svg>'};
function initGems(){for(let i=0;i<GEMN;i++){const b=document.createElement('button');b.className='gem off';b.tabIndex=-1;b.innerHTML='<i></i>';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();startSound();b.use?.()});$('gems').append(b);gems.push(b)}}
function drawGems(dt){
  if(!gems.length)initGems();const on=inPlay()&&!pull.on&&$('almanac').classList.contains('off'),h=FK.h,L=[],R=radius(),low=eye.on&&eye.near>.5;
  if(on&&low&&h&&!h.dead){const q=crimeAt(h);if(q&&mode!=='hold')for(const p of FK.l)if(p.crook===q.id&&!p.in){const s=overHead(p,h);if(s[2]>0)L.push({s,k:q.what==='who'?'who':'run',id:'c'+p.id,on:UI.who===p,use(){sfx.tick();openCrime(q,p)}})}
    if(!UI.card){let g=FK.l.filter(p=>p.glad);for(const p of g)if(p.in||p.air||p.grab)p.glad=0;g=g.filter(p=>p.glad);while(g.length>(h.thanks||0))g.pop().glad=0;
      if(g.length<(h.thanks||0)&&(UI.gT=(UI.gT||0)-dt)<0){UI.gT=.5;const o=FK.l.filter(p=>!p.in&&!p.glad&&!p.crook&&!p.sheep&&!p.jail&&!p.air&&!p.held),v=o.filter(p=>{const s=headAt(p,h,1.75);return s[2]>0&&s[0]>30&&s[0]<CW-30&&s[1]>190&&s[1]<CH-190}),p=pick(v.length?v:o);if(p)p.glad=1}
      for(const p of g){const s=overHead(p,h);if(s[2]>0)L.push({s,k:'light',id:'g'+p.id,n:1,use(){const v=gather(h,1);p.glad=0;p.go=0;p.path=null;p.st=4;p.w=1.6;if(v)flyLight(s,v)}})}}}
  else if(on&&!low&&!UI.card)for(const t of alive())if(t.thanks>0){const w=toWorld(t.d);if(V.dot(w,cam.z)<.35)continue;const s=toScreen(V.mul(w,R*(1.02+surfH(t.d))));if(s[2]>0){s[1]-=8;L.push({s,k:'light',id:'t'+t.id,n:t.thanks,use(){const v=gather(t,3);if(v)flyLight(s,v)}})}}
  const top=(UI.hdr?.[1]||60)+4,used=[];let n=0;for(const o of L){if(n>=GEMN)break;const[x,y]=o.s;if(x<14||x>CW-14||y>CH-(low?130:150)||y<(x-26<(UI.hdr?.[0]||0)?top:o.k==='light'?64:104)||used.some(u=>Math.hypot(u[0]-x,u[1]-y)<30))continue;used.push([x,y]);const b=gems[n++];b.use=o.use;
    if(b.k!==o.k){b.k=o.k;b.dataset.k=o.k;b.firstChild.innerHTML=o.k==='light'?PIP:BADGE[o.k];b.setAttribute('aria-label',o.k==='light'?'Gather belief':'Judge them')}if(b.id2!==o.id){b.id2=o.id;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
    b.classList.toggle('on',!!o.on);if(b.n!==o.n){b.n=o.n;b.style.setProperty('--s',o.n>1?1+.16*(o.n-1):1)}b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.classList.remove('off')}
  for(;n<GEMN;n++)if(!gems[n].classList.contains('off')){gems[n].classList.add('off');gems[n].id2=0;gems[n].use=null}}
/* a gathered light flies down to join the rest */
function flyLight(s,v){const e=document.createElement('div'),t=$('bel').getBoundingClientRect(),up=()=>{e.remove();const b=$('bel').parentElement;b.classList.remove('up');void b.offsetWidth;b.classList.add('up')};e.className='fly';e.innerHTML=PIP;e.append('+'+v);$('gems').append(e);if(calm||!e.animate||!t.width){e.style.transform=`translate(${s[0]}px,${s[1]}px)`;setTimeout(up,500);return}
  const x=t.left+t.width/2,y=t.top+t.height/2,a=e.animate([{transform:`translate(${s[0]}px,${s[1]}px) scale(1)`,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:`translate(${s[0]}px,${s[1]-34}px) scale(1.18)`,offset:.32,easing:'cubic-bezier(.6,0,.8,.4)'},{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:.9}],{duration:720});a.onfinish=up;a.oncancel=()=>e.remove()}
/* where the words are, so that names on the globe never sit behind them */
const under=(x,y)=>(UI.solid||[]).some(r=>x>r.left-34&&x<r.right+34&&y>r.top-26&&y<r.bottom+4);
function drawTags(dt){
  if((UI.sdT=(UI.sdT||0)-dt)<0){UI.sdT=.3;UI.solid=[$('goal'),$('toast'),...$('calls').children,$('say').querySelector('h2'),$('say').querySelector('p')].filter(e=>!e.closest('.off')).map(e=>e.getBoundingClientRect()).filter(r=>r.height)}
  const on=inPlay()&&!UI.card&&!pull.on&&$('almanac').classList.contains('off'),R=radius(),T=pool(16,'tag',UI.tags);let n=0;
  if(on&&(!eye.on||eye.near<.55)){const used=[],hs=alive().map(h=>{const w=toWorld(h.d);return{h,w,f:V.dot(w,cam.z)}}).filter(o=>o.f>.3).sort((a,b)=>b.h.pop-a.h.pop);
    for(const{h,w,f}of hs){if(n>=T.length)break;const s=toScreen(V.mul(w,R*(1.01+surfH(h.d)))),y=s[1]+12;if(s[2]<0||y<150||y>CH-150||under(s[0],y)||s[0]<20||s[0]>CW-20||used.some(u=>Math.abs(u[0]-s[0])<82&&Math.abs(u[1]-y)<20))continue;used.push([s[0],y]);const e=T[n++];if(e.h!==h.id||e.civ!==h.civ){e.h=h.id;e.civ=h.civ;e.textContent=h.name;e.style.setProperty('--c',HUECSS[civOf(h).hue])}const j=Math.round(thriving(h)*20)/20;if(e.j!==j){e.j=j;e.style.setProperty('--k',j)}const br=breaking(h);if(e.br!==br){e.br=br;e.classList.toggle('worn',br)}e.style.transform=`translate(${s[0].toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`;e.style.opacity=(smooth(.3,.55,f)*(eye.on?1-eye.near:1)*.92).toFixed(2);e.classList.remove('off')}}
  for(;n<T.length;n++)T[n].classList.add('off');
  const B=pool(CW>700?3:2,'bub',UI.bubs),h=FK.h;UI.bubT-=dt;
  if((UI.hdT=(UI.hdT||0)-dt)<0){UI.hdT=.5;let r=0,y=60;for(const id of['chap','goal','meter','toast','calls']){const q=$(id).getBoundingClientRect();if(q.height&&!$(id).classList.contains('off')&&q.left<CW*.4){y=Math.max(y,q.bottom);r=Math.max(r,q.right)}}UI.hdr=[r,y]}
  const clear=s=>!(CH<500&&G_.msg)&&s[1]-44>(clamp(s[0],110,CW-110)-120<UI.hdr[0]?UI.hdr[1]:56),put=(b,s)=>{b.style.transform=`translate(${clamp(s[0],110,CW-110).toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`};
  for(const b of B){const p=b.p;if(p&&(b.t-=dt)<0||p&&(!h||h.id!==b.hid||p.in&&!p.go||p.glad||!FK.l.includes(p))||!on||eye.near<.6){if(b.p){b.p=null;b.classList.add('off')}continue}
    if(p){const s=headAt(p,h,1.32);if(s[2]<0||s[0]<30||s[0]>CW-30||!clear(s)||s[1]>CH-120){b.p=null;b.classList.add('off');continue}put(b,s)}}
  if(on&&eye.near>.6&&h&&!h.dead&&UI.bubT<0){const b=B.find(q=>!q.p);UI.bubT=.6;if(b){const l=FK.l.filter(p=>!(p.in&&!p.go)&&!B.some(q=>q.p===p)&&!p.held&&!p.crook&&!p.glad&&!p.grab).map(p=>({p,s:headAt(p,h,1.32)})).filter(o=>o.s[2]>0&&o.s[0]>60&&o.s[0]<CW-60&&clear([o.s[0],o.s[1]-30])&&o.s[1]<CH-(CH<500?140:220)&&!B.some(q=>q.p&&Math.abs(headAt(q.p,h,1.32)[1]-o.s[1])<64));
    if(l.length){const{p,s}=pick(l);put(b,s);b.p=p;b.hid=h.id;b.t=rnd(3.2,4.6);let t=thought(p,h);for(let i=0;i<4&&B.some(q=>q!==b&&q.p&&q.textContent===t);i++)t=thought(p,h);b.textContent=t;b.classList.remove('off');UI.bubT=rnd(1.6,3.4)}}}}
/* where a round badge sits: just clear of a hat, at any distance */
const overHead=(p,h)=>{const s=headAt(p,h,1.25);s[1]-=6;return s};
function headAt(p,h,k=1){const d=h.at(p.x,p.y),q=V.mul(toWorld(d),radius()*(1+surfH(d)+PSIZE*k)),s=toScreen(q);if(V.dot(V.sub(cam.e,q),cam.z)<=0)s[2]=-1;return s}

/* ---------- the top line: what this world, or this town, is about ---------- */
function goalNow(){
  const h=eye.on&&eye.near>.35?FK.h:null;
  if(h){const c=civOf(h);if(h.dead)return{t:h.name,g:`Ruins of the ${c.name}. Lost to ${WOE[h.last]?.n||'time'} in year ${Math.round(h.dead)}.`,p:-1,e:c.era};const m=mood(c);
    return{t:h.name,g:h.siege?'Under attack.':h.sick>0?`Plague. ${people1(h.pop)} people still standing.`:`${people1(h.pop)} of the ${c.name}, ${TEMPER[c.temper].is}. ${m[1]}`,p:c.era>6&&W.ark?.civ!==c.id?1:c.know,v:ERAS[c.era],e:c.era}}
  const c=leader();if(!c)return{t:W.name||'Your world',g:'Nobody lives here now. Keep the land green and mild, and someone will come.',p:-1,e:-1};
  let g;if(c.era>6)g=W.ark?.gone?'An ark has left for another star. This world is still yours to tend.':W.ark?`The ${civOf({civ:W.ark.civ}).name} are building an ark, to carry an ember to another star.`:`The ${c.name} have begun to look past the sky.`;
  else if(alive().some(breaking)){const h=alive().filter(breaking).sort((a,b)=>b.worn-a.worn)[0];g=`${h.name} is close to breaking. Heal it, rebuild it or answer its next call, or its people will leave.`}
  else if(c.waiting&&c.know>.12)g=NEED[c.era].ask(c);else g=c.unbowed?`The ${c.name} lead the world now, and they don’t pray.`:c.care<.62?`The ${c.name} feel forgotten, and they’re learning slowly. Answer their calls and gather their lights.`:`The ${c.name} are learning. Next, the ${ERAS[c.era+1]}.`;
  return{t:W.name||'Your world',g,p:c.know,v:ERAS[c.era],e:c.era}}

/* ---------- the almanac ---------- */
let aTab='people';
function drawAlmanac(){
  const live=W.chapter>6;$('aTabs').hidden=!live;const t=live?aTab:'world';for(const b of $('aTabs').children)b.setAttribute('aria-pressed',b.dataset.t===t);
  $('aName').textContent=W.name||'Your world so far';for(const k of['people','story','wonders','world'])$('a-'+k).hidden=live?k!==t:k==='people'||k==='story';
  list($('facts'),facts());
  const el=(n,c,x)=>{const e=document.createElement(n);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  if(live){const P=$('a-people');P.textContent='';
    for(const c of[...people()].sort((a,b)=>b.pop-a.pop)){const ts=townsOf(c),m=mood(c),a=el('article','folkcard');a.style.setProperty('--c',HUECSS[c.hue]);const k=Object.keys(c.learn).filter(x=>WOE[x]);
      a.append(el('h3','',c.name),el('p','sub',`${ERAS[c.era]}. ${people1(ts.reduce((s,h)=>s+h.pop,0))} people in ${ts.length>1?ts.length+' towns':'one town'}. ${m[0]}`),el('p','',`${TEMPER[c.temper].note} They call you ${godName(c)}.${k.length?` They’ve learned ${words(k.map(x=>WOE[x].learn))}.`:''}${warsOf(c).length?' They are at war.':''}`));
      const w=el('div','towns');for(const h of ts){const b=el('button','',h.name);b.onclick=()=>{closeSheets();setTool('');flyTo(h.d,.11)};w.append(b)}a.append(w);P.append(a)}
    const L=W.line;if(L){const a=el('article','folkcard fam');a.append(el('h3','',`The line of ${L.first}`),el('p','',L.over?`${L.n} was the last of them.`:`${L.n} is ${Math.floor(W.year-L.b)}, and lives in ${byId(L.town)?.name||'the wild'}. ${L.gen>1?`Generation ${L.gen}.`:`${L.g?'She':'He'} lit the first fire.`}`));if(L.past.length){a.append(el('p','sub',L.past.slice(-6).map(q=>`${q.n}, ${q.b} to ${q.d}`).join('. ')+'.'))}P.append(a)}
    if(!P.childElementCount)P.append(el('p','','Nobody lives here now.'));
    const S=$('a-story');S.textContent='';for(const e of W.chron.slice(-70).reverse()){const li=el('li');li.append(el('time','','Year '+e.y),el('span','',e.t));if(e.h>=0)li.style.setProperty('--c',HUECSS[e.h]);S.append(li)}}
  const u=$('won');u.textContent='';for(const k in WONDERS){const li=el('li',W.wonders[k]?'got':'');const s=el('span');s.append(el('b','',WONDERS[k][0]),el('span','',WONDERS[k][1]));li.append(el('i'),s);u.append(li)}
  const n=Object.keys(W.wonders).filter(k=>WONDERS[k]).length;$('wonN').textContent=`${n} of ${Object.keys(WONDERS).length} found`;
  $('saved').textContent=store.get('save')?'Saved on this device as you go.':'This browser isn’t letting the game save, so keep the page open.'}
for(const b of $('aTabs').children)b.onclick=()=>{sfx.tick();aTab=b.dataset.t;drawAlmanac();$('almanac').scrollTop=0};

/* ---------- each frame of the living age ---------- */
function stepUI(dt){
  if(UI.card==='ask'&&!W.ask){UI.card=null;closeCard();show('card',false)}
  if(inPlay()){
    W.t7=(W.t7||0)+dt*(UI.card?0:1);
    if(!(W.open&1)&&W.t7>12&&!UI.card){W.open|=1;drawTabs();W.belief=Math.max(W.belief,24);const h=alive()[0];if(h&&pray('rain',h)){W.dir.t=Math.max(W.dir.t,38);say('They’re thirsty',`${h.name} is praying for rain. One tap will do it.`,6200)}}
    const free=!G_.msg&&!G_.toast&&!UI.card&&!eye.fly&&G_.mode==='play';
    if(free&&W.open&1&&!W.taughtLights&&W.t7>24&&gems.some(b=>b.use&&b.k==='light')){W.taughtLights=1;toast('They’re grateful. Tap the small lights to gather belief.',5600)}
    if(free&&!(W.open&2)&&W.t7>62&&!W.prayers.length){W.open|=2;drawTabs();const h=alive().sort((a,b)=>b.pop-a.pop)[0];if(h&&pray('crime',h,{what:'thief'}))say('Stop, thief!','You decide what happens to them.',5600);else say('Wrath','You can also be terrible. It costs nothing, and they won’t forget it.',5600)}
    if(free&&!W.taughtHold&&W.t7>40&&eye.near>.75&&!W.prayers.length&&FK.l.length){W.taughtHold=1;toast('Press and hold someone to pick them up. Flick to throw them.',5600)}
    if(UI.card==='crime'&&(!UI.crime||UI.crime.done||!W.prayers.includes(UI.crime)||!FK.l.includes(UI.who)))closeCard();
    const a=W.ask;if(a){if(UI.autoAsk>0&&!touch.size&&!pull.on&&(UI.autoAsk-=dt)<=0&&!eye.fly){UI.autoAsk=0;openAsk()}else if(UI.card!=='ask'&&a.k!=='ark'&&(a.t=(a.t||0)+dt)>75){W.ask=null;const c=W.civs[a.civ];if(c&&!c.dead){c.love=clamp(c.love-.03);tell(`${a.h?.name||'They'} waited for you to decide, and you never did.`,'dark',c)}}}
    if(UI.card==='person'&&(UI.think-=dt)<0){UI.think=6;if(!UI.who||!FK.l.includes(UI.who))closeCard();else{const h=FK.h;$('cQ').textContent=`“${thought(UI.who,h)}”`}}
    if(W.show>0){W.show-=dt;if(Math.random()<dt*7){const h=FK.h||alive()[0];if(h){const n=toWorld(h.d),t=V.any(n),b=V.cross(n,t),p=V.add(V.mul(n,radius()*rnd(1.14,1.3)),V.add(V.mul(t,rnd(-.4,.4)),V.mul(b,rnd(-.4,.4)))),v=V.add(V.mul(t,rnd(.3,.6)),V.mul(b,rnd(-.2,.2)));for(let i=0;i<9;i++)puff(LAMP,V.mad(p,v,-i*.012),V.mul(v,1),rnd(1.2,2.2),.012*(1-i*.08),[1.6,1.5,1.3,1])}}}
    drawBelief();drawUpDown();stepNews()}
  if(G_.mode==='play')drawCalls();drawTags(dt);drawGems(dt);townSound(dt)}
