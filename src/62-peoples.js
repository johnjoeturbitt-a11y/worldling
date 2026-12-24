/* ---------- peoples: who they are, how they live, what they think of you ---------- */
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const angle=(a,b)=>Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1));
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const ERAS=['Stone Age','Bronze Age','Iron Age','Medieval Age','Renaissance','Industrial Age','Modern Age','Future Age'];
const ERACAP=[42,75,120,190,290,520,900,1500];          /* how many people one good town can feed */
const ERATIME=[60,88,100,112,112,120,112,110];         /* seconds of quiet learning, for a people with three healthy towns */
const HUES=[[.8,.12,.07],[.03,.36,.47],[.84,.5,.06],[.36,.13,.55],[.15,.43,.1]],HUECSS=['#f47c66','#57c9dc','#f4c254','#bd97ee','#8fd273'];
/* the land decides a people's temper */
const TEMPER={
  sailor:{is:'sailors',note:'They live by the water. Quick to trade, slow to anger.',war:-.012,spread:1.2,learn:1,resist:{wave:.35}},
  builder:{is:'builders',note:'They live among hills and build in stone. Earthquakes trouble them less.',war:0,spread:.85,learn:1.08,resist:{quake:.35}},
  dreamer:{is:'dreamers',note:'They live under trees. They look up a great deal and believe easily.',war:-.006,spread:.9,learn:1.12,resist:{},love:.12},
  rider:{is:'riders',note:'They live on open ground. They spread fast and fight easily.',war:.016,spread:1.45,learn:.95,resist:{storm:.2}},
  hardy:{is:'a hardy people',note:'They live in the cold. Slow to grow and hard to kill.',war:.002,spread:.8,learn:.95,resist:{cold:.6,plague:.2}}};
const TONGUE={
  sailor:[['Mar','Ola','Ise','Tal','Una','Ner','Lio','Sam'],['una','eki','ori','ami','ela','oa'],['Tia','Mali','Oro','Keo','Lani','Noa','Suri','Ama','Ilo','Reva','Kai','Mose','Nalu','Iona','Pelu','Marit','Tavi','Osei','Lua','Kelo','Anai','Miro','Sela','Teo']],
  builder:[['Kor','Dur','Bar','Gan','Tor','Hal','Bol'],['dun','gar','rek','mund','ak','ost'],['Bram','Dagna','Orin','Hild','Tove','Garr','Runa','Brok','Edda','Karn','Sten','Marta','Ivar','Greta','Olaf','Sunna','Hakon','Berit','Ragna','Egil','Solva','Torben','Ylva','Halla']],
  dreamer:[['Sil','Eli','Wen','Aro','Lue','Fae','Iri'],['wen','ith','ora','iel','una','ae'],['Elin','Orla','Sia','Tamsin','Rowan','Ifa','Lir','Nessa','Eno','Wyn','Ailo','Mira','Linnea','Corin','Briar','Isolde','Fenn','Ash','Maren','Oisin','Tansy','Elowen','Sorrel','Perrin']],
  rider:[['Kesh','Zar','Tem','Ush','Rak','Ash','Quor'],['ar','im','ut','ai','en','ek'],['Temu','Zara','Batu','Yesui','Arik','Sana','Oguz','Khula','Dari','Emre','Altan','Nara','Timur','Aliya','Bora','Saran','Kaya','Tarek','Ilan','Naran','Osman','Leyla','Baya','Tolui']],
  hardy:[['Skar','Hjo','Vin','Ulf','Bre','Nor','Fro'],['ra','ney','dal','vik','und','a'],['Sig','Freya','Ulla','Knut','Yrsa','Olm','Signe','Tor','Inga','Leif','Aud','Bera','Astrid','Gunnar','Sigrid','Rolf','Helga','Arne','Liv','Eskil','Thora','Bjarne','Gro','Solveig']]};
const godSyl=['Um','Ora','Hesh','Ila','Tuu','Vael','Oth','Emi','Rha','Sol','Aum','Kii'];
const EPITHET={rain:'the Rain-Giver',heal:'the Gentle',inspire:'the Whisperer',shelter:'the Shield',sign:'the Lamp',star:'the Stone-Thrower',wave:'the Drowner',quake:'the World-Shaker',storm:'the Loud One',bolt:'the Sudden',lava:'the Fire Below',plague:'the Pale One',cold:'the Winter-Bringer',seed:'the Green Hand',moon:'the Moon-Hanger'};
/* what each disaster is called, and what living through it teaches */
const WOE={
  quake:{n:'earthquake',hit:'An earthquake struck',big:'The Great Shaking',learn:'deep footings',then:'They build low now, on deep footings.'},
  wave:{n:'great wave',hit:'A great wave struck',big:'The Drowning',learn:'sea walls',then:'They raise sea walls and sleep uphill.'},
  storm:{n:'storm',hit:'A storm tore through',big:'The Long Storm',learn:'storm cellars',then:'They dig storm cellars.'},
  bolt:{n:'lightning',hit:'Lightning struck',big:'The Burning Sky',learn:'lightning rods',then:'They stand tall poles by their doors.'},
  fire:{n:'fire',hit:'Fire swept through',big:'The Great Fire',learn:'fire breaks',then:'They cut fire breaks round the town.'},
  lava:{n:'eruption',hit:'An eruption buried part of',big:'The Mountain’s Anger',learn:'mountain-watching',then:'They keep watch on the mountain, and farm its black soil.'},
  star:{n:'falling star',hit:'A falling star hit',big:'The Star That Fell',learn:'sky-watching',then:'They post sky-watchers.'},
  plague:{n:'plague',big:'The Pale Year',learn:'healers',then:'They train healers.'},
  cold:{n:'cold',big:'The White Hunger',learn:'deep winter stores',then:'They lay in stores for winter.'},
  heat:{n:'heat',big:'The Burning Years',learn:'deep wells',then:'They dig deep wells.'},
  hunger:{n:'famine',big:'The Hungry Years',learn:'granaries',then:'They keep granaries full.'},
  war:{n:'war',hit:'War came to',big:'The War',learn:'walls',then:'They build walls.'}};
