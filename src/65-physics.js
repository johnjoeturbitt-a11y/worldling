/* ---------- solid things, and finding a way round them ----------
   Every town has a flat plan, x and y from its middle. Whatever gets built is written on it as a circle or a box,
   measured from the shape itself, and nobody is ever left standing inside one. */
const PR=.00092,NG=128,NE=.14,NC1=2*NE/NG;       /* how much room a person takes; the squares they plan their walks on */
const SPLIT={gate:[[0,.24,.125,.11],[0,-.24,.125,.11]],bunting:[[0,.36,.02,.02],[0,-.36,.02,.02]],hides:[[0,0,.02,.17]],gantry:[[0,0,.12,.12]]};
function solidify(h,k,x,y,a,s,low){const q=KIT[k];if(!q)return;const c=Math.cos(a),n=Math.sin(a),t=q.top*s*(low||1);
  if(!SPLIT[k]&&q.fr<Math.max(q.fw,q.fd)*1.14&&Math.abs(q.fw-q.fd)<q.fr*.16){h.solid.push({x,y,r:q.fr*s,t,k});return}
  for(const[fx,fz,fw,fd]of SPLIT[k]||[[q.fx,q.fz,q.fw,q.fd]])h.solid.push({x:x+(c*fx-n*fz)*s,y:y+(n*fx+c*fz)*s,c,s:n,w:fw*s,d:fd*s,t,k})}
const solids=h=>{dress(h);return h.solid};
/* the trunks of the woods round a town */
function trunks(h){const o=[];if(!sites)return o;const c=Math.cos(.19);for(let i=0;i<SITES;i++)if(sites.s[i]>.006){const j=i*3,D=sites.d,k=D[j]*h.d[0]+D[j+1]*h.d[1]+D[j+2]*h.d[2];if(k>c){const d=[D[j],D[j+1],D[j+2]];o.push({x:V.dot(d,h.X)/k,y:V.dot(d,h.Y)/k,r:sites.s[i]*(sites.sp[i]===1?.09:.065),t:.03,k:'tree'})}}return o}
const nCell=(x,y)=>{const i=(x+NE)/NC1|0,j=(y+NE)/NC1|0;return i<0||j<0||i>=NG||j>=NG||x<-NE||y<-NE?-1:j*NG+i};
/* how hard each square is to cross: streets are easy, crops are rude, water is a last resort */
function groundCost(h){const o=new Float32Array(NG*NG);for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const x=(i+.5)*NC1-NE,y=(j+.5)*NC1-NE,r=Math.hypot(x,y),al=F.H[cellOf(...h.at(x,y))]-W.sea;let c=1.15;if(r<.024||r<.112&&streetGap(h,x,y)<.0036)c=.6;for(const f of h.fields){const dx=x-f.x,dy=y-f.y,a=Math.cos(f.a),b=Math.sin(f.a);if(Math.abs(dx*a+dy*b)<f.w&&Math.abs(dy*a-dx*b)<f.l)c=2.4}
    if(civOf(h).era>4&&Math.abs(r-RINGR)<.0052)c=Math.max(c,1.5);if(al<.0012)c=26;o[j*NG+i]=c}return o}
function navOf(h){
  dress(h);if(h.nav&&h.nav.sea===W.sea&&W.time-h.nav.at<40)return h.nav;if(!h.nav||!h.base||W.time-h.base.at>40)h.base={c:groundCost(h),at:W.time,tr:trunks(h)};
  const c=h.base.c.slice(),S=h.solid.concat(h.base.tr),B=new Map(),n={c,S,B,at:W.time,sea:W.sea};
  for(const q of S){const R=(q.r??Math.hypot(q.w,q.d))+PR*2.4;for(let j=Math.max(0,(q.y-R+NE)/NC1|0);j<=Math.min(NG-1,(q.y+R+NE)/NC1|0);j++)for(let i=Math.max(0,(q.x-R+NE)/NC1|0);i<=Math.min(NG-1,(q.x+R+NE)/NC1|0);i++){const x=(i+.5)*NC1-NE,y=(j+.5)*NC1-NE,g=gapTo(q,x,y),k=j*NG+i;if(g<PR*.92)c[k]=1e6;else if(g<PR*2.1&&c[k]<9)c[k]+=.7}
    for(let j=Math.floor((q.y-R)/.012);j<=Math.floor((q.y+R)/.012);j++)for(let i=Math.floor((q.x-R)/.012);i<=Math.floor((q.x+R)/.012);i++){const k=i+j*64,l=B.get(k);l?l.push(q):B.set(k,[q])}}
  return h.nav=n}
