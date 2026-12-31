// 台本(story*.js)を読み、ゲームとして動かす
{
const $=(s,r=document)=>r.querySelector(s), G=$('#g'), box=$('#box'), nm=$('#nm'), tx=$('#tx'), nx=$('#nx'), bar=$('#bar'), ov=$('#ov'), hub=$('#hub'), file=$('#file'), fx=$('#fx'), cut=$('#cut'), chE=$('#ch'), bgE=$('#bg'), titleE=$('#title');
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SP={律:'ritsu',栞:'toki',御厨:'mikuriya',鷹司:'takatsukasa',轟:'todoroki',白鷺:'shirasagi',キヌ:'kinu',克也:'katsuya',徳さん:'tokusan',すず:'suzu',蜂須賀:'hachisuka',花房:'reiko',音無:'otonashi',椿:'tsubaki',丑松:'ushimatsu',沖津:'okitsu'};
const NAME=Object.fromEntries(Object.entries(SP).map(([a,b])=>[b,a]));
const OPP={todoroki:1,shirasagi:1};
// ── 台本の読み込み ──
const P=[],L={};
function line(s){ // せりふ・地の文
 let m=/^([^\s「」（）@#]{1,8}?)(?:\((\w+)\))?「([\s\S]*)」$/.exec(s);
 if(m&&(SP[m[1]]||/^[？\u4e00-\u9fff\u3040-\u30ffー・]+$/.test(m[1])))return{t:'say',n:m[1],w:SP[m[1]],e:m[2]||'n',s:m[3]};
 if(/^（.*）$/.test(s))return{t:'th',s};
 return{t:'nar',s};
}
function cmd(s){
 const m=/^@(\w+)\s*(.*)$/.exec(s);return m?{t:m[1],a:m[2].trim()}:line(s);
}
function parse(txt){
 const ls=txt.split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('//'));
 for(let i=0;i<ls.length;i++){const s=ls[i];
  if(s[0]==='#'){L[s.slice(1).trim()]=P.length;continue}
  if(s[0]!=='@'){P.push(line(s));continue}
  const o=cmd(s);const pick=re=>{const r=[];while(i+1<ls.length&&re.test(ls[i+1]))r.push(ls[++i]);return r};
  if(o.t==='quiz'||o.t==='write'){o.o=pick(/^[*-] /).map(x=>{const[a,b]=x.slice(2).split(' => ');return{ok:x[0]==='*',s:a,r:b}})}
  else if(o.t==='choice'){o.o=pick(/^- /).map(x=>{const[a,b]=x.slice(2).split(' -> ');return{s:a,to:b}})}
  else if(o.t==='order'){o.o=pick(/^\d /).map(x=>x.slice(2))}
  else if(o.t==='present'||o.t==='point'){const q=o.a.split('|').map(x=>x.trim());if(o.t==='present'){o.q=q[0];o.ans=q[1].split(',')}else{o.tg=q[0];o.q=q[1];o.id=q[2]}o.near={};o.h=[];
   pick(/^[~?] /).forEach(x=>{if(x[0]==='?')o.h.push(line(x.slice(2)));else{const k=/^~ (\S+) (.*)$/.exec(x);k[1].split(',').forEach(q=>o.near[q]=line(k[2]))}})}
  else if(o.t==='rush'){const q=o.a.split('|').map(x=>x.trim());o.ti=q[0];o.w=q[1];o.r=[];let c=null;
   while(ls[++i]!=='@end'){const x=ls[i];if(x===undefined)throw Error('no @end '+s);const m=/^= (?:\((\w+)\))?「(.*)」$/.exec(x);
    if(m){c={e:m[1]||'angry',s:m[2],o:[]};o.r.push(c)}else if(/^[*-] /.test(x)){const[a,b]=x.slice(2).split(' => ');c.o.push({ok:x[0]==='*',s:a,r:b})}else throw Error('bad rush '+x)}}
  else if(o.t==='testimony'||o.t==='debate'){const q=o.a.split('|').map(x=>x.trim());o.ti=q[0];o.w=q[1];o.bul=(q[2]||'').split(',').filter(Boolean);o.st=[];o.h=[];let c=null;
   while(ls[++i]!=='@end'){const x=ls[i];if(x===undefined)throw Error('no @end '+s);
    if(x[0]==='='){const m=/^= (?:\?([!\w:]+) )?(?:([^\s「(]+)(?:\((\w+)\))? ?)?「(.*)」$/.exec(x);if(!m)throw Error('bad stmt '+x);c={f:m[1],n:m[2],w:m[2]?SP[m[2]]:o.w,e:m[3]||'n',s:m[4],p:[],ans:{},near:{}};o.st.push(c)}
    else if(x[0]==='>')c.p.push(cmd(x.slice(1).trim()));
    else if(x[0]==='!'){const m=/^! (\S+) -> (\S+)$/.exec(x);m[1].split(',').forEach(k=>c.ans[k]=m[2])}
    else if(x[0]==='~'){const m=/^~ (\S+) (.*)$/.exec(x);m[1].split(',').forEach(k=>c.near[k]=line(m[2]))}
    else if(x[0]==='?')o.h.push(line(x.slice(1).trim()));
    else throw Error('bad line '+x)}}
  else if(o.t==='hub'){const q=o.a.split('|').map(x=>x.trim());o.id=q[0];o.q=q[1];o.pl=[];let pl;
   while(ls[++i]!=='@endhub'){const x=ls[i];const m=/^@(\w+)\s*(.*)$/.exec(x);if(!m)throw Error('hub '+x);const a=m[2].split('|').map(y=>y.trim());
    if(m[1]==='place'){pl={id:a[0],n:a[1],bg:a[2],f:a[3],sp:[],tk:[]};o.pl.push(pl)}
    else if(m[1]==='spot')pl.sp.push({r:a[0].split(',').map(Number),n:a[1],l:a[2],f:a[3]});
    else if(m[1]==='talk')pl.tk.push({n:a[0],l:a[1],f:a[2]});
    else if(m[1]==='need'){o.need=a[0].split(' ');o.to=a[1]}}}
  P.push(o)}
}
STORY.forEach(parse);
const near=[],TX=new Set(['say','th','nar','quiz','write','choice','present','point','order','testimony','debate','rush','hub','card','letter','sys','film','chap']);{const inv={};for(const k in L)(inv[L[k]]=inv[L[k]]||[]).push(k);let lb='start',b=0,n=0;for(let i=0;i<P.length;i++){if(inv[i]){lb=inv[i][0];b=i;n=0}near[i]=[lb,i-b,n];if(TX.has(P[i].t))n++}}
const pcAt=at=>{if(!at||!(at.lb in L))return 0;const s=L[at.lb];if(at.n===undefined)return s+at.of;for(let i=s,n=0;i<P.length;i++)if(TX.has(P[i].t)&&n++===at.n)return i;return s};
// 前の版の記録から続けても困らないように、そこまでに手に入るはずの証拠・人物・謎をそろえる
const fillTo=()=>{for(let i=L['ch'+S.ch]??S.pc;i<S.pc;i++){const o=P[i],k=o.t==='ev'||o.t==='evq'?'ev':o.t==='pe'?'pe':o.t==='memo'?'mm':'';if(k)o.a.split(/\s+/).forEach(x=>{if(!S[k].includes(x))S[k].push(x)});else if(o.t==='evdel')S.ev=S.ev.filter(x=>x!==o.a)}};
// ── 状態 ──
const K='kensho.v1';
const mem={};
const st={get(k){try{return JSON.parse(localStorage.getItem(K+k)??mem[k]??null)}catch(e){try{return JSON.parse(mem[k]??null)}catch(x){return null}}},set(k,v){mem[k]=JSON.stringify(v);try{localStorage.setItem(K+k,mem[k])}catch(e){}},del(k){delete mem[k];try{localStorage.removeItem(K+k)}catch(e){}}};
const M=Object.assign({un:1,clear:0,b:.55,s:.8,sp:26,rb:1,fx:1,tm:1,sc:0,rank:{},fus:{}},st.get('.meta')||{});
Ruby.on=!!M.rb;
const saveM=()=>{M.t=Date.now();st.set('.meta',M);Cloud.push('meta')};
// 記録は、この画面の中(localStorage)と、作品の保存場所(claude の db)の両方に残す。更新や別の端末でも、つづきから遊べるように
const Cloud=(()=>{let db=null,base='',state='wait',busy=null;const dirty=new Set(),err=e=>{console.warn('記録',e)};
 const body=k=>k==='meta'?M:st.get('.save');
 const flush=async()=>{if(!db||busy)return busy;busy=(async()=>{try{while(dirty.size){const k=[...dirty][0];dirty.delete(k);const v=body(k);await db.doc(base+k).set({j:v?JSON.stringify(v):'',t:v?v.t||1:Date.now()})}}catch(e){err(e)}finally{busy=null}})();return busy};
 let tm=null;const push=k=>{dirty.add(k);if(!db)return;if(!tm)tm=setTimeout(()=>{tm=null;flush()},5000)};
 const now=()=>{clearTimeout(tm);tm=null;if(dirty.size)flush()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)now()});addEventListener('pagehide',now);
 const read=async k=>{const s=await db.doc(base+k).get();if(!s.exists)return null;const d=s.data();try{return d.j?{v:JSON.parse(d.j),t:d.t}:{v:null,t:d.t}}catch(e){return null}};
 const ready=(async()=>{await sleep(0);try{const c=window.claude;if(!c||!c.use)return;const[d,u]=await Promise.all([c.use('db'),c.use('user')]);if(!d||!u)return;const id=await u.id();if(!id)return;db=d;base='data/users/'+id+'/';
  const[m,s]=await Promise.all([read('meta'),read('save')]);
  if(m&&m.v){const o=m.v,nw=(o.t||0)>(M.t||0);M.un=Math.max(M.un,o.un||1);M.clear=Math.max(M.clear,o.clear||0);M.rank={...o.rank,...M.rank};M.fus={...o.fus,...M.fus};if(nw)for(const k of['b','s','sp','rb'])if(k in o)M[k]=o[k];Au.set(M.b,M.s);Ruby.on=!!M.rb}
  st.set('.meta',M);dirty.add('meta');const l=st.get('.save');
  if(!playing()){if(s&&s.v&&(!l||(l.t?(s.t||0)>l.t:(s.v.ch||0)>(l.ch||0))))st.set('.save',s.v);else if(s&&!s.v&&l&&s.t>(l.t||0))st.del('.save');else if(l)dirty.add('save')}
  flush()}catch(e){err(e)}finally{state=db?'ok':'none';if(!titleE.hidden)drawTitle()}})();
 return{push,now,ready,get state(){return state}}})();
let began=false;const playing=()=>began;
const fresh=()=>({pc:0,ch:0,ev:[],evt:{},pe:[],mm:[],mok:[],f:{},fus:{...M.fus},hp:5,miss:0,vis:{bg:'title',who:null,e:'n',bgm:null,court:0,seat:{},cut:null,where:''},vs:{},log:[]});
let S=fresh(),depth=0,run=0,waiting=null,fast=false,keep=null,cur=null;
const cond=f=>{if(!f)return true;return f.split(' ').every(x=>{const n=x[0]==='!';if(n)x=x.slice(1);let v;if(x.startsWith('fus:'))v=S.fus[x.slice(4)]&&S.fus[x.slice(4)]<5;else if(x.startsWith('ev:'))v=S.ev.includes(x.slice(3));else v=S.f[x];return n?!v:!!v})};
function saveAt(pc){if(depth)return;const[lb,of,n]=near[pc];keep={lb,of,n};store()}
function store(){if(!keep)return;st.set('.save',{...S,log:S.log.slice(-60),at:keep,t:Date.now()});Cloud.push('save')}
// 待ち: 途中でタイトルに戻ったら二度と続きが動かないようにする
const W=(type,fn,info)=>new Promise(res=>{const tk=run;waiting={type,info};if(type!=='adv')G.classList.remove('yell');fn(v=>{if(tk!==run)return;waiting=null;res(v)})});
// ── 表示 ──
const LAMP=on=>`<svg viewBox="0 0 17 22"><path d="M4 7h9l2 11H2Z" fill="${on?'#ffe08a':'#31474c'}" stroke="#14181c" stroke-width="1.6"/><path d="M5 7V4h7v3M8.500 4V1" fill="none" stroke="#14181c" stroke-width="1.8"/><path d="M1 18h15v3H1Z" fill="#14181c"/>${on?'<path d="M8.500 9q3 4 0 7q-3 -3 0 -7Z" fill="#c8402f"/>':''}</svg>`;
function top(){$('#where').innerHTML=R(S.vis.where||'');$('#lamps').innerHTML=S.vis.court?[0,1,2,3,4].map(i=>`<span class="lm${i<(S.vis.veil||0)?' vl':''}">${LAMP(i<S.hp)}</span>`).join(''):''}
// 版画(小林清親)。読めないときは、もとの切り絵に戻す
const IMG={tou:['17%','title'],machi:['7%','street'],ame:['94%','street'],hanabi:['86%','title'],yakan:['30%','street'],futari:['44%','stairs:night'],ryogoku:['88%','title'],asa:['70%','title:clear'],yuki:['30%','street'],kaji:['60%','court'],kiri:['14%','title']};
const art=id=>{if(!id.startsWith('img:'))return BG.svg(id);const k=id.slice(4),m=IMG[k];return`<img src="img/${k}.webp" alt="" draggable="false" style="object-position:${m[0]} 50%" data-f="${m[1]}">`};
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.dataset.f){const d=mk('div','',BG.svg(t.dataset.f));t.replaceWith(d.firstChild)}},true);
const pre=(...k)=>k.forEach(x=>{const i=new Image();i.src=`img/${x}.webp`});
const TI=()=>M.clear?art('img:asa'):`<picture><source media="(min-aspect-ratio:1/1) and (max-height:760px)" srcset="img/title_w.webp"><img src="img/title.webp" alt="" draggable="false"></picture>`;
let bgNow='';
function setBg(id){const ch=S.vis.bg!==id;S.vis.bg=id;snd();if(ch&&S.vis.hub)lv(.7);if(bgNow===id)return;bgNow=id;bgE.innerHTML=art(id);bgE.classList.remove('cf');void bgE.offsetWidth;bgE.classList.add('cf')}
let chNow='';
const chOpt=()=>({shard:S.ch>=3,sode:!!S.f.sode,...(S.f.w941||S.f.newpe?{h:9+41/60,m:41,dry:1}:{})});
function setCh(w,e='n'){S.vis.who=w;S.vis.e=e;const k=w?w+e+(S.f.w941?1:0)+(S.f.sode?'s':''):'';if(k===chNow)return;const same=w&&chNow.startsWith(w);chNow=k;chE.className='';chE.innerHTML=w&&Chars.D[w]?Chars.svg(w,e,chOpt()):'';if(w&&!same){void chE.offsetWidth;chE.classList.add('in')}}
// 見せ場の一枚絵。読めないときは、出さずに場面を続ける
const illE=$('#ill');let illNow='';
function setIll(a){S.vis.ill=a||null;if((a||'')===illNow)return;illNow=a||'';if(!a){illE.className='';illE.setAttribute('aria-hidden','true');return}
 const i=new Image();i.alt='';i.draggable=false;i.onerror=()=>{illE.className=''};i.src=`img/ill/${a}.webp`;illE.innerHTML='';illE.append(i);void illE.offsetWidth;illE.className='on '+a}