const civOf=h=>W.civs[h.civ],alive=()=>W.hearths.filter(h=>!h.dead),townsOf=c=>W.hearths.filter(h=>!h.dead&&h.civ===c.id),people=()=>W.civs.filter(c=>!c.dead);
const byId=id=>W.hearths.find(h=>h.id===id);
const leader=()=>people().sort((a,b)=>b.era+b.know-a.era-a.know)[0];
const godName=c=>{const t=topDeed(c);return c.god+(t?', '+EPITHET[t]:'')};
const topDeed=c=>{let b='',s=.9;for(const k in c.deeds)if(EPITHET[k]&&c.deeds[k]>s){s=c.deeds[k];b=k}return b};
const relKey=(a,b)=>a<b?a+'-'+b:b+'-'+a,rel=(a,b)=>W.rel[relKey(a.id,b.id)]??0,addRel=(a,b,x)=>{const k=relKey(a.id,b.id);W.rel[k]=clamp((W.rel[k]??0)+x,-1,1)};
const atWar=(a,b)=>W.wars.some(w=>w.a===a.id&&w.b===b.id||w.a===b.id&&w.b===a.id),warsOf=c=>W.wars.filter(w=>w.a===c.id||w.b===c.id);
/* how well one town is doing, 0 to 1: food, faces, love, and nothing broken */
const thriving=h=>{if(h.dead)return 0;const c=civOf(h);let bad=0,n=0;for(const b of h.b)if(b.e>=0){n++;if(b.x)bad++}return clamp(.1+.42*h.food+.3*clamp(h.pop/(ERACAP[c.era]*.75))+.34*c.love-(h.sick>0?.4:0)-(h.dry>0?.12:0)-(h.siege?.3:0)-(n?bad/n*.7:0)-(h.worn||0)*.4-Math.max(0,(h.vice||0)-.4)*.5)};
function mood(c){const l=c.love,f=c.fear;
  if(c.unbowed)return['Unbowed','They’ve turned their backs on you. No prayers rise from here.'];
  if(l>.66&&f>.45)return['In awe','They love you, and they’re afraid of you.'];
  if(l>.66)return['Devoted','They sing to you at dusk.'];
  if(f>.5&&l<.4)return['Afraid','They keep their heads down and their doors shut.'];
  if(l>.4)return['Faithful','They leave you bread and ask for little.'];
  if(l>.24)return['Doubting','Some of them wonder if anyone is up there.'];
  return['Bitter','They remember what you did.']}

/* ---------- where people can live ---------- */
function habit(d,c,far){ /* 0 to 1: warm enough, green enough, above the sea */
  const i=cellOf(...d),al=F.H[i]-W.sea;if(W.sea<-.5||al<(far?.0012:.0025)||al>(far?.09:.055))return 0;const T=localT(i)+(c?.temper==='hardy'?9:0);
  let g=0,sh=0,n=0;const X=V.any(d),Y=V.cross(d,X);for(let k=0;k<8;k++){const a=k/8*TAU,q=V.norm(V.add(d,V.add(V.mul(X,Math.cos(a)*.07),V.mul(Y,Math.sin(a)*.07)))),j=cellOf(...q);n++;if(F.H[j]<W.sea)sh++;else g+=F.life[j]}
  g/=Math.max(1,n-sh);if(sh>5&&!far)return 0;return smooth(-9,4,T)*smooth(44,30,T)*Math.min(1,.18+.75*g+.09*Math.min(3,sh))}
const roomFor=(d,gap=.3)=>!W.hearths.some(h=>V.dot(h.d,d)>Math.cos(h.dead?.15:gap));
function findHome(from,rad,c,gap=.3,min=.42){let best=null,bs=min;for(let i=0;i<150;i++){
    const d=from?V.norm(V.add(from,V.mul([rnd(-1,1),rnd(-1,1),rnd(-1,1)],rad*1.1))):V.norm([rnd(-1,1),rnd(-1,1),rnd(-1,1)]);
    if(!roomFor(d,gap))continue;const q=habit(d,c);if(q<=.3)continue;const s=q+rnd(.2)-(from?angle(from,d)*.35:0);if(s>bs){bs=s;best=d}}return best}
function temperOf(d){const i=cellOf(...d);let sea=0,hill=0,wood=0;near2(d,.24,(j)=>{if(F.H[j]<W.sea)sea++;else{hill=Math.max(hill,F.H[j]-W.sea)}wood+=F.life[j]});
  if(localT(i)<5)return'hardy';if(sea>near2.n*.42)return'sailor';if(hill>.042)return'builder';if(F.life[i]>.72&&F.moist[i]>.5)return'dreamer';return'rider'}
/* like near(), but only looks */
function near2(d,rad,fn){const c=Math.cos(rad);near2.n=0;for(let i=0;i<NC;i++)if(dirs[i*3]*d[0]+dirs[i*3+1]*d[1]+dirs[i*3+2]*d[2]>c){near2.n++;fn(i)}}