/* how far a point is from the edge of something. Less than nothing means inside it. */
function gapTo(q,x,y){const dx=x-q.x,dy=y-q.y;if(q.r!==undefined)return Math.hypot(dx,dy)-q.r;const a=Math.abs(dx*q.c+dy*q.s)-q.w,b=Math.abs(dy*q.c-dx*q.s)-q.d;return a>0&&b>0?Math.hypot(a,b):Math.max(a,b)}
const nearSolids=(n,x,y)=>n.B.get(Math.floor(x/.012)+Math.floor(y/.012)*64)||[];
/* put something back outside whatever it has walked into. The last word on every step anybody takes. */
const PO=[0,0,0];
function pushOut(n,x,y,r=PR,z=0){let hit=0;for(let it=0;it<3;it++){let moved=0;for(const q of nearSolids(n,x,y)){if(z>q.t)continue;const dx=x-q.x,dy=y-q.y;if(q.r!==undefined){const d=Math.hypot(dx,dy),R=q.r+r;if(d<R){const k=d<1e-6?1:d;x=q.x+(d<1e-6?1:dx)/k*R;y=q.y+dy/k*R;moved=1}continue}
      const u=dx*q.c+dy*q.s,v=dy*q.c-dx*q.s,a=Math.abs(u)-q.w,b=Math.abs(v)-q.d;if(a>=r||b>=r)continue;let U=u,Z=v;if(a>0&&b>0){const l=Math.hypot(a,b);if(l>=r)continue;U=Math.sign(u)*(q.w+a/l*r);Z=Math.sign(v)*(q.d+b/l*r)}else if(a>b)U=(u<0?-1:1)*(q.w+r);else Z=(v<0?-1:1)*(q.d+r);
      x=q.x+U*q.c-Z*q.s;y=q.y+U*q.s+Z*q.c;moved=1}if(!moved)break;hit=1}
  PO[0]=x;PO[1]=y;PO[2]=hit;return PO}
const blocked=(n,x,y)=>{const k=nCell(x,y);return k<0||n.c[k]>1e5};
/* somewhere free to stand, near where they meant to */
function freeSpot(h,x,y,p){const n=navOf(h);for(let k=0;k<30;k++){const q=k*2.4+(p?.s||0)*6,r=.0013*Math.sqrt(k),a=x+Math.cos(q)*r,b=y+Math.sin(q)*r,c=nCell(a,b);if(c<0||n.c[c]>9)continue;let ok=1;for(const o of FK.l)if(o!==p&&!o.in){const u=(o.go?o.gx:o.x)-a,v=(o.go?o.gy:o.y)-b;if(u*u+v*v<.0000038){ok=0;break}}if(ok)return[a,b]}return freeNear(n,x,y)}
function freeNear(n,x,y){for(let k=0;k<240;k++){const q=k*2.4,r=.0011*Math.sqrt(k),a=x+Math.cos(q)*r,b=y+Math.sin(q)*r,c=nCell(a,b);if(c>=0&&n.c[c]<9)return[a,b]}return[x,y]}