const SEAT={ritsu:'seat',toki:'seat',shirasagi:'seatS',takatsukasa:'judge'};
function setCut(a){S.vis.cut=a;cut.className='';if(!a){cut.hidden=true;return}cut.hidden=false;cut.innerHTML='<div>'+(a.startsWith('bg:')?BG.svg(a.slice(3)):EvArt.svg(a))+'</div>'}
const R=s=>Ruby.html(s);
const fmtP=s=>R(s.replace(/《/g,'<em>').replace(/》/g,'</em>').replace(/\\n/g,'\n'));
// ‖ は台詞の途中の、ひと呼吸(0.4秒)。画面には出さない
const fmt=s=>R(s.replace(/‖/g,'').replace(/《/g,'<em>').replace(/》/g,'</em>').replace(/\\n/g,'\n'));
const plain=s=>s.replace(/[《》‖]/g,'').replace(/\\n/g,'\n');
function buttons(l){bar.hidden=!l.length;bar.innerHTML='';l.forEach(b=>{const e=mk('button',b.c||'',R(b.n));if(b.id)e.id=b.id;e.onclick=ev=>{ev.stopPropagation();Au.init();b.f(e)};bar.append(e)})}
function stdBar(){buttons([{n:'ログ',f:openLog},{n:'早送り',c:fast?'on':'',id:'b-fast',f:()=>{fast=!fast;$('#b-fast').classList.toggle('on',fast);if(fast&&adv)adv()}},{n:'証拠ファイル',c:'big',id:'b-file',f:()=>openFile({})},{n:'設定',f:openSet}])}
let adv=null;
async function text(o,cls){
 G.classList.toggle('yell',o.e==='shout'&&!fast);
 box.hidden=false;hub.hidden=true;box.className=cls||'';last=o;nm.innerHTML=R(o.n||'');
 S.log.push([o.n||'',plain(o.s)]);if(S.log.length>150)S.log.shift();
 const h=fmt(o.s);nx.classList.add('off');
 if(!fast&&M.sp>0){tx.innerHTML='';const parts=[];fmtP(o.s).replace(/<ruby>.*?<\/ruby>|<em>|<\/em>|[\s\S]/g,x=>parts.push(x));let done=false;adv=()=>{done=true};let em=null;
  for(let i=0;i<parts.length&&!done;i++){const p=parts[i];if(p==='<em>'){em=mk('em');tx.append(em);continue}if(p==='</em>'){em=null;continue}if(p==='‖'){for(let k=0;k<8&&!done;k++)await sleep(50);continue}const rb=p[0]==='<';if(rb)(em||tx).insertAdjacentHTML('beforeend',p);else(em||tx).append(p);if(i%2===0&&!S.vis.quiet&&!/^[\s、。…—！？「」『』（）《》・]/.test(p))Au.se('tick');const q=M.sp*pace;await sleep(/^[、。…—！？]/.test(p)?q*3.2:rb?q*(p.indexOf('<rt>')-6):q)}}
 pace=1;
 tx.innerHTML=h;nx.classList.remove('off');adv=null;
 if(fast){await sleep(22);if(fast)return}
 await W('adv',r=>{adv=()=>{adv=null;r()}});
}
let hubR=null,last=null,pace=1;
// 場所ごとの環境音。S.vis.amb があればそちらを優先
const snd=()=>{const v=S.vis;const base=v.quiet?'':(v.amb??AM(v.bg,S.ch));Au.amb([base,v.ty?(v.ty===2?'typing2':v.quiet?'':'typing'):''].filter(Boolean).join(','),!!v.quiet)};
const AM=(b,c)=>{if(!b)return '';const k=b.split(':')[0];if(b.startsWith('img:'))return '';return (AMC[c]&&AMC[c][k])??AMD[k]??''};
// 次に流れる曲を、先に読んでおく
let ahT;const ahead=id=>{clearTimeout(ahT);const a=S.pc;ahT=setTimeout(()=>{for(let i=a,n=0;i<P.length&&i<a+260&&n<2;i++)if(P[i].t==='bgm'||P[i].t==='kime'){const k=P[i].t==='bgm'?P[i].a.split(/\s+/)[0]:(P[i].a.split('|')[2]||'').trim();if(k&&k!=='off'&&k!==id){Au.prep(k);n++;id=k}}},1200)};
const AMD={office:'sea',record:'room',archive:'room,pipe',court:'room,cloth',wit:'room,cloth',seat:'room,cloth',seatS:'room,cloth',judge:'room,cloth',workshop:'clocks',street:'wind,tram',cell:'room,steps',studio:'rain,creak',darkroom:'hum,drip',stage:'room,creak',booth:'hum',upper:'room,wind',dressing:'hum,cloth',tower:'wind,sea',guard:'clock1',chief:'clock1',stairs:'wind,sea'},
 AMC={2:{office:'rain'},5:{office:'wind'}};
