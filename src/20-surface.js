/* ---------- the surface: six faces of 128 x 128 cells wrapped round a sphere ---------- */
const N=128,NC=N*N*6;
function faceDir(f,u,v){
  const d=f===0?[1,-v,-u]:f===1?[-1,-v,u]:f===2?[u,1,v]:f===3?[u,-1,-v]:f===4?[u,-v,1]:[-u,-v,-1];return V.norm(d)}
function cellOf(x,y,z){
  const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);let f,u,v;
  if(ax>=ay&&ax>=az){f=x>0?0:1;u=(x>0?-z:z)/ax;v=-y/ax}
  else if(ay>=az){f=y>0?2:3;u=x/ay;v=(y>0?z:-z)/ay}
  else{f=z>0?4:5;u=(z>0?x:-x)/az;v=-y/az}
  const i=Math.min(N-1,(u+1)*.5*N|0),j=Math.min(N-1,(v+1)*.5*N|0);
  return(f*N+j)*N+i}
const dirs=new Float32Array(NC*3),wt=new Float32Array(NC),nb=new Int32Array(NC*4);
{ let k=0,sum=0;
  for(let f=0;f<6;f++)for(let j=0;j<N;j++)for(let i=0;i<N;i++,k++){
    const u=(2*i+1)/N-1,v=(2*j+1)/N-1,d=faceDir(f,u,v);dirs.set(d,k*3);
    wt[k]=Math.pow(1+u*u+v*v,-1.5);sum+=wt[k];
    const e=2/N,q=(a,b)=>{const t=faceDir(f,a,b);return cellOf(t[0],t[1],t[2])};
    nb[k*4]=i?k-1:q(u-e,v);nb[k*4+1]=i<N-1?k+1:q(u+e,v);nb[k*4+2]=j?k-N:q(u,v-e);nb[k*4+3]=j<N-1?k+N:q(u,v+e)}
  for(k=0;k<NC;k++)wt[k]/=sum }

/* fields */
const F={H:new Float32Array(NC),cont:new Float32Array(NC),rub:new Float32Array(NC),edit:new Float32Array(NC),
  heat:new Float32Array(NC),life:new Float32Array(NC),moist:new Float32Array(NC),fert:new Float32Array(NC)};
const dirty=new Uint8Array(6).fill(1);
const allDirty=()=>dirty.fill(1);

/* real worlds have two typical heights, sea floor and plain; this curve gives ours the same */
const HYP=[[0,-.062],[.22,-.047],[.42,-.026],[.52,-.007],[.56,.002],[.64,.009],[.82,.021],[.93,.036],[1,.056]];
const hyps=q=>{for(let i=1;i<HYP.length;i++)if(q<=HYP[i][0]){const[a,b]=HYP[i-1],[c,d]=HYP[i];return lerp(b,d,(q-a)/(c-a))}return .056};
function makeLand(seed){
  const n=perlin(seed),m=perlin(seed+101),c=new Float32Array(NC),ix=new Uint32Array(NC);
  for(let i=0;i<NC;i++){const x=dirs[i*3],y=dirs[i*3+1],z=dirs[i*3+2];
    const wx=m.fbm(x*1.6+3,y*1.6,z*1.6,3)*.75,wy=m.fbm(x*1.6,y*1.6+9,z*1.6,3)*.75,wz=m.fbm(x*1.6,y*1.6,z*1.6+5,3)*.75;
    c[i]=n.fbm((x+wx)*1.35,(y+wy)*1.35,(z+wz)*1.35,6);ix[i]=i;
    F.rub[i]=n.fbm(x*1.7+40,y*1.7,z*1.7,4)*.2+Math.abs(n(x*3.1,y*3.1+8,z*3.1))*-.05}
  ix.sort((a,b)=>c[a]-c[b]);
  let acc=0;for(let k=0;k<NC;k++){const i=ix[k];acc+=wt[i];
    const x=dirs[i*3],y=dirs[i*3+1],z=dirs[i*3+2],q=acc;
    const belt=smooth(-.02,.28,m.fbm(x*1.2+20,y*1.2,z*1.2,3))*smooth(.55,.72,q);
    const rid=1-Math.abs(n.fbm(x*2.6+wob(x,y),y*2.6,z*2.6+7,4))*3.2;
    F.cont[i]=hyps(q)+belt*Math.max(0,rid)*.036}
  function wob(a,b){return m(a*2,b*2,3)*.5}
}
/* sea level is solved from the volume of water poured in, never set by hand */
const BINS=600,LO=-.2,HI=.2,hist=new Float64Array(BINS);
function solveSea(vol){
  if(vol<=1e-6)return{level:-1,cover:0};
  hist.fill(0);const k=BINS/(HI-LO);
  for(let i=0;i<NC;i++)hist[clamp((F.H[i]-LO)*k,0,BINS-1)|0]+=wt[i];
  let area=0,v=0;const dh=1/k;
  for(let b=0;b<BINS;b++){area+=hist[b];const nv=v+area*dh;if(nv>=vol){const t=(vol-v)/(area*dh||1);return{level:LO+(b+t)*dh,cover:area}}v=nv}
  return{level:HI,cover:1}}

/* visit cells near a direction */
function near(d,rad,fn){const c=Math.cos(rad);for(let i=0;i<NC;i++){const q=dirs[i*3]*d[0]+dirs[i*3+1]*d[1]+dirs[i*3+2]*d[2];
  if(q>c){fn(i,Math.acos(Math.min(1,q)));dirty[i/(N*N)|0]=1}}}
const heightAt=d=>F.H[cellOf(d[0],d[1],d[2])];