/* ---------- the shape of a town ---------- */
const PLOTS=26,WALL=.0948,RINGR=.0912;
/* four streets run out from the square, bending a little, each town its own way. Houses stand along them, facing in. */
const streetAt=(h,k,r)=>h.sa+k*PI/2+h.bend*(r-.02)*9;
const streetGap=(h,x,y)=>{const r=Math.hypot(x,y);let g=9;for(let k=0;k<4;k++){const a=streetAt(h,k,r),c=x*Math.cos(a)+y*Math.sin(a);if(c>0)g=Math.min(g,Math.abs(-x*Math.sin(a)+y*Math.cos(a)))}return g};
function layTown(h){
  const r=rng(h.seed),X=V.any(h.d),Y=V.cross(h.d,X);h.X=X;h.Y=Y;h.at=(x,y)=>V.norm(V.add(h.d,V.add(V.mul(X,x),V.mul(Y,y))));
  const ok=(x,y,lo=.003)=>{const i=cellOf(...h.at(x,y)),al=F.H[i]-Math.max(W.sea,-1);if(al<lo||al>.07)return false;return Math.max(Math.abs(F.H[nb[i*4]]-F.H[nb[i*4+1]]),Math.abs(F.H[nb[i*4+2]]-F.H[nb[i*4+3]]))<.03},land=(x,y)=>{for(const[a,b]of[[.012,0],[-.012,0],[0,.012],[0,-.012]])if(F.H[cellOf(...h.at(x+a,y+b))]<W.sea+.002)return false;return true};
  h.plots=[];h.sa=r()*TAU;h.bend=(r()-.5)*1.3;
  const free=(x,y,g=.0213)=>ok(x,y,.004)&&land(x,y)&&!h.plots.some(p=>Math.hypot(p.x-x,p.y-y)<(p.big?.0335:g)),add=(x,y,a,big=0)=>h.plots.push({x,y,a,s:r(),big});
  /* the landmark stands in one corner of the square */
  for(let i=0;i<8&&!h.plots.length;i++){const a=h.sa+PI/4+(i%4)*PI/2,q=i<4?.0475:.053,x=Math.cos(a)*q,y=Math.sin(a)*q;if(ok(x,y))add(x,y,a+PI,1)}
  for(const q of[.0355,.0573,.0785])for(let k=0;k<4;k++)for(const s of[1,-1]){const z=q+(r()-.5)*.0016,a=streetAt(h,k,z),o=s*(.0152+r()*.0012),x=Math.cos(a)*z-Math.sin(a)*o,y=Math.sin(a)*z+Math.cos(a)*o;if(Math.hypot(x,y)<.0835&&free(x,y))add(x,y,a+h.bend*z*9-s*PI/2+(r()-.5)*.16)}
  for(let i=0;i<260&&h.plots.length<PLOTS;i++){const q=r()*TAU,z=.034+.0465*Math.sqrt(r()),x=Math.cos(q)*z,y=Math.sin(q)*z;if(streetGap(h,x,y)>.0148&&free(x,y))add(x,y,q+PI+(r()-.5)*.5)}
  /* towns grow outward from the square */
  h.plots.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)-(a.big?1:0)*.02+(b.big?1:0)*.02);if(h.plots[0]&&!h.plots.some(p=>p.big))h.plots[0].big=1;
  h.solid=null;
  /* a saved town keeps every house and field exactly where it stood */
  if(h.pl)h.plots=h.pl.map(([x,y,a,s,big])=>({x,y,a,s,big}));
  h.fields=h.fl?h.fl.map(([x,y,a,w,l,s])=>({x,y,a,w,l,s})):[];if(!h.fl)for(let i=0;i<60&&h.fields.length<7;i++){const q=r()*TAU,rad=.1155+r()*.009,x=Math.cos(q)*rad,y=Math.sin(q)*rad;if(ok(x,y,.002)&&streetGap(h,x,y)>.013&&!h.fields.some(p=>Math.hypot(p.x-x,p.y-y)<.036))h.fields.push({x,y,a:q+(r()-.5)*.24,w:.012+r()*.0045,l:.0115+r()*.005,s:r()})}
  /* the nearest water's edge, for boats, fishing and the fear of waves */
  h.shore=null;let bd=.17;for(let k=0;k<28;k++){const a=k/28*TAU;for(let q=.03;q<bd;q+=.006){const i=cellOf(...h.at(Math.cos(a)*q,Math.sin(a)*q));if(F.H[i]<W.sea-.0005){bd=q;h.shore={x:Math.cos(a)*(q-.006),y:Math.sin(a)*(q-.006),a};break}}}
  if(!h.b||h.b.length!==h.plots.length){const o=h.b;h.b=h.plots.map((_,i)=>o?.[i]??{e:-1,r:0,x:0})}
  h.pl=h.fl=undefined;h.woods=null;h.map=1}
function newTown(d,c,o={}){
  if(W.hearths.length>=MAXH){const k=W.hearths.findIndex(h=>h.dead);if(k<0)return null;W.hearths.splice(k,1)}
  const h={id:W.nextId++,d,seed:Math.random()*1e6|0,age:.02,civ:c.id,name:townName(c),pop:13,food:.8,sick:0,safe:0,shield:0,fire:0,dead:0,born:W.year,log:[],graves:0,next:rnd(30,50),build:0,...o};
  levelTown(h);layTown(h);const n=o.grown?Math.min(h.plots.length,10+c.era):4;for(let i=0;i<n;i++)if(h.b[i])h.b[i]={e:c.era,r:o.grown?1:.02+.01*i,x:0};W.hearths.push(h);townsChanged=1;return h}
