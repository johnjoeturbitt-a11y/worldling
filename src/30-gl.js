/* ---------- graphics plumbing ---------- */
const cv=document.getElementById('c');let gl=null;
const progs={};
function makeProgs(){
  const built=[];
  for(const[k,[vs,fs]]of Object.entries(SHADERS)){
    const p=gl.createProgram(),add=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\n'+s);gl.compileShader(h);gl.attachShader(p,h);return h};
    const a=add(gl.VERTEX_SHADER,vs),b=add(gl.FRAGMENT_SHADER,fs);gl.linkProgram(p);built.push([k,p,a,b])}
  return built}
function finishProg([k,p,a,b]){
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+': '+(gl.getShaderInfoLog(a)||gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p)));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const q=gl.getActiveUniform(p,i);u[q.name.replace('[0]','')]=[gl.getUniformLocation(p,q.name),q.type]}
  progs[k]={p,u}}
let cur=null;
function use(k,vals){cur=progs[k];gl.useProgram(cur.p);if(vals)set(vals);return cur}
function set(vals){
  for(const k in vals){const e=cur.u[k];if(!e)continue;const v=vals[k],l=e[0];
    switch(e[1]){
      case gl.FLOAT:v.length?gl.uniform1fv(l,v):gl.uniform1f(l,v);break;
      case gl.FLOAT_VEC2:gl.uniform2fv(l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(l,v);break;
      case gl.FLOAT_MAT3:gl.uniformMatrix3fv(l,false,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l,false,v);break;
      default:gl.uniform1i(l,v)}}}
/* parts: [location, size, data, perInstance, dynamic] */
function mesh(parts,index,mode){
  const m={vao:gl.createVertexArray(),n:0,mode:mode??gl.TRIANGLES,buf:[]};gl.bindVertexArray(m.vao);
  for(const[loc,size,data,div,dyn]of parts){
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);if(div)gl.vertexAttribDivisor(loc,1);
    m.buf[loc]=b;if(!div&&!m.n)m.n=data.length/size}
  if(index){const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);m.n=index.length;m.it=index instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}
  gl.bindVertexArray(null);return m}
function draw(m,count,inst){gl.bindVertexArray(m.vao);const n=count??m.n;
  if(m.it)inst!=null?gl.drawElementsInstanced(m.mode,n,m.it,0,inst):gl.drawElements(m.mode,n,m.it,0);
  else inst!=null?gl.drawArraysInstanced(m.mode,0,n,inst):gl.drawArrays(m.mode,0,n)}
function refill(m,loc,data,len){gl.bindBuffer(gl.ARRAY_BUFFER,m.buf[loc]);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,len)}
function bind(unit,target,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,t)}
function cube(size,ifmt,mips=1){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);gl.texStorage2D(gl.TEXTURE_CUBE_MAP,mips,ifmt,size,size);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,mips>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_CUBE_MAP,a,b);return t}
function target(w,h,ifmt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,ifmt,w,h);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}

/* ---------- shapes ---------- */
function cubeSphere(M){ /* a ball made from six curved squares, so cells are nearly even */
  const p=[],ix=[];
  for(let f=0;f<6;f++){const o=p.length/3;
    for(let j=0;j<=M;j++)for(let i=0;i<=M;i++)p.push(...faceDir(f,Math.tan((i/M*2-1)*PI/4),Math.tan((j/M*2-1)*PI/4)));
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const a=o+j*(M+1)+i,b=a+1,c=a+M+1,d=c+1;ix.push(a,c,b,b,c,d)}}
  return{p:new Float32Array(p),ix:p.length/3>65535?new Uint32Array(ix):new Uint16Array(ix)}}
function ico(sub){
  const t=(1+Math.sqrt(5))/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(V.norm);
  let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  while(sub--){const c={},m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;return c[k]??=(v.push(V.norm(V.add(v[a],v[b]))),v.length-1)};
    f=f.flatMap(([a,b,d])=>{const x=m(a,b),y=m(b,d),z=m(d,a);return[[a,x,z],[b,y,x],[d,z,y],[x,y,z]]})}
  return{v,f}}