// 調べる場面での曲の大きさ(場所ごと)。0の所では、曲が消えて場所の音だけになる
const PV={cell:.5,dressing:.5,'darkroom:red':0,tower:0,stairs:0},PVC={5:{cell:0,record:.5,chief:.5,office:0}};
const lv=d=>{const b=S.vis.bg||'',k=b.split(':')[0];const q=(S.vis.vol??1)*(S.vis.hub?((PVC[S.ch]||{})[k]??PV[b]??PV[k]??1):1);Au.duck(q>=1?1:Math.pow(q,.75),d)};
const refresh=()=>{if(waiting&&waiting.type==='hub'&&hubR)hubR();else if(waiting&&waiting.type==='tes'){const s=waiting.info.s;tx.innerHTML=fmt(s.s)}else if(last&&!box.hidden){nm.innerHTML=R(last.n||'');tx.innerHTML=fmt(last.s)}if(!bar.hidden&&!(waiting&&waiting.type==='tes'))stdBar()};
box.onclick=()=>{Au.init();if(adv)adv()};
G.addEventListener('click',e=>{if(e.target.closest('button,#file,#ov,#hub,#title,#box'))return;Au.init();if(adv)adv()});
addEventListener('keydown',e=>{if(['Enter',' ','ArrowRight'].includes(e.key)&&adv&&file.hidden&&ov.hidden&&!/BUTTON|INPUT/.test(document.activeElement.tagName)){e.preventDefault();adv()}});
async function say(o){
 if(o.t==='say'){const w=o.w;S.vis.look=0;
  if(w&&S.vis.court){setBg(S.vis.seat[w]||SEAT[w]||'wit');setCh(w,o.e)}
  else if(w&&w!=='ritsu')setCh(w,o.e);
  G.classList.toggle('up',!!S.vis.up&&!fast);
  await text(o,S.f.fin&&w==='toki'?'th':'')}
 else if(o.t==='th'){if(S.vis.court&&!S.vis.look){setBg('seat');setCh('ritsu',S.vis.who==='ritsu'?S.vis.e:'think')}await text({n:'',s:o.s},'th')}
 else await text({n:'',s:o.s},'nar')}
// 音を文字でも見せる（設定で「あり」のとき）
const CAP={door:'扉の音',phone:'電話のベル',knock:'こつん、と叩く音',yunomi:'湯呑みを置く音',yunomi2:'湯呑みを、ふたつ置く音',gavel:'木槌の音',glass:'硝子のような、かたい音',isu:'椅子を引く音',fuda:'札の返る音',suzu:'チリ、と鈴の音',bell:'チリン、と高い鈴の音',typeslow:'タイプの音が、間のびしていく……チィーーン',typetape:'カタカタカタ……チン',hari:'からん、と針の落ちる音',stamp:'判を押す音',page:'頁をめくる音',nori:'ぱり、と糊のはがれる音',senko:'線香花火の、はぜる音',hornfar:'霧笛　長く一度、短く二度',heart:'胸の鳴る音',tick2:'こち、こち、と針の音',bag:'紙袋の、かさりという音',cloth:'布の、すれる音',shut:'かしゃん、とシャッターの音',water:'水の音',koma:'駒を置く音',kan:'缶の転がる音',dodon:'どどん！',crash:'がしゃん！'};
let capT;const capS=s=>{let e=$('#cap');if(!e){e=mk('div');e.id='cap';G.append(e)}e.innerHTML='♪ '+R(s);e.className='';void e.offsetWidth;e.className='on';clearTimeout(capT);capT=setTimeout(()=>{e.className=''},2600)};
const flash=c=>{if(!M.fx)return;const e=mk('div',c);fx.append(e);setTimeout(()=>e.remove(),600)};
const shake=()=>{if(!M.fx)return;G.classList.remove('shake');void G.offsetWidth;G.classList.add('shake');setTimeout(()=>G.classList.remove('shake'),420)};
async function cutin(t,q,w='ritsu'){if(fast)return;const e=mk('div','cutin'+(q?' q':''),Chars.svg(w,q?'talk':'shout')+`<b>${R(t)}</b>`);fx.append(e);Au.se(q?'sel':'stamp');if(!q)shake();await sleep(q?800:1200);e.remove()}
// つきつけた証拠を、画面に叩きつける
async function slam(id){if(fast||!EV[id])return;const e=mk('div','slam',EvArt.svg(EV[id].art));fx.append(e);await sleep(130);Au.se('don');shake();await sleep(760);e.remove()}
// 集中線。二枚の絵を交互に出して、ちらつかせる
const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const LN=(sd,n,r0)=>{let p='';for(let i=0;i<n;i++){const a=(i+rnd(i,sd)*.9)/n*Math.PI*2,w=.005+rnd(i,sd+1)*.02,r=r0+rnd(i,sd+2)*170,q=(t,l)=>(500+Math.cos(t)*l).toFixed(0)+' '+(500+Math.sin(t)*l).toFixed(0);p+=`M${q(a,r)}L${q(a-w,900)}L${q(a+w,900)}Z`}return p};
const LINES=(n=64,r0=230)=>`<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="a" d="${LN(1,n,r0)}"/><path class="b" d="${LN(7,n,r0)}"/></svg>`;
$('#spd').innerHTML=LINES(58,300);
const CRACK=(()=>{let s='';for(let k=0;k<3;k++){let d='';const n=[7,11,17][k];for(let i=0;i<n;i++){let a=(i+rnd(i,k+3)*.8)/n*Math.PI*2,x=500,y=460;d+=`M${x} ${y}`;const m=[4,6,8][k];for(let j=0;j<m;j++){a+=(rnd(i*9+j,k+5)-.5)*.7;const l=[70,95,120][k]*(.6+rnd(i*7+j,k+6));x+=Math.cos(a)*l;y+=Math.sin(a)*l;d+=`L${x.toFixed(0)} ${y.toFixed(0)}`;if(rnd(i*5+j,k+8)>.62){const b=a+(rnd(j,i+2)>.5?.9:-.9),q=l*.7;d+=`L${(x+Math.cos(b)*q).toFixed(0)} ${(y+Math.sin(b)*q).toFixed(0)}M${x.toFixed(0)} ${y.toFixed(0)}`}}}s+=`<path class="k${k}" d="${d}"/>`}return`<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`})();
const napper=()=>{let skip=false;adv=()=>{skip=true};return{nap:async ms=>{for(let k=0;k<ms&&!skip;k+=40)await sleep(40)},end:()=>{adv=null}}};
const seatOf=w=>S.vis.court?S.vis.seat[w]||SEAT[w]||'wit':S.vis.bg;
async function recoil(w){setBg(seatOf(w));setCh(w,'shock');Au.se('hit');shake();chE.classList.add('rec');await sleep(620);chE.classList.remove('rec')}
// @kime 決め台詞(／で行を分ける) | のけぞる人 | その瞬間に鳴り出す曲
async function kime(a){const[t,who,tune]=a.split('|').map(x=>x.trim());S.log.push(['律',plain(t).replace(/／/g,'')]);const lead=()=>{if(tune)X.bgm({a:tune})};
 if(fast){lead();if(who)setCh(who,'shock');await sleep(22);return}
 G.classList.remove('yell','up');X.quiet({a:'.05'});setCut(null);box.hidden=true;bar.hidden=true;
 const e=mk('section','',`<div class="sl">${LINES(70,250)}</div><div class="im"><img src="img/ill/kime.webp" alt="" draggable="false" onerror="this.parentNode.innerHTML=Chars.svg('ritsu','shout')"></div><div class="tt">${t.split('／').map((x,i,l)=>`<b style="font-size:${Math.min(G.clientWidth*.93/plain(x).length,G.clientWidth*(i===l.length-1?.19:.135),i===l.length-1?112:84).toFixed(1)}px">${fmt(x)}</b>`).join('')}</div>`);e.id='kime';G.append(e);
 const z=napper();await sleep(60);Au.se('swish');await z.nap(560);const B=[...e.querySelectorAll('.tt b')];
 for(let i=0;i<B.length;i++){const l=i===B.length-1;B[i].className='on';Au.se(l?'dodon':'don');e.classList.remove('q');void e.offsetWidth;e.classList.add('q');if(l){flash('fl');lead()}await z.nap(l?1300:480)}
 z.end();e.classList.add('out');await sleep(170);e.remove();if(who)await recoil(who);if(!P[S.pc]||P[S.pc].t!=='break')stdBar()}
// @break 人物 | 叫び | 一枚絵  …追い詰められた人が、崩れ落ちる
async function kuzure(a){const[w,t,il]=a.split('|').map(x=>x.trim());S.log.push([NAME[w],plain(t)]);if(fast){setCh(w,'cry');await sleep(22);return}
 G.classList.remove('yell','up');X.quiet({a:'.05'});setCut(null);box.hidden=true;bar.hidden=true;setBg(seatOf(w));setCh(w,'shock');
 const e=mk('section','',`<div class="sl">${LINES(58,300)}</div><div class="ck">${CRACK}</div><p style="font-size:${Math.min(G.clientWidth*.92/plain(t).length,G.clientWidth*.2,120).toFixed(1)}px">${fmt(t)}</p>`);e.id='brk';G.append(e);G.classList.add('brk');const z=napper();
 const st=[['shock',1.1,620],['sweat',1.28,520],['dark',1.5,460],['shout',1.8,0]];
 for(let i=0;i<4;i++){setCh(w,st[i][0]);G.style.setProperty('--z',st[i][1]);e.dataset.n=i;Au.se(i<3?'don':'crash');if(i===3)Au.se('dodon');flash(i<3?'rd':'fl');shake();await z.nap(st[i][2])}
 if(il)setIll(il);e.classList.add('cry');await z.nap(1900);z.end();e.classList.add('out');await sleep(260);e.remove();G.classList.remove('brk');G.style.removeProperty('--z');stdBar()}
// @rush 題 | 人物 …言い逃れを、次々に打ち返す
async function doRush(o){if(!fast)await banner('追及',o.ti);box.hidden=true;bar.hidden=true;
 for(let i=0;i<o.r.length;i++){const q=o.r[i];let n=0;for(;;){setBg(seatOf(o.w));setCh(o.w,q.e);box.hidden=true;bar.hidden=true;
  const k=await W('ask',r=>{let tm=null;const go=v=>{clearTimeout(tm);ov.hidden=true;ov.className='';r(v)};ov.className='rush';ov.hidden=false;ov.innerHTML='';ov.append(mk('i','fz'),mk('div','no',`${i+1}／${o.r.length}`),mk('h3','',(n<0?`<small>${R('考えろ。……もう一度だ！')}</small>`:`<small>${R(NAME[o.w])}</small>`)+'「'+fmt(q.s)+'」'));
   q.o.map((x,j)=>[x,j]).forEach(([x,j])=>{const b=mk('button','bt c',fmt(x.s));b.dataset.i=j;b.onclick=()=>{Au.init();go(j)};ov.append(b)});if(!fast){Au.se('swish');shake();if(M.tm)tm=setTimeout(()=>go(-1),14000);else ov.querySelector('.fz')?.remove()}},q.o);
  if(k===-1){Au.se('out');n=-1;continue}
  const c=q.o[k];S.log.push([NAME[o.w],plain(q.s)],['律',plain(c.s)]);
  if(c.ok){Au.se('zan');if(!fast){flash('fl');const e=mk('div','cutin s',Chars.svg('ritsu','shout')+`<b>${R(plain(c.s))}</b>`);fx.append(e);shake();await sleep(950);e.remove()}break}
  n++;await say(c.r?line(c.r):bad());await damage()}}
 stdBar()}