let townsChanged=1;
function townName(c){const T=TONGUE[c.temper];for(let i=0;i<30;i++){const n=cap1((pick(T[0])+pick(['wen','ford','mor','eth','is','on','ara','el','by','ow','en','um'])).toLowerCase());if(!W.hearths.some(h=>h.name===n))return n}return'Newhome'}
function newPeople(d,o={}){
  let id=W.civs.length;const t=o.temper||temperOf(d),T=TONGUE[t],used=people().map(c=>c.hue);let hue=0;while(used.includes(hue)&&hue<4)hue++;
  let name='';for(let i=0;i<30&&(!name||W.civs.some(c=>c.name===name));i++)name=pick(T[0])+pick(T[1]);
  const c={id,name,temper:t,hue,era:0,know:0,love:.5+(TEMPER[t].love||0),fear:.08,god:pick(godSyl),learn:{},deeds:{},born:W.year,dead:0,unbowed:0,last:W.year,need:0,made:[],...o};
  W.civs.push(c);const h=newTown(d,c,{pop:o.pop||13,cap:1,grown:o.grown});if(!h){W.civs.pop();return null}hook.people?.(c,h);return c}

/* ---------- the story so far ---------- */
function tell(text,k='',c=null){W.chron.push({y:Math.round(W.year),t:text,k,h:c?c.hue:-1});if(W.chron.length>220)W.chron.splice(20,1);hook.tell?.(text,k,c)}

/* ---------- learning, and what each age is waiting for ---------- */
const reach=(c,rad,f)=>townsOf(c).some(h=>{let ok=false;near2(h.d,rad,i=>{if(!ok&&f(i))ok=true});return ok});
/* every age turns on something you can give them. Without it they get there alone, but slowly. */
const NEED=[
  {k:'ore',met:c=>c.gift?.star||reach(c,.4,i=>F.H[i]-W.sea>.034),ask:c=>`The ${c.name} dream of stones that melt. They have no hills to dig. Raise one near ${townsOf(c)[0].name}.`,tool:'land'},
  {k:'iron',met:c=>c.gift?.star||c.gift?.iron,ask:c=>`The ${c.name} want metal from the sky. Land a rock near ${townsOf(c)[0].name}, not on it.`,tool:'rock'},
  {k:'towns',met:c=>townsOf(c).length>2,ask:c=>`The ${c.name} need three towns to become a kingdom. Set a Sign on open land and they’ll follow it.`,tool:'sign'},
  {k:'meet',met:c=>c.gift?.met||people().length<2||people().some(o=>o!==c&&rel(c,o)>.05)||moons().length>1||W.rings.length>0,ask:c=>`The ${c.name} are ready for new ideas. Set a Sign over one of their towns, or hang them a second moon.`,tool:'sign'},
  {k:'coal',met:c=>W.green>.45,ask:c=>`The ${c.name} need fuel, and the forests are thin. Green the land again.`,tool:'seed'},
  {k:'air',met:c=>W.temp<21.5,ask:c=>`Smoke is warming the world past what the ${c.name} can bear. Move it a little farther from the sun.`,tool:'sun'},
  {k:'peace',met:c=>!warsOf(c).length,ask:c=>`The ${c.name} can’t look outward while they’re at war. Set a Sign on one of the warring towns.`,tool:'sign'},
  {k:'ark',met:()=>true,ask:()=>''}];
const ARRIVE=['','They’ve learned to melt the hills. Copper pots, copper knives, the first beer.','The forges are lit. Roads run between the towns, and so do soldiers.','Bells, windmills, and towers built to be nearer to you.','They paint what they see and measure what they can’t.','Steam, soot and railways. The nights are never dark again.','Glass towers, engines, voices through the air.','They’ve stopped burning things. They look at the stars and make plans.'];
const MAKES=[['the needle','the raft','the flute','the drum'],['writing','the plough','the wheel','the loom'],['the arch','the road','the map','glass'],['the clock','the compass','spectacles','the mill'],['the telescope','the printing press','the pendulum','oil paint'],['the steam engine','the telegraph','the bicycle','the vaccine'],['the computer','the solar panel','the radio dish','the jet'],['the star drive','the weather-song','the sleeping ship','the mind garden']];
function ageUp(c){
  c.era++;c.know=0;c.need=0;c.asked=0;c.metY=-9;tell(`The ${c.name} enter the ${ERAS[c.era]}.`,'age',c);
  for(const h of townsOf(c))stir(h,'cheer',14);hook.age?.(c)}

/* what a town is feeling, acted out by the people in it */
function stir(h,k,t,from){if(h.mood&&h.mood.t>0&&MOODS[h.mood.k]>MOODS[k])return;h.mood={k,t,from:from||null,t0:t}}
const MOODS={cheer:1,look:1,pray:2,dance:1,mourn:3,fight:5,flee:6};

