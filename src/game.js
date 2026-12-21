/* ===== 학생 화면 ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const DAY_TOPIC={1:'재료',2:'가공',3:'기계화',4:'대량 생산',5:'품질 관리',6:'환경',7:'스마트 공장·축제'};
const EVENT_AT={1:'evening',2:'evening',3:'morning',4:'morning',5:'evening',6:'evening'};
let S=null, ME=null, ROOM=null, unwatch=null, gateWake=null;
const SC={npc:null,face:'kong_01_idle',night:false,dust:false,festival:false,empty:false,place:'shop',gomFace:'gomgom',totoFace:'toto',nyangFace:'nyangnyang',mood:null,ring:false,tape:false};

/* ---------- 상태 ---------- */
function freshRun(run){return {run,day:1,step:'morning',st:{...START},mech:0,flags:{},make:{},keys:{},log:[],pending:[],dayStart:null,endedRun:false};}
function freshState(){return Object.assign({v:1,dex:{},lab:{},labDone:{},endings:[],stars:0,deco:[],decoOn:[],history:[],seenHelp:false},freshRun(1));}
function startNewRun(){Object.assign(S,freshRun((S.run||1)+1));save(true);}

/* ---------- 저장 ---------- */
let saveT=null;
function lsKey(){return 'gkf_state_'+(ME.preview?'preview':ME.code+'_'+ME.id);}
function setSaveUI(s){const e=$('#save');if(e)e.textContent={wait:'곧 저장돼요',ok:'✔️ 저장됨',err:'⚠️ 저장 실패'}[s]||'';}
function save(now){setSaveUI('wait');clearTimeout(saveT);saveT=setTimeout(doSave,now?20:1200);}
async function doSave(){
  localStorage.setItem(lsKey(),JSON.stringify(S));
  if(ME.preview){setSaveUI('ok');return;}
  try{await DB.saveStudent(ME.code,ME.id,{state:JSON.stringify(S),cls:ME.cls,num:ME.num,updatedAt:Date.now()});setSaveUI('ok');}
  catch(e){console.warn(e);setSaveUI('err');}
}
async function saveBoard(){
  if(ME.preview) return;
  const b={shop:S.shop?S.shop.name:'',cls:ME.cls,num:ME.num,day:S.day,step:S.step,run:S.run,mech:S.mech,st:S.st,keys:S.keys,endings:S.endings,
    runs:S.history.slice(-20).map(h=>({e:h.ending,k:h.keys})),stars:S.stars,updatedAt:Date.now()};
  try{await DB.saveBoard(ME.code,ME.id,b);}catch(e){console.warn(e);}
}

/* ---------- 화면 공통 ---------- */
function toast(t,ms=2200){const d=document.createElement('div');d.innerHTML=t;$('#toast').appendChild(d);setTimeout(()=>d.remove(),ms);}
function side(html){$('#side').innerHTML=html;$('#side').scrollTop=0;}
function modal(html){$('#modal').innerHTML=`<div class="box"><button class="x" onclick="closeModal()">✕</button>${html}</div>`;$('#modal').classList.remove('hide');}
function closeModal(){$('#modal').classList.add('hide');$('#modal').innerHTML='';}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').classList.contains('hide'))closeModal();});
$('#modal')?.addEventListener('click',e=>{if(e.target.id==='modal')closeModal();});
function face(k){const c=CH[k];return c?`<img class="px" src="img/${c.img}.png" alt="">`:'';}

function renderTop(){
  if(!S) return;
  $('#tday').textContent=`DAY ${S.day} / 7 · ${DAY_TOPIC[S.day]}`;
  $('#tmech').textContent=`🏭 ${MECH[S.mech].n}`;
  $('#tstats').innerHTML=STATS.map(s=>{const v=S.st[s.k];return `<div class="stat" title="${s.n} ${v}">${s.i}<span class="bar"><i class="${v<30?'low':''}" style="width:${v}%"></i></span><span>${v}</span></div>`}).join('');
  $('#tmoney').innerHTML=`🪙 ${S.st.m} <span style="margin-left:6px">⭐ ${S.stars}</span>`;
}
function apply(eff,m){
  const ch=[];
  for(const k in (eff||{})){const old=S.st[k];S.st[k]=clamp(old+eff[k],0,100);const d=S.st[k]-old;if(d){const s=STATS.find(x=>x.k===k);ch.push(`${s.i}${s.n} <b class="delta ${d>0?'up':'dn'}">${d>0?'+':''}${d}</b>`);}}
  if(m){S.st.m+=m;ch.push(`🪙 <b class="delta ${m>0?'up':'dn'}">${m>0?'+':''}${m}</b>`);}
  if(ch.length){ toast(ch.join(' · ')); const sum=Object.values(eff||{}).reduce((a,b)=>a+b,0); AU.sfx(m>0&&sum>=0?'coin':sum>0?'good':sum<0?'bad':'click'); }
  renderTop();
}
function addStars(n,why){S.stars+=n;toast(`⭐ +${n} ${why||''}`);renderTop();}
function addDex(id,how){if(!S.dex[id]){S.dex[id]={how};addStars(STAR.newDex,'새 재료 도감!');}}

/* ---------- 대화 상자 ---------- */
let dlgResolve=null, typing=null;
function say(who,text){
  return new Promise(res=>{
    const c=who&&CH[who];
    if(who&&who.startsWith('kong')&&S&&S.shop&&S.shop.catchK) text=withCatch(text,S.shop.catchK);
    if(who && !who.startsWith('kong') && !who.startsWith('gomgom') && !who.startsWith('toto') && !who.startsWith('nyang')) SC.npc=who;
    if(who && who.startsWith('kong')) SC.face=CH[who].img;
    if(who && who.startsWith('gomgom')) SC.gomFace=CH[who].img;
    if(who && who.startsWith('toto')) SC.totoFace=CH[who].img;
    if(who && who.startsWith('nyang')) SC.nyangFace=CH[who].img;
    $('#dlg').innerHTML=`<div class="face ${c?'':'none'}">${c?face(who):''}</div><div><div class="nm">${c?esc(c.n):''}</div><div class="tx"></div></div><div class="more">▼ 클릭</div>`;
    const tx=$('#dlg .tx'); let i=0; clearInterval(typing);
    typing=setInterval(()=>{i+=2;tx.textContent=text.slice(0,i);if(i%6===0)AU.sfx('blip');if(i>=text.length){clearInterval(typing);typing=null;}},22);
    dlgResolve=()=>{if(typing){clearInterval(typing);typing=null;tx.textContent=text;return;}dlgResolve=null;const mo=$('#dlg .more');if(mo)mo.remove();res();};
  });
}
function narr(text){return say(null,text);}
const NAME2KEY=Object.fromEntries(Object.entries(CH).filter(([k])=>!k.startsWith('kong_')).map(([k,v])=>[v.n,k]));
NAME2KEY['할머니']='grandma';NAME2KEY['고슴도치']='hedgehog';NAME2KEY['여우']='fox';NAME2KEY['너구리']='raccoon';NAME2KEY['거북이']='turtle';NAME2KEY['엄마']='mom';
async function sayReply(t){const m=t.match(/^([^:(]{1,10})(?:\([^)]*\))?:\s*(.*)$/);if(m&&NAME2KEY[m[1].trim()])return say(NAME2KEY[m[1].trim()],m[2].replace(/^"|"$/g,''));return narr(t);}
document.addEventListener('click',e=>{if(e.target.closest('#dlg')&&dlgResolve)dlgResolve();});
document.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&dlgResolve&&$('#modal').classList.contains('hide')&&!timingActive&&document.activeElement.tagName!=='INPUT'){e.preventDefault();dlgResolve();}});
function idleDlg(t){$('#dlg').innerHTML=`<div class="face">${face('kong')}</div><div><div class="nm">기가콩</div><div class="tx">${esc(t)}</div></div>`;}