async function getp(id,cls='ev'){Au.se('get');if(fast)return;const o=cls==='ev'?EV[id]:PE[id];const e=mk('div','getp',(cls==='ev'?EvArt.svg(o.art):Chars.svg(id))+`<b>${R(o.n)}</b><i>${R('証拠ファイルに加えた')}</i>`);fx.append(e);await W('adv',r=>{const t=setTimeout(()=>{adv=null;r()},1500);adv=()=>{clearTimeout(t);adv=null;r()}});e.remove()}
async function damage(){S.hp--;S.miss++;Au.se('hit');flash('rd');shake();top();await sleep(fast?0:380);Au.se('out');if(S.hp<=0){await gameover()}}
async function gameover(){Au.bgm(null);Au.amb('');await card('信用の灯が、すべて消えた。\n\n書かれた筋書きだけが残り、\n真相は霧に呑まれた。','','','img:kiri');S.hp=5;top();await ask('まだ、終わっていない。',[{s:'この場面からやり直す',ok:1}]);Au.bgm(S.vis.bgm)}
async function card(s,h,sm,bgi){cut.hidden=false;cut.className=bgi==='kami'?'full let':'full';box.hidden=true;bar.hidden=true;cut.innerHTML=((bgi=bgi==='kami'?'':bgi||S.vis.still)?`<div class="cb${bgi.startsWith('img:')?' ph':''}">${art(bgi)}</div>`:'')+(sm?`<small>${sm}</small>`:'')+(h?`<h2>${R(h)}</h2>`:'')+(s?`<p>${fmt(s)}</p>`:'');if(fast){await sleep(40)}else{await sleep(500);await W('adv',r=>{adv=()=>{adv=null;r()}})}setCut(S.vis.cut);stdBar()}
// ── 選ぶ・示す ──
const ask=(q,os,sm)=>W('ask',r=>{ov.className='';ov.hidden=false;ov.innerHTML='';ov.append(mk('h3','',(sm?`<small>${R(sm)}</small>`:'')+fmt(q)));os.forEach((o,i)=>{const b=mk('button','bt c',fmt(o.s));b.dataset.i=i;b.onclick=()=>{Au.init();Au.se('sel');ov.hidden=true;r(i)};ov.append(b)})},os);
const BAD=['律(sweat)「……違う。これじゃ、何も崩せない」','白鷺(smirk)「それが何だというのかね。次に進みたまえ」','轟(angry)「おい、関係ないモン出すな！」','鷹司(stern)「検証官。的を外している」'];
const BAD5=['律(sweat)「……違う。落ち着け。見たものを、思い出すんだ」','白鷺(think)「七尾検証官。……それでは、足りない」'];
let bi=0;const bad=()=>{const a=S.ch>=5?BAD5:S.ch===4&&S.f.reijo?BAD5:BAD;return line(a[bi++%a.length])};
const wrap=async f=>{const v={...S.vis};fast=false;await f();S.vis.who=v.who;return v};
async function wrong(near){if(near){await say(near);return}await say(bad());await damage()}
async function doPresent(o){const v={...S.vis};let n=0;for(;;){
  const id=await openFile({q:o.q,sp:o.ans,h:o.h,n});
  if(id===null){await say(line('（ここで、示さなければならない。……ログを読み返して、もう一度考えよう）'));if(v.who)setCh(v.who,v.e);if(v.court)setBg(v.bg);continue}
  if(o.ans.includes(id)){if(EV[id]&&!o.a.includes('静')){await cutin('検める！');await slam(id)}return}
  n++;if(o.near[id])await say(o.near[id]);else if(o.ans[0][0]==='#'){await say(line(n%2?'（……いや、これじゃない）':'栞「困ったら、手引きに戻ること。……証拠ファイルの『中身』ばかり見ていない？」'.replace(/栞「.*/,o.ans[0]==='#file'?'（僕はファイルをめくった。……待て。僕が今めくっている、《これ》は何だ？）':'（証拠の中には、ない。先輩なら、どこに隠す？……困ったら、《手引き》を読め。最後の頁まで）')))}
  else{await say(bad());await damage();if(n>=2&&o.h.length)for(const h of o.h)await say(h)}
  if(v.who)setCh(v.who,v.e);if(v.court)setBg(v.bg)}}
async function doPoint(o){let n=0;for(;;){
  const ok=await W('point',r=>{ov.className='lo';ov.hidden=false;ov.innerHTML='';const[k,id]=o.tg.split(':');const cp=k==='ch';
   ov.append(mk('h3','','<small>触れて、示せ</small>'+fmt(o.q)));
   const[ei,sub]=[o.tg.slice(o.tg.indexOf(':')+1)];const pic=mk('div','pic'+(cp?' cp':''),cp?Chars.svg(id,'n',chOpt()):EvArt.svg(EV[ei]?EV[ei].art:ei));const pz=mk('div','pz');pz.append(pic);ov.append(pz);
   const bt=mk('button','bt r c','ここを示す');bt.disabled=true;ov.append(bt);if(!cp){const zb=mk('button','bt c zb','絵を大きく');zb.onclick=()=>{const on=pz.classList.toggle('z');zb.textContent=on?'もとの大きさ':'絵を大きく';Au.se('sel');if(on)pz.scrollLeft=(pz.scrollWidth-pz.clientWidth)/2};ov.append(zb)}if(o.h.length){const hb=mk('button','bt c',R(S.f.alone?'先輩の言葉を思い出す':'先輩に相談する'));hb.onclick=()=>{Au.se('sel');hb.replaceWith(mk('p','',o.h.map(h=>fmt(h.s)).join('<br>')))};ov.append(hb)}let pt=null;const ph=cp&&Chars.PH[id]&&!Chars.PH[id].ng?Chars.PH[id]:null,VW=ph?512:cp?400:320,VH=ph?512:cp?520:240;
   if(n>=3){const a=o.id.split(',')[0],R0=ph?ph.pt[a]:cp?CS[a]:EV[ei].spots.find(s=>s[5]===a),k=n>=5?1.15:2.1,W0=Math.max(R0[2]*k,VW*.12),H0=Math.max(R0[3]*k,VH*(n>=5?.1:.14));const u=mk('u');if(n>=5)u.className='st';u.style.cssText=`left:${(R0[0]+R0[2]/2-W0/2)/VW*100}%;top:${(R0[1]+R0[3]/2-H0/2)/VH*100}%;width:${W0/VW*100}%;height:${H0/VH*100}%`;pic.append(u);pz.after(mk('p','gm',R('光っているあたりを、よく見てみよう。')))}
   const set=(x,y)=>{pt=[x,y];pic.querySelector('i')?.remove();const m=mk('i');m.style.left=x/VW*100+'%';m.style.top=y/VH*100+'%';pic.append(m);bt.disabled=false;Au.se('sel')};
   pic.onclick=e=>{const b=pic.getBoundingClientRect();set((e.clientX-b.left-4)/(b.width-8)*VW,(e.clientY-b.top-4)/(b.height-8)*VH)};
   bt.onclick=()=>{ov.hidden=true;r(o.id.split(',').some(id=>{const R=ph?ph.pt[id]:cp?CS[id]:EV[ei].spots.find(s=>s[5]===id);return pt[0]>=R[0]-6&&pt[0]<=R[0]+R[2]+6&&pt[1]>=R[1]-6&&pt[1]<=R[1]+R[3]+6}))}},o);
  if(ok){Au.se('ok');flash('fl');return}
  n++;if(S.ch>=5&&o.tg==='ch:toki')await say(line('（違う。もっと、よく見るんだ。最初に会った朝から、ずっとそこにあったものを）'));else{await say(line(n>1&&o.h.length?'（落ち着け。もう一度、よく見るんだ）':'律(sweat)「……いや、ここじゃない」'));for(const h of(n>1?o.h:[]))await say(h);if(n<=3)await damage()}}}
// 人物の絵のうち、示せる場所
const CS={hat:[108,96,184,30],watch:[232,356,46,46],pocket:[106,336,72,80],uwagi:[60,300,280,220],sode:[300,420,90,100]};
async function doQuiz(o){for(;;){const i=await ask(o.a,o.o);const c=o.o[i];if(c.ok){Au.se('ok');return}if(c.r)await say(line(c.r));else await say(bad());if(o.t==='quiz')await damage()}}
async function doOrder(o){const N=o.o.length;const mix=o.o.map((s,i)=>({s,i})).sort((a,b)=>((a.i*5+2)%N)-((b.i*5+2)%N));if(mix.every((x,i)=>x.i===i))mix.reverse();for(;;){
  const ok=await W('order',r=>{ov.className='lo od';ov.hidden=false;const sel=[];const draw=()=>{ov.innerHTML='';ov.append(mk('h3','','<small>起きた順に、触れて並べよ</small>'+fmt(o.a)));mix.forEach(m=>{const k=sel.indexOf(m.i);const b=mk('button','bt'+(k>=0?' on':''),`<b>${k>=0?k+1:''}</b><span>${fmt(m.s)}</span>`);b.dataset.o=m.i;b.onclick=()=>{Au.se('sel');k>=0?sel.splice(k,1):sel.push(m.i);draw()};ov.append(b)});const b=mk('button','bt r c','この順で間違いない');b.disabled=sel.length<N;b.onclick=()=>{ov.hidden=true;r(sel.every((x,i)=>x===i))};ov.append(b)};draw()},o);
  if(ok){Au.se('ok');return}await say(line('律(think)「……どこかで、順番がねじれている」'));await damage()}}
