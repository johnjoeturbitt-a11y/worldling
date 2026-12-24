/* ---------- the people of one town, up close ----------
   Only the town you're looking at has walking people. Each has a name, a job, a home and a life that ends. */
const FOLKMAX=46,PSIZE=.0048;
const JOBS=[
  [['fire-keeper','fire'],['forager','wood'],['hunter','guard'],['flint-knapper','craft'],['cave painter','craft'],['fisher','shore'],['storyteller','square']],
  [['farmer','field'],['farmer','field'],['potter','craft'],['bronze-smith','craft'],['herder','flock'],['fisher','shore'],['scribe','square'],['priest','shrine']],
  [['farmer','field'],['farmer','field'],['blacksmith','craft'],['soldier','guard'],['mason','build'],['fisher','shore'],['singer','square'],['shepherd','flock']],
  [['farmer','field'],['farmer','field'],['miller','carry'],['knight','guard'],['monk','shrine'],['weaver','craft'],['blacksmith','craft'],['shepherd','flock'],['merchant','stall']],
  [['farmer','field'],['painter','craft'],['astronomer','sky'],['merchant','stall'],['sailor','shore'],['baker','carry'],['clockmaker','craft'],['mason','build'],['lute player','square']],
  [['mill hand','craft'],['engineer','build'],['miner','carry'],['railway guard','guard'],['nurse','square'],['newspaper seller','stall'],['farmer','field'],['docker','shore']],
  [['teacher','square'],['doctor','square'],['driver','carry'],['scientist','sky'],['gardener','field'],['guitarist','square'],['builder','build'],['shopkeeper','stall']],
  [['gardener','field'],['ship-builder','build'],['star pilot','sky'],['archivist','craft'],['mender','carry'],['weather-singer','sky'],['cook','stall'],['dreamer','square']]];
const WHERE={fire:'tending the fire',wood:'gathering in the woods',guard:'keeping watch',craft:'working',shore:'down at the water',square:'in the square',field:'out in the fields',flock:'minding the flock',shrine:'praying',build:'building',carry:'carrying a load',stall:'at the market',sky:'watching the sky',play:'playing',old:'sitting in the sun'};
const pron=p=>p.g?{s:'she',o:'her',p:'her'}:{s:'he',o:'him',p:'his'};
let folkId=1;
function newPerson(h,o={}){const c=civOf(h),T=TONGUE[c.temper][2],j=pick(JOBS[c.era]),age=o.age??rnd(4,62);const has=new Set((FK.h===h?FK.l:h.folk||[]).map(q=>q.n)),free=T.filter(x=>!has.has(x)),n=pick(free.length?free:T);
  return{id:folkId++,n,g:Math.random()<.5?1:0,b:W.year-age,end:rnd(58,84),job:j[0],at:j[1],s:Math.random(),x:rnd(-.05,.05),y:rnd(-.05,.05),h:rnd(TAU),st:0,w:rnd(0,3),gx:0,gy:0,go:0,home:Math.random()*99|0,...o}}
const ageOf=p=>Math.floor(W.year-p.b);
const FK={h:null,l:[],bub:0,flock:[],groups:[]};
/* fill a town with people when you arrive, keeping anyone you've met before */
function settleFolk(h){
  if(FK.h===h)return;leaveFolk();FK.h=h;if(!h)return;h.folk=h.folk||[];const c=civOf(h);
  if(!h.dead){let gone=0;for(const p of h.folk)if(ageOf(p)>p.end&&!p.line&&!p.crook){Object.assign(p,newPerson(h,{age:rnd(4,40),kin:p.n}));gone++}for(const p of h.folk){p.in=0;p.st=0;p.chase=0;p.w=rnd(2);p.path=null;p.go=p.air=p.grab=p.wet=p.ent=0;p.z=0;if(!JOBS[c.era].some(j=>j[0]===p.job)&&!p.hero&&!p.crook){const j=pick(JOBS[c.era]);p.job=j[0];p.at=j[1]}const q=rnd(TAU),r=rnd(.02,.08);p.x=Math.cos(q)*r;p.y=Math.sin(q)*r}}
  else h.folk=[];FK.l=h.folk;fitFolk(h);FK.flock=[];if(!h.dead)for(let i=0;i<7;i++)FK.flock.push({x:0,y:0,h:rnd(TAU),s:Math.random(),w:rnd(4),st:0,k:0});
  if(h.fields[0])for(const f of FK.flock){const q=h.fields[h.fields.length-1];f.x=q.x+rnd(-.014,.014);f.y=q.y+rnd(-.014,.014)}else FK.flock.length=0;
  findWoods(h);if(!h.dead){for(const p of FK.l){const q=freeSpot(h,p.x,p.y,p);if(!p.held){p.x=q[0];p.y=q[1]}}if(nightAt(h))for(const p of FK.l)if(!p.held&&!p.line&&!p.crook&&!p.jail&&!p.sheep&&p.s>.3){const k=homeOf(p,h);if(k>=0){p.in=1;p.din=k;p.w=rnd(4,30)}}setRoles(h)}}