function normals(v,f){const n=v.map(()=>[0,0,0]);for(const[a,b,c]of f){const q=V.cross(V.sub(v[b],v[a]),V.sub(v[c],v[a]));for(const i of[a,b,c])n[i]=V.add(n[i],q)}return n.map(V.norm)}
const flatF=a=>new Float32Array(a.flat());
function rockShape(seed,sub,amp){
  const n=perlin(seed),g=ico(sub),r=rng(seed),st=[.75+r()*.5,.7+r()*.35,.8+r()*.4];
  const v=g.v.map(d=>{const k=1+amp*(n.fbm(d[0]*1.4,d[1]*1.4,d[2]*1.4,3)*1.7-Math.max(0,.24-Math.abs(n(d[0]*2.3+9,d[1]*2.3,d[2]*2.3)))*.9);return[d[0]*k*lerp(1,st[0],amp*2),d[1]*k*lerp(1,st[1],amp*2),d[2]*k*lerp(1,st[2],amp*2)]});
  return[[[0,3,flatF(v)],[1,3,flatF(normals(v,g.f))]],new Uint16Array(g.f.flat())]}
/* plants and houses: one list of triangles each, with a part number saying which paint to use */
function builder(){const P=[],Nn=[],T=[],U=[];let part=0,M=null,uo=0;const NU=[-1,-1];
  const mv=p=>M?[M[0]+(p[0]*M[3]-p[2]*M[4])*M[5],M[1]+p[1]*M[5],M[2]+(p[0]*M[4]+p[2]*M[3])*M[5]]:p,rn=n=>M&&n?[n[0]*M[3]-n[2]*M[4],n[1],n[0]*M[4]+n[2]*M[3]]:n;
  const tri=(a,b,c,t,na,nb2,nc,ua=NU,ub=NU,uc=NU)=>{U.push(...ua,...ub,...uc);a=mv(a);b=mv(b);c=mv(c);na=rn(na);nb2=rn(nb2);nc=rn(nc);const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));P.push(...a,...b,...c);Nn.push(...(na||n),...(nb2||n),...(nc||n));t+=32*part;T.push(t,t,t)};
  return{tri,quad:(a,b,c,d,t,n)=>{const A=[uo,0],B=[uo+1,0],C=[uo+1,1],D=[uo,1];tri(a,b,c,t,n,n,n,A,B,C);tri(a,c,d,t,n,n,n,A,C,D)},
    /* marks what follows as a panel (a window or a door), so the paint knows to frame it */
    panel:on=>{uo=on?2:0},
    /* parts that move on their own (limbs, sails) carry a part number; move() places what follows */
    limb:k=>{part=k},move:(x=0,y=0,z=0,yaw=0,k=1)=>{M=[x,y,z,Math.cos(yaw),Math.sin(yaw),k]},still:()=>{M=null},
    cone(y0,y1,r0,r1,s,t,sm=1,ox=0,oz=0){for(let i=0;i<s;i++){const a=i/s*TAU,b=(i+1)/s*TAU,k=(r0-r1)/(y1-y0);
      const A=[Math.cos(a)*r0+ox,y0,Math.sin(a)*r0+oz],B=[Math.cos(b)*r0+ox,y0,Math.sin(b)*r0+oz],C=[Math.cos(b)*r1+ox,y1,Math.sin(b)*r1+oz],D=[Math.cos(a)*r1+ox,y1,Math.sin(a)*r1+oz];
      const na=V.norm([Math.cos(a),k,Math.sin(a)]),nn=V.norm([Math.cos(b),k,Math.sin(b)]);
      const u0=4+i/s,u1=4+(i+1)/s;tri(A,C,B,t,sm&&na,sm&&nn,sm&&nn,[u0,0],[u1,1],[u1,0]);if(r1>0)tri(A,D,C,t,sm&&na,sm&&na,sm&&nn,[u0,0],[u0,1],[u1,1])}},
    blob(c,r,sq,t,sub=1){const g=ico(sub);for(const f of g.f){const q=f.map(i=>g.v[i]),w=q.map(d=>[c[0]+d[0]*r,c[1]+d[1]*r*sq,c[2]+d[2]*r]);tri(w[0],w[1],w[2],t,...q.map(d=>V.norm([d[0],d[1]/sq,d[2]])))}},
    parts:()=>[[0,3,new Float32Array(P)],[1,3,new Float32Array(Nn)],[2,1,new Float32Array(T)],[6,2,new Float32Array(U)]]}}