/* the shortest sensible walk from one place to another (A*), then the corners pulled straight */
const aG=new Float32Array(NG*NG),aF=new Float32Array(NG*NG),aP=new Int32Array(NG*NG),aS=new Int32Array(NG*NG),aH=new Int32Array(NG*NG*2);let aGen=0;
function route(h,x0,y0,x1,y1){
  const n=navOf(h),C=n.c,s0=nCell(x0,y0),t=nCell(x1,y1);if(s0<0||t<0)return[x1,y1];let s=s0;if(C[s]>1e5){const f=freeNear(n,x0,y0);s=nCell(f[0],f[1])}if(s===t||s<0)return[x1,y1];
  const gen=++aGen*2,ti=t%NG,tj=t/NG|0,H=k=>{const a=Math.abs(k%NG-ti),b=Math.abs((k/NG|0)-tj);return(a+b-.586*Math.min(a,b))*.6};let m=0,best=s,bh=H(s),left=9000;
  const up=k=>{let i=m++;const f=aF[k];while(i>0){const p=(i-1)>>1;if(aF[aH[p]]<=f)break;aH[i]=aH[p];i=p}aH[i]=k},pop=()=>{const r=aH[0],k=aH[--m];if(m){const f=aF[k];let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&aF[aH[c+1]]<aF[aH[c]])c++;if(aF[aH[c]]>=f)break;aH[i]=aH[c];i=c}aH[i]=k}return r};
  aG[s]=0;aF[s]=bh;aP[s]=-1;aS[s]=gen;up(s);
  while(m&&left--){const k=pop();if(aS[k]===gen+1)continue;aS[k]=gen+1;if(k===t){best=t;break}const q=H(k);if(q<bh){bh=q;best=k}const i=k%NG,j=k/NG|0,g=aG[k];
    for(let d=0;d<8;d++){const u=i+(d===0||d===4||d===6?1:d===1||d===5||d===7?-1:0),v=j+(d===2||d===4||d===5?1:d===3||d===6||d===7?-1:0);if(u<0||v<0||u>=NG||v>=NG)continue;const z=v*NG+u,c=C[z];if(c>1e5||aS[z]===gen+1)continue;if(d>3&&(C[j*NG+u]>1e5||C[v*NG+i]>1e5))continue;
      const w=g+c*(d>3?1.414:1);if(aS[z]===gen&&aG[z]<=w)continue;aG[z]=w;aF[z]=w+H(z);aP[z]=k;aS[z]=gen;if(m<aH.length-1)up(z)}}
  const cells=[];for(let k=best;k>=0;k=aP[k])cells.push(k);cells.reverse();const X=k=>(k%NG+.5)*NC1-NE,Y=k=>((k/NG|0)+.5)*NC1-NE,out=[];let a=0;
  while(a<cells.length-1){let b=Math.min(cells.length-1,a+22);const ax=a?X(cells[a]):x0,ay=a?Y(cells[a]):y0;while(b>a+1&&!sees(C,ax,ay,X(cells[b]),Y(cells[b]),Math.max(C[cells[a]],C[cells[b]])+.02))b--;out.push(X(cells[b]),Y(cells[b]));a=b}
  if(best===t){if(out.length>2||!out.length){out.length=Math.max(0,out.length-2);out.push(x1,y1)}else out.push(x1,y1)}return out}
function sees(C,x0,y0,x1,y1,lim){const l=Math.hypot(x1-x0,y1-y0),n=Math.ceil(l/(NC1*.45));for(let i=1;i<n;i++){const k=nCell(lerp(x0,x1,i/n),lerp(y0,y1,i/n));if(k<0||C[k]>lim)return false}return true}

/* cars, trains and skiffs run to a timetable, so people can see them coming */
function traffic(h){const e=civOf(h).era,T=W.time,o=[];if(e===5)for(let i=0;i<4;i++){const s=HS*1.3,a=T*.13-i*.385*s/RINGR;o.push({k:i===0?'loco':i<3?'coach':'wagon',x:Math.cos(a)*RINGR,y:Math.sin(a)*RINGR,a:a+PI/2,s,z:0,i,w:.13,len:.007})}
  else if(e>5)for(let i=0;i<8;i++){const w=i%2?-1:1,a=(i>>1)/4*TAU+(w>0?0:.5)+T*.11*w,q=RINGR+w*.0026;o.push({k:e===6?'car':'skiff',x:Math.cos(a)*q,y:Math.sin(a)*q,a:a+w*PI/2,s:HS*(e===6?1.08:.95),z:e===6?0:.0016,i,w:.11*w,len:.0055})}
  if(e===7)for(let i=0;i<4;i++){const w=i%2?-1:1,a=i/4*TAU+T*.07*w,q=.03+i*.014;o.push({k:'skiff',x:Math.cos(a)*q,y:Math.sin(a)*q,a:a+w*PI/2,s:HS*.95,z:.062+.007*i,i,w:0,len:0})}return o}
/* is anything about to come past here? */
const coming=(L,x,y)=>{const a=Math.atan2(y,x);for(const v of L)if(v.w){let g=(a-Math.atan2(v.y,v.x))*Math.sign(v.w)%TAU;if(g<-PI)g+=TAU;if(g>PI)g-=TAU;g*=RINGR;if(g>-v.len-.002&&g<Math.abs(v.w)*RINGR*1.15+.004)return true}return false};
/* armies, traders and the like, set down beside whatever is in their way */
function clearDir(d){const h=FK.h;if(!h)return d;const k=V.dot(d,h.d);if(k<.982)return d;const x=V.dot(d,h.X)/k,y=V.dot(d,h.Y)/k,o=pushOut(navOf(h),x,y,PR);return o[2]?h.at(o[0],o[1]):d}

