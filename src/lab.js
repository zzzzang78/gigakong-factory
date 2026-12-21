/* ===== 재료 실험실: 예측 → 실험(애니메이션) → 결과, 실험 의뢰서, 실험 노트 ===== */
/* 실험 결과 종류: g(좋음) m(보통) b(나쁨) */
const LAB_OPTS = {
  water:['멀쩡해요','불어서 갈라져요','녹이 슬어요'],
  drop:['멀쩡해요','찌그러지거나 부스러져요','깨져요'],
  heat:['멀쩡해요','말랑해지며 녹아요','그을리고 타요'],
  bend:['잘 안 휘어요','쉽게 휘어요','뚝 부러져요'],
  melt:['녹여서 다시 쓸 수 있어요','다시 녹지 않아요','녹지 않고 타거나 그대로예요'],
  weigh:['가벼워요','보통이에요','아주 무거워요']
};
function labOutcome(m,k){
  switch(k){
    case 'water': return m.wat>=3?0:(m.cat==='metal'?2:1);
    case 'drop': return m.brittle?2:(m.soft||m.id==='mdf'||m.id==='alu')?1:0;
    case 'heat': return m.heat>=4?0:(m.kind==='thermo'||m.id==='abs'||m.id==='pp')?1:m.cat==='wood'?2:(m.heat>=3?0:1);
    case 'bend': return (m.brittle||m.id==='mdf'||m.id==='bio')?2:(m.soft||m.str<=2||m.id==='alu')?1:0;
    case 'melt': return (m.cat==='metal'||m.kind==='thermo')?0:m.kind==='set'?1:2;
    case 'weigh': return m.lit>=4?0:m.lit<=1?2:1;
  }
  return 0;
}
const LAB_GOOD = {water:[0],drop:[0],heat:[0],bend:[0],melt:[0],weigh:[0]};
const LAB_MISSIONS = [
  {id:'m1',who:'dog',t:'물놀이 장난감 재료 찾기',d:'물에 담가도 멀쩡하고 가벼운 재료 2가지를 찾아 주세요!',tests:['water','weigh'],ok:m=>labOutcome(m,'water')===0&&labOutcome(m,'weigh')===0,need:2},
  {id:'m2',who:'mom',t:'냄비 손잡이 재료 찾기',d:'뜨거운 냄비에 대도 멀쩡하고, 떨어뜨려도 깨지지 않는 금속이 아닌 재료 1가지가 필요해.',tests:['heat','drop'],ok:m=>labOutcome(m,'heat')===0&&labOutcome(m,'drop')===0&&m.cat!=='metal',need:1,hint:'금속은 열을 잘 전해서 손잡이로는 뜨거워요. 금속이 아닌 재료에서 찾아봐요.'},
  {id:'m3',who:'hedgehog',t:'아기 장난감 재료 찾기',d:'떨어뜨려도 깨지지 않고 가벼운 재료 3가지를 알려 주세요.',tests:['drop','weigh'],ok:m=>labOutcome(m,'drop')===0&&labOutcome(m,'weigh')===0,need:3},
  {id:'m4',who:'turtle',t:'다시 쓸 수 있는 재료 찾기',d:'녹여서 다시 쓸 수 있는 재료 3가지를 찾아 초록 장터에 알려 주세요.',tests:['melt'],ok:m=>labOutcome(m,'melt')===0,need:3},
  {id:'m5',who:'toto',t:'튼튼한 바퀴 축 재료 찾기',d:'세게 구부려도 잘 안 휘고, 떨어뜨려도 멀쩡한 금속 2가지!',tests:['bend','drop'],ok:m=>m.cat==='metal'&&labOutcome(m,'bend')===0&&labOutcome(m,'drop')===0,need:2},
  {id:'m6',who:'dad',t:'야외 바람개비 재료 찾기',d:'비를 맞아도 멀쩡하고 녹이 안 스는 금속 2가지를 찾아 줘.',tests:['water'],ok:m=>m.cat==='metal'&&labOutcome(m,'water')===0,need:2}
];
const LAB_ICON = ['✅','⚠️','❌'];
const LAB_ICON_K = {weigh:['🪶','⚖️','🧱'],melt:['♻️','🚫','🔥']};
function labIcon(k,out){return (LAB_ICON_K[k]||LAB_ICON)[out];}