// ── 証言 ──
async function doTes(o,pc){
 const v0={...S.vis};let i=0,first=true,ms=0;S.f.tes=0;const hid=h=>S.f.alone&&h.w==='toki'?line('（'+h.s+'）'):h;
 if(!S.f['bn'+o.ti]){S.f['bn'+o.ti]=1;await banner('証言',o.ti)}
 for(;;){const L_=o.st.filter(s=>cond(s.f));i=(i+L_.length)%L_.length;const s=L_[i];
  setBg(S.vis.seat[s.w]||SEAT[s.w]||'wit');setCh(s.w,s.e);
  const act=await W('tes',r=>{box.hidden=false;box.className='tes';nm.innerHTML=R(NAME[s.w]||s.n||'')+'　証言 '+(i+1)+'／'+L_.length;tx.innerHTML=fmt(s.s);nx.classList.add('off');Au.se('type');
   buttons([{n:'◀',f:()=>r('p')},{n:'問う',c:'big',id:'b-q',f:()=>r('q')},{n:'検める',c:'big r',id:'b-k',f:()=>r('k')},{n:'▶',f:()=>r('n')},{n:'相談',id:'b-h',c:S.f.alone?'d':'',f:()=>r('h')}]);
   box.onclick=()=>{r('n')}},{o,s});
  box.onclick=()=>{Au.init();if(adv)adv()};stdBar();
  if(act==='n')i++;else if(act==='p')i--;
  else if(act==='q'){await cutin('問う',1);depth++;for(const p of s.p)await exec(p);depth--;const L2=o.st.filter(s=>cond(s.f));if(L2.length>L_.length)i=L2.findIndex(x=>x.f&&!L_.includes(x))}
  else if(act==='h'){if(S.f.alone){await say(line('（先輩の声は、もう聞こえない。……自分の目で、見るんだ）'))}for(const h of o.h)await say(hid(h))}
  else if(act==='k'){const an=Object.keys(s.ans).filter(k=>S.ev.includes(k));const id=await openFile({q:'この証言と食い違うのは？',qs:s.s,n:ms,sp:ms>=3&&an.length?an:null});if(id===null)continue;
   if(s.ans[id]){await cutin('検める！');await slam(id);S.pc=L[s.ans[id]];if(S.pc===undefined)throw Error('label '+s.ans[id]);return}
   if(s.near[id]){await say(s.near[id]);continue}
   await cutin('検める！');await wrong();ms++;if(ms===2||ms===4)for(const h of o.h)await say(hid(h))}}
}
async function banner(a,b){if(fast)return;Au.se('stamp');const e=mk('div','cutin q',`<b style="font-size:clamp(26px,7.4vw,44px);-webkit-text-stroke:0;text-shadow:3px 3px 0 #14181c;right:6%"><span style="font-size:.6em;display:block">${R(a)}</span>${R(b)}</b>`);fx.append(e);await sleep(1250);e.remove()}
async function doDeb(o){
 await banner('交錯',o.ti);box.hidden=true;bar.hidden=true;let sel=o.bul[0],i=0;
 for(;;){const got=await W('deb',r=>{let d=$('#deb');if(d)d.remove();d=mk('section');d.id='deb';G.append(d);const bl=mk('div','bl');let tm;
   const db=()=>{bl.innerHTML='<span>'+R('証拠を手に取り、色のついた言葉に触れよ')+'</span>';o.bul.forEach(b=>{const e=mk('button','bt'+(b===sel?' on':''),EvArt.svg(EV[b].art)+`<span style="all:unset;font-size:14px;line-height:1.35">${R(EV[b].n)}</span>`);e.dataset.b=b;e.onclick=()=>{sel=b;Au.se('sel');db()};bl.append(e)})};db();
   const show=()=>{const s=o.st[i%o.st.length];setBg(S.vis.seat[s.w]||SEAT[s.w]||'wit');setCh(s.w,s.e);d.innerHTML='';d.append(mk('div','dn',R(NAME[s.w]||s.n)));d.append(mk('div','dt',`${i%o.st.length+1}／${o.st.length}`));const l=mk('div','dl '+'abc'[i%3],R(s.s.replace(/《(.*?)》/g,'<button>$1</button>')));l.dataset.k=i%o.st.length;d.append(l);d.append(bl);l.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();clearTimeout(tm);d.remove();r([s,sel])});Au.se('type');tm=setTimeout(()=>{i++;if(waiting&&waiting.type==='deb')show()},6200)};show()},o);
  const[s,id]=got;if(s.ans[id]){await cutin('検める！');await slam(id);stdBar();S.pc=L[s.ans[id]];return}
  stdBar();if(s.near[id])await say(s.near[id]);else{await wrong()}if(S.miss%2===0)for(const h of o.h)await say(h);box.hidden=true;bar.hidden=true}
}
// ── 探索 ──
async function doHub(o){
 if(!S.vs[o.id])S.vs[o.id]={p:o.pl[0].id};S.vis.hub=1;lv(.8);
 for(;;){const v=S.vs[o.id];
  const pls=o.pl.filter(p=>cond(p.f));const pl=pls.find(p=>p.id===v.p)||pls[0];S.vis.court=0;S.vis.where=pl.n;top();
  const bgid=pl.bg+(pl.id==='dark'&&S.f.red?':red':'');setBg(bgid);setCh(null);setCut(null);setIll(null);box.hidden=true;
  const act=await W('hub',r=>{hubR=()=>r(['r']);hub.hidden=false;hub.innerHTML='';const sc=mk('div','sc',BG.svg(bgid));pl.sp.filter(s=>cond(s.f)).forEach(s=>{const b=mk('button','sp'+(v[s.l]?' v':''));b.setAttribute('aria-label',s.n);b.dataset.l=s.l;const[x,y,w,h]=s.r;b.style.cssText=`left:${x/8}%;top:${y/8}%;width:${w/8}%;height:${h/8}%`;b.onclick=()=>{Au.init();r(['s',s.l])};sc.append(b)});hub.append(sc);
   const pn=mk('div','pn');pn.append(mk('p','',fmt(o.q)));const tk=pl.tk.filter(t=>cond(t.f));if(tk.length){const w=mk('div','rw','<span>話を聞く</span>');tk.forEach(t=>{const b=mk('button','bt'+(v[t.l]?' v':''),R(t.n));b.dataset.l=t.l;b.onclick=()=>{Au.init();r(['s',t.l])};w.append(b)});pn.append(w)}
   if(o.need.every(f=>S.f[f])){const b=mk('button','bt r c','調べ終えた。次へ進む');b.id='hub-go';b.onclick=()=>{Au.init();r(['g'])};pn.append(b)}
   if(pls.length>1){const w=mk('div','rw','<span>場所を移る</span>');pls.forEach(p=>{const b=mk('button','bt t'+(p===pl?' on':''),R(p.n));b.dataset.p=p.id;b.onclick=()=>{Au.init();if(p!==pl)r(['m',p.id])};w.append(b)});pn.append(w)}hub.append(pn);const sp=mk('div');sp.style.cssText='flex:none;height:58px';hub.append(sp);stdBar()},{o,pl,v});
  if(act[0]==='r')continue;
  if(act[0]==='g'){S.pc=L[o.to];hub.hidden=true;S.vis.hub=0;lv(.8);return}
  if(act[0]==='m'){v.p=act[1];Au.se('door');store()}
  else{hub.hidden=true;v[act[1]]=1;await call(act[1]);store()}}
}
async function call(lb){const k=S.pc;if(L[lb]===undefined)throw Error('no label '+lb);depth++;S.pc=L[lb];for(;;){const o=P[S.pc++];if(o.t==='ret')break;await exec(o)}S.pc=k;depth--}
// ── 命令 ──
const X={
 say,th:say,nar:say,
 // 地の文のあいだ、動いている人のほうを映す（次のせりふまで）
 look:o=>{const[a,e]=o.a.split(' ');S.vis.look=a==='off'?0:1;if(a==='off')return;if(S.vis.court)setBg(S.vis.seat[a]||SEAT[a]||'wit');setCh(a,e||'n')},
 bg:o=>{S.vis.amb=null;setCut(null);setCh(null);setIll(null);setBg(o.a)},
 // @bgm 曲 [大きさ] [秒] ／ @bgm off [秒]。同じ曲なら大きさだけ変える
 bgm:o=>{const[id,a,b]=o.a.split(/\s+/);if(!id||id==='off'){S.vis.bgm=null;S.vis.vol=1;Au.bgm(null,a?+a:undefined);ahead(null);return}const v=a?+a:1;S.vis.quiet=0;const same=S.vis.bgm===id;S.vis.bgm=id;S.vis.vol=v;if(same)lv(b?+b:.8);else{lv(.05);Au.bgm(id,.4,b?+b:.5)}snd();ahead(id)},
 vol:o=>{const[v,b]=o.a.split(/\s+/);S.vis.vol=+v;lv(b?+b:.8)},
 // 完全な無音(曲・環境音・文字送りの音)。次の @bgm か @room で終わる
 quiet:o=>{ahead(null);S.vis.quiet=1;S.vis.amb=null;S.vis.bgm=null;S.vis.vol=1;Au.bgm(null,o.a?+o.a:.08);snd()},
 room:o=>{S.vis.quiet=0;if(o.a)S.vis.amb=o.a==='auto'?null:o.a==='none'?'':o.a;snd()},
 type:o=>{S.vis.ty={on:1,slow:2}[o.a]||0;snd()},
 pace:o=>{pace=+o.a||1},black:async o=>{const e=$('#black');if(o.a==='off'){e.className='';await sleep(fast?0:500)}else{e.className='on';await sleep(fast?0:(+o.a||.8)*1000)}},
 se:o=>{Au.se(o.a);if(M.sc&&!fast&&CAP[o.a])capS(CAP[o.a])},
 where:o=>{S.vis.where=o.a;top()},
 ev:async o=>{for(const id of o.a.split(' ')){if(!EV[id])throw Error('ev '+id);if(!S.ev.includes(id)){S.ev.push(id);await getp(id)}}},
 evq:o=>{o.a.split(' ').forEach(id=>{if(!S.ev.includes(id))S.ev.push(id)})},
 evdel:o=>{S.ev=S.ev.filter(x=>x!==o.a)},
 fix:o=>{S.evt[o.a]='fix'},still:o=>{S.vis.still=o.a||null;if(o.a.startsWith('img:'))pre(o.a.slice(4))},
 pe:o=>{o.a.split(' ').forEach(p=>{if(!PE[p])throw Error(p);if(!S.pe.includes(p))S.pe.push(p)})},
 memo:o=>{if(!S.mm.includes(o.a)){S.mm.push(o.a);Au.se('page')}},memook:o=>{o.a.split(' ').forEach(m=>S.mok.push(m))},
 flag:o=>o.a.split(' ').forEach(f=>{if(f[0]==='!')S.f[f.slice(1)]=0;else S.f[f]=1}),
 if:o=>{const m=/^(.*)\s(\S+)$/.exec(o.a);if(cond(m[1])){if(L[m[2]]===undefined)throw Error(m[2]);S.pc=L[m[2]]}},
 goto:o=>{if(L[o.a]===undefined)throw Error('goto '+o.a);S.pc=L[o.a]},call:o=>call(o.a),
 shake:()=>{shake()},flash:()=>{flash('fl')},kime:o=>kime(o.a),break:o=>kuzure(o.a),rush:doRush,up:o=>{S.vis.up=o.a==='off'?0:1;if(!S.vis.up)G.classList.remove('up')},
 cut:o=>setCut(o.a),uncut:()=>setCut(null),show:o=>{const[a,b]=o.a.split(' ');setCh(a,b)},hide:()=>setCh(null),
 fade:async()=>{chE.className='fade';await sleep(fast?0:1900);setCh(null)},
 court:o=>{S.vis.court=o.a==='on'?1:0;if(o.a==='on')S.hp=5;top()},seat:o=>{const[a,b]=o.a.split(' ');S.vis.seat[a]=b},
 hp:o=>{const u=+o.a>S.hp;S.hp=+o.a;top();Au.se(u?'lamp':'out')},// 灯に黒い布をかける（数はそのまま）／取り払う
 veil:async o=>{if(o.a==='off'){S.vis.veil=0;top();Au.se('lamp');flash('fl');return}for(let i=1,d=420;i<=5;i++){S.vis.veil=i;top();Au.se('cloth');await sleep(fast?0:d);d+=90}},
 wait:o=>sleep(fast?0:+o.a),cutin:async o=>{const[a,b]=o.a.split(' ');await cutin(a,0,b||'ritsu')},
 card:async o=>card(o.a.replace(/\\n/g,'\n')),
 // 手紙・手書きの紙
 letter:async o=>{Au.se('page');await card(o.a.replace(/\\n/g,'\n'),'','','kami')},
 tool:async o=>{const k=o.a,t=TOOL[k];S.tl=S.tl||[];if(S.tl.includes(k))return;S.tl.push(k);Au.se('page');setCut(null);cut.hidden=false;cut.className='full tool';box.hidden=true;bar.hidden=true;cut.innerHTML=`<div class="tl"><small>昔の道具</small><h3>${R(t.n)}</h3><p>${toolD(k)}</p><span>${R('証拠ファイルの「道具」で、いつでも読み直せる。')}</span></div>`;fast=false;await sleep(500);await W('adv',r=>{adv=()=>{adv=null;r()}});setCut(null);stdBar()},
 sys:async o=>{Au.bgm(null);cut.hidden=false;cut.className='full';box.hidden=true;bar.hidden=true;cut.innerHTML=`<p class="note sys">${fmt(o.a)}</p>`;fast=false;await sleep(700);await W('adv',r=>{adv=()=>{adv=null;r()}});setCut(null);stdBar()},
 chap:async o=>{const[n,t,d]=o.a.split('|').map(x=>x.trim());const N=+n;setup(N);Au.bgm(null,1.2);lv(.05);snd();ahead(null);await card(d,t,N<5?`第${'一二三四'[N-1]}話`:'最終話','img:'+CHI[N-1]);S.vis.still=null},
 endchap:async o=>{const n=+o.a;fast=false;M.fus={...S.fus};const r=S.miss===0?'明察':S.miss<=2?'炯眼':S.miss<=5?'堅実':'粘り勝ち';M.rank[n]=r;M.un=Math.max(M.un,Math.min(5,n+1));saveM();S.vis.quiet=0;S.vis.ty=0;Au.amb('');Au.duck(1,.3);Au.bgm(n===5?'title':n===4?null:'office',1.2,.8);
  const fs=['stub','lobby','page3','keys','diary'].filter(k=>S.fus[k]&&S.fus[k]<5).length;
  await card(`評価　《${r}》\n消した灯　${S.miss}\n`+(n<5?`\n次の話の合言葉　《${CODE[n]}》\n（記録が消えても、題の画面から続けられます）`:`付箋の慧眼　${fs}／5\n\n\n作　${AUTHOR}`),n<5?`第${'一二三四'[n-1]}話　了`:'霧笛の検証官　完','','img:'+(n<5?CHI[n-1]:'asa'))},
 clear:()=>{M.clear=1;saveM();st.del('.save');keep=null;Cloud.push('save')},
 title:()=>{toTitle()},
 choice:async o=>{const i=await ask(o.a,o.o);if(o.o[i].to){S.pc=L[o.o[i].to];if(S.pc===undefined)throw Error(o.o[i].to)}},
 quiz:doQuiz,write:doQuiz,ill:async o=>{setIll(o.a);await sleep(fast?0:900)},illoff:async()=>{setIll(null);await sleep(fast?0:450)},present:doPresent,point:doPoint,order:doOrder,testimony:doTes,debate:doDeb,hub:doHub,
 film:async()=>{const d=mk('section');d.id='film';d.innerHTML='<div class="p">'+EvArt.svg('blank').replace(/<svg/,'<svg style="opacity:0"')+'<div class="d" style="position:absolute;inset:0">'+EvArt.svg('blank:dev')+'</div></div><p style="margin:0">赤い灯の下で、像が浮かび上がる……</p>';G.append(d);await sleep(fast?0:7600);await W('adv',r=>{adv=()=>{adv=null;r()};d.onclick=()=>adv&&adv()});d.remove()},
 book:async o=>{fast=false;box.hidden=true;await openFile({view:o.a})},
 peel:async()=>{S.f.peeled=1;Au.se('page');setCut('truth');cut.firstChild.classList.add('peel');await sleep(fast?0:1600)},
 ret:()=>{}
};
const CHI=['machi','ame','hanabi','yakan','futari'],PRI=[['kiri','tou','machi'],['ame'],['hanabi','kaji'],['yakan','kiri'],['futari','yuki','kaji','asa','ryogoku']];
// その話で使う人物の絵を先に読んでおく(表情が変わるときのちらつき防止)
let chImg=[];
function preCh(N){const a=L['ch'+N]??0,b=L['ch'+(N+1)]??P.length,u=new Set(['ritsu']);const add=o=>{if(o&&o.w&&Chars.PH[o.w])u.add(o.w)};
 for(let i=a;i<b;i++){const o=P[i];add(o);(o.st||[]).forEach(s=>{add(s);(s.p||[]).forEach(add)});(o.h||[]).forEach(add)}
 const g=new Set(['seat','seatS','wit','judge','court']),il=new Set(),ab=x=>{if(x&&!x.startsWith('img:')){const y=BG.files(x);if(y)g.add(y)}};
 for(let i=a;i<b;i++){const o=P[i];if(o.t==='bg')ab(o.a);if(o.t==='still')ab(o.a);if(o.t==='ill')il.add(o.a);if(o.t==='kime')il.add('kime');if(o.t==='break'){const z=(o.a.split('|')[2]||'').trim();if(z)il.add(z)}(o.pl||[]).forEach(p=>{ab(p.bg);if(p.id==='dark')ab(p.bg+':red')})}
 const ld=(s,k)=>[...s].map(x=>{const i=new Image();i.src=`img/${k}/${x}.webp`;return i});
 const ev=new Set();Object.values(EV).forEach(e=>{if(e.ch===N)(EvArt.svg(e.art).match(/img\/ev\/\w+/g)||[]).forEach(x=>ev.add(x.slice(7)))});
 chImg=[...ld(u,'c'),...ld(g,'bg'),...ld(il,'ill'),...ld(ev,'ev')]}
