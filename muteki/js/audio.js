// 音。曲は bgm/*.mp3(FreePD ほか、著作権のない曲)。読めないときは、その場で合成した曲に切り替える。効果音はすべて合成
const Au=(()=>{
 let ac,mg,bg,sg,rv,dk,ag,pk,timer,cur=null,vol={b:.55,s:.8},nz,duckV=1,ambN='';
 const N={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
 const fq=n=>{const m=/^([A-G]#?)(\d)$/.exec(n);return 440*Math.pow(2,(N[m[1]]+(+m[2]-4)*12-9)/12)};
 function init(){if(ac){if(ac.state==='suspended')ac.resume();return}
  try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  mg=ac.createDynamicsCompressor();mg.connect(ac.destination);bg=ac.createGain();sg=ac.createGain();bg.gain.value=vol.b;sg.gain.value=vol.s;dk=ac.createGain();dk.gain.value=duckV;bg.connect(dk);dk.connect(mg);sg.connect(mg);ag=ac.createGain();ag.gain.value=cur?1:1.8;{const h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=90;ag.connect(h);h.connect(sg)}
  const L=ac.sampleRate*1.6,b=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}rv=ac.createConvolver();rv.buffer=b;const rg=ac.createGain();rg.gain.value=.22;rv.connect(rg);rg.connect(bg);
  nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  { // やわらかい雑音(環境音用。6秒)
   pk=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate);const p=pk.getChannelData(0);let a=0,b2=0,c=0;for(let i=0;i<p.length;i++){const w=Math.random()*2-1;a=.99765*a+w*.099;b2=.963*b2+w*.2965;c=.57*c+w*1.0527;p[i]=(a+b2+c+w*.1848)*.16}
   const m=ac.sampleRate*.4|0;for(let i=0;i<m;i++){const k=i/m;p[i]=p[i]*k+p[p.length-m+i]*(1-k)}}
  if(cur){const c=cur;cur=null;bgm(c)}if(ambN){const x=ambN;ambN='';amb(x)}}
 const env=(t,a,d,p,o)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d);g.connect(o||bg);return g};
 const osc=(ty,f,t,d,g)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.connect(g);o.start(t);o.stop(t+d);return o};
 const noise=(t,d,p,f,ty='highpass',o)=>{const s=ac.createBufferSource();s.buffer=nz;s.loop=true;const q=ac.createBiquadFilter();q.type=ty;q.frequency.value=f;const g=env(t,.002,d,p,o);s.connect(q);q.connect(g);s.start(t,Math.random());s.stop(t+d+.05)};
 const I={
  pl:(f,t,d,v)=>{const g=env(t,.004,Math.min(d*1.6,1.1),.2*v);osc('triangle',f,t,1.3,g);const h=env(t,.002,.12,.05*v);osc('square',f*2,t,.2,h)},
  mb:(f,t,d,v)=>{const g=env(t,.003,.34,.2*v);osc('sine',f,t,.5,g);const h=env(t,.001,.07,.09*v);osc('sine',f*4,t,.12,h)},
  bs:(f,t,d,v)=>{const g=env(t,.008,Math.max(.18,d*.95),.27*v);osc('triangle',f,t,d+.3,g);osc('sine',f,t,d+.3,g)},
  pd:(f,t,d,v)=>{const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=780;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05*v,t+d*.35);g.gain.linearRampToValueAtTime(0,t+d*1.08);q.connect(g);g.connect(bg);g.connect(rv);[1,1.006,.5].forEach(k=>osc('sawtooth',f*k,t,d*1.1,q))},
  ld:(f,t,d,v)=>{const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=2100;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085*v,t+.02);g.gain.setValueAtTime(.075*v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);q.connect(g);g.connect(bg);g.connect(rv);osc('square',f,t,d+.02,q);osc('sawtooth',f*1.004,t,d+.02,q)},
  bl:(f,t,d,v)=>{const g=env(t,.003,1.7,.13*v);g.connect(rv);osc('sine',f,t,2,g);const h=env(t,.002,.6,.05*v);osc('sine',f*2.76,t,.8,h)},
  pn:(f,t,d,v)=>{const g=env(t,.004,Math.min(1.9,d*2.2),.17*v);g.connect(rv);osc('triangle',f,t,2.1,g);const h=env(t,.003,.5,.04*v);osc('sine',f*2,t,.7,h)}
 };
 const dr={k:(t,v)=>{const g=env(t,.002,.16,.42*v);const o=osc('sine',120,t,.2,g);o.frequency.exponentialRampToValueAtTime(42,t+.12)},h:(t,v)=>noise(t,.035,.07*v,7000),s:(t,v)=>{noise(t,.11,.13*v,1800,'bandpass');},b:(t,v)=>noise(t,.18,.035*v,3000),w:(t,v)=>{const g=env(t,.001,.05,.13*v);osc('sine',880,t,.07,g)}};
 // 曲: q=8分音符の長さ, 各声部 [楽器,音量,"音:長さ ..."]
 const T={
  title:{b:66,v:[['pd',1,'D3:8 A#2:8 F3:8 C3:8'],['pd',.8,'A3:8 F3:8 A3:8 G3:8'],['pn',.9,'D5:2 A4:1 F4:1 A4:2 D5:2 C5:2 A#4:1 F4:1 D4:4 A4:2 C5:1 A4:1 F4:2 A4:2 G4:3 E4:1 C4:4'],['bs',.6,'D2:8 A#1:8 F2:8 C2:8']]},
  office:{b:92,sw:1,v:[['bs',.8,'D2:2 F2:2 A2:2 C3:2 G2:2 A#2:2 D3:2 F2:2 C2:2 E2:2 G2:2 A#2:2 A2:2 G2:2 E2:2 C#2:2'],['pl',.5,'-:1 F4:1 -:2 -:1 A4:1 -:2 -:1 A#4:1 -:2 -:1 D4:1 -:2 -:1 E4:1 -:2 -:1 G4:1 -:2 -:1 C#4:1 -:2 -:1 E4:1 -:2'],['mb',.55,'A4:2 F4:1 D4:1 -:4 A#4:2 G4:1 D4:1 -:4 G4:2 E4:1 C4:1 -:4 E4:1 F4:1 E4:1 C#4:1 -:4']],d:{h:'x.xxx.xxx.xxx.xx',k:'x.......x.......',b:'....x.......x...'}},
  search:{b:104,v:[['mb',.8,'A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 F4:1 C4:1 A3:1 C4:1 E4:1 C4:1 G3:1 B3:1 D4:1 B3:1'],['bs',.7,'A2:3 A2:1 E2:2 G2:2 A2:3 A2:1 F2:2 G2:2'],['pl',.6,'-:16 E5:2 D5:1 C5:1 B4:2 C5:2 A4:4 -:4 -:16 C5:2 B4:1 A4:1 G#4:2 B4:2 E4:4 -:4']],d:{h:'x.x.x.x.x.x.x.xx',w:'....x.......x...'}},
  court:{b:112,v:[['bs',.9,'C2:2 C2:1 C2:1 D#2:2 C2:2 G#1:2 G#1:1 G#1:1 A#1:2 B1:2'],['mb',.6,'C4:1 G4:1 D#4:1 G4:1 C4:1 G4:1 D#4:1 G4:1 C4:1 G#4:1 D#4:1 G#4:1 D4:1 G4:1 B3:1 G4:1'],['pd',.8,'D#3:8 C3:4 D3:4'],['ld',.45,'-:32 G4:3 F4:1 D#4:2 D4:2 C4:4 D4:4 D#4:3 D4:1 C4:2 A#3:2 B3:8']],d:{k:'x...x...x...x...',h:'..x...x...x...x.'}},
  shogen:{b:120,v:[['bs',.9,'E2:1 -:1 E2:1 E2:1 -:1 E2:1 G2:1 -:1 C2:1 -:1 C2:1 C2:1 -:1 D2:1 D#2:1 -:1'],['mb',.7,'E4:1 B3:1 G4:1 B3:1 F#4:1 B3:1 G4:1 B3:1 E4:1 C4:1 G4:1 C4:1 F#4:1 D4:1 A4:1 D#4:1'],['pd',.7,'E3:8 C3:4 B2:4']],d:{k:'x.....x.x.....x.',h:'x.x.x.x.x.x.x.x.',s:'....x.......x...'}},
  chase:{b:152,v:[['bs',1,'E2:1 E2:1 E3:1 E2:1 E2:1 E3:1 E2:1 E3:1 C2:1 C2:1 C3:1 C2:1 D2:1 D3:1 D2:1 D3:1 A1:1 A1:1 A2:1 A1:1 A1:1 A2:1 A1:1 A2:1 B1:1 B1:1 B2:1 B1:1 B1:1 B2:1 D#2:1 B2:1'],['ld',.95,'B4:3 A4:1 G4:2 F#4:2 G4:3 A4:1 B4:2 D5:2 C5:3 B4:1 A4:2 E4:2 F#4:3 G4:1 A4:2 D#4:2 E5:3 D5:1 B4:2 G4:2 C5:3 B4:1 A4:2 F#4:2 E4:2 G4:2 C5:2 B4:2 F#5:4 D#5:4'],['pl',.6,'E4:1 G4:1 B4:1 G4:1 E4:1 G4:1 B4:1 G4:1 C4:1 E4:1 G4:1 E4:1 D4:1 F#4:1 A4:1 F#4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 B3:1 D#4:1 F#4:1 D#4:1 B3:1 D#4:1 F#4:1 A4:1']],d:{k:'x..x..x.x..x..x.',h:'x.x.x.x.x.x.x.x.',s:'....x.......x..x'}},
  tense:{b:76,v:[['pd',1.2,'C3:8 C#3:8'],['bs',.7,'C2:4 C2:4 C#2:4 C2:4'],['bl',.5,'-:6 G5:2 -:6 F#5:2'],['mb',.4,'C5:1 -:3 C5:1 -:3 C#5:1 -:3 C5:1 -:3']],d:{w:'x.......x.......'}},
  sad:{b:62,v:[['pn',1,'F4:2 A4:2 C5:3 A#4:1 A4:2 F4:2 D4:4 D4:2 F4:2 A#4:3 A4:1 G4:4 C4:4 A4:2 C5:2 F5:3 E5:1 D5:2 C5:2 A4:4 A#4:2 A4:2 G4:2 E4:2 F4:8'],['pn',.55,'F3:2 C4:2 A3:2 C4:2 D3:2 A3:2 F3:2 A3:2 A#2:2 F3:2 D3:2 F3:2 C3:2 G3:2 E3:2 G3:2'],['pd',.8,'F3:8 D3:8 A#2:8 C3:8']]},
  truth:{b:84,v:[['bs',.8,'D2:8 D2:8 A#1:8 A1:8'],['pd',1.1,'D3:8 F3:8 D3:8 C#3:8'],['pd',.9,'A3:8 A3:8 F3:8 E3:8'],['pn',.8,'-:2 A4:1 D5:1 E5:2 F5:2 E5:3 D5:1 A4:4 -:2 A4:1 D5:1 F5:2 G5:2 E5:3 C#5:1 A4:4'],['mb',.4,'D4:1 A4:1 D4:1 A4:1 D4:1 A4:1 D4:1 A4:1']],d:{k:'x.......x.......'}},
  final:{b:144,v:[['bs',1,'D2:1 D2:1 D3:1 D2:1 D2:1 D3:1 D2:1 D3:1 A#1:1 A#1:1 A#2:1 A#1:1 A#1:1 A#2:1 A#1:1 A#2:1 F2:1 F2:1 F3:1 F2:1 F2:1 F3:1 F2:1 F3:1 C2:1 C2:1 C3:1 C2:1 A1:1 A2:1 C#2:1 E2:1'],['ld',1,'D5:2 A4:2 D5:1 E5:1 F5:2 E5:2 D5:1 C5:1 D5:4 C5:2 A4:2 F4:1 G4:1 A4:2 G4:4 E4:2 C#5:2 D5:2 A4:2 D5:1 E5:1 F5:2 G5:2 F5:1 E5:1 D5:4 F5:2 E5:1 D5:1 C5:2 A4:2 G4:2 A4:2 C#5:4'],['pl',.55,'D4:1 F4:1 A4:1 F4:1 D4:1 F4:1 A4:1 F4:1 A#3:1 D4:1 F4:1 D4:1 A#3:1 D4:1 F4:1 D4:1 C4:1 F4:1 A4:1 F4:1 C4:1 F4:1 A4:1 F4:1 C4:1 E4:1 G4:1 E4:1 C#4:1 E4:1 A4:1 E4:1'],['pd',.9,'D3:8 A#2:8 F3:8 C3:4 A2:4']],d:{k:'x..x..x.x..x..x.',h:'x.xxx.xxx.xxx.xx',s:'....x.......x...'}},
  end:{b:70,v:[['pn',1,'A4:2 C5:2 F5:4 E5:2 C5:2 A4:4 A#4:2 D5:2 F5:3 G5:1 E5:8 A4:2 C5:2 A5:4 G5:2 F5:2 D5:4 A#4:2 D5:2 E5:2 G5:2 F5:8'],['pn',.5,'F3:2 C4:2 A3:2 C4:2 A2:2 E3:2 C4:2 E3:2 A#2:2 F3:2 D4:2 F3:2 C3:2 G3:2 E4:2 G3:2'],['pd',.9,'F3:8 E3:8 D3:8 C3:8'],['bl',.35,'-:14 C6:2 -:14 A5:2']]}
 };
 const prs=s=>s.split(' ').map(x=>{const[a,b]=x.split(':');return[a,+b]});
 Object.values(T).forEach(t=>t.v.forEach(v=>{v[2]=prs(v[2]);v[3]=v[2].reduce((a,x)=>a+x[1],0)}));
 // [繰り返しの始まり, 終わり(秒)]
 const LP={"title":[2.508,58.549],"tense":[34.458,129.237],"final":[35.759,97.199],"office":[4.156,84.156],"search":[28.073,110.363],"court":[18.367,70.731],"shogen":[36.409,105.001],"ask":[37.732,92.649],"suiron":[22.918,78.918],"chase":[22.686,86.686],"teki":[9.868,67.898],"rush":[39.544,126.817],"fuan":[38.359,95.96],"sad":[35.085,109.743],"truth":[33.065,102.185],"end":[26.331,96.631],"kikan":[6.362,76.317]};
 const POS={};// 止めた曲を、すぐにまた流すときは、続きから
 const ST={chase:16.36,teki:4.0,final:17.9,rush:7.26};// 見せ場の曲は、静かな前奏を飛ばして、いちばん強いところから
 const ALT={ask:'search',suiron:'shogen',fuan:'tense',kikan:'end',teki:'final',rush:'chase'};
 let nowS=null;
 const fadeOut=(d=.5)=>{if(!nowS)return;const{s,g,id,t0,of}=nowS;nowS=null;try{const t=ac.currentTime;{let p=of+t-t0;const[a,b]=LP[id];if(p>b)p=a+(p-a)%(b-a);POS[id]={p,t}}g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+d);s.stop(t+d+.05)}catch(e){}};
 const FN={chase:'chase2',shogen:'shogen2'};// 曲を入れ替えたときは、ファイル名も変える（古い曲が残って鳴るのを防ぐ）
 // 曲の読み込み。次に使う曲を先に用意して、場面に遅れないようにする
 const RAW={},DEC=new Map(),ING={};
 const load=id=>{if(DEC.has(id)){const b=DEC.get(id);DEC.delete(id);DEC.set(id,b);return Promise.resolve(b)}if(ING[id])return ING[id];
  return ING[id]=(async()=>{try{if(!RAW[id]){const r=await fetch('bgm/'+(FN[id]||id)+'.mp3');if(!r.ok)throw 0;RAW[id]=await r.arrayBuffer()}
   const d=await new Promise((a,z)=>{const p=ac.decodeAudioData(RAW[id].slice(0),a,z);if(p&&p.catch)p.catch(z)});DEC.set(id,d);for(const k of DEC.keys()){if(DEC.size<=3)break;if(k!==cur&&k!==id)DEC.delete(k)}return d}finally{delete ING[id]}})()};
 const prep=id=>{if(ac&&LP[id]&&vol.b>0)load(id).catch(()=>{})};
 function bgm(id,fo,fi){if(id===cur)return;cur=id;if(timer){clearInterval(timer);timer=null}
  if(!ac)return;if(!tapeN.length){const t=ac.currentTime,a=ag.gain;a.cancelScheduledValues(t);a.setValueAtTime(a.value,t);a.linearRampToValueAtTime(agv(),t+(id?1:Math.max(1.6,fo||0)))}fadeOut(fo??(id?.6:.9));if(!id||!(T[id]||LP[id]))return;
  if(tapeN.length===0){bg.gain.cancelScheduledValues(ac.currentTime);bg.gain.setValueAtTime(vol.b,ac.currentTime)}
  if(!LP[id])return synth(id);
  load(id).then(b=>{if(cur!==id)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=LP[id][0];s.loopEnd=Math.min(LP[id][1],b.duration);s.connect(g);g.connect(bg);const t=ac.currentTime+.02;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.4,t+(fi||.12));const q=POS[id],of=q&&ac.currentTime-q.t<(ST[id]?20:150)&&id!=='title'?Math.max(0,q.p-.3):ST[id]||0;s.start(t,of);nowS={s,g,id,t0:t,of}}).catch(()=>{if(cur===id)synth(id)})}
 function synth(id){
  const t=T[id]||T[ALT[id]]||T.truth,q=30/t.b,st=ac.currentTime+.12;const p=t.v.map(()=>({i:0,n:st}));let ds=0,dn=st;
  const run=()=>{const lim=ac.currentTime+.35;t.v.forEach((v,k)=>{const s=p[k];while(s.n<lim){const[a,l]=v[2][s.i];if(a!=='-')I[v[0]](fq(a),Math.max(s.n,ac.currentTime),l*q,v[1]);s.n+=l*q;s.i=(s.i+1)%v[2].length}});
   if(t.d)while(dn<lim){for(const k in t.d)if(t.d[k][ds%16]==='x')dr[k](Math.max(dn,ac.currentTime),1);dn+=q;ds++}};
  run();timer=setInterval(run,120)}
 const stop=()=>{cur=null;if(timer)clearInterval(timer);timer=null;if(ac)fadeOut(.3);amb('')};
 // 曲だけを小さくする(1で元に戻る)
 const agv=()=>(!cur||duckV<.05)?1.5:.6;
 const duck=(v,d=1.2)=>{duckV=v;if(!ac)return;{const a=ag.gain,t=ac.currentTime;a.cancelScheduledValues(t);a.setValueAtTime(a.value,t);if(!tapeN.length)a.linearRampToValueAtTime(agv(),t+Math.max(.6,d))}const g=dk.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+d)};
 // ── 環境音(すべて合成) ──
 let ambL=[];
 const blip=(o,ty,f,t,d,v,f2)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0002,t+d);g.connect(o);const s=osc(ty,f,t,d+.05,g);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d*.6);return g};
 const nb=(o,t,d,v,f,ty='bandpass',q=1)=>{const s=ac.createBufferSource();s.buffer=nz;s.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0002,t+d);s.connect(b);b.connect(g);g.connect(o);s.start(t,Math.random());s.stop(t+d+.05)};
 const AMB={
  sea:(o,x)=>{const a=loopN(o,'lowpass',480,.4,.055),b=loopN(o,'bandpass',1500,.5,.012);x.st.push(a.s,b.s,lfo(a.g.gain,.083,.026),lfo(a.g.gain,.051,.014,.3),lfo(b.g.gain,.083,.007,1.2),lfo(b.b.frequency,.06,500))},
  wind:(o,x)=>{const a=loopN(o,'bandpass',420,2.0,.066),b=loopN(o,'lowpass',160,.5,.04);x.st.push(a.s,b.s,lfo(a.b.frequency,.071,150),lfo(a.b.frequency,.19,60),lfo(a.g.gain,.047,.034),lfo(b.g.gain,.06,.016))},
  rain:(o,x)=>{const a=loopN(o,'highpass',1900,.5,.030),b=loopN(o,'lowpass',520,.5,.045);x.st.push(a.s,b.s,lfo(a.g.gain,.07,.008));x.off.push(every(.12,.5,t=>nb(o,t,.03,.018+Math.random()*.02,2600+Math.random()*2600)),every(1.1,2.6,t=>blip(o,'sine',900+Math.random()*500,t,.09,.012,500)))},
  clocks:(o,x)=>{[[.5,3100,.030],[.61,2500,.020],[.83,1900,.018],[1.02,1250,.026]].forEach(([p,f,v],i)=>{let n=0,nx=ac.currentTime+.2+i*.17;const id=setInterval(()=>{if(ac.state!=='running')return;const now=ac.currentTime;if(nx<now)nx=now+.02;while(nx<now+.5){nb(o,nx,.022,v*(n%2?.75:1),f*(n%2?.86:1),'bandpass',3);nx+=p;n++}},250);x.off.push(()=>clearInterval(id))})},
  clock1:(o,x)=>{let n=0,nx=ac.currentTime+.3;const id=setInterval(()=>{if(ac.state!=='running')return;const now=ac.currentTime;if(nx<now)nx=now+.02;while(nx<now+.6){nb(o,nx,.03,n%2?.044:.056,n%2?1500:1850,'bandpass',4);blip(o,'sine',n%2?210:240,nx,.05,.018);nx+=1;n++}},300);x.off.push(()=>clearInterval(id))},
  hum:(o,x)=>{const g=ac.createGain();g.gain.value=.010;g.connect(o);[[100,1],[200,.5],[300,.28],[400,.10]].forEach(([f,v])=>{const k=ac.createGain();k.gain.value=v;k.connect(g);const s=ac.createOscillator();s.frequency.value=f;s.connect(k);s.start();x.st.push(s)});const b=loopN(o,'bandpass',3400,6,.004);x.st.push(b.s,lfo(g.gain,.13,.003))},
  room:(o,x)=>{const a=loopN(o,'lowpass',420,.4,.040);x.st.push(a.s,lfo(a.g.gain,.04,.008))},
  drip:(o,x)=>{x.off.push(every(2.4,6.2,t=>{const f=950+Math.random()*350;const g=blip(o,'sine',f,t,.11,.05,f*1.7);const k=ac.createGain();k.gain.value=.5;g.connect(k);k.connect(rv)}))},
  hiss:(o,x)=>{const a=loopN(o,'highpass',3200,.3,.016);x.st.push(a.s)},
  crowd:(o,x)=>{[[320,.05,.11],[520,.04,.17],[840,.022,.23]].forEach(([f,v,l],i)=>{const a=loopN(o,'bandpass',f,2.4,v);x.st.push(a.s,lfo(a.g.gain,l,v*.55,i*.4),lfo(a.b.frequency,l*2.3,f*.16),lfo(a.g.gain,l*9+1.3,v*.3))})},
  bugs:(o,x)=>{x.off.push(every(1.6,3.4,t=>{const f=4050+Math.random()*250;for(let i=0;i<16;i++){const g=blip(o,'sine',f,t+i*.052,.045,(.0115)*Math.sin((i+1)/17*Math.PI)+.0006)}}))},
  fogfar:(o,x)=>{x.off.push(every(19,34,t=>{const q=ac.createGain();q.gain.value=.16;q.connect(o);horn(t,1.7,1,q);horn(t+2.1,.6,1,q);horn(t+3,.6,1,q);setTimeout(()=>q.disconnect(),7000)}))},
  typefar:(o,x)=>{x.off.push(every(5,12,t=>{const n=6+Math.random()*9|0;let u=t;for(let i=0;i<n;i++){nb(o,u,.03,.030,1500,'bandpass',1.4);u+=.10+Math.random()*.10}if(Math.random()<.6)blip(o,'sine',2350,u+.12,.5,.006)}))},
  buoy:(o,x)=>{x.off.push(every(7,15,t=>{[0,.9+Math.random()*.5].forEach((k,i)=>{const g=blip(o,'sine',620,t+k,1.7,.016/(i+1));blip(o,'sine',1530,t+k,.9,.006/(i+1));g.connect(rv)})}))},
  creak:(o,x)=>{x.off.push(every(9,21,t=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.12);g.gain.linearRampToValueAtTime(0,t+.5);const q=ac.createBiquadFilter();q.type='bandpass';q.frequency.value=700;q.Q.value=3;q.connect(g);g.connect(o);const s=osc('sawtooth',62,t,.55,q);s.frequency.linearRampToValueAtTime(48+Math.random()*30,t+.5)}))},
  typing:(o,x)=>{let nx=ac.currentTime+.25,left=9;const id=setInterval(()=>{if(ac.state!=='running')return;const now=ac.currentTime;if(nx<now)nx=now+.02;while(nx<now+.5){key(o,nx,.95);left--;if(left<=0){left=7+Math.random()*9|0;if(Math.random()<.5)blip(o,'sine',2350,nx+.2,.6,.014);nx+=.75+Math.random()*.7}else nx+=.15+Math.random()*.13}},220);x.off.push(()=>clearInterval(id))},
  typing2:(o,x)=>{let nx=ac.currentTime+.4;const id=setInterval(()=>{if(ac.state!=='running')return;const now=ac.currentTime;if(nx<now)nx=now+.02;while(nx<now+.9){key(o,nx,1.3);nx+=.62+Math.random()*.34}},300);x.off.push(()=>clearInterval(id))},
  steps:(o,x)=>{x.off.push(every(16,34,t=>{const n=7+Math.random()*4|0;for(let i=0;i<n;i++){const v=.05*Math.sin((i+1)/(n+1)*Math.PI);nb(o,t+i*.62,.07,v,420,'lowpass',.8);nb(o,t+i*.62+.05,.03,v*.4,1500,'bandpass',1)}}))},
  pipe:(o,x)=>{x.off.push(every(14,30,t=>{const f=300+Math.random()*120;[1,2.76,5.4].forEach((m,i)=>{const g=blip(o,'sine',f*m,t,.7/(i+1),.020/(i+1));g.connect(rv)})}))},
  cloth:(o,x)=>{x.off.push(every(5,13,t=>{const s=ac.createBufferSource();s.buffer=pk;s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=1300+Math.random()*900;b.Q.value=.7;const g=ac.createGain(),d=.35+Math.random()*.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(g);g.connect(o);s.start(t,Math.random()*4);s.stop(t+d+.05)}))},
  tram:(o,x)=>{x.off.push(every(24,45,t=>{[0,.42].forEach(k=>{blip(o,'sine',1180,t+k,.8,.014);blip(o,'sine',2790,t+k,.4,.005)});const a=ac.createBufferSource();a.buffer=pk;a.loop=true;const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=260;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.10,t+3.5);g.gain.linearRampToValueAtTime(0,t+8);a.connect(b);b.connect(g);g.connect(o);a.start(t);a.stop(t+8.1)}))}
 };
 const loopN=(o,ty,f,q,v,buf)=>{const s=ac.createBufferSource();s.buffer=buf||pk;s.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=v;s.connect(b);b.connect(g);g.connect(o);s.start(0,Math.random()*5);return{s,b,g}};
 const lfo=(p,fr,d,ph=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=fr;g.gain.value=d;o.connect(g);g.connect(p);o.start(ac.currentTime+ph);return o};
 const every=(a,b,fn)=>{let id;const go=()=>{id=setTimeout(()=>{if(ac.state==='running'&&!document.hidden)try{fn(ac.currentTime+.03)}catch(e){}go()},(a+Math.random()*(b-a))*1000)};go();return()=>clearTimeout(id)};
 function amb(list,quick){list=list||'';if(list===ambN)return;ambN=list;if(!ac)return;const want=list.split(',').filter(Boolean);
  ambL=ambL.filter(x=>{if(want.includes(x.id))return true;const t=ac.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setValueAtTime(x.g.gain.value,t);x.g.gain.linearRampToValueAtTime(0,t+(x.id==='typing'?.04:quick?.3:1.4));x.off.forEach(f=>f());setTimeout(()=>{x.st.forEach(n=>{try{n.stop()}catch(e){}});x.g.disconnect()},1700);return false});
  want.forEach(id=>{if(!AMB[id]||ambL.some(x=>x.id===id))return;const g=ac.createGain();const t=ac.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(/^typing/.test(id)?.05:1.8));g.connect(ag);const x={id,g,st:[],off:[]};AMB[id](g,x);ambL.push(x)})}
 const horn=(t,d,v=1,o,far)=>{const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=420;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4*v,t+.18);g.gain.setValueAtTime(.4*v,t+d-.2);g.gain.linearRampToValueAtTime(0,t+d);q.connect(g);g.connect(o||sg);if(!o)g.connect(rv);else if(far){const e=ac.createGain();e.gain.value=.35;g.connect(e);e.connect(rv)}[87,88,131].forEach(f=>osc('sawtooth',f,t,d,q))};
 // 御厨のタイプ一打(低い機械・高い金具・紙)。全話で、この音だけを使う
 const key=(o,t,v=1,k=1)=>{nb(o,t,.045/k,.16*v,420*k,'bandpass',1.2);nb(o,t+.022/k,.022/k,.13*v,3300*k,'bandpass',2.4);nb(o,t+.040/k,.035/k,.17*v,1700*k,'bandpass',1.1)};
 const cup=(t,k=1,v=1)=>{[1040,1390,2310].forEach((f,i)=>blip(sg,'sine',f*k,t,.16-.03*i,.085*v/(i*.8+1)));blip(sg,'sine',185,t,.09,.22*v);nb(sg,t,.02,.12*v,1500,'bandpass',1)};
 const drum=(t,v=1,f=96)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.95*v,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.62);g.connect(sg);const w=ac.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*2.2)}w.curve=c;w.connect(g);const o=osc('sine',f*1.9,t,.7,w);o.frequency.exponentialRampToValueAtTime(f,t+.05);o.frequency.exponentialRampToValueAtTime(f*.42,t+.5);nb(sg,t,.07,.5*v,320,'lowpass',.7);nb(sg,t,.02,.32*v,2400,'bandpass',1)};
 const sweep=(t,d,f1,f2,v,q=1.2)=>{const s=ac.createBufferSource();s.buffer=nz;s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f1,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.72);g.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(g);g.connect(sg);s.start(t,Math.random());s.stop(t+d+.05)};
 const SE={
  swish:t=>{sweep(t,.34,500,5200,.55);sweep(t+.03,.3,1800,9000,.22)},
  don:t=>drum(t,.9,92),
  dodon:t=>{drum(t,1.05,78);drum(t+.13,.6,64);[2217,3322,4978].forEach((f,i)=>{const g=blip(sg,'sine',f,t,1.3-.3*i,.05/(i+1));g.connect(rv)});nb(sg,t,.9,.16,5200,'highpass',.6);[110,164.8,220].forEach(f=>{const g=env(t,.004,1.1,.11,sg);g.connect(rv);osc('sawtooth',f,t,1.2,g)})},
  zan:t=>{sweep(t,.16,900,7000,.6);nb(sg,t+.13,.05,.45,1500,'bandpass',.8);[2794,4186].forEach(f=>{const g=blip(sg,'sine',f,t+.13,.5,.06);g.connect(rv)});drum(t+.13,.5,110)},
  crash:t=>{nb(sg,t,.5,.6,2600,'highpass',.6);for(let i=0;i<16;i++){const u=t+.03+Math.random()*.7,f=2400+Math.random()*5200;blip(sg,'sine',f,u,.12+Math.random()*.2,.05)}for(let i=0;i<7;i++)nb(sg,t+.05+i*.07+Math.random()*.03,.05,.2*(1-i/8),3600+Math.random()*2500,'bandpass',1.4)},
  heart:t=>{[0,.24].forEach((k,i)=>{const g=env(t+k,.006,.2,i?.42:.62,sg);osc('sine',62,t+k,.26,g).frequency.exponentialRampToValueAtTime(38,t+k+.16)})},
  senko:t=>{for(let i=0;i<46;i++){const u=t+.25+Math.random()*3.6,v=.03+.05*Math.sin(Math.min(1,(u-t)/3.8)*Math.PI);nb(sg,u,.012,v,3600+Math.random()*3800,'bandpass',2);if(Math.random()<.35)nb(sg,u+.02,.02,v*.6,1900+Math.random()*900,'bandpass',2)}nb(sg,t,.18,.09,1600,'highpass',.7)},
  yunomi:t=>cup(t),yunomi2:t=>{cup(t);cup(t+.72,1.05,.9)},
  koma:t=>{nb(sg,t,.05,.30,900,'bandpass',1.6);nb(sg,t+.012,.03,.18,2100,'bandpass',1.8);blip(sg,'sine',330,t,.06,.14)},
  knock:t=>{blip(sg,'sine',170,t,.13,.30,130);nb(sg,t,.05,.16,520,'lowpass',.8)},
  drawer:t=>{const s=ac.createBufferSource();s.buffer=pk;s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(420,t);b.frequency.linearRampToValueAtTime(640,t+.4);b.Q.value=1.2;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.1);g.gain.linearRampToValueAtTime(.18,t+.36);g.gain.linearRampToValueAtTime(0,t+.42);s.connect(b);b.connect(g);g.connect(sg);s.start(t,1);s.stop(t+.5);blip(sg,'sine',200,t+.43,.08,.2);nb(sg,t+.43,.03,.12,900,'lowpass')},
  cloth:t=>{for(let i=0;i<3;i++)nb(sg,t+i*.16+Math.random()*.03,.2,.12,1100+i*260,'bandpass',.7)},
  bag:t=>{for(let i=0;i<4;i++)nb(sg,t+i*.06+Math.random()*.02,.07,.24,800+i*90,'bandpass',.8)},
  water:t=>{for(let i=0;i<7;i++){const u=t+i*.15+Math.random()*.06,f=380+Math.random()*260;blip(sg,'sine',f,u,.10,.06*Math.sin((i+1)/8*Math.PI),f*1.5)}nb(sg,t,1.1,.05,700,'lowpass',.6);blip(sg,'sine',1500,t+.95,.12,.03)},
  kan:t=>{blip(sg,'sine',240,t,.09,.26,410);nb(sg,t,.03,.2,2600,'bandpass',2);[760,1840].forEach(f=>blip(sg,'sine',f,t+.01,.22,.035));for(let i=0;i<5;i++)nb(sg,t+.26+i*.05,.05,.05,3600,'highpass')},
  hari:t=>{[[0,1],[.09,.5],[.23,.28],[.31,.16]].forEach(([k,v])=>{[2830,4470,6120].forEach((f,i)=>{const g=blip(sg,'sine',f*(1+k*.05),t+k,(.34-.08*i)*(.5+v*.5),.10*v/(i+1));if(!k)g.connect(rv)});nb(sg,t+k,.012,.10*v,5200,'highpass')})},
  suzu:t=>{[[3520,.09,.35],[5470,.05,.24],[8130,.022,.15]].forEach(([f,v,d])=>{const g=blip(sg,'sine',f,t,d,v);g.connect(rv);blip(sg,'sine',f*1.004,t+.07,d*.8,v*.5)})},
  isu:t=>{const s=ac.createBufferSource();s.buffer=pk;s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(150,t);b.frequency.linearRampToValueAtTime(260,t+.5);b.Q.value=2;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.8,t+.08);g.gain.linearRampToValueAtTime(.4,t+.4);g.gain.linearRampToValueAtTime(0,t+.52);s.connect(b);b.connect(g);g.connect(sg);g.connect(rv);s.start(t,2);s.stop(t+.6);nb(sg,t+.05,.4,.05,900,'bandpass',2)},
  fuda:t=>{blip(sg,'sine',610,t,.06,.16);nb(sg,t,.03,.18,1500,'bandpass',2);blip(sg,'sine',430,t+.35,.07,.18);nb(sg,t+.35,.04,.16,1000,'bandpass',1.5)},
  glass:t=>{[[4300,.07],[6900,.03]].forEach(([f,v])=>{blip(sg,'sine',f,t,.10,v);blip(sg,'sine',f*1.03,t+.16,.08,v*.6)})},
  nori:t=>{nb(sg,t,.06,.22,3800,'highpass',.7);for(let i=0;i<11;i++)nb(sg,t+.09+i*.05+Math.random()*.02,.03,.05+Math.random()*.05,3000+Math.random()*1800,'bandpass',1);nb(sg,t+.78,.22,.07,2000,'bandpass',.7)},
  lamp:t=>{nb(sg,t,.28,.10,620,'lowpass',.6);blip(sg,'sine',330,t+.06,.5,.05,392)},
  tick2:t=>{for(let i=0;i<4;i++){nb(sg,t+i*.5,.018,.42,2900,'bandpass',4);nb(sg,t+i*.5+.03,.014,.18,1800,'bandpass',4)}},
  hornfar:t=>{const q=ac.createGain();q.gain.value=.2;q.connect(sg);horn(t,1.9,1,q,1);horn(t+2.3,.6,1,q,1);horn(t+3.2,.6,1,q,1);setTimeout(()=>q.disconnect(),6500)},
  typeslow:t=>{let u=t,k=1;for(let i=0;i<9;i++){key(sg,u,1.5,k);u+=.15/k/k;k=Math.max(.42,k*.90)}const o=ac.createOscillator(),g=ac.createGain();u+=.12;o.type='sine';o.frequency.setValueAtTime(1500,u);o.frequency.exponentialRampToValueAtTime(420,u+1.7);g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(.2,u+.02);g.gain.exponentialRampToValueAtTime(.001,u+1.9);o.connect(g);g.connect(sg);o.start(u);o.stop(u+2)},
  typetape:t=>{const q=ac.createBiquadFilter();q.type='bandpass';q.frequency.value=1300;q.Q.value=.5;const g=ac.createGain();g.gain.value=1.1;q.connect(g);g.connect(sg);let u=t+.15;for(let i=0;i<11;i++){key(q,u,2.2);u+=.14+((i*7)%5)*.022}blip(q,'sine',2350,u+.1,.6,.06);nb(q,t,u-t+.7,.03,5000,'highpass');setTimeout(()=>g.disconnect(),4000)},
  typeone:t=>key(sg,t,1.8),
  tick:t=>noise(t,.018,.10,2600,'bandpass',sg),page:t=>{noise(t,.16,.13,2400,'bandpass',sg);noise(t+.05,.1,.09,5000,'highpass',sg)},
  stamp:t=>{const g=env(t,.002,.24,.7,sg);osc('sine',150,t,.3,g).frequency.exponentialRampToValueAtTime(46,t+.14);noise(t,.07,.4,900,'lowpass',sg)},
  hit:t=>{const g=env(t,.002,.4,.5,sg);osc('sawtooth',190,t,.5,g).frequency.exponentialRampToValueAtTime(50,t+.34);noise(t,.2,.25,700,'lowpass',sg)},
  out:t=>{const g=env(t,.004,.6,.2,sg);osc('sine',620,t,.7,g).frequency.exponentialRampToValueAtTime(140,t+.5)},
  ok:t=>{[784,1175].forEach((f,i)=>{const g=env(t+i*.09,.003,.7,.17,sg);g.connect(rv);osc('sine',f,t+i*.09,.9,g)})},
  get:t=>{[523,659,784,1047].forEach((f,i)=>{const g=env(t+i*.07,.003,.5,.12,sg);osc('triangle',f,t+i*.07,.6,g)})},
  shock:t=>{[196,208,277,392].forEach(f=>{const g=env(t,.004,1.3,.13,sg);g.connect(rv);osc('sawtooth',f,t,1.5,g)});noise(t,.3,.2,500,'lowpass',sg)},
  bell:t=>{[2637,3520].forEach((f,i)=>{const g=env(t+i*.03,.002,.7,.07,sg);osc('sine',f,t+i*.03,.8,g)})},
  type:t=>{for(let i=0;i<4;i++)noise(t+i*.085+Math.random()*.03,.03,.11,2200,'bandpass',sg)},
  stop:t=>{noise(t,.03,.16,2200,'bandpass',sg)},
  gavel:t=>{[0,.22].forEach(k=>{const g=env(t+k,.001,.13,.5,sg);osc('triangle',240,t+k,.16,g);noise(t+k,.05,.25,1200,'lowpass',sg)})},
  sw:t=>{noise(t,.02,.3,3200,'bandpass',sg);noise(t+.05,.02,.2,1800,'bandpass',sg)},
  shut:t=>{noise(t,.03,.3,3000,'bandpass',sg);noise(t+.09,.05,.25,1500,'bandpass',sg)},
  horn:t=>{horn(t,1.7,.8);horn(t+2.1,.6,.8);horn(t+3,.6,.8)},
  phone:t=>{for(let k=0;k<2;k++)for(let i=0;i<12;i++){const g=env(t+k*.8+i*.04,.001,.05,.09,sg);osc('sine',i%2?1760:1480,t+k*.8+i*.04,.06,g)}},
  door:t=>{const g=env(t,.004,.3,.4,sg);osc('sine',90,t,.4,g);noise(t,.1,.2,600,'lowpass',sg)},
  sel:t=>{const g=env(t,.002,.09,.12,sg);osc('sine',660,t,.12,g)},
  crack:t=>{for(let i=0;i<6;i++)noise(t+i*.03,.05,.22,4200,'highpass',sg)}
 };
 const se=id=>{if(ac&&SE[id]&&vol.s>0)try{SE[id](ac.currentTime+.005)}catch(e){}};
 // 放送の録音(1〜3曲目)
 let tapeN=[];
 function tape(k){init();if(!ac)return;tapeStop();const out=ac.createGain();out.gain.value=.9;out.connect(sg);tapeN=[out];const sv=bg.gain;sv.cancelScheduledValues(ac.currentTime);sv.setTargetAtTime(0,ac.currentTime,.05);ag.gain.cancelScheduledValues(ac.currentTime);ag.gain.setTargetAtTime(0,ac.currentTime,.06);
  {const t=ac.currentTime;nb(out,t,.05,.4,700,'lowpass');nb(out,t+.03,.02,.3,2400,'bandpass',2);const hs=loopN(out,'highpass',3000,.3,.018);hs.s.stop(t+16)}const far=ac.createBiquadFilter();far.type='highpass';far.frequency.value=190;far.connect(out);
  const M=[ 'E4:2 G4:2 A4:3 G4:1 E4:2 D4:2 C4:4 D4:2 E4:2 G4:3 E4:1 D4:8','C5:2 B4:1 A4:1 G4:2 E4:2 F4:3 G4:1 A4:4 G4:2 E4:2 D4:2 F4:2 E4:8','A4:2 C5:2 E5:3 D5:1 C5:2 A4:2 B4:4 A4:2 G4:2 E4:2 D4:2 E4:8'][k];
  let t=ac.currentTime+.3;const q=.24,t0=t;prs(M).forEach(([a,l],i)=>{if(a!=='-'){const f=fq(a),amp=k===1?.15:.09+.09*Math.abs(Math.sin(i*1.7+k));const f1=ac.createBiquadFilter();f1.type='bandpass';f1.frequency.value=1100;f1.Q.value=.7;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp*2.4,t+.06);g.gain.linearRampToValueAtTime(amp*1.7,t+l*q*.8);g.gain.linearRampToValueAtTime(0,t+l*q);f1.connect(g);g.connect(out);const o=osc('sawtooth',f,t,l*q,f1);const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=5.6;lg.gain.value=f*.011;lf.connect(lg);lg.connect(o.frequency);lf.start(t);lf.stop(t+l*q)}t+=l*q});
  if(k===0)[1.1,2.3,3.2,4.6,5.5,6.7,7.5].forEach(x=>[2794,3729].forEach((f,i)=>{const g=env(t0+x+i*.03,.002,.5,.09,out);osc('sine',f,t0+x+i*.03,.6,g)}));
  if(k===1)[1.6,5].forEach(x=>{horn(t0+x,1.2,.95,far);horn(t0+x+1.4,.4,.95,far);horn(t0+x+2,.4,.95,far)});
  const len=(t-t0)+.4;tapeN.push(setTimeout(()=>{sv.setTargetAtTime(vol.b,ac.currentTime,.3);ag.gain.setTargetAtTime(agv(),ac.currentTime,.4)},len*1000+400));return len}
 function tapeStop(){if(tapeN[0])try{tapeN[0].disconnect()}catch(e){}if(tapeN[1])clearTimeout(tapeN[1]);tapeN=[];if(ac){bg.gain.setTargetAtTime(vol.b,ac.currentTime,.2);ag.gain.setTargetAtTime(agv(),ac.currentTime,.3)}}
 const set=(b,s)=>{vol={b,s};if(ac){bg.gain.value=b;sg.gain.value=s}};
 document.addEventListener('visibilitychange',()=>{if(ac){document.hidden?ac.suspend():ac.resume()}});
 const credits=['Nostalgic Piano','Take the Sting Out','Martini Sunset','Hidden Truth','Driving Concern','The Drama','Beginning of Conflict','The Enemy','Evil Incoming','Horror Suspense','Think About It','Night Vigil','Isolation Waltz','Honor Bound','Winter','Burt’s Requiem'].map(x=>'「'+x+'」');
 return {credits,get playing(){return nowS&&nowS.id},get ctx(){return ac},init,bgm,stop,se,tape,tapeStop,set,duck,prep,amb,AMB,SE,get ambNow(){return ambL.map(x=>x.id).join(',')},get cur(){return cur}};
})();
