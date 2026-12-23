/* ---------- sound: everything is synthesised, all of it in one key ---------- */
const S={ctx:null,on:true};
const SCALE=[146.83,164.81,185,220,246.94,293.66,329.63,369.99,440,493.88,587.33,659.26,739.99,880];   /* D major, no fourth or seventh, so nothing clashes */
const CHORDS=[[73.42,110,164.81,185],[61.74,92.5,146.83,220],[49,98,146.83,185],[55,110,164.81,246.94],[73.42,110,146.83,277.18]];
function startSound(){
  if(S.ctx){if(S.ctx.state!=='running')S.ctx.resume().catch(()=>{});return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{const c=S.ctx=new C();S.out=c.createGain();S.out.gain.value=S.on?.8:0;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;S.out.connect(lim);lim.connect(c.destination);
    const len=c.sampleRate*3.6|0,b=c.createBuffer(2,len,c.sampleRate);for(let h=0;h<2;h++){const d=b.getChannelData(h);let y=0;for(let i=0;i<len;i++){const k=Math.pow(1-i/len,2.6);y+=((Math.random()*2-1)-y)*(.25+.6*k);d[i]=y*k}}
    S.rev=c.createConvolver();S.rev.buffer=b;const rg=c.createGain();rg.gain.value=.9;S.rev.connect(rg);rg.connect(S.out);
    S.dry=c.createGain();S.dry.gain.value=.55;S.dry.connect(S.out);
    const nb2=c.createBuffer(1,c.sampleRate*2,c.sampleRate),q=nb2.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;S.noise=nb2;
    /* pad: four voices, each a soft pair slightly out of tune */
    S.padF=c.createBiquadFilter();S.padF.type='lowpass';S.padF.frequency.value=420;S.padF.Q.value=.4;S.padG=c.createGain();S.padG.gain.value=0;S.padF.connect(S.padG);S.padG.connect(S.rev);S.padG.connect(S.dry);S.padG.gain.linearRampToValueAtTime(.16,c.currentTime+6);
    S.pad=CHORDS[0].map((f,i)=>[-1,1].map(d=>{const o=c.createOscillator(),g=c.createGain();o.type=i<2?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=d*(5+i*2);g.gain.value=i<2?.34:.075;o.connect(g);g.connect(S.padF);o.start();return o}));
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.045;lg.gain.value=170;lfo.connect(lg);lg.connect(S.padF.frequency);lfo.start();
    /* rumble under a rising mountain */
    const rn=c.createBufferSource();rn.buffer=nb2;rn.loop=true;const rf=c.createBiquadFilter();rf.type='lowpass';rf.frequency.value=95;S.rum=c.createGain();S.rum.gain.value=0;rn.connect(rf);rf.connect(S.rum);S.rum.connect(S.out);rn.start();
    S.chord=0;S.next=c.currentTime+14;S.pl=c.currentTime+5}catch(e){S.ctx=null}}
const live=()=>S.ctx&&S.on&&S.ctx.state==='running';
function tone(f,vol,dur,o={}){if(!live())return;const c=S.ctx,t=c.currentTime+(o.at||0),a=c.createOscillator(),g=c.createGain();a.type=o.type||'sine';a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+dur*.8);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o.att||.006));g.gain.exponentialRampToValueAtTime(.0001,t+dur);a.connect(g);
  let end=g;if(o.pan&&c.createStereoPanner){end=c.createStereoPanner();end.pan.value=o.pan;g.connect(end)}end.connect(S.rev);if(!o.wet)end.connect(S.dry);a.start(t);a.stop(t+dur+.05);
  if(o.fm){const m=c.createOscillator(),mg=c.createGain();m.frequency.value=f*o.fm;mg.gain.setValueAtTime(f*(o.fd||.8),t);mg.gain.exponentialRampToValueAtTime(.01,t+dur*.35);m.connect(mg);mg.connect(a.frequency);m.start(t);m.stop(t+dur)}}
function hiss(vol,dur,f0,f1,q=.8,o={}){if(!live())return;const c=S.ctx,t=c.currentTime+(o.at||0),n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=S.noise;n.loop=true;f.type=o.type||'bandpass';f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o.att||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);g.connect(S.rev);if(!o.wet)g.connect(S.dry);n.start(t,Math.random());n.stop(t+dur+.05)}
const note=i=>SCALE[clamp(i|0,0,SCALE.length-1)];
const bell=(i,v=.1,at=0,pan=0)=>tone(note(i)*2,v,2.6,{fm:3.01,fd:.55,at,pan});
const sfx={
  pull:p=>tone(note(2+p*6),.02,.18,{type:'triangle'}),
  fling:p=>{hiss(.09,.55,300,1500+900*p,.9,{att:.08});tone(note(3+p*5),.05,.9,{type:'triangle'})},
  boom:e=>{tone(92,.42*Math.min(1.4,.6+e*.4),1.3,{to:34});hiss(.26*Math.min(1.3,.5+e*.4),.8,900,120,.5,{type:'lowpass'})},
  splash:e=>{hiss(.16*Math.min(1.4,.6+e*.4),1.5,2600,500,.5);tone(150,.14,.6,{to:60});for(let i=0;i<4;i++)bell(6+Math.random()*6,.018,.1+i*.11,Math.random()*1.6-.8)},
  vent:()=>{tone(60,.4,2.2,{to:30});hiss(.2,2.4,400,90,.5,{type:'lowpass'});[0,3,5].forEach((n,i)=>bell(n,.05,.2+i*.18))},
  seed:()=>[0,2,3,5].forEach((n,i)=>bell(5+n+(Math.random()*2|0),.034,i*.07,Math.random()-.5)),
  hearth:n=>{hiss(.05,.7,600,2400,.7);[0,3,5,8].forEach((k,i)=>bell(k+n%3,.055,.08+i*.12))},
  lap:m=>bell(5+m%4*2,.06,0,.3),
  ring:()=>{for(let i=0;i<14;i++)bell(13-i%7+(i>6?-3:0),.04,i*.13,Math.sin(i)*.8);hiss(.1,3,2200,400,.5)},
  done:()=>[0,3,5,8,10,13].forEach((n,i)=>bell(n,.075,i*.13)),
  wonder:()=>[8,10,13,10,13].forEach((n,i)=>bell(n,.06,i*.11)),
  no:()=>tone(note(1),.05,.3,{type:'triangle'}),tick:()=>tone(note(8),.022,.09,{type:'triangle'})};
function stepSound(){
  if(!S.ctx)return;const c=S.ctx,t=c.currentTime;S.rum.gain.setTargetAtTime(W.hold>.5&&S.raising?.5:0,t,.12);if(!live())return;
  if(t>S.next){S.chord=(S.chord+1+(Math.random()<.3))%CHORDS.length;CHORDS[S.chord].forEach((f,i)=>S.pad[i].forEach(o=>o.frequency.setTargetAtTime(f,t+i*.25,.9)));S.next=t+13+Math.random()*5}
  /* stray notes, busier as the world fills with life */
  if(t>S.pl){const life=W.green*.7+W.hearths.length*.05;bell(3+Math.random()*(5+life*6),.016+.012*Math.random(),0,Math.random()*1.6-.8);if(Math.random()<.35)bell(5+Math.random()*7,.012,.3+Math.random()*.2,Math.random()*1.6-.8);S.pl=t+lerp(5.5,1.8,clamp(life))*(.6+Math.random())}}
function setSound(on){S.on=on;if(S.ctx)S.out.gain.setTargetAtTime(on?.8:0,S.ctx.currentTime,.15)}