function setup(N){pre(...PRI[N-1]);preCh(N);const k3=N===5&&S.f.k3rd;S.ch=N;S.miss=0;S.hp=5;S.f={};S.vs={};S.evt={};S.fus={...M.fus};if(k3)S.f.k3rd=1;S.vis.ill=null;S.vis.quiet=0;S.vis.ty=0;S.vis.amb=null;S.vis.vol=1;S.vis.veil=0;S.vis.seat={};S.vis.court=0;S.vis.cut=null;S.ev=Object.keys(EV).filter(k=>EV[k].ch<N);S.pe=[];S.mm=[];S.mok=[];top();M.un=Math.max(M.un,N);saveM();if(N>1)PRE.slice(0,N-1).forEach(p=>{p.pe.split(' ').forEach(x=>S.pe.includes(x)||S.pe.push(x));p.mm.split(' ').filter(Boolean).forEach(x=>S.mm.push(x))});}
const SV=new Set(['say','th','nar','quiz','write','choice','present','point','order','testimony','debate','rush','hub','card','letter','sys','film','chap']);
async function exec(o){if(!X[o.t])throw Error('cmd '+o.t);await X[o.t](o)}
async function loop(tk){while(tk===run){const pc=S.pc,o=P[pc];if(!o){toTitle();return}cur=o;if(SV.has(o.t))saveAt(pc);S.pc=pc+1;await exec(o)}}
function start(){began=true;run++;depth=0;adv=null;waiting=null;fast=false;titleE.hidden=true;ov.hidden=true;file.hidden=true;hub.hidden=true;$('#deb')?.remove();$('#film')?.remove();$('#kime')?.remove();$('#brk')?.remove();G.classList.remove('yell','up','brk');fx.innerHTML='';bgNow='';chNow='';const v=S.vis;setBg(v.bg);setCh(v.who,v.e);setCut(v.cut);illNow='';illE.className='';setIll(v.ill||null);top();stdBar();$('#black').className='';v.hub=0;lv(.05);Au.bgm(v.bgm);snd();const tk=run;loop(tk).catch(e=>{console.error(e);window.__err=String(e&&e.stack||e)})}
const CODE={1:'あさぎり',2:'しおかぜ',3:'ともしび',4:'しおさい'};
const PRE=[{pe:'mikuriya takatsukasa todoroki shirasagi kinu katsuya tokusan tsubaki',mm:'m1 m1b'},{pe:'suzu hachisuka',mm:'m2'},{pe:'reiko otonashi okitsu',mm:'m3 m4'},{pe:'ushimatsu toki',mm:'m5'}];
function jump(ch){S=fresh();S.pc=L['ch'+ch];start()}
function toTitle(){run++;adv=null;waiting=null;Au.bgm(null);Au.amb('');$('#black').className='';[box,bar,hub,ov,file,cut].forEach(e=>e.hidden=true);$('#deb')?.remove();setCh(null);setIll(null);drawTitle()}
G.classList.toggle('calm',!M.fx);
// 作者名。公開用のページでは、作者のページへの入口も出す(HOME)
const AUTHOR='丸いポメラニアン',HOME=window.HOME||'';
function drawTitle(){Au.duck(1,.3);Au.amb('');const sv=st.get('.save');titleE.hidden=false;titleE.className=(M.clear?'':'nw')+(sv?' sv':'');titleE.innerHTML='<div class="ti-art">'+TI()+'</div><h1>'+R('霧笛の<br>検証官')+'<span class="au">作　'+AUTHOR+'</span></h1><p>全五話の、長編推理。<br>書かれたものより、見たものを信じること。<small>'+R('殺人や死別の描写があります')+'</small></p>';
 const bt=(n,f,c='bt',p=titleE)=>{const b=mk('button',c,n);b.onclick=()=>{Au.init();Au.se('sel');f()};p.append(b);return b};
 if(sv)bt('つづきから',()=>{const at=sv.at;S=Object.assign(fresh(),sv);delete S.at;S.pc=pcAt(at);fillTo();keep=at;start()},'bt r');
 bt('はじめから',async()=>{if(!sv&&Cloud.state==='wait'){const w=$('#ti-w');if(w)w.textContent='前の記録がないか、確かめています……';await Promise.race([Cloud.ready,sleep(8000)]);if(titleE.hidden)return;if(st.get('.save')){drawTitle();return}}if(sv)conf('いまの途中経過は上書きされます。最初から始めますか？',()=>{M.fus={};saveM();S=fresh();S.pc=L.start;start()});else{S=fresh();S.pc=L.start;start()}},sv?'bt':'bt r');
 const t=mk('div','two');titleE.append(t);bt('話を選ぶ',chapSel,'bt t',t);bt('音と文字の設定',openSet,'bt t',t);const lk=mk('div','lks');titleE.append(lk);bt('絵と音楽の出典',openCred,'lk',lk);if(HOME){const a=mk('a','lk','作者のページ');a.href=HOME;lk.append(a)}
 if(Cloud.state==='wait'&&!sv)titleE.append(Object.assign(mk('p','','前の記録を読み込んでいます……'),{id:'ti-w'}));
 waiting={type:'title'}}