/* 실험 애니메이션 */
function labAnim(cv,m,k,out){
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; const W=240,H=120; let t=0, raf;
  const col=matColor(m,0), dark=matColor(m,1), hi=matColor(m,2);
  const block=(x,y,w,h,cc)=>{R(c,x,y,w,h,cc||col);R(c,x,y,w,3,hi);R(c,x,y+h-3,w,3,dark);};
  const draw=()=>{ t++; const p=Math.min(1,t/70);
    R(c,0,0,W,H,'#f3e2c0'); R(c,0,100,W,20,'#b98a5c');
    if(k==='water'){ R(c,70,40,100,60,'#9fd6f2'); R(c,70,40,100,3,'#e6f6fc'); R(c,66,40,4,60,'#5a3a22');R(c,170,40,4,60,'#5a3a22');R(c,66,100,108,4,'#5a3a22');
      const y=Math.min(70,15+p*80); block(100,y,40,22);
      if(p>0.6){ if(out===1){ R(c,96,y-2,48,26,col); for(let i=0;i<4;i++)R(c,104+i*9,y+2,2,18,'#3a241a'); }
        if(out===2){ for(let i=0;i<8;i++)R(c,102+(i*13)%36,y+3+(i*7)%16,4,4,'#b5502b'); } }
      for(let i=0;i<5;i++) R(c,85+i*18,95-((t*2+i*13)%50),3,3,'#e6f6fc'); }
    if(k==='drop'){ const y=Math.min(78,10+p*p*120); if(p<0.7||out===0){ block(100,out===0&&p>=0.7?78-Math.abs(Math.sin(t/4))*6*(1-p):y,40,22); }
      else if(out===1){ R(c,96,84,48,16,col); R(c,96,84,48,3,hi); R(c,108,84,6,4,'#f3e2c0'); }
      else { block(84,82,18,18); block(110,86,14,14); block(132,80,20,20); R(c,104,94,4,4,col); } }
    if(k==='heat'){ R(c,80,88,80,10,'#555'); for(let i=0;i<6;i++){ const fh=8+((t+i*5)%10); R(c,86+i*12,88-fh,6,fh,i%2?'#f2c230':'#e9573f'); }
      if(out===0) block(100,56,40,22);
      else if(out===1){ const sag=p*14; R(c,100,56+sag,40,22-sag/2,col); R(c,104,78,6,4+sag,col); R(c,126,78,5,2+sag,col); }
      else { block(100,56,40,22,p>0.5?'#3a2a20':col); if(p>0.4) for(let i=0;i<3;i++) R(c,108+i*10,50-((t+i*7)%20),4,4,'rgba(90,90,90,.6)'); } }
    if(k==='bend'){ R(c,40,70,30,30,'#5a3a22'); R(c,170,70,30,30,'#5a3a22'); const b=p*18;
      if(out===2&&p>0.6){ block(70,64,48,10); block(122,64,48,10); R(c,118,60,4,4,col); }
      else { const sag=out===0?b*0.2:b; for(let i=0;i<10;i++){ const x=70+i*10, dy=Math.sin(i/9*Math.PI)*sag; R(c,x,64+dy,10,10,col); R(c,x,64+dy,10,2,hi);} }
      R(c,117,40,6,24-(out===0?0:2),'#888'); }
    if(k==='melt'){ R(c,80,70,80,30,'#6e7780'); R(c,76,66,88,6,'#8d969e'); for(let i=0;i<5;i++)R(c,88+i*14,100+((t/3+i)%3),6,4,'#e9573f');
      if(out===0){ const h=22*(1-p); if(h>2) block(100,48+22-h,40,h); R(c,84,64,72,6*p+1,col); }
      else if(out===1){ block(100,46,40,22); if(p>0.5) R(c,110,40,20,4,'rgba(90,90,90,.5)'); }
      else { block(100,46,40,22,p>0.6?'#3a2a20':col); } }
    if(k==='weigh'){ R(c,116,50,8,50,'#5a3a22'); const tilt=(out===0?-10:out===2?14:3)*p; R(c,60,44+tilt,120,4,'#8a5a2e'); R(c,60,44-tilt,4,4,'#8a5a2e');
      block(66,24+tilt,30,20); R(c,146,34-tilt,20,10,'#c9d0d6'); c.fillStyle='#3a241a'; c.font='9px monospace'; c.fillText('기준',148,30-tilt); }
    if(t<90) raf=requestAnimationFrame(draw);
  };
  draw();
}