const BELIEF0=20;
/* one step for every people and town. dt is their time, which runs slower the closer you lean in */
const CIV={k:0};
function stepPeoples(dt){
  if(!W.civs.length||W.sea<-.5)return;W.year+=dt*.25;
  for(const h of W.hearths){if(h.age<1){h.age=Math.min(1,h.age+dt*.7);townsChanged=1}if(h.mood&&(h.mood.t-=dt)<=0)h.mood=null;if(h.dead)continue;stepTown(h,dt)}
  /* the slower sums run about four times a second */
  if((CIV.k+=dt)<.25)return;const t=CIV.k;CIV.k=0;const all=people();
  for(const c of all){
    const ts=townsOf(c);if(!ts.length){c.dead=W.year;tell(`The ${c.name} are gone. Only their stones are left.`,'end',c);hook.gone?.(c);continue}
    const pop=ts.reduce((a,h)=>a+h.pop,0),war=warsOf(c).length,food=ts.reduce((a,h)=>a+h.food,0)/ts.length,N=NEED[c.era],met=c.era>6||(W.year-(c.metY??-9)>.45?(c.metY=W.year,c.metV=!!N.met(c)):c.metV);
    c.pop=pop;c.waiting=!met;
    let f=(.55+.15*Math.min(3,ts.length))*lerp(.5,1.1,food)*TEMPER[c.temper].learn*(war?.85:1)*(c.spark>0?1.8:1)*(met?1:c.know>.75?.5:1);
    /* a people learns fastest when it's loved and its towns aren't worn out. Left alone, it slows to a crawl. */
    c.care=clamp(.1+.95*c.love+.42*(1-ts.reduce((a,h)=>a+(h.worn||0),0)/ts.length),.25,1.04);f*=c.care*c.care;
    if(all.some(o=>o!==c&&o.era>c.era&&rel(c,o)>.05))f*=1.5;if(c.spark>0)c.spark-=t;
    if(c.era<7){c.know+=t/ERATIME[c.era]*f;if(c.know>=1)ageUp(c)}
    else if(!W.ark||W.ark.civ===c.id){W.ark=W.ark||{civ:c.id,k:0};if(W.ark.k<1){const was=W.ark.k;W.ark.k=Math.min(1,was+t/150*f*(war?.3:1)*(c.love>.36?1:.45));c.know=W.ark.k;if(was<.5&&W.ark.k>=.5)tell(`The ark stands half built over ${(ts.find(h=>h.cap)||ts[0]).name}.`,'idea',c)}}
    /* love settles toward a middle while you're around, and lower the longer they go without a sign of you; fear fades */
    const base=.5+(TEMPER[c.temper].love||0)-.34*smooth(14,60,W.year-(c.last??0));c.love=clamp(c.love+(base-c.love)*t*.0022,0,1);c.fear=clamp(c.fear-t*.0045,0,1);
    if(!c.unbowed&&c.love<.13&&c.era>0){c.unbowed=W.year;tell(`The ${c.name} have renounced you. They call themselves the Unbowed.`,'dark',c);for(const h of ts)stir(h,'cheer',8);townsChanged=1;hook.unbowed?.(c)}
    if(c.unbowed&&c.love>.34){c.unbowed=0;tell(`The ${c.name} have forgiven you.`,'good',c);townsChanged=1;flag('forgive')}
    /* belief: what love gives you to spend. A little comes by itself, enough to answer one call. The rest you gather. */
    if(!c.unbowed&&W.belief<BELIEF0)W.belief=Math.min(BELIEF0,W.belief+t*(.12+.05*Math.min(4,ts.length))*lerp(.3,1.6,c.love)*(1+c.era*.05));
    if(c.era===5||c.era===6)W.soot=Math.min(9,(W.soot||0)+t*.0052*ts.length*(c.era===5?1:.55)*(c.clean?.35:1))}
  if(W.soot)W.soot=Math.max(0,W.soot-t*.008*(1+W.green));
  /* neighbours */
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.dead||b.dead)continue;let g=9;for(const x of townsOf(a))for(const y of townsOf(b))g=Math.min(g,angle(x.d,y.d));
    const meet=g<.6+.35*Math.max(a.era,b.era);if(!meet)continue;const k=relKey(a.id,b.id);if(W.rel[k]===undefined){W.rel[k]=rnd(-.15,.25);a.last=b.last=W.year;tell(`The ${a.name} and the ${b.name} meet for the first time.`,'',a);continue}
    const wt=TEMPER[a.temper].war+TEMPER[b.temper].war,crowd=smooth(.62,.3,g)*.006,faith=(a.unbowed?1:0)!==(b.unbowed?1:0)?.006:0;
    if(atWar(a,b))continue;addRel(a,b,t*(.0024*(W.rel[k]>.4?0:1)-wt*.6-crowd-faith)*(wt+crowd+faith>.0024?.55:.9));
    if(W.rel[k]<-.58&&W.year-(W.truce[k]||-99)>14&&a.era+b.era>0&&Math.random()<t*.05)startWar(a,b)}
  stepWars(t);stepTrade(t)}