function openCred(){ov.className='lo';ov.hidden=false;ov.innerHTML='';ov.append(mk('h3','','絵と音楽の出典'));
 const L=[['作者',AUTHOR+'<br>企画、試し遊び、直しの注文'],['各話の扉と、一部の場面の絵','小林清親（こばやし きよちか・1847〜1915）の木版画<br>光と影を描いた「光線画」で知られる、明治の絵師。著作権の保護期間は終わっています。<br>画像：ロサンゼルス郡立美術館、ホノルル美術館、シカゴ美術館ほかの所蔵品（ウィキメディア・コモンズ、シカゴ美術館の公開画像）'],['題の画面・人物・場所・証拠品・見せ場の絵','ChatGPT（OpenAI）の画像生成で作り、文字や細部を描き足したもの'],['話、証拠の書類、プログラム','Claude（Anthropic）が、このゲームのために作ったもの。話は、作者とChatGPTの意見を聞いて直しました'],['音楽','FreePD.com で公開されていた曲（CC0）<br>'+Au.credits.join('、')+'<br><br>John Bartmann「Tender Moment」（CC0）'],['効果音・劇中の放送','このゲームのための合成音'],['書体','しっぽり明朝 B1、Klee One（SIL Open Font License）'],['お断り','この話は作り話です。出てくる人、店、役所、事件は、実在のものと関係ありません。<br>殺人、火災、子どもの死、無実の罪を扱う場面があります。画面が揺れたり光ったりする演出は、設定で切れます。']];
 ov.append(mk('div','cr',L.map(([a,b])=>`<h4>${R(a)}</h4><p>${R(b)}</p>`).join('')));const c=mk('button','bt r c','閉じる');c.id='cred-x';c.onclick=()=>{ov.hidden=true};ov.append(c)}
function conf(q,f){ov.className='';ov.hidden=false;ov.innerHTML='';ov.append(mk('h3','',R(q)));const r=mk('div','rowb');const a=mk('button','bt','やめる'),b=mk('button','bt r','はい');a.onclick=()=>{ov.hidden=true};b.onclick=()=>{ov.hidden=true;f()};r.append(a,b);ov.append(r)}
function chapSel(){ov.className='';ov.hidden=false;ov.innerHTML='';ov.append(mk('h3','','話を選ぶ'));const N=['一本針の時計','暗室の遺言','歌姫は二度うたう','裁く者の椅子','栞'];N.forEach((n,i)=>{const o=i+1<=M.un;const b=mk('button','bt',(i<4?`第${'一二三四'[i]}話　`:'最終話　')+R(o?n+(M.rank[i+1]?`（${M.rank[i+1]}）`:''):'——'));b.disabled=!o;b.dataset.c=i+1;b.onclick=()=>{ov.hidden=true;jump(i+1)};ov.append(b)});
 const inp=mk('input');inp.type='text';inp.id='code';inp.placeholder='合言葉（ひらがな）';inp.setAttribute('aria-label','合言葉');const ms=mk('p','','記録が消えたときは、各話の終わりに出る合言葉で続きの話を開けます。');const r=mk('div','rowb');const a=mk('button','bt','もどる'),b=mk('button','bt r','合言葉を使う');a.onclick=()=>{ov.hidden=true};b.onclick=()=>{const k=Object.keys(CODE).find(k=>CODE[k]===inp.value.trim());if(k){M.un=Math.max(M.un,+k+1);saveM();chapSel();Au.se('get')}else ms.innerHTML=R('その合言葉は、どの頁にも載っていない。')};r.append(a,b);ov.append(inp,ms,r)}
function openSet(){const was=ov.hidden?null:1;if(was)return;ov.className='';ov.hidden=false;ov.innerHTML='';ov.append(mk('h3','','設定'));
 const rg=(n,k,mx,f)=>{const l=mk('label','',n);const i=mk('input');i.type='range';i.id='set-'+k;i.min=0;i.max=mx;i.step=mx/20;i.value=k==='sp'?mx-M.sp:M[k];i.oninput=()=>{M[k]=k==='sp'?mx-i.value:+i.value;f&&f();saveM()};l.append(i);ov.append(l)};
 rg('音楽の大きさ','b',1,()=>Au.set(M.b,M.s));rg('効果音・まわりの音の大きさ','s',1,()=>{Au.set(M.b,M.s);Au.se('sel')});rg('文字の速さ（右ほど速い）','sp',60);
 const rb=mk('button','bt c');rb.id='set-rb';const rt=()=>{rb.innerHTML='むずかしい字のふりがな　'+(M.rb?'<b>あり</b>':'<b>なし</b>')};rt();rb.onclick=()=>{M.rb=M.rb?0:1;Ruby.on=!!M.rb;rt();saveM();Au.se('sel');top();if(!titleE.hidden){drawTitle()}else refresh()};ov.append(rb);
 const tg=(k,n)=>{const b=mk('button','bt c');b.id='set-'+k;const d=()=>{b.innerHTML=R(n)+'　'+(M[k]?'<b>あり</b>':'<b>なし</b>')};d();b.onclick=()=>{M[k]=M[k]?0:1;d();saveM();Au.se('sel');G.classList.toggle('calm',!M.fx)};ov.append(b)};
 tg('fx','画面の揺れと光');tg('tm','追及の制限時間');tg('sc','音を文字でも出す');
 const r=mk('div','rowb');if(titleE.hidden){const t=mk('button','bt','題の画面へ');t.onclick=()=>{ov.hidden=true;store();toTitle()};r.append(t)}const c=mk('button','bt r','閉じる');c.id='set-x';c.onclick=()=>{ov.hidden=true};r.append(c);ov.append(r)}