function leaveFolk(){if(FK.h){FK.h.folk=FK.l.filter(p=>p.line||p.met||p.hero).concat(FK.l.filter(p=>!p.line&&!p.met&&!p.hero)).slice(0,FOLKMAX)}FK.h=null;FK.l=[];FK.flock=[]}
const wantFolk=h=>h.dead?0:Math.round(clamp(9+34*Math.pow(h.pop/ERACAP[civOf(h).era],.8),h.pop>8?9:4,FOLKMAX));
function fitFolk(h){const n=wantFolk(h);while(FK.l.length<n)FK.l.push(newPerson(h));if(FK.l.length>n+3){for(let i=FK.l.length-1;i>=0&&FK.l.length>n;i--)if(!FK.l[i].line&&!FK.l[i].met&&!FK.l[i].hero)FK.l.splice(i,1)}}
function findWoods(h){h.woods=[];if(!sites)return;const c=Math.cos(.17);for(let i=0;i<SITES&&h.woods.length<14;i++)if(sites.s[i]>.01){const x=sites.d[i*3],y=sites.d[i*3+1],z=sites.d[i*3+2];if(x*h.d[0]+y*h.d[1]+z*h.d[2]>c){const d=[x,y,z],u=V.dot(d,h.X),v=V.dot(d,h.Y);if(Math.max(Math.abs(u),Math.abs(v))<.128)h.woods.push({x:u,y:v})}}}
const nightAt=h=>V.dot(toWorld(h.d),SUN_DIR)<-.04;
/* where someone goes next, and what they do there: [x, y, pose on arrival, how long] */
function errand(p,h,c){
  if(p.sheep){const f=h.fields[p.id%Math.max(1,h.fields.length)],a=rnd(TAU);return f&&Math.random()<.6?[f.x+rnd(-.012,.012),f.y+rnd(-.012,.012),0,rnd(3,8)]:[Math.cos(a)*rnd(.02,.07),Math.sin(a)*rnd(.02,.07),0,rnd(2,6)]}
  const m=h.mood,night=nightAt(h),kid=ageOf(p)<13,old=ageOf(p)>63,a=rnd(TAU),ring=(r,q=.006)=>[Math.cos(a)*(r+rnd(-q,q)),Math.sin(a)*(r+rnd(-q,q))];
  if(m){if(m.k==='pray')return[...ring(.022,.008),3,rnd(3,6)];if(m.k==='cheer')return[...ring(.026,.012),4,rnd(1.5,3.5)];if(m.k==='dance')return[...ring(.026,.012),10,rnd(3,6)];if(m.k==='look')return[p.x+rnd(-.004,.004),p.y+rnd(-.004,.004),11,rnd(2,4)];
    if(m.k==='mourn'){const g=h.yard||(h.yard=ring(.117));return[g[0]+rnd(-.013,.013),g[1]+rnd(-.013,.013),Math.random()<.5?3:13,rnd(4,7)]}
    if(m.k==='fight'&&!kid&&!old){const e=h.siege?.m?.side||[1,0];return[e[0]*.078+rnd(-.02,.02),e[1]*.078+rnd(-.02,.02),9,rnd(1,2.5)]}}
  if(h.sick>0&&p.s<.35)return[p.x,p.y,7,rnd(4,8)];
  if(night){if(p.line&&!p.met||p.s<.3&&!kid)return[...ring(.0135,.003),p.s<.08?10:5,rnd(5,10)];const k=homeOf(p,h),q=k>=0&&doorOf(h,k);if(q){p.din=k;return[q.o[0],q.o[1],99,rnd(14,34)]}return[...ring(.016,.004),5,rnd(5,9)]}
  if(kid)return[...ring(rnd(.012,.06)),Math.random()<.35?10:0,rnd(.2,1.4)];
  if(old&&Math.random()<.6)return[...ring(.019,.004),5,rnd(5,10)];
  if(Math.random()<.16)return[...ring(.018,.006),Math.random()<.5?0:3,rnd(2,4)];
  switch(p.at){
    case'field':if(h.fields.length){const f=h.fields[p.id%h.fields.length];return[f.x+rnd(-.009,.009),f.y+rnd(-.007,.007),Math.random()<.8?2:0,rnd(3,7)]}
    case'wood':if(h.woods?.length){const t=pick(h.woods);const l=Math.hypot(t.x,t.y)||1;return[t.x-t.x/l*.006,t.y-t.y/l*.006,2,rnd(4,7)]}return[...ring(.09,.01),2,rnd(2,5)];
    case'shore':if(h.shore)return[h.shore.x+rnd(-.008,.008),h.shore.y+rnd(-.008,.008),12,rnd(6,12)];return[...ring(.05,.01),8,.3];
    case'guard':{const q=(p.s*TAU+W.year*.35)%TAU;return[Math.cos(q)*.086,Math.sin(q)*.086,Math.random()<.4?11:0,rnd(.5,2)]}
    case'craft':{const k=homeOf(p,h),q=k>=0&&doorOf(h,k);if(q){const s=p.s<.5?.0034:-.0034;p.faceAt=[q.i[0]-Math.sin(q.a)*s,q.i[1]+Math.cos(q.a)*s];return[q.o[0]-Math.sin(q.a)*s,q.o[1]+Math.cos(q.a)*s,2,rnd(4,9)]}return[...ring(.03),2,3]}
    case'build':{const b=h.plots[h.work??0];if(b){const q=rnd(TAU);return[b.x+Math.cos(q)*.0125,b.y+Math.sin(q)*.0125,2,rnd(2,5)]}return[...ring(.03),2,3]}
    case'carry':{const k=Math.random()*h.plots.length|0,q=h.b[k]?.e>=0&&doorOf(h,k);p.load=!p.load;return q?[q.o[0],q.o[1],0,rnd(.4,1.4)]:[...ring(.03),0,1]}
    case'shrine':return[...ring(.021,.003),3,rnd(4,8)];
    case'flock':{const f=pick(FK.flock);if(f)return[f.x+.006,f.y+.004,0,rnd(2,5)];return[...ring(.09),0,2]}
    case'sky':return[...ring(.06,.02),11,rnd(4,8)];
    case'stall':return[...ring(.024,.002),0,rnd(5,9)];
    case'fire':return[...ring(.0135,.002),Math.random()<.5?2:5,rnd(3,6)];
    default:{const k=Math.random()*4|0,q=rnd(.02,.082),t=streetAt(h,k,q),o=rnd(-.003,.003);return[Math.cos(t)*q-Math.sin(t)*o,Math.sin(t)*q+Math.cos(t)*o,Math.random()<.3?4:0,rnd(1,3)]}}}