/* 오른쪽 선택지 */
function choose(title,opts,extra=''){
  return new Promise(res=>{
    side(`<h2>${title}</h2>${extra}<div class="choices">${opts.map((o,i)=>`<button class="choice" data-i="${i}" ${o.disabled?'disabled':''}>${esc(o.t)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</button>`).join('')}</div>`);
    $('#side').querySelectorAll('.choice').forEach(b=>b.onclick=()=>res(+b.dataset.i));
  });
}
function waitBtn(html,label='다음 →',cls='btn'){return new Promise(res=>{side(html+`<div style="margin-top:12px;text-align:right"><button class="${cls}" id="nextBtn">${label}</button></div>`);$('#nextBtn').onclick=res;});}

/* ---------- 장면 ---------- */
function imgOf(k){return CH[k]?CH[k].img:k;}
function sceneOpts(){
  const chars=[], f=S?S.flags:{}, P=SC.place, npc=SC.npc&&CH[SC.npc]?CH[SC.npc].img:null;
  const md=SC.mood, G=md==='happy'&&SC.gomFace==='gomgom'?'gomgom_happy':md==='worry'&&SC.gomFace==='gomgom'?'gomgom_sad':SC.gomFace,
    TT=md==='happy'&&SC.totoFace==='toto'?'toto_happy':md==='worry'&&SC.totoFace==='toto'?'toto_worry':SC.totoFace,
    NY=md==='happy'&&SC.nyangFace==='nyangnyang'?'nyang_happy':md==='worry'&&SC.nyangFace==='nyangnyang'?'nyang_worry':SC.nyangFace;
  if(S&&!SC.empty){
    if(P==='home'){ chars.push({img:npc||'grandma_phone',x:250,base:170}); }
    else if(P==='hill'){ chars.push({img:imgOf(SC.face),x:70,bob:true}); if(npc) chars.push({img:npc,x:320,flip:true}); }
    else if(P==='outside'){ if(SC.tape) chars.push({img:'raccoon_sly',x:300,base:176}); else { chars.push({img:imgOf(SC.face),x:150,base:178}); if(npc) chars.push({img:npc,x:250,flip:true,base:178}); } }
    else if(P==='village'||P==='festival'){
      if(!f.friendsLeft||P==='festival') chars.push({img:G,x:40,bob:true});
      chars.push({img:TT,x:96,bob:true}); chars.push({img:imgOf(SC.face),x:192,bob:true}); chars.push({img:NY,x:288,flip:true,bob:true});
      if(npc) chars.push({img:npc,x:346,flip:true});
      if(P==='festival'&&f.bond>=2&&SC.npc!=='grandma') chars.push({img:'grandma_smile',x:240});
    } else {
      if(!f.friendsLeft) chars.push({img:G,x:70,bob:true});
      chars.push({img:TT,x:122,bob:true});
      chars.push({img:imgOf(SC.face),x:212,bob:true});
      chars.push({img:NY,x:292,flip:true,bob:true});
      if(npc) chars.push({img:npc,x:352,flip:true});
    }
  }
  const e=S?S.st.e:60;
  return {sign:S&&S.shop?S.shop.name:'콩콩 공방',signCol:S&&S.shop?S.shop.color:'#f2c230',place:P,mech:S?S.mech:0,deco:S?S.decoOn:[],chars,night:SC.night,dust:SC.dust,festival:SC.festival,empty:SC.empty,printer:S&&f.printer,gear:S&&f.gear,
    waste:e<35?3:e<45?2:e<55?1:0,smog:S&&e<30&&S.mech>=2,signs:S&&(f.gear||f.safetyRules),jig:S&&f.jig,ring:SC.ring,tape:SC.tape,dirty:S&&e<45};
}
function setPlace(p){ if(SC.place===p) return Promise.resolve(); const cv=$('#scene'); cv.style.opacity=0; return new Promise(r=>setTimeout(()=>{SC.place=p;cv.style.opacity=1;r();},260)); }
function dayCard(day){
  AU.sfx('day');
  return new Promise(res=>{ const d=document.createElement('div'); d.id='daycard';
    d.innerHTML=`<div><div class="dc1">DAY ${day}</div><div class="dc2">${DAY_TOPIC[day]}</div><div class="dc3">${['','공방을 맡은 첫날','손끝으로 깎고 자르고','모터 소리가 울리다','같은 물건 100개','작은 금 하나','쌓여 가는 조각들','축제, 그리고 마지막 선택'][day]}</div></div>`;
    $('#stage').appendChild(d); let done=false; const end=()=>{if(done)return;done=true;d.classList.add('out');setTimeout(()=>{d.remove();res();},400);};
    d.onclick=end; setTimeout(end,2300); });
}
function bgmFor(){ if(SC.place==='festival') return 'festival'; if(SC.night||SC.place==='home'||SC.place==='outside') return 'night'; return 'day'; }
function soundBtn(){ const on=AU.toggle(); $('#snd').textContent=on?'🔊':'🔇'; if(on){AU.track=null;AU.bgm(bgmFor());} }

/* ---------- 진행 ---------- */
function openDay(){if(ME.preview) return 7; if(!ROOM) return 7; const o=ROOM.open||{}; return o[ME.cls]??ROOM.defOpen??2;}
function seq(day){
  if(day===7) return ['morning','smart','mat','proc','join','finish','qc','custom','crisis','result','festival','final'];
  const s=['morning']; if(EVENT_AT[day]==='morning') s.push('evMain'); s.push('mat','proc'); if(day===3||day===5) s.push('crisis'); s.push('join'); if(day===4) s.push('div'); s.push('finish');
  s.push('qc','result'); if(EVENT_AT[day]==='evening') s.push('evMain'); if(day===4||day===6) s.push('arc'); s.push('evSmall','night'); return s;
}
function advance(){const q=seq(S.day);S.step=q[q.indexOf(S.step)+1];save();}
function order(){return (ORDERS[S.day]||[]).find(o=>o.id===S.make.order)||ORDERS[S.day][0];}
function logMoment(title,text,who){S.log.push({d:S.day,title,text,who:who===null?null:(who||SC.npc),mech:S.mech,printer:!!S.flags.printer,face:imgOf(SC.face),place:SC.place,night:SC.night});}

async function play(){
  while(true){
    renderTop();
    if(S.step==='ending'){await showEnding();return;}
    if(S.step==='morning'&&S.day>openDay()){await waitGate();continue;}
    const fn=STEP[S.step]; if(!fn){S.step='morning';continue;}
    await fn();
  }
}

/* 선생님이 날짜를 열 때까지 */
function waitGate(){
  return new Promise(res=>{
    SC.night=true;SC.npc=null;SC.face='kong_01_idle';
    idleDlg('오늘은 여기까지! 선생님이 다음 날을 열어 주시면 이어서 할 수 있어.');
    side(`<h2>🌙 ${S.day}일차는 아직 닫혀 있어요</h2>
     <p>선생님이 <b>${S.day}일차</b>를 열면 자동으로 이어져요. 그동안 이런 걸 해 보세요!</p>
     <div class="choices">
      <button class="choice" onclick="openLab()">🧪 재료 실험실 <small>결과를 예측하고 실험해요. 마을 사람들의 실험 의뢰도 해결해요 (⭐ 별조각)</small></button>
      <button class="choice" onclick="openDex()">📖 재료 도감 <small>지금까지 알아낸 재료 정리</small></button>
      <button class="choice" onclick="openShop()">🎨 공방 꾸미기 <small>⭐ 별조각으로 공방을 꾸며요</small></button>
      ${S.endings.length?'<button class="choice" onclick="openEndDex()">🏆 엔딩 도감</button><button class="choice" onclick="openClassStats()">📊 우리 반 엔딩 통계</button>':''}
     </div>`);
    gateWake=()=>{if(S.day<=openDay()){gateWake=null;SC.night=false;res();}};
  });
}

const STEP={};

/* ===== 아침: 주문 ===== */
STEP.morning=async()=>{
  SC.night=false;SC.festival=false;SC.empty=false;SC.npc=null;SC.face='kong_01_idle';SC.tape=false;SC.ring=false;
  SC.gomFace='gomgom'; SC.totoFace='toto'; SC.nyangFace='nyangnyang'; SC.mood=null;
  if(!S.dayStart){S.dayStart={...S.st};}
  await setPlace('shop'); AU.bgm('day');
  if(!S.make.card){ await dayCard(S.day); S.make.card=1; }
  if(S.day===1&&!S.make.intro){await intro();S.make.intro=1;save();}
  else await narr(`☀️ ${S.day}일째 아침. 오늘 배울 것: ${DAY_TOPIC[S.day]}`);
  if(RACCOON_SCENES[S.day]&&RACCOON_SCENES[S.day].place==='hill'&&!S.make.rac){ await raccoonScene(S.day); S.make.rac=1; await setPlace('shop'); AU.bgm('day'); SC.npc=null; }
  const news=S.pending.filter(p=>p.day<=S.day); S.pending=S.pending.filter(p=>p.day>S.day);
  for(const n of news){ await say(n.who||'hedgehog','📮 '+n.t); if(n.why) await say('owl',n.why); apply(n.eff||{t:-5,q:-2}); }
  if(!S.make.order) S.make.order=pick(ORDERS[S.day]).id;
  const o=order();
  if(S.day===7){await setPlace('festival');AU.bgm('festival');await narr('🎉 드디어 축제 날! 마을 광장에서 음악 소리가 들려와요. 오늘 오후까지 마지막 물건을 납품해야 해요!');await setPlace('shop');AU.bgm('day');}
  await say(o.who,o.say);
  await waitBtn(orderCard(o)+`<p class="muted">아래 단계를 차례로 해요: ① 재료 고르기 → ② 가공 → ③ 조립 → ④ 품질 검사</p>`,'🔨 제작 시작');
  logMoment(`${S.day}일 주문`,`${CH[o.who].n}: "${o.n}" ${o.qty}개`,o.who);
  advance();
};
function orderCard(o,extra=''){
  return `<h2>📜 오늘의 주문</h2><div class="card"><div style="display:flex;gap:10px;align-items:center"><div style="width:56px;height:56px;overflow:hidden;background:#f3e2c0;border:2px solid var(--line)">${face(o.who).replace('<img','<img style="height:90px;margin-left:-6px"')}</div>
  <div><b style="font-size:17px">${esc(o.n)}</b> × ${o.qty}${o.custom?' + 맞춤 선물':''}<div class="muted">주문한 이: ${CH[o.who].n} · 하나에 ${o.price}🪙</div></div></div>
  <div style="margin-top:8px"><b>조건</b> <span class="chips">${o.need.map(k=>`<span class="chip">${NEED_NAME[k]}</span>`).join('')}</span></div>${extra}</div>`;
}
function setupShop(){
  return new Promise(res=>{
    const sh=S.shop||{name:'콩콩 공방',color:'#f2c230',catchK:''}; let col=sh.color, ck=sh.catchK;
    const draw=()=>{ side(`<h2>🏠 내 공방 꾸리기</h2><p>7일 동안 내가 맡을 공방이에요. 간판에 걸 이름을 정해요!</p>
      <label>공방 이름 (8글자까지)</label><input id="sn" maxlength="8" value="${esc(sh.name)}" style="width:100%;padding:8px;font-size:17px;border:3px solid var(--line);border-radius:4px;font-family:inherit">
      <div class="hint">예: 콩콩 공방, 뚝딱 제작소, 무지개 공방 · 친구가 보기에 기분 나쁜 이름은 안 돼요</div>
      <h3>간판 색</h3><div class="swatch">${SIGN_COLORS.map(c=>`<button data-c="${c.k}" class="${c.k===col?'on':''}" style="background:${c.k}" title="${c.n}"></button>`).join('')}</div>
      <h3>기가콩 말버릇</h3><div class="choices two">${CATCH.map(c=>`<button class="choice" data-k="${c.k}" style="${c.k===ck?'background:#ffe9b8':''}">${c.n}<small>${c.ex}</small></button>`).join('')}</div>
      <div style="text-align:right;margin-top:10px"><button class="btn" id="go">이 공방으로 시작!</button></div>`);
      $('#side').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sh.name=$('#sn').value;col=b.dataset.c;S.shop={...sh,color:col,catchK:ck};draw();});
      $('#side').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sh.name=$('#sn').value;ck=b.dataset.k;S.shop={...sh,color:col,catchK:ck};draw();});
      $('#sn').oninput=()=>{sh.name=$('#sn').value;S.shop={...sh,color:col,catchK:ck};};
      $('#go').onclick=()=>{ const n=$('#sn').value.trim().slice(0,8)||'콩콩 공방'; S.shop={name:n,color:col,catchK:ck}; AU.sfx('good'); save(); res(); };
    };
    S.shop={...sh}; draw();
  });
}
async function intro(){
  SC.npc='grandma';
  await say('grandma','아이고 허리야… 기가콩아, 할미가 허리를 다쳐서 이레(7일) 동안은 공방에 못 나오겠구나.');
  await say('kong_joy','제가 할게요! 7일 동안 콩콩 공방을 맡을게요!');
  await say('grandma','콩콩 공방은 장난감부터 냄비 손잡이까지 마을에 필요한 건 뭐든 만드는 곳이란다. 7일째에는 마을 축제가 있는데, 축제에 쓸 물건을 우리가 만들기로 약속했어.');
  SC.npc='raccoon';
  await say('raccoon','흠흠, 할머니. 이 공방 땅을 파시면 언덕 위에 번쩍번쩍한 큰 공장을 지어 드린다니까요.');
  SC.npc='grandma';
  await say('grandma','그 얘긴 나중에 하세. …기가콩, 이 공방이 어떤 공방이 될지는 이제 네 손에 달렸다. 새 공방장이니 간판도 새로 달렴.');
  await narr('🏠 7일 동안 맡을 공방의 이름과 간판을 정해요.');
  await setupShop();
  await narr(`🔨 기가콩은 「${S.shop.name}」 간판을 공방 문 위에 걸었어요.`);
  const ai=await choose('🗨️ 기가콩은 할머니께 뭐라고 대답할까?',KONG_ANSWER.map(a=>({t:a.t})));
  const A=KONG_ANSWER[ai]; Object.assign(S.flags,A.set); if(A.bond) S.flags.bond=(S.flags.bond||0)+A.bond;
  await say('kong_joy',A.t.replace(/"/g,''));
  SC.npc='grandma_smile'; await say('grandma_smile',{keep:'허허, 든든하구나.',grow:'그래, 크게 꿈꾸렴.',new:'그래, 네 방식대로 해 보렴. 할미가 응원하마.'}[A.set.vow]);

  SC.npc='owl';
  await say('owl','안녕하세요, 부엉이 선생님이에요. 재료나 만드는 방법이 궁금하면 언제든 설명해 줄게요.');
  await say('owl','위쪽 막대를 보세요. 🔧품질 ⏱️생산성 ⛑️안전 🌿환경 🤝마을 신뢰, 그리고 공방 살림 🪙이에요. 정답은 없어요. 여러분의 선택이 쌓여 공방의 미래(엔딩)가 정해져요!');
}

/* ===== 재료 고르기 ===== */
function labBadges(m){const d=S.lab[m.id]||{};const ks=LABS.filter(l=>d[l.k]!=null);return ks.length?`<div class="labb">🧪 ${ks.map(l=>l.i+labIcon(l.k,labOutcome(m,l.k))).join(' ')}</div>`:'';}
function matCost(m,o){let c=Math.round(m.cost*o.qty*(o.qty<=6?2:o.qty<=40?0.5:0.2));if(S.flags.cheapPlastic&&m.cat==='plastic')c=Math.round(c/2);return c;}
STEP.mat=()=>new Promise(res=>{
  const o=order(); let cat=S.make.cat||'wood', sel=null;
  SC.face='kong_think';
  idleDlg(`${o.n}… 조건이 ${o.need.map(k=>NEED_NAME[k]).join(', ')}이니까 어떤 재료가 좋을까?`);
  const draw=()=>{
    side(`<h2>① 재료 고르기</h2><div class="chips">${o.need.map(k=>`<span class="chip">${NEED_NAME[k]}</span>`).join('')}<span class="chip">× ${o.qty}개</span></div>
    <div class="tabs">${CATS.map(c=>`<button data-c="${c.k}" class="${c.k===cat?'on':''}">${c.i} ${c.n}</button>`).join('')}</div>
    <div class="grid">${MATS.filter(m=>m.cat===cat).map(m=>`<button class="mat ${sel===m.id?'on':''}" data-m="${m.id}"><span class="cost">재료비 ${matCost(m,o)}🪙</span><b>${esc(m.n)}</b>${S.dex[m.id]?' <span class="badge">도감</span>':''}<br>${esc(m.d)}${labBadges(m)}</button>`).join('')}</div>
    <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" onclick="openDex()">📖 재료 도감</button>
    <button class="btn" id="go" ${sel?'':'disabled'}>${sel?esc(MAT[sel].n)+'(으)로 결정':'재료를 골라요'}</button></div>`);
    $('#side').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;S.make.cat=cat;draw();});
    $('#side').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sel=b.dataset.m;draw();});
    const g=$('#go'); if(g) g.onclick=async()=>{
      g.disabled=true; const m=MAT[sel]; S.make.mat=sel; const c=matCost(m,o); apply(null,-c); addDex(sel,'used');
      SC.face='kong_fix'; await say('kong_fix',`좋아, ${m.n}(으)로 만들어 보자! (재료비 ${c}🪙)`);
      advance(); res();
    };
  };
  draw();
});

