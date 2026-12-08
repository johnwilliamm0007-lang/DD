/* ===== لعبة الطاولة (Backgammon) =====
   ملف مستقل: حطه جنب index.html وضيف <script src="tawla.js"></script> بعد faces.js */
(function(){
const $=s=>document.querySelector(s);
const TT=5;          // أول واحد يوصل 5 نقط يكسب الماتش
const TS=25;         // ثواني الدور
let g=null,V=null,bot=false,sel=null,tint=null,tleft=TS,tk='';
let prevSig='',prevRd=0,prevRn=-1,winShown=false,newRoll=false;

/* ---------- CSS + DOM ---------- */
const css=document.createElement('style');
css.textContent=`
#tawla{position:fixed;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
 padding:env(safe-area-inset-top) 8px calc(52px + env(safe-area-inset-bottom));
 background:radial-gradient(ellipse 85% 70% at 50% 42%,var(--c1) 0%,var(--c2) 40%,var(--c3) 70%,var(--c4) 100%);
 --W:min(98vw,calc((100dvh - 230px)*1.55))}
#tbd{width:var(--W);aspect-ratio:14/9;display:grid;grid-template-columns:repeat(14,1fr);grid-template-rows:1fr 1fr;direction:ltr;
 --cw:calc(var(--W)/14);background:linear-gradient(135deg,#f3d49a 0%,#a65b2d 18%,#e8b66e 35%,#8b4828 52%,#d99b55 72%,#6f351f 100%);
 border:calc(var(--W)*.018) solid #6b321d;border-radius:13px;padding:calc(var(--W)*.012);gap:1px;
 box-shadow:0 14px 34px rgba(0,0,0,.62),inset 0 0 0 2px #e9bd78,inset 0 0 0 5px #71391f,inset 0 0 18px rgba(45,18,8,.75);overflow:hidden;position:relative}
#tbd::after{content:'';position:absolute;inset:0;pointer-events:none;border:2px solid rgba(255,225,170,.22);box-shadow:inset 0 0 22px rgba(35,12,4,.32)}
.tp{position:relative;display:flex;align-items:center;min-width:0;min-height:0;cursor:pointer;--pc:linear-gradient(110deg,#f6d18a 0%,#d58b43 48%,#a9572d 100%)}
.tp.u{flex-direction:column;justify-content:flex-start}
.tp.d{flex-direction:column-reverse;justify-content:flex-start}
.tp::before{content:'';position:absolute;inset:0 7%;background:var(--pc);filter:saturate(1.08);box-shadow:inset 0 0 0 1px rgba(93,43,19,.18)}
.tp.u::before{clip-path:polygon(0 0,100% 0,50% 88%)}
.tp.d::before{clip-path:polygon(50% 12%,100% 100%,0 100%)}
.tp.alt{--pc:linear-gradient(110deg,#fff0c7 0%,#e9bd79 48%,#c98b4c 100%)}
.tp.tbar{background:linear-gradient(90deg,#5c2b19,#a65c32 48%,#4b2115);box-shadow:inset 2px 0 5px rgba(0,0,0,.45),inset -2px 0 5px rgba(0,0,0,.45)}
.tp.tbar::before{display:none}
.tt{background:linear-gradient(90deg,#4b2115,#8b4828 45%,#542718);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;font-size:calc(var(--cw)*.28);font-weight:800;color:#f5dfb7;min-width:0;text-shadow:0 1px 2px #241006;box-shadow:inset 0 0 7px rgba(0,0,0,.55)}
.tt.dest{box-shadow:inset 0 0 0 3px #ffe066;cursor:pointer;background:#5a3a22}
.ck{position:relative;z-index:1;flex:none;width:calc(var(--cw)*.8);height:calc(var(--cw)*.8);border-radius:50%;
 display:flex;align-items:center;justify-content:center;font-size:calc(var(--cw)*.4);font-weight:800;line-height:1;
 box-shadow:0 2px 4px rgba(0,0,0,.5)}
.ck.me{background:radial-gradient(circle at 32% 25%,#fff 0%,#fffdf1 32%,#e8dfc9 68%,#b6a47d 100%);border:2px solid #8a7447;color:#4a3d1c;box-shadow:inset 0 2px 3px rgba(255,255,255,.9),0 3px 5px rgba(0,0,0,.55)}
.ck.op{background:radial-gradient(circle at 32% 25%,#98705a 0%,#53372a 38%,#24140f 78%,#090605 100%);border:2px solid #120b08;color:#f3d9b8;box-shadow:inset 0 2px 3px rgba(255,220,190,.3),0 3px 5px rgba(0,0,0,.65)}
.tp.mv .ck:last-child{box-shadow:0 0 0 2px rgba(255,224,102,.95),0 0 10px rgba(255,224,102,.65)}
.tp.sel .ck:last-child{box-shadow:0 0 0 3px #fff,0 0 16px rgba(255,255,255,.8)}
.tp.dest::after{content:'';position:absolute;left:50%;z-index:2;width:calc(var(--cw)*.5);height:calc(var(--cw)*.5);margin-left:calc(var(--cw)*-.25);
 border-radius:50%;background:rgba(255,224,102,.92);box-shadow:0 0 12px rgba(255,224,102,.8)}
.tp.u.dest::after{top:calc(var(--cw)*.8*var(--n,0) + var(--cw)*.12)}
.tp.d.dest::after{bottom:calc(var(--cw)*.8*var(--n,0) + var(--cw)*.12)}
#tside{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;width:var(--W)}
#tdice{display:flex;gap:8px;min-height:44px;align-items:center}
.dc{flex:none;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:44px;height:44px;padding:7px;border-radius:10px;
 background:linear-gradient(160deg,#fffefa,#f1ead8);box-shadow:0 3px 8px rgba(0,0,0,.45)}
.dc.used{opacity:.28;transform:scale(.85)}
.dc.nw{animation:dspin .45s cubic-bezier(.2,.9,.3,1.2)}
@keyframes dspin{0%{transform:rotate(-220deg) scale(.4);opacity:0}100%{transform:none;opacity:1}}
#tmsg{width:100%;text-align:center;min-height:22px;font-weight:800;font-size:17px;color:#ffe08a}
#troll{font-size:18px;padding:11px 24px}
#tawla,#tawla *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#gtw{}
@media (orientation:landscape) and (max-height:520px){
 #tawla{flex-direction:row;gap:12px;--W:min(calc(100vw - 210px),calc((100dvh - 62px)*1.55));padding-bottom:calc(46px + env(safe-area-inset-bottom))}
 #tside{width:180px;flex-direction:column;flex-wrap:nowrap;gap:6px}
 .dc{width:34px;height:34px;padding:5px}
 #tdice{min-height:34px}
 #tmsg{font-size:13px;min-height:18px}
 #troll{font-size:15px;padding:7px 16px}
}
`;
document.head.appendChild(css);

const root=document.createElement('div');
root.id='tawla';root.className='hide';
root.innerHTML=`<div id="tbd"></div>
<div id="tside">
 <div class="pill" id="tscore">أنت 0 : 0 الخصم</div>
 <div class="pill" id="tinfo">الجولة 1</div>
 <div id="tdice"></div>
 <div class="ring" id="tring">25</div>
 <button id="troll" class="hide">🎲 ارمي النرد</button>
 <div id="tmsg"></div>
</div>
<span id="tboppname" class="hide">الخصم</span>`;
document.body.appendChild(root);
$('#troll').onclick=()=>send('roll');

/* ---------- منطق اللعبة (عند الهوست) ----------
   pts[i]: موجب = أحجار اللاعب 0 ، سالب = أحجار اللاعب 1
   اللاعب 0 يتحرك من 23 ناحية 0 (بيته 0..5) ، اللاعب 1 العكس (بيته 18..23) */
const dirOf=p=>p===0?-1:1;
const mine=(p,i)=>p===0?Math.max(g.pts[i],0):Math.max(-g.pts[i],0);
const theirs=(p,i)=>mine(1-p,i);
const inHome=(p,i)=>p===0?i<=5:i>=18;
function allHome(p){
  if(g.bar[p])return false;
  for(let i=0;i<24;i++)if(mine(p,i)&&!inHome(p,i))return false;
  return true;
}
function movesFor(p,dice){
  const out=[];
  for(const n of [...new Set(dice)]){
    if(g.bar[p]){
      const to=p===0?24-n:n-1;
      if(theirs(p,to)<2)out.push({from:'bar',to,die:n});
      continue;
    }
    for(let i=0;i<24;i++){
      if(!mine(p,i))continue;
      const to=i+dirOf(p)*n;
      if(to>=0&&to<24){
        if(theirs(p,to)<2)out.push({from:i,to,die:n});
      }else if(allHome(p)){
        const exact=p===0?(i===n-1):(i===24-n);
        let ok=exact;
        if(!exact){
          let farther=false;
          for(let j=0;j<24;j++){if(mine(p,j)&&(p===0?j>i:j<i)){farther=true;break}}
          ok=!farther;
        }
        if(ok)out.push({from:i,to:'off',die:n});
      }
    }
  }
  return out;
}
function applyMove(p,m){
  const s=p===0?1:-1;
  if(m.from==='bar')g.bar[p]--;else g.pts[m.from]-=s;
  if(m.to==='off')g.off[p]++;
  else{
    if(theirs(p,m.to)===1){g.pts[m.to]=0;g.bar[1-p]++}
    g.pts[m.to]+=s;
  }
  g.dice.splice(g.dice.indexOf(m.die),1);
}
function newGame(){
  const keep=g;
  const pts=Array(24).fill(0);
  [[23,2],[12,5],[7,3],[5,5]].forEach(([i,n])=>{pts[i]=n;pts[23-i]=-n});
  g={pts,bar:[0,0],off:[0,0],dice:[],dv:null,rn:keep?keep.rn:0,
     cur:keep&&keep.end?1-keep.end.rw:(Math.random()<.5?0:1),phase:'roll',
     sc:keep?keep.sc:[0,0],rd:keep?keep.rd+1:1,end:null,mw:-1,pend:false,noMove:false};
  push();botMaybe();
}
function tAct(p,type,from,die){
  if(!g||g.end||g.cur!==p||g.pend)return;
  if(type==='roll'){
    if(g.phase!=='roll')return;
    const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);
    g.dv=[a,b];g.dice=a===b?[a,a,a,a]:[a,b];g.phase='move';g.rn++;
    if(!movesFor(p,g.dice).length){g.noMove=true;push();pass(1600);return}
    push();botMaybe();return;
  }
  if(type==='move'){
    if(g.phase!=='move')return;
    const m=movesFor(p,g.dice).find(x=>x.from===from&&x.die===die);
    if(!m)return;
    applyMove(p,m);after();
  }
}
function after(){
  if(g.off[g.cur]===15){finish(g.cur);return}
  const left=g.dice.length&&movesFor(g.cur,g.dice).length;
  if(!left){g.noMove=g.dice.length>0;push();pass(g.noMove?1600:450);return}
  push();botMaybe();
}
function pass(delay){
  if(g.pend)return;g.pend=true;const ref=g;
  setTimeout(()=>{
    if(g!==ref||g.end)return;
    g.pend=false;g.cur=1-g.cur;g.phase='roll';g.dice=[];g.noMove=false;
    push();botMaybe();
  },delay);
}
function finish(w){
  const l=1-w;let mult=1;
  if(!g.off[l]){
    mult=2;
    let back=g.bar[l]>0;
    for(let i=0;i<24;i++)if(mine(l,i)&&inHome(w,i))back=true;
    if(back)mult=3;
  }
  g.sc[w]+=mult;g.end={rw:w,mult};
  if(g.sc[w]>=TT)g.mw=w;
  else{const ref=g;setTimeout(()=>{if(g===ref&&g.mw<0)newGame()},6500)}
  push();
}
function view(p){
  const f=p===0,pv=Array(24);
  for(let i=0;i<24;i++)pv[i]=f?g.pts[i]:-g.pts[23-i];
  const my=g.cur===p&&!g.end;
  let legal=[];
  if(my&&g.phase==='move'&&!g.pend)legal=movesFor(p,g.dice).map(m=>({
    from:m.from==='bar'?'bar':(f?m.from:23-m.from),
    to:m.to==='off'?'off':(f?m.to:23-m.to),die:m.die}));
  return{pv,bar:[g.bar[p],g.bar[1-p]],off:[g.off[p],g.off[1-p]],
    all:g.dv?(g.dv[0]===g.dv[1]?[g.dv[0],g.dv[0],g.dv[0],g.dv[0]]:g.dv.slice()):[],
    dice:g.dice.slice(),my,phase:g.phase,noMove:!!g.noMove,rn:g.rn,rd:g.rd,
    sc:f?g.sc.slice():[g.sc[1],g.sc[0]],mw:g.mw<0?-1:(g.mw===p?1:0),
    end:g.end?{rw:g.end.rw===p?1:0,mult:g.end.mult}:null,legal};
}
function push(){
  render(view(0));
  if(mode==='host'&&ch&&ch.readyState==='open')ch.send(JSON.stringify({t:'ts',v:view(1)}));
}
/* ---------- بوت ---------- */
function scoreMove(p,m){
  if(m.to==='off')return 60+m.die;
  let s=0;
  const hit=theirs(p,m.to)===1,dest=mine(p,m.to);
  if(hit)s+=50;
  if(dest===1)s+=18;
  else if(dest===0&&!hit)s-=8;
  if(m.from!=='bar'&&mine(p,m.from)===2)s-=10;
  if(m.from!=='bar')s+=(p===0?m.from+1:24-m.from)*.25;
  if(inHome(p,m.to)&&dest>=1)s+=4;
  return s;
}
function botMaybe(){
  if(!bot||!g||g.end||g.cur!==1||g.pend)return;
  const ref=g;
  setTimeout(()=>{
    if(g!==ref||g.end||g.cur!==1||g.pend)return;
    if(g.phase==='roll'){tAct(1,'roll');return}
    const ms=movesFor(1,g.dice);if(!ms.length)return;
    let best=null,bs=-1e9;
    ms.forEach(m=>{const s=scoreMove(1,m)+Math.random()*3;if(s>bs){bs=s;best=m}});
    tAct(1,'move',best.from,best.die);
  },g.phase==='roll'?900:750);
}
/* ---------- إرسال الأوامر ---------- */
function send(type,from,die){
  if(mode==='guest'){if(ch)ch.send(JSON.stringify({t:'ta',type,from,die}));return}
  tAct(0,type,from,die);
}
function auto(){
  if(!V||!V.my||V.end)return;
  if(V.phase==='roll'){send('roll');return}
  const m=V.legal[0];if(m)send('move',m.from,m.die);
}
const okTap=()=>V&&V.my&&!V.end&&V.phase==='move'&&!V.noMove;
function doMove(mv){
  mv.sort((a,b)=>a.die-b.die);
  const m=mv[0];sel=null;send('move',m.from,m.die);
}
function tapPt(i){
  if(!okTap())return;
  if(sel!==null){
    const mv=V.legal.filter(m=>m.from===sel&&m.to===i);
    if(mv.length){doMove(mv);return}
  }
  if(V.legal.some(m=>m.from===i)){sel=(sel===i)?null:i;render(V);return}
  sel=null;render(V);
}
function tapOff(){
  if(!okTap()||sel===null)return;
  const mv=V.legal.filter(m=>m.from===sel&&m.to==='off');
  if(mv.length)doMove(mv);
}
/* ---------- الواجهة ---------- */
function ckEl(me,txt){const e=document.createElement('div');e.className='ck '+(me?'me':'op');if(txt!=null)e.textContent=txt;return e}
function dieEl(n,used,nw){
  const e=document.createElement('div');e.className='dc'+(used?' used':'')+(nw?' nw':'');
  for(let i=0;i<9;i++){const c=document.createElement('div');if(PIPS[n].includes(i))c.className='d';e.appendChild(c)}
  return e;
}
function ring(on){const r=$('#tring');r.textContent=on?tleft:'-';r.classList.toggle('low',on&&tleft<=8)}
function render(v){
  V=v;
  document.body.classList.add('inb');
  root.classList.remove('hide');
  const sig=JSON.stringify(v.pv)+'|'+v.bar+'|'+v.off;
  newRoll=false;
  if(v.rd!==prevRd){prevRd=v.rd;prevSig=sig;prevRn=v.rn;shuffleSnd()}
  else{
    if(sig!==prevSig){prevSig=sig;clack(.9,0,1.1)}
    if(v.rn!==prevRn){prevRn=v.rn;newRoll=true;shuffleSnd()}
  }
  const key=v.rd+'-'+v.my+'-'+v.phase+'-'+v.dice.length+'-'+v.bar[0]+'-'+v.rn;
  if(key!==tk){tk=key;tleft=TS;sel=null}
  if(v.my&&v.phase==='move'&&sel===null&&v.bar[0]>0&&v.legal.some(m=>m.from==='bar'))sel='bar';

  $('#tscore').textContent=`أنت ${v.sc[0]} : ${v.sc[1]} الخصم  (حتى ${TT})`;
  $('#tinfo').textContent=`${$('#tboppname').textContent} · لعبة ${v.rd}`;

  const bd=$('#tbd');bd.innerHTML='';
  const dset=new Set(v.my&&sel!==null?v.legal.filter(m=>m.from===sel).map(m=>m.to):[]);
  const movable=new Set(v.my?v.legal.map(m=>m.from):[]);
  const fillStack=(c,n,me)=>{
    const k=Math.min(n,5);
    for(let j=0;j<k;j++)c.appendChild(ckEl(me,(j===k-1&&n>5)?n:null));
    c.style.setProperty('--n',Math.min(n,4));
  };
  const pt=(i,up)=>{
    const c=document.createElement('div');
    c.className='tp '+(up?'u':'d')+(i%2?' alt':'');
    const n=Math.abs(v.pv[i]);fillStack(c,n,v.pv[i]>0);
    if(sel===i)c.classList.add('sel');
    if(movable.has(i))c.classList.add('mv');
    if(dset.has(i))c.classList.add('dest');
    c.onclick=()=>tapPt(i);
    bd.appendChild(c);
  };
  const barCell=mineSide=>{
    const c=document.createElement('div');
    c.className='tp tbar '+(mineSide?'d':'u');
    fillStack(c,mineSide?v.bar[0]:v.bar[1],mineSide);
    if(mineSide){
      if(sel==='bar')c.classList.add('sel');
      if(movable.has('bar'))c.classList.add('mv');
      c.onclick=()=>tapPt('bar');
    }
    bd.appendChild(c);
  };
  const tray=mineSide=>{
    const c=document.createElement('div');c.className='tt';
    const n=mineSide?v.off[0]:v.off[1];
    if(n){c.appendChild(ckEl(mineSide,n))}
    const l=document.createElement('span');l.textContent='برة';c.appendChild(l);
    if(mineSide){if(dset.has('off'))c.classList.add('dest');c.onclick=tapOff}
    bd.appendChild(c);
  };
  for(let i=12;i<=17;i++)pt(i,true);
  barCell(false);
  for(let i=18;i<=23;i++)pt(i,true);
  tray(false);
  for(let i=11;i>=6;i--)pt(i,false);
  barCell(true);
  for(let i=5;i>=0;i--)pt(i,false);
  tray(true);

  const dd=$('#tdice');dd.innerHTML='';
  if(v.phase==='move'&&v.all.length){
    const rem=v.dice.slice();
    v.all.forEach(n=>{
      const k=rem.indexOf(n),used=k<0;if(!used)rem.splice(k,1);
      dd.appendChild(dieEl(n,used,newRoll));
    });
  }
  $('#troll').classList.toggle('hide',!(v.my&&v.phase==='roll'));

  let msg;
  if(v.mw>=0)msg=v.mw===1?'🏆 كسبت الماتش!':'خسرت الماتش';
  else if(v.end)msg=v.end.rw===1?'كسبت الجولة 👏 الجولة الجاية بعد ثواني':'الخصم كسب الجولة';
  else if(v.my){
    if(v.phase==='roll')msg='دورك — ارمي النرد 🎲';
    else if(v.noMove)msg='مفيش حركات متاحة...';
    else if(v.bar[0]>0)msg='لازم تدخل الحجر اللي اتاكل الأول';
    else msg='اختار حجر وبعدين المكان';
  }else msg=(v.phase==='move'&&v.noMove)?'الخصم مالوش حركات':'دور الخصم...';
  $('#tmsg').textContent=msg;

  clearInterval(tint);
  const act=v.my&&!v.end;
  if(act)tint=setInterval(()=>{tleft--;ring(true);if(tleft<=0){clearInterval(tint);auto()}},1000);
  ring(act);
  showWin(v);
}
function showWin(v){
  const w=$('#win');
  if(!v.end){w.classList.add('hide');winShown=false;return}
  const match=v.mw>=0;
  const won=match?v.mw===1:v.end.rw===1;
  setResultImg(won,'t'+v.rd+(match?'m':'r'));
  w.onclick=()=>{if(V&&V.mw<0)w.classList.add('hide')};
  const kind=v.end.mult===3?'باكجامون! ':v.end.mult===2?'جامون! ':'';
  $('#wt').textContent=match?(won?'🏆':'😔'):(won?'🎉':'💪');
  $('#wh').textContent=match?(won?'كسبت الماتش!':'خسرت الماتش'):(won?'كسبت الجولة!':'خسرت الجولة');
  $('#wp').textContent=match?'':`${kind}${won?'+'+v.end.mult+' نقطة ليك':'+'+v.end.mult+' نقطة للخصم'} · الجولة الجاية بعد ثواني`;
  $('#ws').innerHTML=`<div class="sb me"><small>أنت</small><b>${v.sc[0]}</b></div><span class="sep">:</span><div class="sb"><small>الخصم</small><b>${v.sc[1]}</b></div>`;
  $('#wd').innerHTML='';
  $('#wb').textContent=won?'كمّل 🔥':'ماتش تاني 🔥';
  $('#wb').classList.toggle('hide',!match);$('#wm').classList.toggle('hide',!match);
  w.className='win'+(won?' won':'');
  if(!winShown)chime(won);
  if(match&&won&&!winShown)confetti();else if(!(match&&won))$('#conf').innerHTML='';
  winShown=true;
}
function again(){
  if(mode==='guest'){if(ch)ch.send(JSON.stringify({t:'ta',type:'again'}));return}
  if(g&&g.mw>=0){g.sc=[0,0];newGame()}
}
function reset(){
  clearInterval(tint);g=null;V=null;sel=null;bot=false;
  prevSig='';prevRd=0;prevRn=-1;tk='';winShown=false;
  root.classList.add('hide');
  document.body.classList.remove('inb');
  $('#tbd').innerHTML='';$('#tdice').innerHTML='';$('#tmsg').textContent='';
  $('#tscore').textContent='أنت 0 : 0 الخصم';$('#tboppname').textContent='الخصم';
}
function net(m){
  if(!g)return;
  if(m.type==='again'){again();return}
  if(m.type==='roll'){tAct(1,'roll');return}
  if(m.type==='move'){
    const f=m.from==='bar'?'bar':23-(+m.from);
    if(f!=='bar'&&!(f>=0&&f<24))return;
    tAct(1,'move',f,+m.die);
  }
}

/* ---------- ربط اللعبة بالقائمة والأونلاين ---------- */
// زرار الاختيار
const gsw=$('.gsw');
if(gsw){
  const b=document.createElement('button');
  b.id='gtw';b.textContent='🎯 طاولة';b.onclick=()=>window.setGame('tawla');
  gsw.appendChild(b);
}
// الشكل المتحرك في القائمة
const _bf=window.buildFan;
window.buildFan=function(){
  if(game!=='tawla'){_bf();return}
  const f=$('#fan');f.innerHTML='';
  f.style.setProperty('--cw','60px');
  const big=e=>{e.style.width=e.style.height='58px';return e};
  const items=[[ckEl(true),-8,10],[big(dieEl(6)),-12,0],[big(dieEl(3)),12,0],[ckEl(false),8,10]];
  items.forEach(([e,r,y])=>{
    e.style.margin='0 6px';
    e.style.transform=`translateY(${y}px) rotate(${r}deg) scale(1.15)`;
    f.appendChild(e);
  });
};
const _setGame=window.setGame;
window.setGame=function(gm){
  if(gm==='tawla'){
    _setGame('domino');
    game='tawla';
    $('#mt').textContent='طاولة';
    $('#tag').textContent='طاولة · 1 ضد 1 · أول واحد يوصل '+TT+' نقط يكسب';
    $('#gdom').classList.remove('on');$('#gbas').classList.remove('on');
    $('#rulesBtn').classList.remove('hide');$('#rulesBtn').textContent='📖 قواعد الطاولة';
    window.buildFan();
    try{localStorage.setItem('tawla_pref','1')}catch(e){}
  }else{
    _setGame(gm);
    $('#rulesBtn').textContent='📖 قواعد البصرة';
    try{localStorage.removeItem('tawla_pref')}catch(e){}
  }
  const t=$('#gtw');if(t)t.classList.toggle('on',game==='tawla');
};
// القواعد
const _showRules=window.showRules;
let rulesOrig=null;
const TAWLA_RULES=`
<li>كل لاعب معاه 15 حجر على 24 مثلث. أحجارك بتتحرك عكس عقارب الساعة من فوق يمين لحد تحت يمين (بيتك).</li>
<li>كل دور بترمي زهرتين وتحرك بكل رقم. لو نزل رقمين زي بعض (دبل) بتلعب الرقم 4 مرات.</li>
<li>ماينفعش تنزل على مثلث فيه حجرين أو أكتر للخصم.</li>
<li>لو نزلت على مثلث فيه حجر واحد بس للخصم بتاكله وبيروح الوسط، ولازم يدخل الأول قبل أي حركة تانية.</li>
<li>مش هتقدر تطلّع أحجار برّه غير لما كل أحجارك توصل بيتك (آخر 6 مثلثات).</li>
<li>أول واحد يطلّع كل أحجاره يكسب الجولة: نقطة، جامون (الخصم ما طلّعش ولا حجر) نقطتين، باكجامون 3 نقط.</li>
<li>أول واحد يوصل ${TT} نقط يكسب الماتش. الدور 25 ثانية.</li>`;
window.showRules=function(){
  const card=$('#rules .card');
  if(card){
    const h=card.querySelector('h2'),ul=card.querySelector('ul');
    if(!rulesOrig)rulesOrig={h:h.textContent,ul:ul.innerHTML};
    if(game==='tawla'){h.textContent='📖 قواعد الطاولة';ul.innerHTML=TAWLA_RULES}
    else{h.textContent=rulesOrig.h;ul.innerHTML=rulesOrig.ul}
  }
  _showRules();
};
// بدء اللعب / الرجوع / جيم تاني
const _startBot=window.startBot;
window.startBot=function(){
  if(game!=='tawla'){_startBot();return}
  $('#menu').classList.add('hide');
  mode='bot';bot=true;g=null;newGame();
};
const _back=window.backToMenu;
window.backToMenu=function(){reset();_back()};
const _wa=window.winAgain;
window.winAgain=function(){if(game==='tawla')again();else _wa()};
// الأونلاين
const _hook=window.hook;
window.hook=function(){
  _hook();
  const oo=ch.onopen,om=ch.onmessage;
  ch.onopen=()=>{
    if(game!=='tawla'){oo();return}
    $('#onlineLobby').classList.add('hide');
    $('#oppname').textContent=$('#tboppname').textContent=window.onlineOpponentName||'صاحبك';
    if(mode==='host'){bot=false;g=null;newGame()}
  };
  ch.onmessage=e=>{
    try{
      const m=JSON.parse(e.data);
      if(m.t==='ts'){render(m.v);return}
      if(m.t==='ta'&&mode==='host'){net(m);return}
    }catch(err){console.error('رسالة طاولة غير صالحة',err)}
    om(e);
  };
};
// تذكّر آخر لعبة
try{if(localStorage.getItem('tawla_pref')==='1')window.setGame('tawla')}catch(e){}
})();