/* ---------- being picked up, dropped, thrown and blown about ---------- */
const FALL=.052,BREAKS=.098;
/* force: how hard they're thrown. Anyone who hits the ground too fast doesn't get up. */
function fling(p,vx,vy,vz){const m=Math.hypot(vx,vy,vz),k=m>.2?.2/m:1;p.vx=vx*k;p.vy=vy*k;p.vz=vz*k;p.z=Math.max(p.z||0,.0004);p.air=1;p.go=0;p.path=null;p.in=0;p.wet=0;p.ent=0;p.jail=0;p.st=14}
function knock(d,rad,force){const h=FK.h;if(!h||eye.near<.3)return;const k=V.dot(d,h.d);if(k<.97)return;const x=V.dot(d,h.X)/k,y=V.dot(d,h.Y)/k;for(const p of FK.l){if(p.in||p.held||p.grab||p.jail)continue;const dx=p.x-x,dy=p.y-y,l=Math.hypot(dx,dy);if(l>rad)continue;const w=force*(1-l/rad*.75),q=l<1e-5?1:l;fling(p,dx/q*w*.8,dy/q*w*.8,w*rnd(.75,1.05))}}
function stumble(){const h=FK.h;if(!h)return;for(const p of FK.l)if(!p.in&&!p.air&&!p.grab&&!p.held&&Math.random()<.55){p.path=null;p.go=0;p.st=Math.random()<.5?7:14;p.w=rnd(.5,1.6)}}
function flight(p,h,dt){
  const n=navOf(h);p.t=(p.t||0)+dt;p.vz-=FALL*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.h+=(p.vx*8+p.vy*5)*dt;const l=Math.hypot(p.x,p.y);if(l>.155){p.x*=.155/l;p.y*=.155/l;p.vx*=-.2;p.vy*=-.2}
  for(const q of nearSolids(n,p.x,p.y)){if(p.z>=q.t||gapTo(q,p.x,p.y)>PR*.8)continue;
    if(p.vz<0&&p.z>q.t-.0025){p.z=q.t+.0002;p.vz*=-.28;const dx=p.x-q.x,dy=p.y-q.y,m=Math.hypot(dx,dy)||1;p.vx=p.vx*.6+dx/m*.013;p.vy=p.vy*.6+dy/m*.013}   /* off a roof */
    else{const o=pushOut(n,p.x,p.y,PR*.85,p.z),dx=o[0]-p.x,dy=o[1]-p.y,m=Math.hypot(dx,dy)||1,v=p.vx*dx/m+p.vy*dy/m;p.x=o[0];p.y=o[1];if(v<0){p.vx-=1.45*v*dx/m;p.vy-=1.45*v*dy/m;if(-v>.03)thud(p,h,-v)}}break}
  if(p.z>0)return;const v=-p.vz,d=h.at(p.x,p.y),wet=locH(d)<W.sea-.0004;p.z=0;
  if(wet){p.air=0;p.wet=1;p.vz=0;p.st=14;p.w=rnd(1,2);splashAt(d);hook.landed?.(p,h,1);return}
  thud(p,h,v);if(v>BREAKS){p.air=0;p.st=7;hook.broke?.(p,h);return}
  if(v>.021){p.vz=v*.34;p.vx*=.55;p.vy*=.55;p.z=.0002}else{p.air=0;p.vx=p.vy=p.vz=0;p.st=7;p.w=p.flung?rnd(1,2):rnd(.4,1);const o=pushOut(n,p.x,p.y);p.x=o[0];p.y=o[1];hook.landed?.(p,h,0)}}
function thud(p,h,v){if(v<.02)return;const n=toWorld(h.at(p.x,p.y)),at=V.mul(n,radius()*(1+surfH(h.at(p.x,p.y))+p.z+.0006));for(let i=0;i<5+v*60;i++)puff(DUST,at,V.mul(cone(n,1.3),rnd(.003,.012)),rnd(.6,1.2),rnd(.0012,.0028),[.62,.54,.43,.55]);sfx.thud?.(Math.min(1,v*9))}
function splashAt(d){const n=toWorld(d),at=V.mul(n,radius()*(1+W.sea+.0006));for(let i=0;i<26;i++)puff(DUST,at,V.mul(cone(n,.5),rnd(.01,.034)),rnd(.6,1.1),rnd(.0009,.0024),[.85,.94,1,.8]);sfx.splash?.(.3)}