/* the house somebody sleeps in, and its front door: a spot outside, a spot inside, and the way it faces */
function homeOf(p,h){const l=[];h.plots.forEach((q,i)=>{if(!q.big&&h.b[i]?.e>=0&&!h.b[i].x)l.push(i)});return l.length?l[p.home%l.length]:-1}
function doorOf(h,i){const p=h.plots[i],b=h.b[i];if(!b||b.e<0)return null;const[k,s]=houseOf(p,b),q=KIT[k],c=Math.cos(p.a),n=Math.sin(p.a),[dx,dz]=q.door||[q.fx+q.fw,0],u=(dx-q.fx)/q.fw,v=(dz-q.fz)/q.fd;let nx=0,nz=0;if(Math.abs(u)>=Math.abs(v))nx=u<0?-1:1;else nz=v<0?-1:1;
  const g=PR*1.35/s,ox=nx?q.fx+nx*(q.fw+g):dx,oz=nz?q.fz+nz*(q.fd+g):dz,at=(x,z)=>[p.x+(c*x-n*z)*s,p.y+(n*x+c*z)*s];return{o:at(ox,oz),i:at(ox-nx*PR*3.6/s,oz-nz*PR*3.6/s),a:p.a+Math.atan2(nz,nx)}}
const face=(p,a,k)=>{let d=(a-p.h)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;p.h+=d*k},goTo=(p,x,y,arr=0,w=1,go=1)=>{p.gx=x;p.gy=y;p.arr=arr;p.w=w;p.go=go;p.path=null;p.tries=0};
const paceOf=(p,h)=>{const a=ageOf(p);return(p.go>1?.0184:a<13?.0112:.0072)*(a>63?.68:1)*(h.sick>0?.7:1)*(p.wet?.55:1)*(p.sheep?.6:1)};
/* they've got where they were going */
function arrive(p,h){p.go=0;p.path=null;if(p.arr===99){const q=doorOf(h,p.din);if(q){p.ent={x:q.i[0],y:q.i[1],t:0,in:1};return}p.st=0;return}
  p.st=p.arr||0;if(p.st===3||p.st===5||p.st===13)p.h=Math.atan2(-p.y,-p.x)+(p.arr===3&&h.yard&&h.mood?.k==='mourn'?PI:0);if(p.st===2&&p.at==='craft'&&p.faceAt)p.h=Math.atan2(p.faceAt[1]-p.y,p.faceAt[0]-p.x);if(p.st===2&&p.at==='build'){const b=h.plots[h.work??0];if(b)p.h=Math.atan2(b.y-p.y,b.x-p.x)}if(p.st===12&&h.shore)p.h=h.shore.a}