function openLab(){
  let tab='test', mid=null, tk=null, stage='pick';
  const L=()=>S.lab, pts=()=>S.labPts||0;
  const draw=()=>{
    const tabs=`<div class="tabs"><button data-tab="test" class="${tab==='test'?'on':''}">🔬 예측하고 실험하기</button><button data-tab="mission" class="${tab==='mission'?'on':''}">📋 실험 의뢰서 <small>${Object.keys(S.labMis||{}).length}/${LAB_MISSIONS.length}</small></button><button data-tab="note" class="${tab==='note'?'on':''}">📒 실험 노트</button></div>`;
    let body='';
    if(tab==='test'){
      const m=mid&&MAT[mid];
      body=`<p class="muted">실험 결과를 <b>먼저 예측</b>하고 실험해요. 예측이 3번 맞을 때마다 ⭐ +1 (맞힌 예측 ${pts()}번). 실험한 결과는 재료 고르기 화면에 표시돼요.</p>
       <div class="tabs" style="flex-wrap:wrap">${MATS.map(x=>`<button data-m="${x.id}" class="${mid===x.id?'on':''}" style="flex:0 0 auto;padding:5px 8px;font-size:13px">${esc(x.n.replace(/ \(.*\)/,''))}</button>`).join('')}</div>`;
      if(m){
        const done=L()[mid]||{};
        body+=`<div class="card"><b>${esc(m.n)}</b> — ${esc(m.d)}</div><div class="grid" style="grid-template-columns:repeat(6,1fr)">${LABS.map(l=>`<button class="mat ${tk===l.k?'on':''}" data-t="${l.k}" style="text-align:center"><b>${l.i}</b><br>${l.n}<br>${done[l.k]!=null?labIcon(l.k,labOutcome(m,l.k)):'❔'}</button>`).join('')}</div>`;
        if(tk){
          const out=labOutcome(m,tk), lab=LABS.find(l=>l.k===tk);
          if(stage==='predict') body+=`<div class="card"><h3 style="margin-top:0">🤔 예측: ${esc(m.n.replace(/ \(.*\)/,''))}을(를) ${lab.n}하면?</h3><div class="choices">${LAB_OPTS[tk].map((o,i)=>`<button class="choice" data-p="${i}">${esc(o)}</button>`).join('')}</div></div>`;
          if(stage==='run'||stage==='done') body+=`<div class="card" style="display:flex;gap:12px;align-items:center"><canvas id="labcv" width="240" height="120" style="width:300px;border:3px solid var(--line)"></canvas>
            <div id="labres">${stage==='done'?labResHTML(m,tk):'<p>🔬 실험 중…</p>'}</div></div>`;
        }
      } else body+='<p>위에서 실험할 재료를 골라요.</p>';
    }
    if(tab==='mission'){
      body=`<p class="muted">마을 사람들의 의뢰를 실험으로 해결해요. 필요한 실험을 해 본 재료만 고를 수 있어요. 해결하면 ⭐ +3!</p>`+LAB_MISSIONS.map(ms=>{
        const solved=S.labMis&&S.labMis[ms.id];
        return `<div class="card" style="display:flex;gap:10px;align-items:center"><div style="width:48px;height:48px;overflow:hidden;flex:0 0 48px">${face(ms.who).replace('<img','<img style="height:78px;margin-left:-6px"')}</div>
          <div style="flex:1"><b>${solved?'✅ ':''}${esc(ms.t)}</b><div class="muted">${esc(ms.d)}</div><div class="hint">필요한 실험: ${ms.tests.map(k=>LABS.find(l=>l.k===k).i+' '+LABS.find(l=>l.k===k).n).join(', ')}</div></div>
          ${solved?`<span class="chip ok">해결!</span>`:`<button class="btn" data-ms="${ms.id}">재료 제출</button>`}</div>`}).join('');
    }
    if(tab==='note'){
      body=`<p class="muted">✅ 멀쩡함 · ⚠️ 조금 약함 · ❌ 약함 · 무게: 🪶 가벼움 ⚖️ 보통 🧱 무거움 · 녹이기: ♻️ 다시 씀 🚫 안 녹음 🔥 타거나 그대로 · ❔ 아직 안 해 봄</p><div style="overflow:auto"><table class="tt" style="width:100%"><tr><th>재료</th>${LABS.map(l=>`<th>${l.i}<br><small>${l.n}</small></th>`).join('')}</tr>
        ${MATS.map(m=>{const d=L()[m.id]||{};return `<tr><td style="text-align:left">${esc(m.n.replace(/ \(.*\)/,''))}</td>${LABS.map(l=>`<td>${d[l.k]!=null?labIcon(l.k,labOutcome(m,l.k)):'❔'}</td>`).join('')}</tr>`}).join('')}</table></div>`;
    }
    modal(`<h2>🧪 재료 실험실 <span class="muted">⭐ ${S.stars}</span></h2>${tabs}${body}`);
    const M=$('#modal');
    M.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw();});
    M.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mid=b.dataset.m;tk=null;stage='pick';draw();});
    M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tk=b.dataset.t;const done=(L()[mid]||{})[tk]!=null;stage=done?'done':'predict';draw();if(done)labAnim($('#labcv'),MAT[mid],tk,labOutcome(MAT[mid],tk));});
    M.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
      const m=MAT[mid], out=labOutcome(m,tk), ok=+b.dataset.p===out;
      (S.lab[mid]=S.lab[mid]||{})[tk]=ok?2:1; addDex(mid,'lab');
      if(ok){ S.labPts=(S.labPts||0)+1; if(S.labPts%3===0) addStars(1,'예측 3번 성공!'); }
      stage='run'; draw(); AU.sfx('machine'); labAnim($('#labcv'),m,tk,out);
      setTimeout(()=>{ stage='done'; const r=$('#labres'); if(r) r.innerHTML=labResHTML(m,tk,ok); AU.sfx(ok?'good':'bad'); },1500);
      save();
    });
    M.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>missionPick(LAB_MISSIONS.find(x=>x.id===b.dataset.ms),draw));
  };
  draw();
}
function labResHTML(m,k,ok){
  const out=labOutcome(m,k);
  return `${ok===true?'<b style="color:#3c9a4a">🎯 예측 성공!</b><br>':ok===false?'<b style="color:#e9573f">예측과 달랐어요!</b><br>':''}<b>결과: ${labIcon(k,out)} ${LAB_OPTS[k][out]}</b><p style="margin:6px 0 0">${esc(m.lab[k])}</p>`;
}
function missionPick(ms,back){
  const tested=MATS.filter(m=>ms.tests.every(k=>(S.lab[m.id]||{})[k]!=null)); const sel=new Set();
  const draw=()=>{
    modal(`<h2>📋 ${esc(ms.t)}</h2><div class="card">${face(ms.who).replace('<img','<img style="height:60px;float:left;margin-right:8px"')}<b>${CH[ms.who].n}</b><br>${esc(ms.d)}<div style="clear:both"></div></div>
     ${tested.length?`<p>필요한 실험(${ms.tests.map(k=>LABS.find(l=>l.k===k).i).join(' ')})을 해 본 재료 중에서 <b>${ms.need}가지</b>를 골라요.</p>
     <div class="grid" style="grid-template-columns:repeat(4,1fr)">${tested.map(m=>`<button class="mat ${sel.has(m.id)?'on':''}" data-s="${m.id}"><b>${esc(m.n.replace(/ \(.*\)/,''))}</b><br>${ms.tests.map(k=>LABS.find(l=>l.k===k).i+labIcon(k,labOutcome(m,k))).join(' ')}</button>`).join('')}</div>`
     :`<p>아직 필요한 실험을 해 본 재료가 없어요. 「🔬 예측하고 실험하기」에서 먼저 실험해 봐요!</p>`}
     <div id="mres" style="min-height:24px;margin-top:8px"></div>
     <div style="display:flex;justify-content:space-between;margin-top:8px"><button class="btn ghost" id="mback">← 실험실로</button><button class="btn" id="msub" ${sel.size===ms.need?'':'disabled'}>제출하기 (${sel.size}/${ms.need})</button></div>`);
    $('#modal').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const id=b.dataset.s; if(sel.has(id))sel.delete(id); else if(sel.size<ms.need) sel.add(id); draw();});
    $('#mback').onclick=back;
    const sb=$('#msub'); if(sb) sb.onclick=()=>{
      const wrong=[...sel].filter(id=>!ms.ok(MAT[id]));
      if(!wrong.length){ S.labMis=S.labMis||{}; S.labMis[ms.id]=1; addStars(3,'의뢰 해결!'); AU.sfx('good'); save();
        $('#mres').innerHTML=`<b style="color:#3c9a4a">🎉 ${CH[ms.who].n}: 고마워요! 딱 맞는 재료예요.</b>`; setTimeout(back,1600); }
      else { AU.sfx('bad'); $('#mres').innerHTML=`<b style="color:#e9573f">${wrong.map(id=>esc(MAT[id].n.replace(/ \(.*\)/,''))).join(', ')}은(는) 조건에 맞지 않아요.</b> ${ms.hint?esc(ms.hint):'실험 결과(✅⚠️❌)를 다시 살펴봐요.'}`; }
    };
  };
  draw();
}