const PLANTS=[
  ()=>{const b=builder();b.cone(0,.3,.075,.055,6,0);b.cone(.19,.66,.37,.04,10,1);b.cone(.46,.92,.29,.03,10,1);b.cone(.74,1.17,.19,0,10,1);return b.parts()},
  ()=>{const b=builder();b.cone(0,.42,.07,.05,5,0);b.blob([0,.66,0],.34,.88,1);b.blob([.19,.54,.08],.21,.85,1,0);b.blob([-.16,.56,-.12],.22,.85,1,0);return b.parts()},
  ()=>{const b=builder();b.cone(0,.6,.05,.035,5,0);b.blob([0,.68,0],.42,.34,1);b.blob([.2,.58,-.12],.24,.36,1,0);return b.parts()}];
function houseShape(){const b=builder(),w=.34,d=.26,h=.34,r=.62,e=.06;
  const A=[-w,0,d],B=[w,0,d],C=[w,0,-d],D=[-w,0,-d],a=[-w,h,d],c=[w,h,d],g=[w,h,-d],i=[-w,h,-d];
  b.quad(A,B,c,a,2);b.quad(C,D,i,g,2);b.quad(B,C,g,c,2);b.quad(D,A,a,i,2);
  b.tri(c,g,[w,r,0],2);b.tri(i,a,[-w,r,0],2);
  b.quad([-w-e,h-.03,d+e],[w+e,h-.03,d+e],[w+e,r+.02,0],[-w-e,r+.02,0],3);b.quad([w+e,h-.03,-d-e],[-w-e,h-.03,-d-e],[-w-e,r+.02,0],[w+e,r+.02,0],3);
  for(const s of[1,-1]){const z=s*(d+.006);for(const x of[-.16,.16]){const q=[[x-.075,.1,z],[x+.075,.1,z],[x+.075,.26,z],[x-.075,.26,z]];s>0?b.quad(...q,4):b.quad(q[1],q[0],q[3],q[2],4)}}
  for(const s of[1,-1]){const x=s*(w+.006),q=[[x,.1,.08],[x,.1,-.08],[x,.28,-.08],[x,.28,.08]];s>0?b.quad(...q,4):b.quad(q[1],q[0],q[3],q[2],4)}
  return b.parts()}
function whaleShape(){ /* long body, belly paint 6, flukes and fins */
  const v=[],n=[],t=[],R=10,S=14,rad=x=>.2*Math.pow(Math.sin(PI*Math.pow(x,.62)),.8)+.012;
  const pt=(i,j)=>{const x=i/S,a=j/R*TAU,r=rad(x);return[(.5-x)*1.3,Math.sin(a)*r*.88-(x*x)*.02,Math.cos(a)*r]};
  const b=builder();
  for(let i=0;i<S;i++)for(let j=0;j<R;j++){const A=pt(i,j),B=pt(i+1,j),C=pt(i+1,j+1),D=pt(i,j+1),na=q=>V.norm([(q[0])*.25,q[1],q[2]]);const low=j>=R*.55&&j<R*.95&&i<S*.62?6:5;
    b.tri(A,B,C,low,na(A),na(B),na(C));b.tri(A,C,D,low,na(A),na(C),na(D))}
  for(const s of[1,-1]){const p=[[-.6,0,0],[-.84,.02,s*.26],[-.72,.01,s*.03]],q=[[.2,-.08,s*.14],[-.02,-.16,s*.36],[.06,-.1,s*.13]];
    b.tri(p[0],p[1],p[2],5);b.tri(p[0],p[2],p[1],5);b.tri(q[0],q[1],q[2],5);b.tri(q[0],q[2],q[1],5)}
  return b.parts()}