function stepFolk(dt){
  const h=FK.h;if(!h)return;const c=civOf(h);if(h.dead){FK.l.length=0;return}
  if((FK.fit=(FK.fit||0)+dt)>2){FK.fit=0;fitFolk(h);
    for(const p of FK.l)if(ageOf(p)>p.end&&!p.line&&!p.crook&&!p.air&&!p.grab){h.graves=Math.min(9,h.graves+1);if(p.met)tell(`${p.n} of ${h.name} died at ${ageOf(p)}, a ${p.job}.`,'end',c);const kid=newPerson(h,{age:rnd(5,24),kin:p.n});kid.x=p.x;kid.y=p.y;Object.assign(p,kid,{met:0,hero:0,blessed:0,path:null,go:0,ent:0})}}
  const n=navOf(h),cars=traffic(h),big=cars.filter(v=>v.w);let plans=2;
  const flee=h.mood?.k==='flee',from=h.mood?.from;let fx=0,fy=0;if(from){fx=V.dot(from,h.X);fy=V.dot(from,h.Y)}
  for(const p of FK.l){
    if(p.held||p.grab)continue;if(p.jail){if(!h.jail)p.jail=0;else{const j=h.jailAt;if(j){p.x=j[0];p.y=j[1];p.h=j[2]}p.in=p.go=p.ent=0;p.st=15;continue}}if(p.air){flight(p,h,dt);continue}
    if(p.ent){const e=p.ent;e.t+=dt;const dx=e.x-p.x,dy=e.y-p.y,l=Math.hypot(dx,dy),s=.007*dt;if(l>s&&e.t<1.6){p.x+=dx/l*s;p.y+=dy/l*s;face(p,Math.atan2(dy,dx),ease(14,dt));p.st=1}else{p.ent=0;p.st=0;if(e.in)p.in=1;else p.w=0}continue}
    if((p.wt=(p.wt??Math.random()*.3)-dt)<0){p.wt=.3;p.wet=!p.in&&locH(h.at(p.x,p.y))<W.sea-.0006?1:0}
    if(p.crook!==undefined||p.chase){if(crimeStep(p,h,dt,n))continue}
    if(flee&&!p.in&&!(p.crook&&p.go)){let dx=p.x-fx,dy=p.y-fy;const l=Math.hypot(dx,dy)||1;if(Math.hypot(p.x,p.y)>.118){dx=-p.y*(p.s<.5?1:-1)-p.x;dy=p.x*(p.s<.5?1:-1)-p.y}else{dx=dx/l+Math.sin(p.s*40+W.time)*.6;dy=dy/l+Math.cos(p.s*31+W.time)*.6}
      let a=Math.atan2(dy,dx),k=0;for(const o of[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,PI]){const s=p.s<.5?o:-o;if(!blocked(n,p.x+Math.cos(a+s)*.0036,p.y+Math.sin(a+s)*.0036)){k=s;break}}a+=k;p.go=0;p.path=null;p.w=0;p.go=3;const sp=paceOf(p,h);p.x+=Math.cos(a)*sp*dt;p.y+=Math.sin(a)*sp*dt;face(p,a,ease(9,dt));p.st=p.wet?14:6;continue}
    if(p.go===3){p.go=0;p.w=rnd(.4)}
    if(p.go){
      if(!p.path){if(plans-->0){p.path=route(h,p.x,p.y,p.gx,p.gy);p.pi=0;p.stk=0}else{if(p.st===1||p.st===6)p.st=0;continue}}
      let dx=p.path[p.pi]-p.x,dy=p.path[p.pi+1]-p.y,l=Math.hypot(dx,dy);const last=p.pi>=p.path.length-2;
      if(!(l>(last?.0007:.0015))){if(last){arrive(p,h);continue}p.pi+=2;dx=p.path[p.pi]-p.x;dy=p.path[p.pi+1]-p.y;l=Math.hypot(dx,dy)}
      const sp=paceOf(p,h),m=l||1,x=p.x+dx/m*Math.min(l,sp*dt),y=p.y+dy/m*Math.min(l,sp*dt);
      if(big.length&&!p.wet){const r0=Math.abs(Math.hypot(p.x,p.y)-RINGR),r1=Math.abs(Math.hypot(p.x+dx/m*.004,p.y+dy/m*.004)-RINGR);if(r0>.0056&&r0<.0095&&r1<r0&&coming(big,p.x,p.y)){p.st=0;face(p,Math.atan2(dy,dx),ease(6,dt));continue}}
      p.x=x;p.y=y;p.ox=x;p.oy=y;p.want=sp*dt;face(p,Math.atan2(dy,dx),ease(9,dt));p.st=p.wet?14:p.go===2?p.crook&&p.loot?8:6:p.load&&p.at==='carry'?8:1}
    else if((p.w-=dt)<=0){p.wet&&(p.wet=0);const e=errand(p,h,c);
      if(p.in){if(e[2]===99){p.w=e[3];continue}const q=doorOf(h,p.din??0);p.in=0;if(q&&!h.b[p.din]?.x){p.x=q.i[0];p.y=q.i[1];p.h=q.a;p.ent={x:q.o[0],y:q.o[1],t:0};continue}const f=freeSpot(h,p.x,p.y,p);p.x=f[0];p.y=f[1];continue}
      const q=e[2]===99?e:freeSpot(h,e[0],e[1],p);goTo(p,q[0],q[1],e[2],e[3])}
    else if(h.mood&&p.seen!==h.mood){p.seen=h.mood;if(!(p.in&&h.mood.k==='look'))p.w=Math.min(p.w,rnd(.1,.9))}}
  /* nobody stands in anybody else, and nobody stands in a wall */
  const L=FK.l;for(let i=0;i<L.length;i++){const p=L[i];if(p.in||p.air||p.grab||p.ent||p.held||p.jail)continue;for(let j=i+1;j<L.length;j++){const q=L[j];if(q.in||q.air||q.grab||q.ent||q.held||q.jail)continue;let dx=q.x-p.x,dy=q.y-p.y;const d2=dx*dx+dy*dy,ps=p.stand||q.stand,mn=ps?p.stand&&q.stand?.0027:.0056:p.sheep||q.sheep?.0025:.0018;if(d2>mn*mn)continue;let d=Math.sqrt(d2);if(d<1e-6){dx=.7;dy=.7;d=1}const o=(mn-Math.min(d,mn))*Math.min(1,dt*(ps?5:14)),a=p.stand?0:q.stand?1:p.go?q.go?.5:.85:q.go?.15:.5,ux=dx/d,uy=dy/d,s=.55*o;
      p.x-=ux*o*a;p.y-=uy*o*a;q.x+=ux*o*(1-a);q.y+=uy*o*(1-a);if(p.go){p.x-=uy*s*a;p.y+=ux*s*a}if(q.go){q.x+=uy*s*(1-a);q.y-=ux*s*(1-a)}}}
  for(const p of L){if(p.in||p.air||p.grab||p.ent||p.held||p.jail)continue;const o=pushOut(n,p.x,p.y);p.x=o[0];p.y=o[1];
    if(!p.wet)for(const v of cars)if(v.w){const dx=p.x-v.x,dy=p.y-v.y;if(dx*dx+dy*dy>.0001)continue;const c=Math.cos(v.a),m=Math.sin(v.a),f=dx*c+dy*m,q=dy*c-dx*m,L=v.len+PR,B=.0020+PR;if(Math.abs(f)<L&&Math.abs(q)<B){const k=(q<0?-1:1)*B-q;p.x-=m*k;p.y+=c*k}}
    if(p.go&&p.go<3&&p.ox!==undefined&&p.st!==0){const g=Math.hypot(p.x-(p.lx??p.x),p.y-(p.ly??p.y));p.stk=g<(p.want||0)*.35?(p.stk||0)+dt:Math.max(0,(p.stk||0)-dt*2);if(p.stk>1){p.stk=0;p.path=null;if((p.tries=(p.tries||0)+1)>2){p.go=0;p.st=0;p.w=rnd(.3,1);p.tries=0}}}p.lx=p.x;p.ly=p.y}
  for(const f of FK.flock){if((f.w-=dt)<0){f.w=rnd(1.5,6);f.st=f.st?0:1;f.h+=rnd(-1.5,1.5)}if(f.st){f.x+=Math.cos(f.h)*.0021*dt;f.y+=Math.sin(f.h)*.0021*dt;const q=h.fields[h.fields.length-1];if(q&&Math.hypot(f.x-q.x,f.y-q.y)>.011)face(f,Math.atan2(q.y-f.y,q.x-f.x),1)}
    for(const g of FK.flock)if(g!==f){const dx=f.x-g.x,dy=f.y-g.y,d=Math.hypot(dx,dy);if(d<.0032&&d>1e-6){f.x+=dx/d*(.0032-d)*.3;f.y+=dy/d*(.0032-d)*.3}}const o=pushOut(n,f.x,f.y,.0014);if(o[2])f.h+=dt*3;f.x=o[0];f.y=o[1]}}