/* ===== 가공 ===== */
let timingActive=false;
STEP.proc=()=>new Promise(res=>{
  const m=MAT[S.make.mat];
  idleDlg(`${m.n}을(를) 어떤 방법으로 가공할까? 재료에 맞는 방법을 골라야 해.`);
  side(`<h2>② 가공 방법 고르기</h2><p class="muted">재료: <b>${esc(m.n)}</b> · 지금 공방: ${MECH[S.mech].n}</p>
   <div class="choices two">${PROCS.map(p=>{const lock=p.mech>S.mech||(p.needPrinter&&!S.flags.printer);
     return `<button class="choice proc" data-p="${p.id}" ${lock?'disabled':''}><span class="ic">${p.i}</span><span>${esc(p.n)}<small>${lock?'🔒 '+(p.needPrinter?'3D 프린터':MECH[p.mech].n+' 설비')+'가 필요해요':esc(p.d)+' · 하루 약 '+p.cap+'개'}</small></span></button>`}).join('')}</div>`);
  $('#side').querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{
    const p=PROCS.find(x=>x.id===b.dataset.p), fit=procFit(p,m); S.make.proc=p.id; S.make.pfit=fit;
    if(fit===0){ await say('owl',`앗, ${p.n}은(는) ${m.n}에 맞지 않는 방법이에요. 해 볼 수는 있지만 시간이 오래 걸리고 모양이 엉망이 될 거예요.`); }
    else if(fit===1){ await say('owl',`${p.n}(으)로도 할 수는 있지만, ${m.n}에 가장 알맞은 방법은 아니에요.`); }
    SC.dust=true;
    const t=await craftProc(p,m,fit); S.make.timing=t; SC.dust=false;
    await safetyCheck(p);
    advance(); res();
  });
});
function timing(p,fit){
  const hits=p.mech===0?3:p.mech===1?2:p.mech===2?1:0;
  if(hits===0){ AU.sfx('machine'); return narr(`🤖 ${p.n}이(가) 설계대로 자동으로 가공했어요. 오차가 거의 없어요!`).then(()=>fit===2?1:0.6); }
  return new Promise(res=>{
    const zone=fit===2?22:fit===1?14:8; let got=[],pos=0,dir=1,zx=0,raf;
    const newZone=()=>{zx=10+Math.random()*(80-zone);};
    newZone();
    side(`<h2>${p.i} ${esc(p.n)}</h2><p>움직이는 흰 막대가 <b style="color:#3c9a4a">초록 칸</b>에 들어왔을 때 <b>스페이스바</b>나 <b>[지금!]</b>을 눌러요. (${hits}번)</p>
     <div class="timing"><div class="near"></div><div class="zone"></div><div class="cur"></div></div>
     <div class="hits" id="hits">${'⬜'.repeat(hits)}</div><div style="text-align:center;margin-top:10px"><button class="btn" id="hit">지금! (스페이스)</button></div>
     <p class="muted">${p.mech===0?'손 공구는 여러 번 정성껏! 느리지만 손맛이 있어요.':'기계는 빠르지만 정확하게 맞춰야 해요.'}</p>`);
    const zEl=$('.timing .zone'),nEl=$('.timing .near'),cEl=$('.timing .cur');
    const place=()=>{zEl.style.left=zx+'%';zEl.style.width=zone+'%';nEl.style.left=(zx-6)+'%';nEl.style.width=(zone+12)+'%';};
    place(); timingActive=true;
    const speed=p.mech===0?1.1:1.5;
    const step=()=>{pos+=dir*speed;if(pos>=100||pos<=0)dir*=-1;cEl.style.left=`calc(${pos}% - 3px)`;raf=requestAnimationFrame(step);};
    step();
    const hit=()=>{
      const v=(pos>=zx&&pos<=zx+zone)?1:(pos>=zx-6&&pos<=zx+zone+6)?0.5:0; got.push(v); AU.sfx(v?(p.mech>=1?'machine':'saw'):'miss');
      $('#hits').innerHTML=got.map(g=>g===1?'🟩':g?'🟨':'🟥').join('')+'⬜'.repeat(hits-got.length);
      if(got.length>=hits){cancelAnimationFrame(raf);timingActive=false;document.removeEventListener('keydown',kh);
        const sc=got.reduce((a,b)=>a+b,0)/hits; setTimeout(()=>res(sc),400);} else {newZone();place();}
    };
    const kh=e=>{if(e.key===' '){e.preventDefault();hit();}};
    document.addEventListener('keydown',kh); $('#hit').onclick=hit;
  });
}
async function safetyCheck(p){
  const f=S.flags; let risk=0;
  if(p.mech>=1&&!f.gear) risk=0.28+(f.riskTalk?0.1:0)-(f.safetyRules?0.1:0)+(f.allNightToday?0.15:0);
  else if(f.allNightToday) risk=0.2;
  if(f.gear&&p.mech>=1) risk=0.03;
  if(Math.random()<risk){
    f.accidents=(f.accidents||0)+1; SC.npc='turtle';
    await say('gomgom','으악! 파편이 튀어서 팔을 긁혔어…');
    await say('turtle',f.gear?'안전 장비 덕분에 크게 안 다쳤어요. 그래도 잠깐 쉬어요.':'보안경·장갑 없이 기계를 쓰면 이렇게 다칠 수 있어요. 기계화될수록 안전 장비와 수칙이 꼭 필요해요.');
    SC.mood='worry'; apply({s:-12,t:-4}); logMoment('작업장 사고','곰곰이 작업 중 다쳤어요.','turtle');
  } else if(p.mech>=1&&f.gear&&!f.gearPraised){ f.gearPraised=1; await say('turtle','보안경과 장갑을 끼고 기계를 쓰니 든든하네요!'); apply({s:2}); }
}

