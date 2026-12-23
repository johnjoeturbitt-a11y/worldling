/* ---------- maths ---------- */
const PI=Math.PI,TAU=PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const ease=(rate,dt)=>1-Math.exp(-rate*dt);
const V={
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len:a=>Math.hypot(a[0],a[1],a[2]),
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
  mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
  any:n=>V.norm(Math.abs(n[1])<.9?V.cross(n,[0,1,0]):V.cross(n,[1,0,0]))
};
const Q={ /* quaternions, x y z w */
  axis:(a,t)=>{const s=Math.sin(t/2);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(t/2)]},
  mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
              a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
  norm:q=>{const l=Math.hypot(...q)||1;return q.map(x=>x/l)}, inv:q=>[-q[0],-q[1],-q[2],q[3]],
  rot:(q,v)=>{const u=[q[0],q[1],q[2]],t=V.mul(V.cross(u,v),2);return V.add(V.mad(v,t,q[3]),V.cross(u,t))},
  spin:(q,w,dt)=>{const s=V.len(w);return s*dt<1e-7?q:Q.norm(Q.mul(Q.axis(V.mul(w,1/s),s*dt),q))},
  mat:q=>{const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),
    2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)])}
};
const M4={
  mul:(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  /* perspective with a vertical shift, so the world sits above the controls */
  persp:(f,asp,n,fa,sy)=>new Float32Array([f/asp,0,0,0,0,f,0,0,0,-sy,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]),
  view:(x,y,z,e)=>new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])
};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- noise ---------- */
function perlin(seed){
  const r=rng(seed),p=new Uint8Array(512),b=[...Array(256).keys()];
  for(let i=255;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}
  for(let i=0;i<512;i++)p[i]=b[i&255];
  const g=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)?-u:u)+((h&2)?-v:v)};
  const f=t=>t*t*t*(t*(t*6-15)+10);
  const n=(x,y,z,per)=>{
    let X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;
    let X1=X+1,Y1=Y+1,Z1=Z+1;
    if(per){const m=a=>((a%per)+per)%per;X=m(X);X1=m(X1);Y=m(Y);Y1=m(Y1);Z=m(Z);Z1=m(Z1)}
    X&=255;X1&=255;Y&=255;Y1&=255;Z&=255;Z1&=255;
    const u=f(x),v=f(y),w=f(z),A=p[X]+Y,A1=p[X]+Y1,B=p[X1]+Y,B1=p[X1]+Y1;
    const a=p[A&255],a1=p[A1&255],c=p[B&255],c1=p[B1&255];
    const l=(q,s,t)=>q+(s-q)*t;
    return l(l(l(g(p[a+Z],x,y,z),g(p[c+Z],x-1,y,z),u),l(g(p[a1+Z],x,y-1,z),g(p[c1+Z],x-1,y-1,z),u),v),
             l(l(g(p[a+Z1],x,y,z-1),g(p[c+Z1],x-1,y,z-1),u),l(g(p[a1+Z1],x,y-1,z-1),g(p[c1+Z1],x-1,y-1,z-1),u),v),w)};
  n.fbm=(x,y,z,o)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*n(x,y,z);x=x*2.03+11.3;y=y*2.03+4.7;z=z*2.03+7.9;a*=.5}return s};
  return n;
}
/* a small tiling block of 3D noise the graphics card samples for everything: rock, waves, cloud, nebula */
function noiseBlock(S=64){
  const out=new Uint8Array(S*S*S*4),a=perlin(11),b=perlin(29),c=perlin(47),r=rng(5),P=7,pts=[];
  for(let i=0;i<P*P*P;i++)pts.push(r(),r(),r());
  let k=0;
  for(let z=0;z<S;z++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const u=x/S,v=y/S,w=z/S;
    const f=a(u*4,v*4,w*4,4)*.6+a(u*8,v*8,w*8,8)*.3+a(u*16,v*16,w*16,16)*.18;
    const g=b(u*8,v*8,w*8,8),h=c(u*8,v*8,w*8,8);
    let d=9;const X=u*P,Y=v*P,Z=w*P,ix=X|0,iy=Y|0,iz=Z|0;
    for(let q=-1;q<2;q++)for(let e=-1;e<2;e++)for(let s=-1;s<2;s++){
      const cx=ix+s,cy=iy+e,cz=iz+q,j=(((cz+P)%P*P+(cy+P)%P)*P+(cx+P)%P)*3;
      const dx=cx+pts[j]-X,dy=cy+pts[j+1]-Y,dz=cz+pts[j+2]-Z,t=dx*dx+dy*dy+dz*dz;if(t<d)d=t}
    out[k++]=clamp(f*.95+.5)*255;out[k++]=clamp(g*.72+.5)*255;out[k++]=clamp(Math.sqrt(d))*255;out[k++]=clamp(h*.72+.5)*255;
  }
  return{S,out};
}