/* an idea chooses someone */
hook.hero=(h,m)=>{h.folk=h.folk||[];const l=h===FK.h?FK.l:h.folk;let p=l.find(q=>ageOf(q)>15&&!q.hero&&Math.random()<.5)||l.find(q=>ageOf(q)>15);if(!p){p=newPerson(h,{age:rnd(20,40)});l.push(p)}p.hero=m;p.blessed=1;return p.n};

/* ---------- one family, followed from the first fire to the last ship ---------- */
function startLine(h){settleFolk(h);const p=FK.l.find(q=>ageOf(q)>18&&ageOf(q)<34)||FK.l[0];if(!p)return null;p.line=1;p.b=W.year-24;p.end=rnd(60,74);p.job='fire-keeper';p.at='fire';p.x=.0125;p.y=.003;W.line={town:h.id,id:p.id,n:p.n,g:p.g,b:p.b,end:p.end,gen:1,past:[],first:p.n};return p}
function lineGo(p,h){W.line.town=h.id;if(!h.folk)h.folk=[];const l=FK.h===h?FK.l:h.folk;let q=l.find(z=>z.line);if(!q){q=l.find(z=>ageOf(z)<30)||newPerson(h);if(!l.includes(q))l.push(q)}Object.assign(q,{line:1,n:p.n,g:p.g,b:p.b,end:p.end,id:p.id});if(p.job){q.job=p.job;q.at=p.at||'square'}return q}
function heir(why){const L=W.line,h=byId(L.town),c=h&&civOf(h);L.past.push({n:L.n,b:Math.round(L.b),d:Math.round(W.year),e:c?.era||0,w:why});for(const q of[FK.l,...W.hearths.map(z=>z.folk||[])])for(const p of q)p.line=0;
  let t=h&&!h.dead?h:null;if(!t){const near=alive().filter(z=>c&&z.civ===c.id).concat(alive()).sort((a,b)=>angle(a.d,h?.d||a.d)-angle(b.d,h?.d||b.d));t=near[0]}
  if(!t){L.over=W.year;return null}
  const g=Math.random()<.5?1:0,p=newPerson(t,{g,age:why==='age'?rnd(20,30):rnd(8,17),kin:L.n}),used=L.past.slice(-6).map(q=>q.n),T=TONGUE[civOf(t).temper][2].filter(n=>!used.includes(n));if(used.includes(p.n)&&T.length)p.n=pick(T);L.gen++;Object.assign(L,{n:p.n,g,b:p.b,end:p.end,id:p.id});p.line=1;lineGo(p,t);return{p,t}}