/* ===== 조립 ===== */
STEP.join=()=>new Promise(res=>{
  const m=MAT[S.make.mat];
  idleDlg('이제 부품을 붙여서 완성하자. 재료에 따라 붙이는 방법도 달라.');
  side(`<h2>③ 조립(붙이기) 방법</h2><p class="muted">재료: <b>${esc(m.n)}</b></p><div class="choices two">${JOINS.map(j=>`<button class="choice proc" data-j="${j.id}"><span class="ic">${j.i}</span><span>${esc(j.n)}</span></button>`).join('')}</div>`);
  $('#side').querySelectorAll('[data-j]').forEach(b=>b.onclick=async()=>{
    const j=JOINS.find(x=>x.id===b.dataset.j), fit=joinFit(j,m); S.make.join=j.id; S.make.jfit=fit;
    const why=JOIN_WHY[j.id+':'+m.id]||JOIN_WHY[j.id+':'+m.cat]||(j.id==='weld'&&m.kind==='set'?JOIN_WHY['weld:melamine']:null);
    if(fit===0) await say('owl',why||`${j.n}은(는) ${m.n}에 잘 맞지 않아요. 금방 떨어질 수 있어요.`);
    else if(fit===2) await say('kong_thumb',`${j.n}! ${m.n}에 딱이야.`);
    else await narr(`${j.n}(으)로 붙여 볼게요. 그럭저럭 맞는 방법이에요.`);
    S.make.jq=await craftJoin(j,m,fit);
    advance(); res();
  });
});

/* ===== 마무리 ===== */
STEP.finish=async()=>{
  const m=MAT[S.make.mat], k=finishKind(m);
  idleDlg({sand:'마지막으로 거친 곳을 사포로 다듬자!',paint:'녹이 슬지 않게 칠을 해 두자!',polish:'반짝반짝 광을 내자!',glaze:'유약을 발라 물이 스며들지 않게 하자!',burr:'삐져나온 거스러미를 잘라 내자!'}[k]);
  const sc=await craftFinish(m); S.make.fin=sc;
  if(k==='paint') await say('owl',S.make.painted?'칠(도장)을 하면 금속이 물과 공기를 만나지 않아 녹이 잘 슬지 않아요.':'칠이 덜 된 곳은 녹이 슬 수 있어요.');
  else if(k==='sand') await say('owl','사포질로 날카로운 모서리와 가시를 없애면 더 안전하고 보기 좋아져요.');
  else if(k==='burr') await say('owl','성형할 때 틀 틈으로 삐져나온 얇은 조각을 거스러미(버)라고 해요. 다듬어야 안전해요.');
  advance();
};

/* ===== 4일차 분업 ===== */
STEP.div=()=>new Promise(res=>{
  const as={};
  idleDlg('같은 물건을 많이 만들려면 일을 나눠야 해. 친구들을 어디에 둘까?');
  const draw=()=>{
    side(`<h2>🧩 분업 배치</h2><p>세 친구를 각 작업대에 한 명씩 배치해요. 친구마다 잘하는 일이 달라요.</p>
     ${WORKERS.map(w=>`<div class="card" style="display:flex;gap:8px;align-items:center"><div style="width:44px;height:44px;overflow:hidden">${face(w.k).replace('<img','<img style="height:70px;margin-left:-6px"')}</div><div style="flex:1"><b>${CH[w.k].n}</b><div class="muted">${w.d}</div></div>
       <select data-w="${w.k}" style="font-size:14px;padding:4px"><option value="">-- 작업대 --</option>${STATIONS.map(s=>`<option value="${s.k}" ${as[w.k]===s.k?'selected':''}>${s.i} ${s.n}</option>`).join('')}</select></div>`).join('')}
     <div style="text-align:right"><button class="btn" id="go" ${Object.keys(as).length===3&&new Set(Object.values(as)).size===3?'':'disabled'}>배치 완료</button></div>`);
    $('#side').querySelectorAll('select').forEach(s=>s.onchange=()=>{as[s.dataset.w]=s.value;if(!s.value)delete as[s.dataset.w];draw();});
    const g=$('#go'); if(g) g.onclick=async()=>{
      const match=STATIONS.filter(s=>as[s.best]===s.k).length; S.make.div=match;
      await say('owl',match===3?'완벽해요! 각자 잘하는 일을 맡으니 빠르고 정확해요. 이것이 분업의 힘이에요.':match>=1?'괜찮아요. 하지만 친구들의 장점을 더 살릴 수 있을 것 같아요. (곰곰: 힘 → 자르기, 토토: 빠름 → 조립, 냥냥: 꼼꼼 → 검사)':'음… 친구들이 서툰 일을 맡았네요. 분업은 각자의 장점에 맞게 나눌 때 효과가 커요.');
      advance(); res();
    };
  };
  draw();
});

/* ===== 품질 검사 ===== */
STEP.qc=()=>new Promise(res=>{
  const m=MAT[S.make.mat], o=order();
  const matFit=o.need.reduce((a,k)=>a+needScore(k,m),0)/o.need.length/5;
  const pre=0.5*matFit+0.3*((S.make.pfit/2)*0.6+S.make.timing*0.4)+0.2*((S.make.jfit/2)*0.6+(S.make.jq??0.6)*0.4);
  const N=[8,12,16,16][S.mech], nDef=clamp(Math.round((1-pre)*N*0.55)+1,1,Math.floor(N/2));
  const defs=new Set(); while(defs.size<nDef) defs.add(Math.floor(Math.random()*N));
  const kinds=defectKinds(S.make.proc), dk={}; defs.forEach(i=>dk[i]=pick(kinds));
  const sensor=S.mech>=3, total=(S.flags.qcStep?24:18)+(sensor?5:0);
  const marked=new Set(sensor?[...defs]:[]);
  const pr=PROCS.find(x=>x.id===S.make.proc);
  const icon=i=>{ const cv=toyCanvas(o.toy,m,dk[i],i+1); cv.className='toy'; return cv; };
  const guide=`<div class="qcguide"><div class="sample"><b>✅ 견본(정상품)</b></div><div><b>이런 불량을 찾아요</b><div class="chips">${kinds.map(k=>`<span class="chip bad">${DEFECTS[k]}</span>`).join('')}</div></div></div>`;
  let finish;
  const reveal=async()=>{ let found=0,falseRm=0; marked.forEach(i=>defs.has(i)?found++:falseRm++); const missed=nDef-found;
    document.querySelectorAll('[data-qi]').forEach(b=>{ const i=+b.dataset.qi; if(defs.has(i)&&!marked.has(i)) b.classList.add('miss'); if(!defs.has(i)&&marked.has(i)) b.classList.add('wrong'); if(defs.has(i)) b.title=DEFECTS[dk[i]]; });
    S.make.qc={n:N,nDef,found,missed,falseRm};
    if(missed===0&&falseRm===0) addStars(STAR.qcPerfect,'완벽한 검사!');
    await say('owl',`불량 ${nDef}개 중 ${found}개를 찾았어요.${missed?` 놓친 ${missed}개(빨간 테두리)는 그대로 손님께 가요.`:''}${falseRm?` 멀쩡한 물건 ${falseRm}개(노란 테두리)를 잘못 뺐어요.`:''} 견본과 비교하는 것이 품질 검사의 기본이에요.`);
    advance(); res(); };
  if(!sensor&&pr&&pr.mech===2){ SC.face='kong_think'; idleDlg('컨베이어 위로 물건이 쏟아져 나와! 견본과 다른 걸 골라내!');
    conveyorQC(o,m,N,defs,dk,guide).then(mk=>{ marked.clear(); mk.forEach(i=>marked.add(i)); S.make.qc=null; side(`<h2>④ 품질 검사 결과</h2>${guide}<div class="qc" id="qcg"></div>`);
      const g=$('#qcg'); for(let i=0;i<N;i++){ const b=document.createElement('button'); b.dataset.qi=i; if(marked.has(i)) b.classList.add('mark'); b.appendChild(icon(i)); g.appendChild(b); }
      $('.sample').appendChild(toyCanvas(o.toy,m,null,0)); reveal(); });
    return; }
  SC.face='kong_think';
  idleDlg(sensor?'센서가 불량으로 보이는 걸 찾아 줬어. 견본과 비교해서 확인만 하면 돼!':'견본과 비교해서 다른 걸 찾아 눌러 빼내자!');
  side(`<h2>④ 품질 검사 ${sensor?'<span class="badge">🤖 센서 검사</span>':''}</h2>${guide}
    <div class="timer"><i id="tbar" style="width:100%"></i></div><div class="qc" id="qcg"></div>
    <div style="display:flex;justify-content:space-between;margin-top:8px"><span class="muted" id="tleft"></span><button class="btn" id="done">검사 끝</button></div>`);
  $('.sample').appendChild(toyCanvas(o.toy,m,null,0));
  const g=$('#qcg');
  for(let i=0;i<N;i++){
    const b=document.createElement('button'); b.dataset.qi=i; if(marked.has(i)){b.classList.add('mark');b.classList.add('sensor');}
    b.appendChild(icon(i));
    b.onclick=()=>{ if(g.dataset.done) return; if(marked.has(i)){marked.delete(i);b.classList.remove('mark','sensor');}else{marked.add(i);b.classList.add('mark');AU.sfx('click');}};
    g.appendChild(b);
  }
  let left=total; const iv=setInterval(()=>{left-=0.25;const tb=$('#tbar');if(tb)tb.style.width=(left/total*100)+'%';const tl=$('#tleft');if(tl)tl.textContent=`남은 시간 ${Math.ceil(left)}초`;if(left<=0)fin();},250);
  let done=false; const fin=()=>{ if(done) return; done=true; clearInterval(iv); g.dataset.done=1; reveal(); };
  $('#done').onclick=fin;
});