function stepTown(h,dt){
  const c=civOf(h),e=c.era;
  if((h.tick=(h.tick??Math.random())+dt)>.5){const t=h.tick;h.tick=0;const i=cellOf(...h.d),al=F.H[i]-W.sea,T=localT(i)+(c.temper==='hardy'?9:0);
    h.hab=habit(h.d,c,1);const want=clamp(h.hab*1.15-(h.dry>0?.55:0)-(h.sick>0?.2:0)+(c.learn.hunger?.08:0));h.food+=(want-h.food)*ease(h.dry>0?.05:.07,t);if(h.dry>0)h.dry-=t;
    const worn=h.worn||0,room=ERACAP[e]*lerp(.35,1.1,h.hab)*(h.cap?1.35:1)*(1-.55*worn)*lerp(.5,1,smooth(.05,.42,c.love));if(worn>0)h.worn=Math.max(0,worn-t*.0017*lerp(.1,1.6,c.love));
    if(h.food>.32)h.pop+=h.pop*t*.036*(h.food-.2)*(1-.75*worn)*(1-h.pop/room);else{let l=h.pop*t*.02*(1-h.food/.32);if(h.pop<8&&(h.hab>.05||W.hearths.length<2&&W.year<45))l=0;h.pop-=l;h.starve=(h.starve||0)+l;if(h.starve>h.pop*.18){h.starve=0;lesson(c,T<2?'cold':T>32?'heat':'hunger',h);stir(h,'mourn',7)}}
    h.low=al<.0022;if(al<.0012)h.pop-=h.pop*t*.018+.05*t;
    h.cold=T<1;h.hot=T>31;
    if(h.sick>0){h.sick+=t;const k=.03*(1-.7*(c.learn.plague||0))*(e>5?.5:1),l=h.pop*t*k;h.pop-=l;h.sickLost=(h.sickLost||0)+l;
      if(Math.random()<t*.05)for(const o of alive())if(o!==h&&!o.sick&&!(o.safe>0)&&angle(o.d,h.d)<.7&&Math.random()<.45){o.sick=.1;tell(`The plague has reached ${o.name}.`,'dark',civOf(o));break}
      if(h.sick>30-12*(c.learn.plague||0))cure(h,false)}
    {const v=VICE(h),to=clamp(.1+(h.food<.35?.3:0)+(c.love<.32?.25:0)+(h.siege?.15:0));h.vice=clamp(v+(to-v)*t*.006)}if(h.jail&&(h.jail.t-=t)<0)freeJail(h);
    if(h.safe>0)h.safe-=t;if(h.pop<5){if(h.low){h.last='wave';fall(h,'wave',`${h.name} is gone. The sea has it now.`)}else fall(h,h.food<.32?'hunger':h.last||'hunger')}}
  if(h.shield>0&&(h.shield-=dt)<=0){h.shield=0;hook.shieldGone?.(h)}h.hit=Math.max(0,(h.hit||0)-dt*2);
  /* building, one house at a time: new ones first, then the old made new */
  let busy=false;for(const b of h.b)if(b.r<1&&b.e>=0&&!b.x){b.r=Math.min(1,b.r+dt*.3);busy=true}
  if(busy)townsChanged=1;
  if((h.build-=dt)<0&&!(h.mood?.k==='flee')&&!(h.sick>0)){h.build=rnd(.9,1.8);const want=clamp(Math.round(4+22*Math.pow(h.pop/ERACAP[e],.7)),3,h.b.length);let n=0;for(const b of h.b)if(b.e>=0&&!b.x)n++;
    const bad=h.b.findIndex(b=>b.x);
    /* left to themselves they mend one house at a time, slowly, and build nothing new until it's done */
    if(bad>=0){if(h.pop>10&&Math.random()<.17*(1-.6*(h.worn||0))){h.b[bad]={e,r:.02,x:0};h.work=bad;townsChanged=1}}
    else if(n<want){const k=h.b.findIndex(b=>b.e<0);if(k>=0){h.b[k]={e,r:.02,x:0};h.work=k;townsChanged=1;h.map=1}}
    else{const old=h.b.map((b,i)=>i).filter(i=>h.b[i].e<e-(h.plots[i].s>.86?2:0)&&h.b[i].e>=0);if(old.length&&Math.random()<.75){const k=pick(old);h.b[k]={e,r:.02,x:0};h.work=k;townsChanged=1;h.map=1}}}
  /* sending people out */
  if((h.next-=dt*TEMPER[c.temper].spread)<0){h.next=rnd(26,44);const mine=townsOf(c).length;
    if(h.pop>ERACAP[e]*.42&&mine<Math.min(5,2+Math.floor((e+1)/1.5))&&alive().length<13&&!warsOf(c).length&&!(h.worn>.4)&&(c.love>.25||Math.random()<.25)){const d=findHome(h.d,.5+.08*e,c);if(d)sendSettlers(h,d)}}
  if(h.fire>0){h.fire-=dt}}
function sendSettlers(h,d,by){const c=civOf(h);h.pop=Math.max(8,h.pop-9);W.movers.push({k:'settlers',from:h.d,to:d,t:0,T:Math.max(6,angle(h.d,d)/.045),civ:c.id,era:c.era,n:7,s:Math.random(),by:by?1:0})}
function cure(h,you){const c=civOf(h),l=Math.round(h.sickLost||0);h.sick=0;h.sickLost=0;h.safe=80;if(!you){lesson(c,'plague',h);tell(`The plague burned out in ${h.name}. ${l} dead.`,'dark',c)}return l}
/* surviving something teaches it */
function lesson(c,k,h){const was=c.learn[k]||0;c.learn[k]=Math.min(1,was+.42);if(!was&&WOE[k])tell(WOE[k].then.replace(/^They/,'The '+c.name),'learn',c);if(k==='war'||k==='wave')townsChanged=1}