function openLog(){file.hidden=false;file.innerHTML='';const h=mk('div','fh','<h2>会話のログ</h2>');const x=mk('button','bt','閉じる');x.onclick=()=>{file.hidden=true};h.append(x);const b=mk('div','fb lg',S.log.map(([n,s])=>`<p>${n?`<b>${R(n)}</b>`:''}${R(s)}</p>`).join(''));file.append(h,b);b.scrollTop=b.scrollHeight}
// ── 証拠ファイル ──
const noH=s=>R(s.split('の').join('<span class="no">の</span>'));
const chN=n=>n<5?`第${'一二三四'[n-1]}話`:'最終話';
let fTab='ev',fCh=0;
const toolD=k=>TOOL[k].d.split('\n').map(x=>R(x)).join('<br>');
function openFile(o){
 const pres=!!o.q;return (pres?W:((t,f)=>new Promise(r=>f(r))))('file',res=>{
  Au.se('page');file.hidden=false;const close=v=>{Au.tapeStop();file.hidden=true;res(v)};let tab=pres?'ev':fTab;const special=pres&&o.sp&&o.sp[0][0]==='#';
  const usable=id=>!pres||S.ch>=5||EV[id].ch===S.ch;
  // 外し続けたら、候補を絞って見せる
  const nar=pres&&!special&&o.n>=3&&o.sp?(()=>{const a=o.sp.filter(k=>S.ev.includes(k));if(!a.length)return null;const rest=S.ev.filter(k=>!o.sp.includes(k)&&usable(k)),same=rest.filter(k=>EV[k].ch===EV[a[0]].ch),pool=same.length>1?same:rest;const h=[...a[0]+o.q].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7);const p=pool[h%pool.length],q=pool.filter(k=>k!==p);return new Set([...a,p,q[h%Math.max(1,q.length)]])})():null;
  const frame=(t,back)=>{file.innerHTML='';const h=mk('div','fh',`<h2>${t}</h2>`);if(back){const b=mk('button','bt','一覧へ');b.id='f-back';b.onclick=()=>{Au.se('page');list()};h.append(b)}
   const x=mk('button','bt',pres&&!o.force?'やめる':'閉じる');x.id='f-close';x.onclick=()=>close(null);h.append(x);file.append(h)};
  function list(){frame(pres?fmt(o.q).replace(/<\/?em>/g,''):'証拠ファイル');const tb=mk('div','tb');[['ev','証拠'],['pe','人物'],['mm','謎'],['tl','道具'],['te','手引き']].forEach(([k,n])=>{const b=mk('button',k===tab?'on':'',R(n));b.dataset.t=k;b.onclick=()=>{tab=fTab=k;Au.se('page');list()};tb.append(b)});file.append(tb);const fb=mk('div','fb');file.append(fb);
   if(tab==='ev'){if(o.qs)fb.append(mk('p','cm','「'+R(plain(o.qs))+'」'));if(pres&&o.h&&o.h.length){const hb=mk('button','bt',R(S.f.alone?'先輩の言葉を思い出す':'先輩に相談する'));hb.id='f-hint';hb.style.cssText='width:100%;text-align:center;margin-bottom:12px';hb.onclick=()=>{Au.se('sel');hb.replaceWith(mk('p','cm',o.h.map(h=>fmt(h.s)).join('<br>')))};fb.append(hb)}if(nar)fb.append(mk('p','cm',R('明るく見えているものの、どれかだ。')));else if(pres&&o.h&&o.n>=2)fb.append(mk('p','cm','指で触れて、絵のほうも確かめてみよう。'));const cs=[...new Set(S.ev.map(k=>EV[k].ch))].sort((a,b)=>b-a);if(!S.ev.length)fb.append(mk('p','','まだ、何もない。'));
    cs.forEach(c=>{const l=S.ev.filter(k=>EV[k].ch===c);if(pres&&S.ch<5&&c!==S.ch)return;fb.append(mk('h4','',chN(c)));const g=mk('div','gr');l.forEach(id=>{const e=EV[id];const b=mk('button',nar&&!nar.has(id)?'dm':'',EvArt.svg(e.art+(id==='rec'&&S.ch===5?':sealed':''))+`<span>${R(e.n)}</span>`+(S.fus[id]?'<i class="tag"></i>':''));b.dataset.e=id;b.onclick=()=>{Au.se('sel');det(id,l)};g.append(b)});fb.append(g)})}
   else if(tab==='pe'){const g=mk('div','gr p');S.pe.forEach(id=>{const b=mk('button','',(id==='chiyo'?EvArt.svg('frame'):Chars.svg(id,'n',{...chOpt(),vb:'60 40 280 260'}))+`<span>${R(PE[id].n)}</span>`);b.dataset.p=id;b.onclick=()=>{Au.se('sel');per(id)};g.append(b)});fb.append(g)}
   else if(tab==='tl'){const ks=Object.keys(TOOL).filter(k=>{const t=TOOL[k];return t.ch<S.ch||t.ch===S.ch&&t.q||(S.tl||[]).includes(k)}).reverse();fb.append(mk('p','cm',R(ks.length?'昔の道具を、今のものにたとえると。':'まだ、何もない。')));ks.forEach(k=>fb.append(mk('div','mm',`<b>${R(TOOL[k].n)}</b><p>${toolD(k)}</p>`)))}
   else if(tab==='mm'){if(!S.mm.length)fb.append(mk('p','','いまのところ、残った謎はない。'));S.mm.forEach(m=>fb.append(mk('div','mm'+(S.mok.includes(m)?' ok':''),`<b>${R(MEMO[m].n)}</b><p>${R(MEMO[m].d)}</p>`)))}
   else{const d=mk('div','tk');d.append(mk('p','',`<i>${R('検証官の手引き。去年、先輩にもらった本。')}</i>`));TEBIKI.forEach(t=>{d.append(mk('h4','',R(t.t)));t.b.forEach(x=>d.append(mk('p','',R(x))))});d.append(mk('h4','',R('最後の頁')));
    const k=mk('div','stuck',R('頁の端が、糊で貼りついている。<br>無理に開けば、破れてしまいそうだ。'));if(S.f.peeled){k.className='';k.innerHTML='<div style="border:3px solid #14181c">'+EvArt.svg('truth')+'</div>'}else if(special&&o.sp[0]==='#book'){k.append(mk('br'));const b=mk('button','bt r c','そっと、めくる');b.id='peel';b.style.marginTop='16px';b.onclick=()=>close('#book');k.append(b)}d.append(k);fb.append(d);if(o.toEnd)fb.scrollTop=9999}}
  function det(id,l){const e=EV[id];frame(R(chN(e.ch)+'の証拠'),1);const fb=mk('div','fb dv');file.append(fb);const im=mk('div','im','<div>'+EvArt.svg(e.art+(id==='rec'&&S.ch===5?':sealed':''))+'</div>');fb.append(im);const cm=mk('p','cm','絵に触れると、くわしく調べられる。');fb.append(cm);
   im.firstChild.onclick=ev=>{const b=im.firstChild.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width*320,y=(ev.clientY-b.top)/b.height*240;const s=e.spots.find(s=>x>=s[0]&&x<=s[0]+s[2]&&y>=s[1]&&y<=s[1]+s[3]);Au.se('sel');cm.innerHTML=R(s?s[4]:'とくに変わったところはない。');if(s)S.f['x_'+id]=1};
   fb.append(mk('h3','',R(e.n)));const fixed=S.evt[id]==='fix'||(S.ch===5&&S.f.newrec);
   const ty=mk('button','ty',e.nod?`<span class="af" style="margin:0">${R(e.d==='（記録なし）'?NOTE[id]:e.d)}</span>`:fixed&&e.fix?`<span class="bf">${noH(e.d)}</span><span class="af">${R(e.fix)}</span>`:noH(e.d));ty.id='f-ty';if(special&&o.sp[0]==='#file'&&o.n>0)ty.style.outline='4px solid #c8402f';fb.append(ty);if(special&&o.sp[0]==='#file'&&o.n>0)fb.append(mk('p','cm','示せるのは、絵だけではない。《文章》にも、触れてみよう。'.replace(/[《》]/g,'')));const wr=S.evt[id]==='fix'||e.nod?'七尾 律':'御厨 文彦';const s=mk('button','st',`記録者 <b>${R(wr)}</b>`);s.id='f-st';s.style.width='100%';fb.append(s);
   const tap=()=>{if(special&&o.sp[0]==='#file'){close('#file')}else{cm.innerHTML=R(wr==='七尾 律'?'僕の字だ。……見たままを、書いた。':'御厨さんの打った文章だ。いつも几帳面で、読みやすい。');fb.scrollTop=0}};ty.onclick=tap;s.onclick=tap;
   const ac=mk('div','ac');fb.append(ac);const add=(n,f,c='bt',i)=>{const b=mk('button',c,R(n));if(i)b.id=i;b.onclick=()=>f(b);ac.append(b)};
   if(pres&&!special&&usable(id))add('これを示す',()=>close(id),'bt r w','f-ok');
   if(pres&&special)add(o.sp[0]==='#file'?'この絵を示す':'これを示す',()=>close(id),'bt w','f-ok');
   if(e.play)['一曲目を聴く','二曲目を聴く','三曲目を聴く'].forEach((n,k)=>add(n,()=>{Au.tape(k);S.f['tape'+k]=1;cm.innerHTML=R(['歌の合間に、チリ、と細い鈴の音。','歌の向こう、ずっと遠くで……低い音が、長く、短く、短く。二度、鳴った。','力強い歌声だ。……鈴の音は、聞こえない。'][k])},'bt t'+(k===2?' ':'')));
   add('絵を大きく',b=>{im.classList.toggle('z');b.textContent=im.classList.contains('z')?'もとの大きさ':'絵を大きく'});
   add(S.fus[id]?'付箋をはがす':'付箋を貼る',b=>{Au.se('page');if(S.fus[id])delete S.fus[id];else S.fus[id]=S.ch;b.innerHTML=R(S.fus[id]?'付箋をはがす':'付箋を貼る');store()},'bt'+(S.fus[id]?' on':''),'f-fu');
   const i=l.indexOf(id);if(l.length>1){add('◀ 前の証拠',()=>det(l[(i+l.length-1)%l.length],l),'bt t');add('次の証拠 ▶',()=>det(l[(i+1)%l.length],l),'bt t','f-next')}}
  function per(id){const p=PE[id];frame('人物',1);const fb=mk('div','fb dv');file.append(fb);fb.append(mk('div','im pp','<div>'+(id==='chiyo'?EvArt.svg('frame'):Chars.svg(id,'n',chOpt()))+'</div>'));fb.append(mk('h3','',R(p.n)));fb.append(mk('p','',R(p.r)));const nw=S.f.newpe&&NEWPE[id];fb.append(mk('div','ty',nw?`<span class="af" style="margin:0">${R(nw)}</span>`:p.nod?`<span class="af" style="margin:0">十二年間、どの記録にも載っていなかった。七歳。霧笛座にいた、二百十四人の、ひとり。</span>`:noH(p.d)));fb.append(mk('div','st',`記録者 <b>${R(nw||p.nod?'七尾 律':'御厨 文彦')}</b>`))}
  if(o.view)per(o.view);else list()},o)}
const NOTE={frame:'記録室の机にあった写真立て。リボンの女の子がひとり。写真の下に「千代　七歳　秋」。',shard:'割れた乾板の欠けていた部分。御厨文彦の胸ポケットに入っていた。',film:'一年前の十二月十四日、合図灯の試しで撮られていたフィルム。灯りの外まで、焼いたもの。三枚続き。',truth:'霧笛座検証録の、失われていた最後の頁。清書される前の、御厨文彦の手書き。手引きの最後の頁に、貼りつけられていた。',hos:'市の病院に残っていた、救護札三十一号の控え。十二年前の夜、看護婦が書いたもの。'};
const NEWPE={chiyo:'霧笛座にいた、二百十四人の、ひとり。\n昭光二十六年十一月九日の夜、東の階段の下に、いた。',toki:'検証官。答えは教えてくれない。猫舌ではない。濡れたコートは、最後の朝に、やっと乾いた。\n書かれたものより、見たものを信じること、と教えてくれた。僕の、先輩。',mikuriya:'検証局の元・記録官。十二年、嘘を書き、最後の日に本当のことを書いた。千代さんの、お父さん。'};
// ── 起動 ──
Au.set(M.b,M.s);
drawTitle();
window.__G={at(ch,lb,f={},ev=[]){S=fresh();setup(ch);Object.assign(S.f,f);S.ev.push(...ev);S.pc=typeof lb==='number'?lb:L[lb];start()},P,L,get S(){return S},get w(){return waiting},get adv(){return adv},get cur(){return cur},jump,EV,PE,M,setFast(v){fast=v},start(){S=fresh();S.pc=L.start;start()}};
const hot=window.claude?.hot;if(hot){try{hot.snapshot?.(()=>({s:titleE.hidden?st.get('.save'):null}));const boot=d=>{if(d&&d.s){const at=d.s.at;S=Object.assign(fresh(),d.s);delete S.at;S.pc=pcAt(at);fillTo();keep=at;start()}};hot.ready?hot.ready(boot):boot(hot.data)}catch(e){}}
}