function stepLine(){const L=W.line;if(!L||L.over)return;const h=byId(L.town);
  if(!h||h.dead){const old=L.n,was=h?.name;const r=heir('lost');if(r){const w=r.p.g?'daughter':'son';tell(`${old} died with ${was||'the town'}. ${r.p.n}, ${r.p.g?'her':'his'} parent’s only ${w} left, walked to ${r.t.name}.`,'line',civOf(r.t));hook.line?.(old,r,'lost')}else{tell(`${old} was the last of the line of ${L.first}.`,'end');hook.line?.(old,null,'lost')}return}
  if(W.year-L.b>L.end){const old=L.n,y=Math.floor(W.year-L.b),r=heir('age');if(r){tell(`${old} died in ${h.name}, aged ${y}. ${r.p.n} keeps the fire now.`,'line',civOf(h));hook.line?.(old,r,'age')}return}
  if(FK.h===h&&!FK.l.some(p=>p.line))lineGo(L,h)}

/* ---------- what's on their minds ---------- */
function thought(p,h){
  if(p.sheep)return pick(['Baa.','Baa?','…baa.','I mean, baa.','Grass. Again.']);if(p.jail)return pick(['Not the cabbages.','My nose itches.','I’m sorry! I said I’m sorry!','Is it sundown yet?']);if(p.chase)return pick(['Stop!','Come back here!','Thief!','They went that way!']);
  if(h.jail&&Math.random()<.12)return pick(['Anyone got a cabbage?',`${h.jail.n} had it coming.`,'Tomatoes, two for one!']);
  const c=civOf(h),m=h.mood?.k,age=ageOf(p),T=[],g=c.god,say2=(...a)=>T.push(...a),n=nightAt(h);
  if(m==='flee')return pick(['Run!','Get to the hills!','Leave it! Leave everything!','Where are the children?',`${g}, stop!`,'It’s coming!']);
  if(m==='fight')return pick(['Hold the line!','Stay together!','For '+h.name+'!']);
  if(m==='mourn')return pick(['We’ll need more graves.','She was only nine.',c.fear>.4?`What did we do to anger ${g}?`:'We build again. We always do.','I should have been home.','Say their names.']);
  if(m==='cheer')return pick(['Did you see that?',`${g} is with us!`,'Sing! Sing!','I’ll tell my grandchildren.']);if(m==='dance')return pick(['It’s raining!','Look at it come down!','The fields! The fields!']);
  if(m==='pray')return pick([`We hear you, ${g}.`,'It’s looking right at us.','Don’t be frightened. Kneel.','I felt it. Here.']);if(m==='look')return pick(['What is that?','It’s so bright.','Is it a good sign?']);
  if(h.sick>0)return pick(['It hurts to breathe.','Don’t come any closer.','My brother won’t wake up.','Boil the water. Again.']);
  if(h.dry>0||h.food<.35)return pick(['The well is mud.','Half a bowl each tonight.','When did it last rain?','The little ones eat first.']);
  if(W.temp<2||h.cold)say2('Colder every year.','Bring the animals inside.');if(h.hot)say2('Even the stones are hot.','Find some shade.');
  if(age<13)return pick(['Can’t catch me!','I saw a whale!','Does the moon follow us?','I’m a giant! Rargh!','Who made the sky?','When I grow up I’ll touch a cloud.']);
  if(c.unbowed)say2('We don’t need anyone up there.','Let it watch. We’ve nothing to hide.','My father prayed. Much good it did.');
  else if(c.fear>.5)say2('Quietly. It hears.','Don’t look up.','Leave the best loaf out tonight.');
  else if(c.love>.65)say2(`Thank you, ${g}.`,'I left some bread on the hill for you.','I’m never quite alone.');
  else if(c.love<.3)say2('Do you think anyone’s listening?','I stopped praying in the spring.');
  if(age>63)say2('I remember when this was all trees.','My knees say storm.','I’ve had a good run of summers.');
  if(n)say2('One more story.','Look how many stars.','Bank the fire.','I should sleep.');
  if(p.hero)say2(`I dreamed of ${p.hero}. It works!`,'I can’t stop thinking about it.');
  if(c.spark>0)say2('What if we tried it the other way round?');if(warsOf(c).length)say2('My son is with the army.','They say it’ll be over by winter.');
  say2(...[['Good flint, this.','The deer have moved again.','Smoke keeps the wolves off.'],['Two pots for a goat.','The barley’s up!','I can write my name.'],['New road to the coast.','Sharpen it again.','They say there are lions in the south.'],['Bells already?','The abbot’s cat had kittens.','Flour’s dear this year.'],['Hold still, I’m painting.','It moves! The earth moves!','A ship came in from the east.'],['Mind the train.','Soot on the washing again.','Nine hours, and then home.'],['I’m on my way, two minutes.','The bus is late.','Did you see the photos from orbit?'],['I hear the ship’s nearly done.','The trees are singing in key.','Would you go? If they asked you?']][c.era]);
  return pick(T)}