/* ---------- being hurt ---------- */
const calam=[];
/* every disaster is one event, however many towns it touches, so it's remembered as one thing */
function woe(k,d,by='you',life=6){const e={k,d,by,t:0,life,lost:0,towns:{},y:W.year,at:W.time};calam.push(e);return e}
function hurt(h,p,e){
  if(h.dead||p<=.004)return 0;const c=civOf(h),k=e.k;
  if(h.shield>0){h.hit=1;hook.shield?.(h);if(!e.saved){e.saved=h;c.love=clamp(c.love+.14);W.belief=Math.min(100,W.belief+4);if(e.by==='nature'){W.belief=Math.min(100,W.belief+3);setTimeout(()=>{if(!h.dead)party(h,1)},2600)}tell(`The light held over ${h.name}.`,'good',c);flag('shield');soothe(h,.12)}return 0}
  const res=Math.min(.82,(c.learn[k]||0)*.6+(TEMPER[c.temper].resist[k]||0)+(k==='war'&&h.wall?.2:0));p=Math.min(1,p*(1-res));
  if(k==='fire')p=Math.min(p,Math.max(0,.45-(e.towns[h.id]||0)/(h.pop+(e.towns[h.id]||0)))*1.3);   /* a town can burn, but it doesn't burn to nothing */
  /* nature can knock a town flat, but one blow never finishes it. See strain() for what does. */
  if(e.by==='nature'){const u=e.towns[h.id]||0;p=Math.min(p,Math.max(0,.4-u/(h.pop+u))/.78);if(p<=.004)return 0}
  const l=Math.min(e.by==='nature'?Math.max(0,h.pop-9):h.pop,h.pop*p*.78);h.pop-=l;e.lost+=l;e.towns[h.id]=(e.towns[h.id]||0)+l;h.last=k;h.food=Math.max(.1,h.food-p*.25);
  for(let i=0;i<h.b.length;i++)if(h.b[i].e>=0&&!h.b[i].x&&Math.random()<p*(k==='storm'||k==='bolt'||k==='fire'?.4:.85)){h.b[i].x=1;townsChanged=1;hook.fallen?.(h,i,k)}
  if(k!=='bolt'||p>.05)stir(h,'flee',5+p*8,e.d);
  if(e.by==='you'){const s=e['c'+c.id]=e['c'+c.id]||{l:0,f:0},l1=Math.min(p*.42,.27-s.l),f1=Math.min(p*.75,.45-s.f);s.l+=l1;s.f+=f1;c.love=clamp(c.love-l1);c.fear=clamp(c.fear+f1);W.belief=Math.min(100,W.belief+f1*12);   /* one disaster can only cost you so much */
    
    for(const o of people())if(o!==c&&atWar(o,c)&&!e['r'+o.id]){e['r'+o.id]=1;o.love=clamp(o.love+.1);o.last=W.year;tell(`The ${o.name} say you struck ${h.name} for them.`,'',o)}}
  else if(e.by==='nature')c.love=clamp(c.love-p*.1);
  h.graves=Math.min(9,h.graves+Math.ceil(l/14));if(h.pop<5&&e.by!=='nature')fall(h,k);return l}
function fall(h,k,why){
  if(h.dead)return;const c=civOf(h);h.dead=W.year||1;h.pop=0;h.sick=0;h.shield=0;h.ruinT=0;for(const b of h.b)if(b.e>=0)b.x=1;townsChanged=1;h.map=1;
  tell(why||`${h.name} is gone, lost to ${k==='star'?'a falling star':k==='hunger'?'hunger':k==='war'?'war':'the '+(WOE[k]?.n||'dark')}.`,'end',c);hook.fall?.(h,k)}
/* How much one town has been through with nobody's help, from 0 to 1. Time heals it slowly, and so do you.
   Past BREAK the town is marked, on the globe and in its card. If the next blow or the next cry for help goes unanswered too,
   whoever is left packs up and walks to a neighbour. The last town in a world never empties, so a world can struggle but not end. */
const BREAK=.75,breaking=h=>!h.dead&&(h.worn||0)>=BREAK,soothe=(h,x)=>{h.worn=Math.max(0,(h.worn||0)-x)};
function strain(h,x,k){
  if(h.dead||h.shield>0||x<.02)return;if(h.brk>W.year)h.brk=W.year;const was=h.worn||0;h.worn=Math.min(1,was+x*lerp(.35,1,smooth(60,420,W.t7||0)));   /* the first few minutes are gentler */
  if(was>=BREAK){if(W.year-(h.brk??-99)>8)leave(h,k)}else if(h.worn>=BREAK){h.brk=W.year;tell(`${h.name} can’t take much more. If nobody helps, its people will leave.`,'dark',civOf(h));hook.breaking?.(h)}}
function leave(h,k){
  const c=civOf(h),by=(a,b)=>angle(a.d,h.d)-angle(b.d,h.d),o=townsOf(c).filter(z=>z!==h).sort(by)[0]||alive().filter(z=>z!==h).sort(by)[0];if(!o)return;
  const L=W.line,n=h.pop*.6;if(L&&!L.over&&L.town===h.id){for(const p of FK.h===h?FK.l:h.folk||[])p.line=0;lineGo(L,o)}
  if(WOE[k])h.last=k;W.movers.push({k:'settlers',from:h.d,to:o.d,home:o.id,n,t:0,T:Math.max(8,angle(h.d,o.d)/.045),civ:c.id,era:c.era,s:Math.random()});
  fall(h,k,`${h.name} called for help and none came. The last of them have packed up and walked to ${o.name}.`)}
function stepWoes(dt){for(let i=calam.length-1;i>=0;i--){const e=calam[i];if((e.t+=dt)<e.life)continue;calam.splice(i,1);
  const ids=Object.keys(e.towns).sort((a,b)=>e.towns[b]-e.towns[a]);if(!ids.length)continue;const lost=Math.round(e.lost),first=byId(+ids[0]),c=first?civOf(first):null;if(!c)continue;
  const seen=new Set();for(const id of ids){const h=byId(+id);if(!h)continue;h.log.push({y:Math.round(e.y),k:e.k,n:Math.round(e.towns[id]),by:e.by});if(e.by!=='you'){const f=e.towns[id]/(h.pop+e.towns[id]);strain(h,(e.k==='fire'||e.k==='bolt'?.3:e.k==='war'?.5:1)*(.06+f*.9),e.k)}if(h.log.length>14)h.log.shift();if(!h.dead)setTimeout(()=>{if(!h.dead)stir(h,'mourn',12)},2600);const q=civOf(h);if(!seen.has(q)&&!q.dead){seen.add(q);if(e.towns[id]>1)lesson(q,e.k,h)}}
  if(lost>2){tell(`${lost>40?WOE[e.k].big+' struck':WOE[e.k].hit||'Trouble came to'} ${first.name}${ids.length>1?` and ${ids.length-1} other town${ids.length>2?'s':''}`:''}. ${lost} dead.`,'dark',c)}
  hook.after?.(e,first,lost)}}