/* ===== 제한 시간 위기 ===== */
function chooseTimed(title,opts,sec,def){
  return new Promise(res=>{
    side(`<div class="crisis" style="padding:10px"><h2>${title}</h2><div class="cbar"><i id="cb" style="width:100%"></i></div><p id="csec" class="muted"></p><div class="choices">${opts.map((o,i)=>`<button class="choice" data-i="${i}" ${o.disabled?'disabled':''}>${esc(o.t)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</button>`).join('')}</div></div>`);
    const t0=performance.now(); let done=false;
    const fin=(i,late)=>{ if(done)return; done=true; clearInterval(iv); res({i,late}); };
    const iv=setInterval(()=>{const l=sec-(performance.now()-t0)/1000; const cb=$('#cb'); if(cb)cb.style.width=Math.max(0,l/sec*100)+'%'; const cs=$('#csec'); if(cs)cs.textContent=`⏳ ${Math.ceil(Math.max(0,l))}초 안에 골라요! (안 고르면: ${opts[def].t})`; AU.sfx('blip'); if(l<=0) fin(def,true);},500);
    $('#side').querySelectorAll('.choice').forEach(b=>b.onclick=()=>fin(+b.dataset.i,false));
  });
}
STEP.crisis=async()=>{
  const C=CRISIS[S.day]; if(!C||!C.when(S)||S.make.crisis){advance();return;}
  const hand=S.day===3&&S.mech<1, list=hand?C.handChoices:C.choices;
  if(hand&&!S.flags.allNightToday){advance();return;}
  $('#stage').classList.add('shake'); setTimeout(()=>$('#stage').classList.remove('shake'),1300);
  AU.bgm('tension'); AU.sfx('bad'); SC.mood='worry';
  await say(C.who,hand?C.textHand:C.text);
  const r=await chooseTimed(`🚨 ${C.title}`,list.map(c=>({t:c.t,disabled:c.need&&!c.need(S),sub:c.need&&!c.need(S)?'곰곰이 공방에 없어요':''})),C.sec,C.def);
  const c=list[r.i]; S.make.crisis=1;
  if(r.late) await narr('⌛ 시간 안에 결정하지 못했어요…');
  apply(c.eff,c.m); if(c.accident){ S.flags.accidents=(S.flags.accidents||0)+1; }
  await sayReply(c.reply); await say('owl',C.owl);
  logMoment(C.title,`→ ${c.t}${r.late?' (시간 초과)':''}`,C.who);
  SC.mood=null; AU.bgm(bgmFor()); advance();
};

/* ===== 7일차 맞춤 생산 ===== */
STEP.custom=async()=>{
  if(!S.flags.printer){ await narr('맞춤 선물은 3D 프린터가 없어서 손으로 하나하나 다듬었어요. 시간이 꽤 걸렸어요.'); apply({p:-3}); advance(); return; }
  const elders=[{n:'곰 할아버지',hand:21},{n:'토끼 할머니',hand:15},{n:'사슴 할아버지',hand:18}];
  const sizes=[{k:'S',d:'손 길이 16cm 이하'},{k:'M',d:'손 길이 17~19cm'},{k:'L',d:'손 길이 20cm 이상'}];
  const right=h=>h<=16?'S':h<=19?'M':'L';
  let ok=0;
  for(const e of elders){
    await say('owl',`3D 프린터로 ${e.n}의 손에 꼭 맞는 컵 손잡이를 만들어요. 손 길이를 재 보니 ${e.hand}cm예요.`);
    const i=await choose(`🖨️ ${e.n} 맞춤 손잡이 크기`,sizes.map(s=>({t:`${s.k} 크기`,sub:s.d})));
    if(sizes[i].k===right(e.hand)){ok++;await narr(`📏 딱 맞아요! ${e.n}께서 활짝 웃으셨어요.`);} else await narr(`조금 ${sizes[i].k<right(e.hand)?'작아요':'커요'}… 다시 뽑느라 재료가 들었어요.`);
  }
  S.flags.customDone=ok>=2; apply({t:ok*3,q:ok>=2?3:0});
  await say('owl','틀 없이 한 사람 한 사람에게 맞춘 물건을 만드는 것, 이것이 3D 프린터를 이용한 맞춤 생산이에요.');
  logMoment('맞춤 생산',`3D 프린터로 맞춤 손잡이 ${ok}개 성공`,'owl');
  advance();
};

/* ===== 결과 ===== */
function capacity(){
  const f=S.flags, pr=PROCS.find(p=>p.id===S.make.proc); let c=pr?pr.cap:8;
  if(pr&&pr.mech<2&&f.division) c=Math.round(c*1.6);
  if(f.toto&&pr&&pr.mech<2) c+=3;
  if(S.make.div!=null) c=Math.round(c*(0.8+0.15*S.make.div));
  if(f.allNightToday) c+=15;
  if(S.make.pfit===0) c=Math.round(c/2);
  c=Math.round(c*(0.85+S.st.p/333));
  return Math.max(2,c);
}
STEP.result=async()=>{
  const m=MAT[S.make.mat], o=order(), k=S.make;
  const qty=k.qtyOverride||o.qty;
  const needs=o.need.map(n=>({n,v:needScore(n,m)}));
  const matFit=needs.reduce((a,b)=>a+b.v,0)/needs.length/5;
  const procQ=(k.pfit/2)*0.6+k.timing*0.4, joinN=(k.jfit/2)*0.6+(k.jq??0.6)*0.4;
  let qRaw=0.45*matFit+0.3*procQ+0.25*joinN+((k.fin??0.5)-0.5)*0.08; if(S.flags.cheapPlastic&&m.cat==='plastic') qRaw-=0.08; qRaw=clamp(qRaw,0,1);
  const cap=capacity(), made=Math.min(qty,cap), shipped=Math.max(0,made-Math.round(made*k.qc.falseRm/k.qc.n));
  const ratio=made/qty, prem=S.mech===0?1.3:1;
  const revenue=Math.round(shipped*o.price*(0.6+0.6*qRaw)*prem);
  const eco=(m.eco?5:0)+(m.cat==='plastic'&&!m.eco?-2:0)+(S.mech>=2&&!S.flags.recycleSys?-3:0)+(S.flags.quiet?1:0);
  const eff={q:Math.round((qRaw-0.55)*24)-k.qc.missed*2,p:Math.round((ratio-0.7)*15)+S.mech*2,t:Math.round((ratio-0.8)*12+(qRaw-0.5)*8),e:eco};
  const before={...S.st};
  apply(eff,revenue);
  if(ratio>=0.8) S.flags.delivered=(S.flags.delivered||0)+1;
  const tr=materialTrouble(o,m).filter(x=>!(x.rust&&k.painted));
  if(k.painted&&materialTrouble(o,m).some(x=>x.rust)) await say('owl','칠을 해 둔 덕분에 녹 문제를 막았어요!');
  tr.slice(0,2).forEach(x=>S.pending.push({day:S.day+1,who:o.who,t:x.t,why:x.why,eff:{t:-4,q:-2}}));
  if(k.qc.missed>0) S.pending.push({day:S.day+1,who:o.who,t:`${o.n} 중에 불량품 ${k.qc.missed}개가 섞여 있었대요.`,why:'검사에서 놓친 불량은 손님에게 가서 믿음을 떨어뜨려요. 검사 기준과 꼼꼼함이 중요해요.',eff:{t:-Math.min(4,k.qc.missed)}});
  if(S.day===7&&tr.length){ apply({t:-3*Math.min(2,tr.length)}); }
  const best=MATS.map(x=>({x,v:o.need.reduce((a,n)=>a+needScore(n,x),0)/o.need.length})).sort((a,b)=>b.v-a.v).slice(0,3);
  const stars='★'.repeat(Math.round(qRaw*5))+'☆'.repeat(5-Math.round(qRaw*5));
  logMoment(`${S.day}일 납품`,`${m.n}(으)로 ${o.n} ${made}/${qty}개 · 품질 ${stars}`,o.who);
  SC.face=qRaw>0.7?'kong_joy':qRaw>0.45?'kong_01_idle':'kong_shock'; SC.mood=qRaw>0.7&&made>=qty*0.8?'happy':qRaw<0.45||made<qty*0.6?'worry':null;
  const rows=[['만든 개수',`${made} / ${qty}개 ${made<qty?'<b class="delta dn">(모자람)</b>':''}`],['품질',`<span class="stars">${stars}</span>`],['재료',esc(m.n)],
    ['가공·조립',`${PROCS.find(p=>p.id===k.proc).n} · ${JOINS.find(j=>j.id===k.join).n}`],['판매 수입',`+${revenue}🪙 ${prem>1?'(수제 프리미엄 ×1.3)':''}`]];
  await waitBtn(`<h2>📦 오늘의 납품 결과</h2><div class="card">${rows.map(r=>`<div class="res-row"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div>
    <h3>조건별 재료 점수</h3><div class="chips">${needs.map(x=>`<span class="chip ${x.v>=4?'ok':x.v<=2?'bad':''}">${NEED_NAME[x.n]} ${'●'.repeat(x.v)}${'○'.repeat(5-x.v)}</span>`).join('')}</div>
    <h3>💡 이 주문에 잘 맞는 재료 TOP 3</h3><div class="chips">${best.map(b=>`<span class="chip">${esc(b.x.n)}</span>`).join('')}</div>`,'계속 →');
  if(matFit>=0.8) await say('owl',`${m.n}은(는) 이 주문에 아주 잘 맞는 재료였어요!`);
  else { const weak=needs.filter(x=>x.v<=2).map(x=>NEED_NAME[x.n]); await say('owl',weak.length?`${m.n}은(는) '${weak.join("', '")}' 조건에 약해요. 어떤 일이 생길지 내일 아침 소식을 기다려 봐요.`:`${m.n}도 나쁘지 않았지만, 더 잘 맞는 재료가 있었어요.`); }
  if(made<qty) await say(o.who,`${qty}개를 부탁했는데 ${made}개뿐이네요… ${S.mech===0?'손으로 만들어서 그렇군요.':''}`);
  advance();
};

/* ===== 사건 ===== */
async function runEvent(ev,title){
  SC.npc=ev.who; const tense=['raccoon','raccoon_sly','fox'].includes(ev.who); if(tense) AU.bgm('tension');
  for(const t of ev.text) await say(ev.who,t);
  const opts=ev.choices.map(c=>({t:c.t+(c.m?` (${c.m>0?'+':''}${c.m}🪙)`:''),sub:c.need&&!c.need(S)?(c.needTxt||'🪙 살림이 모자라요'):'',disabled:c.need&&!c.need(S)}));
  const i=await choose(`🌗 ${title||ev.title}`,opts,`<p class="muted">정답은 없어요. 공방장인 내가 정해요.</p>`);
  const c=ev.choices[i]; AU.sfx('click');
  if(c.set){ for(const k in c.set){ if(k==='mech') S.mech=Math.max(S.mech,c.set.mech); else S.flags[k]=c.set[k]; } }
  if(c.bond) S.flags.bond=(S.flags.bond||0)+c.bond;
  if(c.key) S.keys[c.key[0]]=c.key[1];
  apply(c.eff,c.m);
  if(c.reply) await sayReply(c.reply);
  if(c.owl) await say('owl',c.owl);
  logMoment(ev.title||title,`→ ${c.t}`,ev.who);
  if(tense) AU.bgm(bgmFor());
  SC.totoFace='toto'; SC.nyangFace='nyangnyang';
  return c;
}
STEP.evMain=async()=>{
  const ev=MAIN_EVENTS[S.day];
  if(EVENT_AT[S.day]==='evening'){SC.night=false;await narr('🌆 저녁, 공방에 손님이 찾아왔어요.');}
  const c=await runEvent(ev);
  if(S.day===3){ if(c.key[1]==='night') S.flags.allNightToday=true; if(c.key[1]==='reduce'){ S.make.qtyOverride=15; } }
  advance();
};
STEP.evSmall=async()=>{
  const pool=SMALL_EVENTS[S.day]; if(!pool){advance();return;}
  if(!S.make.small) S.make.small=pick(pool).id;
  const ev=pool.find(e=>e.id===S.make.small);
  await runEvent(ev,'작은 사건');
  advance();
};
STEP.smart=async()=>{ await runEvent(SMART_OFFER); advance(); };

/* ===== 인물 이야기 ===== */
STEP.arc=async()=>{
  await narr('🌆 저녁, 하루 일이 끝나 갈 무렵…');
  if(S.day===4){
    const ev={...GOMGOM_D4}; if(S.mech<2&&!S.flags.division) ev.text=GOMGOM_D4.textHand; else if(S.mech<2) ev.text=GOMGOM_D4.textHand;
    SC.gomFace='gomgom_sad';
    const c=await runEvent(ev);
    SC.gomFace=S.flags.friendsLeft?'gomgom':'gomgom_happy';
  } else if(S.day===6){
    if(S.flags.friendsLeft){ SC.gomFace='gomgom_sad'; const c=await runEvent(GOMGOM_D6_LEFT); SC.gomFace=S.flags.friendsLeft?'gomgom':'gomgom_happy'; }
    else { SC.gomFace='gomgom_happy'; await runEvent(GOMGOM_D6_KEPT); }
  }
  SC.npc=null; advance();
};
async function raccoonScene(d){
  const R=RACCOON_SCENES[d]; await setPlace(R.place); AU.bgm('tension');
  if(R.place==='outside'){ SC.night=true; SC.tape=true; }
  SC.npc='raccoon_sly';
  for(const l of R.lines){ if(l.startsWith('너구리:')) await say('raccoon_sly',l.slice(4).trim()); else await narr(l); }
  logMoment(d===2?'수상한 줄자':'언덕 위 공장',d===2?'너구리가 밤에 공방 땅을 재고 있었어요.':'언덕 위에 너구리의 큰 공장 공사가 시작됐어요.','raccoon_sly');
  SC.tape=false;
}
async function grandmaCall(d){
  const G=GRANDMA_CALL[d]; if(!G) return;
  await setPlace('outside'); SC.night=true; SC.npc=null; SC.face='kong_phone'; AU.bgm('night');
  SC.ring=true; AU.sfx('phone'); await narr('따르릉, 따르릉… 할머니께 전화가 왔어요.');
  await setPlace('home'); SC.npc='grandma_phone';
  for(const l of G.lines(S)) await say('grandma_phone',l);
  SC.ring=false;
  if(G.ask){
    const i=await choose(`📞 ${G.ask.q}`,G.ask.opts.map(o=>({t:o.t})));
    const o=G.ask.opts[i]; if(o.bond) S.flags.bond=(S.flags.bond||0)+o.bond;
    SC.npc='grandma_smile'; await say('grandma_smile',o.reply);
  }
  await say('kong_phone','네, 할머니. 안녕히 주무세요!');
}
function nightCost(){
  const f=S.flags, n=3-(f.friendsLeft?1:0);
  return {wage:n*10,n,upkeep:[0,20,40,60][S.mech]};
}
STEP.night=async()=>{
  SC.night=true; SC.npc=null; SC.face='kong_01_idle';
  await setPlace('shop'); AU.bgm('night');
  const cost=nightCost();
  if(!S.make.paid){ apply(null,-(cost.wage+cost.upkeep)); S.make.paid=1; }
  const d=S.dayStart||S.st;
  const rows=STATS.map(s=>{const v=S.st[s.k]-d[s.k];return `<div class="res-row"><span>${s.i} ${s.n}</span><span>${S.st[s.k]} <b class="delta ${v>0?'up':v<0?'dn':''}">${v>0?'+':''}${v||''}</b></span></div>`}).join('');
  const dm=S.st.m-d.m;
  await narr(`🌙 ${S.day}일째 밤. 친구들 일당(${cost.n}명 × 10🪙)${cost.upkeep?`과 기계 전기·관리비 ${cost.upkeep}🪙`:''}을 치르고 공방 불을 껐어요.`);
  await waitBtn(`<h2>🌙 ${S.day}일째 정리</h2><div class="card">${rows}<div class="res-row"><span>🪙 살림</span><span>${S.st.m} <b class="delta ${dm>=0?'up':'dn'}">${dm>=0?'+':''}${dm}</b></span></div>
    <div class="res-row muted"><span>나간 돈</span><span>일당 ${cost.wage} · 기계 ${cost.upkeep}</span></div></div>`,'🌙 밤 이야기 보기');
  if(RACCOON_SCENES[S.day]&&RACCOON_SCENES[S.day].place==='outside'&&!S.make.rac){ await raccoonScene(S.day); S.make.rac=1; }
  if(!S.make.call){ await grandmaCall(S.day); S.make.call=1; save(); }
  await diary();
  addStars(STAR.day,`${S.day}일 마침`);
  S.day++; S.step='morning'; S.make={}; S.dayStart=null; S.flags.allNightToday=false; SC.face='kong_01_idle'; save(true); saveBoard();
};
async function diary(){
  await setPlace('shop'); SC.night=true; SC.npc=null; SC.face='kong_diary';
  const today=S.log.filter(x=>x.d===S.day), pickMoment=today.filter(x=>x.text.startsWith('→')).pop();
  const made=today.find(x=>x.title.endsWith('납품'));
  const lean=diaryLean(S);
  const lines=[`${S.day}일째. ${made?made.text.split(' · ')[0]+'.':''}`, pickMoment?`오늘 「${pickMoment.title}」에서 나는 '${pickMoment.text.slice(2)}'(을)를 골랐다.`:'', diaryFeel(S.st), DIARY_LEAN[lean]||''].filter(Boolean);
  await narr('✏️ 기가콩은 잠들기 전에 공방 일기를 썼어요.');
  await waitBtn(`<h2>📔 기가콩의 공방 일기</h2><div class="diary">${lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div>
    <p class="muted">🔭 ${({1:'내일은 재료를 자르고 깎는 가공을 배워요.',2:'내일은 주문이 폭주한대요!',3:'내일은 같은 물건을 100개나 만들어야 해요.',4:'내일은 품질 관리. 작은 금 하나가 문제가 될지도.',5:'내일은 쌓인 톱밥과 플라스틱 조각이 문제예요.',6:'내일은 드디어 축제 날! 그리고 너구리의 마지막 제안이…'})[S.day]}</p>`,'😴 잠자고 다음 날로','btn blue');
  logMoment(`${S.day}일 일기`,DIARY_LEAN[lean]||diaryFeel(S.st),null);
}

/* ===== 7일: 축제와 마지막 선택 ===== */
STEP.festival=async()=>{
  await setPlace('festival'); SC.festival=true; SC.night=false; SC.npc=null; SC.mood=S.st.t>=50?'happy':null; AU.bgm('festival');
  const st=S.st, f=S.flags;
  await narr('🎊 마을 축제가 한창이에요! 공방에서 7일 동안 만든 물건들이 광장 곳곳에 놓였어요.');
  await narr('🦆 물놀이장엔 오리 배, 🚲 퍼레이드엔 자전거, 🍲 먹거리 부스엔 냄비, 🌸 길가엔 바람개비…');
  if(st.q>=60) await say('hedgehog','공방 물건이 정말 튼튼하고 예쁘대요! 다들 어디서 샀냐고 물어봐요.');
  else await say('hedgehog','음… 몇몇 물건은 벌써 고장 났다는 손님이 있었어요.');
  if(st.e>=65) await say('dog','공방 덕분에 쓰레기도 줄고 조용해졌어요, 멍!');
  else if(st.e<40) await say('dog','축제는 좋은데… 공방 뒤쪽 쓰레기 더미는 어떻게 하실 거예요?');
  if(f.friendsLeft){ SC.gomFace='gomgom_sad'; await say('gomgom_sad','(축제 구석에서) …다들 즐거워 보이네. 나도 같이 만들고 싶었는데.'); }
  else if(f.gomgomRole){ SC.gomFace='gomgom_happy'; await say('gomgom_happy',f.gomgomRole==='machine'||f.jig?'내가 점검한 기계로 만든 거야! 하나도 안 고장 났어!':'저 의자 모서리, 내가 다 사포질한 거다!'); }
  if(f.accidents) await say('turtle','다친 친구가 있었다는 걸 잊으면 안 돼요.');
  if((f.bond||0)>=2){ SC.npc='grandma_smile'; await say('grandma_smile','(지팡이를 짚고) 허허, 우리 공방장. 7일 동안 정말 애썼구나.'); }
  logMoment('마을 축제',st.t>=55?'마을 사람들이 공방에 박수를 보냈어요.':'축제는 끝났지만 아쉬움이 남았어요.','hedgehog');
  advance();
};
STEP.final=async()=>{
  SC.festival=false; await setPlace('outside'); SC.night=true; SC.face='kong_think'; AU.bgm('tension');
  await narr('축제가 끝난 밤. 너구리 중개인이 공방 문을 두드려요.');
  const ev={...MAIN_EVENTS[7],who:'raccoon_sly'};
  await runEvent(ev);
  S.step='ending'; save(true);
};

/* ===== 엔딩 ===== */
async function showEnding(){
  if(!S.endedRun){
    const id=decideEnding(S); S.endedRun=true; S.lastEnding=id;
    const isNew=!S.endings.includes(id); if(isNew){S.endings.push(id);}
    S.history.push({run:S.run,ending:id,keys:{...S.keys},st:{...S.st},mech:S.mech,at:Date.now()});
    if(isNew) S.stars+=STAR.newEnd;
    save(true); saveBoard();
  }
  const e=END[S.lastEnding];
  SC.night=false; SC.festival=false; SC.empty=e.bad; SC.face=e.face; SC.npc=e.id==='hidden'?'grandma_smile':e.id==='sold'?'raccoon_sly':null;
  await setPlace(e.id==='sold'?'hill':['hero','coop','green','custom'].includes(e.id)?'festival':'shop'); AU.bgm('ending'); AU.sfx('ending');
  $('#dlg').innerHTML=`<div class="face">${face(e.face)}</div><div><div class="nm">엔딩 · ${esc(e.n)}</div><div class="tx">${esc(e.t)}</div></div>`;
  const keys=Object.entries(S.keys).map(([k,v])=>`<div class="res-row"><span>${KEYS[k].n}</span><span>${KEYS[k].o[v]}</span></div>`).join('');
  side(`<div style="text-align:center"><div class="ending-ic">${e.i}</div><h2>${esc(e.n)}</h2><p class="muted">${S.run}번째 7일 · 모은 엔딩 ${S.endings.length} / ${ENDINGS.length}</p></div>
   <div class="card">💡 ${esc(e.lesson)}</div>
   <h3>📋 공방 기록 카드</h3><div class="card">${STATS.map(s=>`<div class="res-row"><span>${s.i} ${s.n}</span><span>${S.st[s.k]}</span></div>`).join('')}<div class="res-row"><span>🪙 살림</span><span>${S.st.m}</span></div><div class="res-row"><span>🏭 공방 단계</span><span>${MECH[S.mech].n}</span></div></div>
   <h3>🔀 나의 갈림길</h3><div class="card">${keys}</div>
   <div class="choices">
    <button class="choice" onclick="playReplay()">🎞️ 공방의 7일 다시 보기</button>
    <button class="choice" onclick="openClassStats()">📊 우리 반은 어떤 엔딩이 많았을까?</button>
    <button class="choice" onclick="openEndDex()">🏆 엔딩 도감 <small>못 본 엔딩의 힌트 카드가 있어요</small></button>
    <button class="choice" id="again">🔁 다시 7일 시작하기 (다른 엔딩 모으기) <small>도감·별조각·꾸미기는 그대로 남아요</small></button>
   </div>`);
  return new Promise(res=>{$('#again').onclick=()=>{startNewRun();res();setTimeout(play,10);};});
}
function playReplay(){
  const L=S.log; if(!L.length) return;
  modal(`<h2>🎞️ 공방의 7일</h2><div class="replay"><canvas id="rpc" style="width:100%;border:4px solid var(--line)"></canvas><div class="cap" id="rpcap"></div></div>
   <div style="display:flex;justify-content:space-between;margin-top:8px"><span class="muted" id="rpn"></span><span><button class="btn ghost" id="rpprev">◀️</button> <button class="btn ghost" id="rpplay">⏸️</button> <button class="btn ghost" id="rpnext">▶️</button></span></div>`);
  const cv=$('#rpc'); cv.width=PX.W; cv.height=PX.H; const c=cv.getContext('2d'); let i=0,tick=0,playing=true,timer=0;
  const show=()=>{const x=L[i];$('#rpcap').innerHTML=`<b>DAY ${x.d} · ${esc(x.title)}</b><br>${esc(x.text)}`;$('#rpn').textContent=`${i+1} / ${L.length}`;};
  show();
  const loop=()=>{ if(!document.body.contains(cv)) return; const x=L[i];
    const pl=x.place||'shop', wi=x.who&&CH[x.who]?CH[x.who].img:null; let chars;
    if(pl==='home') chars=[{img:wi||'grandma_phone',x:250,base:170}];
    else if(pl==='hill') chars=[{img:x.face||'kong_01_idle',x:70},{img:wi||'raccoon_sly',x:320,flip:true}];
    else if(pl==='outside') chars=wi&&wi.startsWith('raccoon')?[{img:wi,x:300,base:176}]:[{img:x.face||'kong_01_idle',x:150,base:178}];
    else { chars=[{img:'gomgom',x:70,bob:true},{img:'toto',x:122,bob:true},{img:x.face||'kong_01_idle',x:212,bob:true},{img:'nyangnyang',x:292,flip:true,bob:true}]; if(wi) chars.push({img:wi,x:352,flip:true}); }
    PX.scene(c,{place:pl,night:x.night,mech:x.mech,printer:x.printer,deco:S.decoOn,chars,tape:pl==='outside'&&wi&&wi.startsWith('raccoon')},tick++);
    if(playing&&++timer>40){timer=0;i=(i+1)%L.length;show();}
    setTimeout(()=>requestAnimationFrame(loop),83); };
  loop();
  $('#rpprev').onclick=()=>{i=(i-1+L.length)%L.length;timer=0;show();};
  $('#rpnext').onclick=()=>{i=(i+1)%L.length;timer=0;show();};
  $('#rpplay').onclick=e=>{playing=!playing;e.target.textContent=playing?'⏸️':'▶️';};
}

/* ===== 모달: 도감·실험실·꾸미기·통계 ===== */
function openDex(){
  const n=Object.keys(S.dex).length;
  modal(`<h2>📖 재료 도감 <span class="muted">${n} / ${MATS.length}</span></h2><p class="muted">주문에 써 보거나 재료 실험실에서 시험하면 채워져요.</p>
  ${CATS.map(c=>`<h3>${c.i} ${c.n}</h3><div class="dex">${MATS.filter(m=>m.cat===c.k).map(m=>{const on=S.dex[m.id];const L=S.lab[m.id]||{};
    return on?`<div class="card"><b>${esc(m.n)}</b><br>${esc(m.d)}${Object.keys(L).length?'<hr>'+LABS.filter(l=>L[l.k]).map(l=>`${l.i} ${esc(m.lab[l.k])}`).join('<br>'):''}</div>`:`<div class="card lock"><b>???</b><br>${c.n} 재료</div>`}).join('')}</div>`).join('')}`);
}
function openEndDex(){
  modal(`<h2>🏆 엔딩 도감 <span class="muted">${S.endings.length} / ${ENDINGS.length}</span></h2><div class="endgrid">${ENDINGS.map(e=>{const on=S.endings.includes(e.id);
    return `<div class="card ${on?'':'lock'}"><div class="ic">${on?e.i:'❔️'}</div><b>${on?esc(e.n):(e.hidden?'숨은 엔딩':'???')}</b>${on?`<div class="muted">${esc(e.lesson)}</div>`:`<div class="hint">💡 ${esc(END_HINT[e.id]||'')}</div>`}</div>`}).join('')}</div>`);
}
function openShop(){
  const draw=()=>{
    modal(`<h2>🎨 공방 꾸미기 <span class="muted">⭐ ${S.stars}</span></h2><p class="muted">별조각은 하루를 마치거나, 새 엔딩·새 재료를 찾거나, 실험·검사를 잘하면 생겨요.</p>
    <div class="shop">${SHOP.map(it=>{const own=S.deco.includes(it.id),on=S.decoOn.includes(it.id);
      return `<div class="card"><div class="ic">${it.i}</div><b>${it.n}</b><div style="margin-top:6px">${own?`<button class="btn ${on?'green':'ghost'}" data-on="${it.id}">${on?'놓았음':'놓기'}</button>`:`<button class="btn" data-buy="${it.id}" ${S.stars<it.c?'disabled':''}>⭐ ${it.c}</button>`}</div></div>`}).join('')}</div>`);
    $('#modal').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const it=SHOP.find(x=>x.id===b.dataset.buy);if(S.stars<it.c)return;S.stars-=it.c;S.deco.push(it.id);S.decoOn.push(it.id);renderTop();save();toast(`${it.i} ${it.n}을(를) 공방에 놓았어요!`);draw();});
    $('#modal').querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{const id=b.dataset.on;S.decoOn=S.decoOn.includes(id)?S.decoOn.filter(x=>x!==id):[...S.decoOn,id];save();draw();});
  };
  draw();
}
async function openClassStats(){
  modal('<h2>📊 우리 반 엔딩 통계</h2><p>불러오는 중…</p>');
  let B=[]; try{B=ME.preview?[]:await DB.listBoard(ME.code);}catch(e){}
  if(ME.preview) B=[{cls:ME.cls,endings:S.endings,runs:S.history.map(h=>({e:h.ending,k:h.keys}))}];
  const mine=B.filter(b=>String(b.cls)===String(ME.cls)), n=mine.length||1;
  const cnt=Object.fromEntries(ENDINGS.map(e=>[e.id,0])); mine.forEach(b=>(b.endings||[]).forEach(e=>cnt[e]!=null&&cnt[e]++));
  const runs=mine.flatMap(b=>b.runs||[]);
  const keyHtml=Object.entries(KEYS).map(([k,K])=>{const tot=runs.filter(r=>r.k&&r.k[k]).length||0;
    return `<h3>${K.n} <span class="muted">(${tot}번의 선택)</span></h3>`+Object.entries(K.o).map(([o,lab])=>{const c=runs.filter(r=>r.k&&r.k[k]===o).length;const p=tot?Math.round(c/tot*100):0;return `<div class="barrow"><span class="lb">${lab}</span><span class="bb"><i style="width:${p}%"></i></span><span class="n">${p}%</span></div>`}).join('')}).join('');
  modal(`<h2>📊 ${ME.cls}반 엔딩 통계 <span class="muted">${mine.length}명 참여 · 엔딩 ${runs.length}번</span></h2>
   <h3>엔딩을 본 친구 수</h3>${ENDINGS.map(e=>{const c=cnt[e.id];const show=c>0||S.endings.includes(e.id);return `<div class="barrow"><span class="lb">${show?e.i+' '+esc(e.n):'❔️ ???'}</span><span class="bb"><i style="width:${c/n*100}%"></i></span><span class="n">${c}명</span></div>`}).join('')}
   <h2 style="margin-top:14px">🔀 갈림길에서 우리 반의 선택</h2>${keyHtml}
   <div class="card" style="margin-top:10px">🗣️ 생각해 보기: 우리 반은 왜 이 엔딩이 많았을까? 빠르게 많이 만드는 것과 안전·환경·마을 신뢰 중 무엇을 먼저 생각했나요?</div>`);
}
function openHelp(){ modal(`<div class="howto-modal">${howtoHTML()}<p class="muted">화면이 이상하면 Ctrl+F5를 눌러요. 소리는 위쪽 🔊 버튼으로 끄고 켜요.</p></div>`); }


/* ===== 입장 ===== */
function howtoHTML(){return `<h2 style="margin:0 0 6px">🎮 게임 방법</h2>
  <div class="how-story">할머니가 허리를 다쳐서 <b>기가콩이 7일 동안 공방을 맡아요.</b> 7일째 마을 축제에 쓸 물건을 만들어야 하고, 너구리는 공방 땅을 팔라고 해요. <b>내 선택에 따라 공방의 미래(엔딩 13가지)가 달라져요!</b></div>
  <h3>☀️ 하루는 이렇게 흘러가요</h3>
  <ol class="how-steps">
   <li><b>📜 주문 받기</b> — 손님이 원하는 조건(가볍게·물에 강하게…)을 잘 읽어요</li>
   <li><b>🪵 재료 고르기</b> — 조건에 맞는 재료를 골라요. 안 맞으면 다음 날 문제가 생겨요!</li>
   <li><b>🪚 가공하기</b> — 재료에 맞는 방법을 고르고 미니게임을 해요</li>
   <li><b>🔩 조립 → 🔍 품질 검사</b> — 불량품을 찾아내요</li>
   <li><b>🌆 저녁 사건</b> — 정답 없는 선택! 공방장인 내가 정해요</li>
   <li><b>🌙 밤</b> — 할머니와 통화하고 공방 일기를 써요</li>
  </ol>
  <h3>📊 공방 수치</h3>
  <div class="chips"><span class="chip">🔧 품질</span><span class="chip">⏱️ 생산성</span><span class="chip">⛑️ 안전</span><span class="chip">🌿 환경</span><span class="chip">🤝 마을 신뢰</span><span class="chip">🪙 살림(돈)</span></div>
  <h3>💡 꿀팁</h3>
  <ul class="how-tips"><li>대화는 <b>클릭</b> 또는 <b>스페이스바</b>로 넘겨요</li><li>🚨 <b>위기 사건</b>은 제한 시간 안에 골라야 해요</li><li>🧪 <b>재료 실험실</b>에서 결과를 예측하고 실험하면, 재료 고르기 화면에 실험 결과가 표시돼요</li><li>엔딩을 보면 <b>다시 7일을 시작</b>해서 다른 엔딩을 모아요 (🏆 도감에 힌트가 있어요)</li><li>저장은 자동! 다음 시간에 같은 학번·PIN으로 들어오면 이어져요</li></ul>`;}

function recent(){try{return JSON.parse(localStorage.getItem('gkf_recent')||'[]')}catch(e){return []}}
function showLogin(msg){
  $('#app').classList.add('hide'); $('#login').classList.remove('hide');
  const last=recent()[0]||{};
  $('#login').innerHTML=`<div class="box"><div class="title-art"><img class="px" src="img/grandma.png"><img class="px" src="img/kong_02_joy.png" style="height:150px"><img class="px" src="img/raccoon_agent.png"></div>
   <h1>${GAME_NAME}</h1><p class="muted" style="text-align:center;margin:0">제조기술 · 7일 동안 공방을 맡아라!</p>
   ${DB.online?'':'<p class="muted" style="text-align:center">🧪 연습 모드 (이 브라우저에만 저장)</p>'}
   <label>방 코드</label><input id="lc" value="${esc(last.code||'')}" placeholder="선생님이 알려 준 코드" autocomplete="off" style="text-transform:uppercase">
   <div class="row"><div><label>반</label><select id="lcl">${Array.from({length:12},(_,i)=>`<option ${String(last.cls)===String(i+1)?'selected':''}>${i+1}</option>`).join('')}</select></div>
   <div><label>학번 (예: 20315)</label><input id="ln" inputmode="numeric" value="${esc(last.num||'')}" autocomplete="off"></div></div>
   <label>비밀번호 PIN 4자리 <span class="muted">(처음이면 지금 정해요)</span></label><input id="lp" type="password" inputmode="numeric" maxlength="4" autocomplete="off">
   <div class="err" id="lerr">${esc(msg||'')}</div>
   <button class="btn" style="width:100%" id="lgo">공방으로 출근하기</button>
   ${recent().length?`<div class="muted" style="margin-top:10px">이 노트북에서 했던 친구</div><div class="recent">${recent().map((r,i)=>`<button data-r="${i}">${esc(r.code)} · ${r.cls}반 ${esc(r.num)}</button>`).join('')}</div>`:''}
   </div>
   <div class="box howto">${howtoHTML()}</div>`;
  $('#login').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const r=recent()[+b.dataset.r];$('#lc').value=r.code;$('#lcl').value=r.cls;$('#ln').value=r.num;$('#lp').focus();});
  $('#lgo').onclick=doLogin; $('#lp').onkeydown=e=>{if(e.key==='Enter')doLogin();};
}
async function doLogin(){
  const code=$('#lc').value.trim().toUpperCase(), cls=+$('#lcl').value, num=$('#ln').value.trim(), pin=$('#lp').value.trim(), err=t=>$('#lerr').textContent=t;
  if(!code) return err('방 코드를 적어 주세요.'); if(!/^\d{4,6}$/.test(num)) return err('학번은 숫자로 적어 주세요. (예: 20315)'); if(!/^\d{4}$/.test(pin)) return err('PIN은 숫자 4자리예요.');
  $('#lgo').disabled=true; err('들어가는 중…');
  try{
    await DB.ensureStudentAuth();
    let room=await DB.getRoom(code);
    if(!room&&!DB.online){await DB.setRoom(code,{name:'연습 방',classes:8,defOpen:7,createdAt:Date.now()});room=await DB.getRoom(code);}
    if(!room){$('#lgo').disabled=false;return err('그런 방 코드가 없어요. 선생님께 다시 확인해요.');}
    const id=num, ph=await sha(code+':'+id+':'+pin), cur=await DB.getStudent(code,id);
    if(cur&&cur.pinHash&&cur.pinHash!==ph){$('#lgo').disabled=false;return err('PIN이 맞지 않아요. 잊었으면 선생님께 초기화를 부탁해요.');}
    if(cur&&String(cur.cls)!==String(cls)&&cur.cls){$('#lgo').disabled=false;return err(`이 학번은 ${cur.cls}반으로 등록돼 있어요.`);}
    ME={code,id,cls,num,preview:false}; ROOM=room;
    let st=null; if(cur&&cur.state){try{st=JSON.parse(cur.state)}catch(e){}}
    const local=JSON.parse(localStorage.getItem('gkf_state_'+code+'_'+id)||'null');
    if(local&&(!st||(local.run>st.run)||(local.run===st.run&&local.day>st.day))) st=local;
    S=st||freshState();
    if(!cur||!cur.pinHash) await DB.saveStudent(code,id,{pinHash:ph,cls,num,createdAt:cur?.createdAt||Date.now(),state:JSON.stringify(S),updatedAt:Date.now()});
    const R=recent().filter(r=>!(r.code===code&&r.num===num)); R.unshift({code,cls,num}); localStorage.setItem('gkf_recent',JSON.stringify(R.slice(0,6)));
    startGame();
  }catch(e){console.error(e);$('#lgo').disabled=false;err('연결에 문제가 있어요: '+(e.code||e.message));}
}
function startPreview(){ closeModal(); ME={code:'PREVIEW',id:'teacher',cls:0,num:'선생님',preview:true}; ROOM=null;
  S=JSON.parse(localStorage.getItem('gkf_state_preview')||'null')||freshState(); startGame(); }
async function teacherPreview(){
  if(DB.isTeacher()){ startPreview(); return; }
  modal(`<h2>👩‍🏫 선생님 미리보기</h2><p>교사 계정 비밀번호를 넣으면 모든 날짜가 열린 상태로 해 볼 수 있어요. 기록은 이 브라우저에만 남고 통계에 들어가지 않아요.</p>
   <input id="tpw" type="password" style="width:100%;padding:8px;font-size:16px" placeholder="교사 비밀번호"><div id="terr" style="color:var(--accent);min-height:20px"></div>
   <button class="btn" id="tgo">시작</button> <button class="btn ghost" id="treset">미리보기 기록 지우기</button>`);
  $('#treset').onclick=()=>{localStorage.removeItem('gkf_state_preview');toast('미리보기 기록을 지웠어요');};
  const go=async()=>{const r=await DB.teacherLogin($('#tpw').value);if(r.err){$('#terr').textContent=r.err;return;}
    closeModal(); ME={code:'PREVIEW',id:'teacher',cls:0,num:'선생님',preview:true}; ROOM=null;
    S=JSON.parse(localStorage.getItem('gkf_state_preview')||'null')||freshState(); startGame();};
  $('#tgo').onclick=go; $('#tpw').onkeydown=e=>{if(e.key==='Enter')go();};
}
function startGame(){
  $('#login').classList.add('hide'); $('#app').classList.remove('hide');
  $('#tme').textContent=ME.preview?'👩‍🏫 미리보기':`${ME.cls}반 ${ME.num}`;
  if(unwatch) unwatch();
  if(!ME.preview) unwatch=DB.watchRoom(ME.code,r=>{if(r){ROOM=r;if(gateWake)gateWake();}});
  PX.mount($('#scene'),sceneOpts);
  $('#snd').textContent=AU.on?'🔊':'🔇';
  renderTop(); save(true);
  if(!S.seenHelp){S.seenHelp=true; setTimeout(openHelp,400);}
  play();
}
function logout(){ if(unwatch)unwatch(); doSave(); location.reload(); }

/* 새 버전 알림 */
setInterval(async()=>{try{const v=(await (await fetch('version.txt?'+Date.now())).text()).trim();if(v&&v!==VERSION)toast('🆕 새 버전이 나왔어요! <b>Ctrl+F5</b>를 눌러 주세요.',6000);}catch(e){}},5*60*1000);

(async function boot(){
  await DB.init();
  await PX.load(Object.values(CH).map(c=>c.img));
  showLogin();
  if(/[?&]preview=1/.test(location.search)){
    if(DB.isTeacher()) startPreview();
    else $('#lerr').innerHTML='👩‍🏫 선생님 미리보기는 <a href="teacher.html">선생님 화면</a>에 로그인한 뒤 「학생 화면 미리보기」 버튼으로 열어 주세요.';
  }
})();