/* a line about their life, for their card */
function lifeOf(p,h){const c=civOf(h),a=ageOf(p),P=pron(p),L=[];const seen=h.log.filter(e=>e.y>p.b+3&&e.k!=='war').slice(-2);
  if(p.line&&W.line)L.push(W.line.gen>1?`${cap1(P.s)}’s of the family you’ve followed since ${W.line.first} lit the first fire. ${W.line.gen} generations now.`:`${cap1(P.s)} lit the first fire on this world.`);
  if(p.hero)L.push(`${cap1(P.s)} dreamed up ${p.hero}, and says the dream came from you.`);
  for(const e of seen)L.push(`${cap1(P.s)} lived through the ${WOE[e.k].n} of year ${e.y}${e.n>9?`, when ${e.n} died`:''}.`);
  if(p.kin&&!p.line)L.push(`Child of ${p.kin}.`);if(!seen.length&&!p.hero&&!p.line)L.push(a<13?`Born in ${h.name}, and never been further than the shore.`:p.s<.33?`Born in ${h.name}. ${cap1(P.s)} knows every stone of it.`:p.s<.66?a>20?`Came here from another town with nothing but ${P.p} tools.`:`Came here in a cart, asleep on a sack of grain.`:a>40?`Has buried a brother and raised three children.`:a>22?`Married last spring. Building a house by the edge of ${h.name}.`:`Wants to see the sea on the far side of the world.`);
  return L.slice(0,2).join(' ')}