/* ---------- war, trade and travel ---------- */
function startWar(a,b){W.wars.push({a:a.id,b:b.id,t:0,next:3,won:0});tell(`War between the ${a.name} and the ${b.name}.`,'dark',a);hook.war?.(a,b)}
function endWar(w,why){const a=W.civs[w.a],b=W.civs[w.b],k=relKey(w.a,w.b);W.wars.splice(W.wars.indexOf(w),1);W.truce[k]=W.year;W.rel[k]=why==='you'?.3:-.12;W.movers=W.movers.filter(m=>m.k!=='army'||!(m.civ===w.a||m.civ===w.b));
  if(!a.dead&&!b.dead){tell(why==='you'?`You stood between them, and the ${a.name} and the ${b.name} put down their spears.`:`The ${a.name} and the ${b.name} are too tired to go on. A truce.`,'good',a);for(const c of[a,b])for(const h of townsOf(c))stir(h,'cheer',8)}hook.peace?.(a,b,why)}
function stepWars(t){for(const w of[...W.wars]){const a=W.civs[w.a],b=W.civs[w.b];if(a.dead||b.dead){W.wars.splice(W.wars.indexOf(w),1);continue}
  w.t+=t;if(w.t>95){endWar(w,'tired');continue}if((w.next-=t)>0)continue;w.next=rnd(13,22);const[x,y]=Math.random()<.5?[a,b]:[b,a];let best=null,bd=9;for(const p of townsOf(x))for(const q of townsOf(y)){const g=angle(p.d,q.d);if(g<bd&&p.pop>14){bd=g;best=[p,q]}}
  if(!best)continue;const[p,q]=best,n=p.pop*.34;p.pop-=n*.5;W.movers.push({k:'army',from:p.d,to:q.d,t:0,T:Math.max(6,bd/(.05+.008*x.era)),civ:x.id,era:x.era,n,target:q.id,s:Math.random()});if(q===undefined)continue}}
function battle(m){const h=byId(m.target);if(!h||h.dead||h.civ===m.civ)return;const a=W.civs[m.civ],b=civOf(h);if(!atWar(a,b))return;
  if(h.shield>0){h.hit=1;tell(`An army broke against the light over ${h.name}.`,'good',b);b.love=clamp(b.love+.1);flag('shield');return}
  m.side=V.norm([V.dot(m.from,h.X),V.dot(m.from,h.Y),0]);h.siege={t:9,m};stir(h,'fight',9);hook.battle?.(h)}
function endSiege(h){const m=h.siege.m;h.siege=null;const a=W.civs[m.civ],b=civOf(h);if(h.dead||a.dead||!atWar(a,b))return;const A=m.n*(1+.4*a.era)*rnd(.7,1.35),D=h.pop*.42*(1+.4*b.era)*(1+.6*(b.learn.war||0))*rnd(.7,1.3);
  const e=woe('war',h.d,'them',3);if(A>D){const l=h.pop*.35;h.pop=Math.max(9,h.pop-l);e.lost+=l;e.towns[h.id]=l;for(const q of h.b)if(q.e>=0&&Math.random()<.35)q.x=1;h.civ=a.id;h.cap=0;townsChanged=1;h.map=1;tell(`The ${a.name} have taken ${h.name}.`,'dark',a);if(!townsOf(b).some(x=>x.cap)&&townsOf(b)[0])townsOf(b)[0].cap=1}
  else{const l=h.pop*.12;h.pop-=l;e.lost+=l;e.towns[h.id]=l;tell(`${h.name} held against the ${a.name}.`,'',b)}lesson(b,'war',h)}
let tradeT=4;
function stepTrade(t){
  for(const h of W.hearths)if(h.siege&&(h.siege.t-=t)<=0)endSiege(h);
  if((tradeT-=t)>0||W.movers.filter(m=>m.k==='trade').length>9)return;tradeT=rnd(2.5,5.5);const l=alive();if(l.length<2)return;const a=pick(l),b=pick(l);if(a===b)return;const x=civOf(a),y=civOf(b);if(x!==y&&(rel(x,y)<0||atWar(x,y)||W.rel[relKey(x.id,y.id)]===undefined))return;const g=angle(a.d,b.d);if(g>.7+.3*x.era)return;
  const air=x.era>5&&g>.5&&Math.random()<.6||x.era===5&&Math.random()<.3;W.movers.push({k:'trade',from:a.d,to:b.d,t:0,T:Math.max(5,g/(air?.16:.05+.012*x.era)),civ:x.id,era:x.era,n:3,s:Math.random(),air:air?1:0,to2:b.id});if(x!==y)addRel(x,y,.035)}
function stepMovers(dt){for(let i=W.movers.length-1;i>=0;i--){const m=W.movers[i];m.t+=dt/m.T;if(m.t<1)continue;W.movers.splice(i,1);const c=W.civs[m.civ];if(!c||c.dead)continue;
  if(m.k==='army')battle(m);
  else if(m.home){const h=byId(m.home);if(h&&!h.dead){h.pop+=m.n;stir(h,'look',6)}}
  else if(m.k==='settlers'){if(!roomFor(m.to,.2)||habit(m.to,c)<.12){const h=townsOf(c)[0];if(h)h.pop+=5;continue}const h=newTown(m.to,c);if(h){tell(m.by?`The ${c.name} followed your light and founded ${h.name}.`:`The ${c.name} found ${h.name}.`,'town',c);hook.town?.(h,m.by)}}}}
const moverAt=m=>{const g=angle(m.from,m.to)||1e-4,s=Math.sin(g),e=Math.min(.35,.108/g),t=lerp(e,m.k==='settlers'?1:1-e,clamp(m.t));return V.norm(V.add(V.mul(m.from,Math.sin((1-t)*g)/s),V.mul(m.to,Math.sin(t*g)/s)))};
