/* ===== 작업대: 재료를 직접 가공·조립·마무리하는 마우스 동작 =====
   모든 동작은 0~1 점수를 돌려주고, 제한 시간이 지나면 자동으로 끝나요. */
const BW=480, BH=270;
function bench(title,help,limit,setup){
  if(window.FASTTEST) limit=1.5;
  return new Promise(res=>{
    side(`<h2>${title}</h2><p class="bhelp">${help}</p><canvas id="bench" width="${BW}" height="${BH}"></canvas>
      <div class="timer"><i id="btime" style="width:100%"></i></div><p id="bmsg" class="muted" style="min-height:20px"></p>`);
    const cv=$('#bench'), c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
    const M={x:BW/2,y:BH/2,down:false,px:0,py:0};
    const B={c,M,t:0,msg:t=>{const e=$('#bmsg');if(e)e.innerHTML=t;},finished:false};
    const pos=e=>{const r=cv.getBoundingClientRect();M.px=M.x;M.py=M.y;M.x=(e.clientX-r.left)*BW/r.width;M.y=(e.clientY-r.top)*BH/r.height;};
    cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pos(e);M.px=M.x;M.py=M.y;M.down=true;B.onDown&&B.onDown();};
    cv.onpointermove=e=>{pos(e);B.onMove&&B.onMove();};
    cv.onpointerup=e=>{pos(e);M.down=false;B.onUp&&B.onUp();};
    const t0=performance.now();
    B.done=sc=>{ if(B.finished) return; B.finished=true; setTimeout(()=>{cancelAnimationFrame(raf);res(clamp(sc,0,1));},700); };
    setup(B);
    let raf; const loop=()=>{ B.t++; const left=limit-(performance.now()-t0)/1000; const tb=$('#btime'); if(tb) tb.style.width=Math.max(0,left/limit*100)+'%';
      if(left<=0&&!B.finished){ B.msg('⏰ 시간이 다 됐어요!'); B.done(B.timeout?B.timeout():0.3); }
      B.draw&&B.draw(); if(!document.body.contains(cv)) return; raf=requestAnimationFrame(loop); };
    loop();
  });
}
/* 그리기 도우미 */
function bgBench(c,dark){ R(c,0,0,BW,BH,dark?'#3a2a20':'#e9d3ad'); for(let y=0;y<BH;y+=18) R(c,0,y,BW,1,dark?'#4a372c':'#d9bf93'); R(c,0,232,BW,38,'#8a5a2e'); R(c,0,232,BW,4,'#b07a45'); }
function plank(c,m,x,y,w,h){ R(c,x,y,w,h,matColor(m,0)); R(c,x,y,w,4,matColor(m,2)); R(c,x,y+h-4,w,4,matColor(m,1));
  if(m.cat==='wood') for(let i=0;i<4;i++) R(c,x+10,y+10+i*((h-16)/4),w-20,2,matColor(m,1)); }
function sparks(c,x,y,t,col){ for(let i=0;i<6;i++){ const a=(t*37+i*61)%360*Math.PI/180, d=4+((t+i*7)%10); R(c,x+Math.cos(a)*d,y+Math.sin(a)*d,3,3,col||'#ffd34d'); } }
function txt(c,s,x,y,col,size){ c.fillStyle=col||'#3a241a'; c.font=`bold ${size||14}px "Galmuri11",sans-serif`; c.textAlign='center'; c.fillText(s,x,y); }

/* ---------- 가공 ---------- */
function craftProc(p,m,fit){
  const id=p.id;
  if(id==='hand'||id==='file') return sawGame(m,fit,id==='file'||m.cat==='metal');
  if(id==='power') return drillGame(m,fit);
  if(id==='castp') return castGame(m,fit);
  if(id==='mold') return pressMoldGame(m,fit);
  if(id==='thermo') return thermoGame(m,fit);
  if(id==='kiln') return kilnGame(m,fit);
  if(id==='press') return pressGame(m,fit);
  if(id==='print3d') return printGame(m,fit);
  if(id==='lathe') return lathe(p,fit);
  if(id==='inject') return moldTemp(p,fit);
  if(id==='cnc') return sensorGraph(p,fit);
  return timing(p,fit);
}
/* 톱질(재단): 누른 채 위아래로 문지르기, 연필선 따라가기 */
function sawGame(m,fit,metal){
  return bench(metal?'🗡️ 쇠톱으로 자르기':'🪚 톱으로 재단하기','마우스를 <b>누른 채 위아래로 문질러</b> 톱질해요. 톱은 마우스를 따라 움직여요. <b>연필선</b>에서 벗어나지 않게!',25,B=>{
    const L=240, top=110, H=70, rate=(metal?0.035:0.09)*(fit===2?1:fit===1?0.75:0.4); let depth=0, devs=[], kerf=[], dust=[];
    B.msg(metal&&m.cat!=='metal'?'':metal?'금속은 단단해서 톱질이 오래 걸려요.':'');
    B.onMove=()=>{ if(!B.M.down||B.finished) return; const dy=Math.abs(B.M.y-B.M.py); if(dy<1) return;
      depth=Math.min(H,depth+dy*rate); const x=clamp(B.M.x,70,410); devs.push(Math.abs(x-L)); kerf.push([x,top+depth]);
      if(Math.random()<0.5) dust.push({x,y:top+depth,vx:(Math.random()-0.5)*2,vy:-Math.random()*2,l:30});
      if(Math.random()<0.2) AU.sfx('blip');
      if(depth>=H){ const avg=devs.reduce((a,b)=>a+b,0)/devs.length; const sc=1-avg/22; B.msg(sc>0.75?'✨ 반듯하게 잘렸어요!':sc>0.45?'조금 삐뚤게 잘렸어요.':'많이 삐뚤어졌어요…'); AU.sfx(sc>0.6?'good':'bad'); B.score=sc; B.done(sc); } };
    B.timeout=()=>{ const avg=devs.length?devs.reduce((a,b)=>a+b,0)/devs.length:20; return (1-avg/22)*(depth/H); };
    B.draw=()=>{ const c=B.c; bgBench(c); const split=B.finished?8:0;
      plank(c,m,60,top,L-60-split/2+1,H); plank(c,m,L+split/2,top,420-L,H);
      for(let y=top;y<top+H;y+=8) R(c,L-1,y,2,4,'#555');
      c.fillStyle='#2a1a12'; kerf.forEach(([x,y])=>c.fillRect(x-2,y-4,4,5));
      dust.forEach(d=>{d.x+=d.vx;d.y+=d.vy;d.vy+=0.15;d.l--; R(c,d.x,d.y,3,3,metal?'#c9d0d6':'#f0d29f');}); dust=dust.filter(d=>d.l>0);
      if(!B.finished){ const sx=clamp(B.M.x,70,410), sy=top+depth; R(c,sx-3,sy-60,6,60,'#c9d0d6'); for(let i=0;i<10;i++) R(c,sx+3,sy-58+i*6,3,3,'#9aa4ad');
        R(c,sx-8,sy-82,16,24,metal?'#2f80c9':'#8a5a2e'); }
      R(c,20,20,120*depth/H,8,'#3c9a4a'); R(c,20,20,120,8,'rgba(0,0,0,.15)'); txt(c,'자른 깊이',80,44,'#3a241a',12); };
  });
}
/* 전동 드릴: 표시에 대고 누르고 있기 */
function drillGame(m,fit){
  return bench('🔌 전동 드릴로 구멍 뚫기','✚ 표시에 마우스를 대고 <b>누르고 있으면</b> 구멍이 뚫려요. 흔들면 구멍이 비뚤어져요! (3군데)',18,B=>{
    const marks=[[150,150],[240,150],[330,150]], holes=[]; let cur=0, prog=0, start=null;
    B.onDown=()=>{ start={x:B.M.x,y:B.M.y}; };
    B.onUp=()=>{ if(prog>0&&prog<1) B.msg('끝까지 누르고 있어야 해요!'); prog=0; };
    B.draw=()=>{ const c=B.c; bgBench(c); plank(c,m,90,110,300,80);
      marks.forEach(([x,y],i)=>{ if(i>=cur){ R(c,x-8,y-1,16,2,'#c0392b'); R(c,x-1,y-8,2,16,'#c0392b'); } });
      holes.forEach(h=>{ R(c,h.x-7,h.y-7,14,14,'#2a1a12'); R(c,h.x-5,h.y-5,10,3,'#4a372c'); });
      if(!B.finished&&cur<3){
        if(B.M.down){ prog=Math.min(1,prog+(fit===2?0.014:0.009)); AU.t=0; if(B.t%6===0)AU.sfx('machine');
          const wob=start?Math.hypot(B.M.x-start.x,B.M.y-start.y):0;
          if(prog>=1){ const [mx,my]=marks[cur]; const d=Math.hypot(B.M.x-mx,B.M.y-my)+wob*0.5; holes.push({x:B.M.x,y:B.M.y,d}); cur++; prog=0; start={x:B.M.x,y:B.M.y};
            B.msg(d<6?'✨ 정확해요!':d<14?'조금 벗어났어요.':'많이 벗어났어요…'); AU.sfx(d<8?'hit':'miss');
            if(cur>=3){ const sc=holes.reduce((a,h)=>a+Math.max(0,1-h.d/18),0)/3; B.done(sc); } }
          sparks(c,B.M.x,B.M.y,B.t,'#f0d29f'); }
        // 드릴
        const x=B.M.x,y=B.M.y; R(c,x-3,y-30,6,30,'#9aa4ad'); R(c,x-14,y-62,28,34,'#f2c230'); R(c,x-14,y-62,28,6,'#c9a020'); R(c,x+10,y-46,26,10,'#333');
        if(B.M.down){ c.strokeStyle='#3c9a4a'; c.lineWidth=4; c.beginPath(); c.arc(x,y,18,-Math.PI/2,-Math.PI/2+prog*Math.PI*2); c.stroke(); } } };
    B.timeout=()=>holes.reduce((a,h)=>a+Math.max(0,1-h.d/18),0)/3;
  });
}
/* 주조: 누르고 있으면 쇳물 붓기, 선까지 채우기 */
function castGame(m,fit){
  return bench('🫕 주조 — 쇳물 붓기','<b>누르고 있으면</b> 국자가 기울어져 녹은 금속이 틀로 흘러가요. <b>노란 선</b>까지 채우고 손을 떼요. 떼도 조금 더 흘러요!',15,B=>{
    let fill=0, flow=0, tilt=0, poured=false;
    B.onUp=()=>{ poured=true; };
    B.draw=()=>{ const c=B.c; bgBench(c,true);
      R(c,150,150,180,82,'#c9a57a'); R(c,150,150,180,6,'#a08058'); for(let i=0;i<30;i++) R(c,152+(i*37)%176,158+(i*19)%70,2,2,'#a08058');
      const cx=180,cw=120,ctop=170,ch=50; R(c,cx,ctop,cw,ch,'#2a1a12'); R(c,232,150,16,20,'#2a1a12');
      const lineY=ctop+6; R(c,cx-10,lineY,cw+20,2,'#ffd34d');
      const h=Math.min(ch+12,fill/100*(ch-6)); R(c,cx,ctop+ch-h,cw,h,fill>0?'#ff8a3d':'#2a1a12'); if(h>0) R(c,cx,ctop+ch-h,cw,3,'#ffe08a');
      if(fill>104){ R(c,cx-16,ctop-4,16,10,'#ff8a3d'); R(c,cx+cw,ctop-4,14,8,'#ff8a3d'); }
      if(!B.finished){ if(B.M.down) tilt=Math.min(1,tilt+0.05); else tilt=Math.max(0,tilt-0.06);
        flow = B.M.down? Math.min(1,flow+0.04) : Math.max(0,flow-0.03);
        if(flow>0.05){ fill+=flow*(fit===2?0.9:0.7); R(c,236,92,8,58,'#ff8a3d'); if(B.t%5===0)AU.sfx('blip'); sparks(c,240,150,B.t,'#ffd34d'); }
        if(poured&&flow<=0.05&&fill>5){ const sc=1-Math.abs(fill-100)/30; B.msg(fill>104?'넘쳤어요! 거스러미(버)가 생겨요.':fill<92?'덜 찼어요. 모양이 비어요.':'✨ 딱 맞게 채웠어요!'); AU.sfx(sc>0.7?'good':'bad'); B.done(fill>110?sc*0.6:sc); } }
      c.save(); c.translate(250,70); c.rotate(-tilt*0.9); R(c,-46,-14,46,28,'#555'); R(c,-44,-12,42,10,'#ff8a3d'); R(c,-90,-4,46,6,'#333'); c.restore();
      txt(c,`채움 ${Math.round(fill)}%`,400,40,'#fff',14); };
    B.timeout=()=>Math.max(0,1-Math.abs(fill-100)/30);
  });
}
/* 압축 성형(틀에 넣고 열·압력): 알갱이 끌어 넣기 → 눌러서 굳히기 */
function pressMoldGame(m,fit){
  return bench('🧇 틀에 넣고 열·압력으로 굳히기','① 왼쪽 재료 알갱이를 <b>끌어서</b> 틀에 넣어요. ② 위 판을 <b>누르고 있다가</b> 게이지가 초록 칸일 때 떼요.',18,B=>{
    let phase=0, px=80, py=120, drag=false, g=0, held=false;
    B.onDown=()=>{ if(phase===0&&Math.hypot(B.M.x-px,B.M.y-py)<30) drag=true; if(phase===1) held=true; };
    B.onMove=()=>{ if(drag){ px=B.M.x; py=B.M.y; } };
    B.onUp=()=>{ if(drag){ drag=false; if(px>190&&px<290&&py>150&&py<220){ phase=1; px=240; py=190; B.msg('좋아요! 이제 위 판을 누르고 있어요.'); AU.sfx('click'); } }
      else if(phase===1&&held){ held=false; const sc=g>=65&&g<=88?1:g>=50&&g<=95?0.6:0.2; B.msg(sc===1?'✨ 단단하게 잘 굳었어요!':g<65?'덜 굳었어요.':'너무 오래 눌러 탔어요.'); AU.sfx(sc>0.7?'good':'bad'); phase=2; B.done(sc); } };
    B.draw=()=>{ const c=B.c; bgBench(c);
      R(c,180,170,120,60,'#6e7780'); R(c,195,180,90,40,'#2a1a12'); const plate=phase===1&&held?150+g*0.2:110; R(c,170,plate-30,140,24,'#9aa4ad'); R(c,232,40,16,plate-70,'#555');
      if(phase===1&&held){ g=Math.min(100,g+0.7); if(B.t%10===0) AU.sfx('machine'); for(let i=0;i<4;i++) R(c,190+i*30,166-((B.t+i*9)%14),6,6,'rgba(255,140,60,.6)'); }
      for(let i=0;i<6;i++) R(c,px-14+(i%3)*10,py-8+Math.floor(i/3)*10,8,8,matColor(m,i%2));
      if(phase===0) txt(c,'↓ 여기로',240,160,'#c0392b',13);
      R(c,360,60,20,150,'#3a2a20'); R(c,360,60+150*(1-0.88),20,150*(0.88-0.65),'rgba(109,251,109,.6)'); R(c,356,60+150*(1-g/100),28,4,'#fff');
      txt(c,'굳기',370,226,'#3a241a',12); };
    B.timeout=()=>phase>=1?0.4:0.1;
  });
}
/* 열성형: 데우기 → 끌어서 구부리기 */
function thermoGame(m,fit){
  return bench('🔥 열풍기로 데워 구부리기','① 판을 <b>누르고 있으면</b> 데워져요(색이 바뀌면 말랑). ② 판 오른쪽 끝을 <b>아래로 끌어</b> 점선 각도에 맞춰 놓아요.',18,B=>{
    let heat=0, phase=0, ang=0, s1=0;
    B.onUp=()=>{ if(phase===0&&heat>0){ s1=heat>=55&&heat<=85?1:heat>=40&&heat<=95?0.6:0.2; phase=1; B.msg(s1===1?'말랑해졌어요! 이제 끝을 아래로 끌어요.':heat<55?'덜 데워졌어요… 그래도 구부려 봐요.':'너무 데워 녹을 뻔했어요!'); }
      else if(phase===1&&ang>3){ const s2=1-Math.abs(ang-60)/40; phase=2; B.msg(s2>0.8?'✨ 각도가 딱 맞아요!':'각도가 조금 달라요.'); AU.sfx(s2>0.6?'good':'bad'); B.done(s1*0.5+Math.max(0,s2)*0.5); } };
    B.draw=()=>{ const c=B.c; bgBench(c);
      R(c,100,150,160,80,'#8a5a2e'); c.setLineDash([6,4]); c.strokeStyle='#c0392b'; c.lineWidth=2; c.beginPath(); c.moveTo(260,150); c.lineTo(260+Math.cos(60*Math.PI/180)*120,150+Math.sin(60*Math.PI/180)*120); c.stroke(); c.setLineDash([]);
      if(phase===0&&B.M.down){ heat=Math.min(100,heat+0.6); for(let i=0;i<5;i++) R(c,200+i*14,110-((B.t*2+i*7)%30),6,6,'rgba(255,120,40,.5)'); if(B.t%8===0)AU.sfx('blip'); }
      if(phase===1&&B.M.down){ ang=clamp(Math.atan2(B.M.y-150,B.M.x-260)*180/Math.PI,0,90); }
      const soft=heat/100; const col=soft>0.55?matColor(m,2):matColor(m,0);
      R(c,100,138,160,12,col); c.save(); c.translate(260,144); c.rotate(ang*Math.PI/180); R(c,0,-6,120,12,col); R(c,0,-6,120,3,matColor(m,1)); c.restore();
      R(c,40,40,20,150,'#3a2a20'); R(c,40,40+150*0.15,20,150*0.30,'rgba(109,251,109,.6)'); R(c,36,40+150*(1-heat/100),28,4,'#fff'); txt(c,'온도',50,206,'#3a241a',12);
      if(phase===0){ R(c,B.M.x-14,B.M.y-10,28,20,'#e9573f'); R(c,B.M.x-24,B.M.y-4,10,8,'#333'); } };
    B.timeout=()=>phase===0?0.2:s1*0.5;
  });
}
/* 빚기·가마: 문질러 모양 잡기 → 알맞을 때 꺼내기 */
function kilnGame(m,fit){
  return bench('🏺 빚어서 가마에 굽기','① 흙덩이를 <b>누른 채 문질러</b> 점선 모양으로 빚어요. ② 가마 온도가 <b>초록 칸</b>일 때 클릭해서 꺼내요.',22,B=>{
    let shape=0, phase=0, temp=0, s1=0;
    B.onMove=()=>{ if(phase===0&&B.M.down&&Math.hypot(B.M.x-240,B.M.y-170)<90){ shape=Math.min(1,shape+Math.hypot(B.M.x-B.M.px,B.M.y-B.M.py)*0.0025); if(shape>=1){ phase=1; s1=1; B.msg('잘 빚었어요! 가마에 넣었어요. 초록 칸일 때 클릭!'); AU.sfx('click'); } } };
    B.onDown=()=>{ if(phase===1){ const sc=temp>=60&&temp<=82?1:temp>=45&&temp<=92?0.6:0.2; phase=2; B.msg(sc===1?'✨ 단단하게 잘 구워졌어요!':temp<60?'덜 구워졌어요(무르게).':'너무 구워 금이 갔어요!'); AU.sfx(sc>0.7?'good':'bad'); B.done(s1*0.4+sc*0.6); } };
    B.draw=()=>{ const c=B.c; bgBench(c);
      if(phase===0){ c.setLineDash([5,4]); c.strokeStyle='#c0392b'; c.lineWidth=2; c.strokeRect(200,130,80,80); c.setLineDash([]);
        const w=120-40*shape, h=60+20*shape; R(c,240-w/2,210-h,w,h,matColor(m,0)); R(c,240-w/2,210-h,w,6,matColor(m,2));
        for(let i=0;i<Math.round((1-shape)*8);i++) R(c,240-w/2+((i*29)%w),210-h+((i*17)%h),6,4,matColor(m,1)); }
      else { R(c,150,60,180,170,'#6b4426'); R(c,170,90,140,110,'#2a1a12'); const glow=Math.min(1,temp/90);
        R(c,175,95,130,100,`rgba(255,${120-60*glow|0},40,${0.3+glow*0.5})`); R(c,205,140,70,55,matColor(m,0));
        if(phase===1){ temp=Math.min(100,temp+0.35); }
        R(c,380,50,20,170,'#3a2a20'); R(c,380,50+170*(1-0.82),20,170*(0.82-0.60),'rgba(109,251,109,.6)'); R(c,376,50+170*(1-temp/100),28,4,'#fff'); txt(c,`${Math.round(temp*12)}℃`,390,238,'#fff',12); } };
    B.timeout=()=>phase===0?shape*0.3:0.3;
  });
}
/* 프레스: 판이 다이 밑에 왔을 때 찍기 */
function pressGame(m,fit){
  return bench('⬇️ 프레스로 찍어 내기','금속판이 미끄러져 들어와요. <b>빨간 틀 바로 밑에 왔을 때 클릭</b>해서 꾹 찍어요! (3장)',16,B=>{
    let sheets=[{x:-90}], done=[], ram=0, shots=0; const sp=fit===2?2.4:3;
    B.onDown=()=>{ if(B.finished||ram>0) return; ram=1; const s=sheets.find(s=>!s.st); if(!s) return; const d=Math.abs(s.x+40-240); s.st=d<10?1:d<24?0.5:0.1; s.d=d; shots++; AU.sfx(s.st>0.6?'hit':'miss'); B.msg(s.st===1?'✨ 정확히 찍었어요!':s.st>0.3?'조금 비껴 찍혔어요.':'빗나갔어요!'); };
    B.draw=()=>{ const c=B.c; bgBench(c); R(c,0,180,BW,8,'#555');
      sheets.forEach(s=>{ if(!s.st||s.x<BW) s.x+=s.st?sp*1.2:sp; R(c,s.x,164,80,16,matColor(m,0)); R(c,s.x,164,80,3,matColor(m,2));
        if(s.st){ const ox=s.x+40-s.d*Math.sign(s.x+40-240)*0; R(c,s.x+20+(s.x+40-240>0?0:0),168,40,8,matColor(m,1)); } });
      const last=sheets[sheets.length-1]; if(last.x>120&&sheets.length<3) sheets.push({x:-90});
      if(sheets.every(s=>s.st||s.x>BW)&&sheets.length===3&&sheets[2].x>BW&&!B.finished){ const sc=sheets.reduce((a,s)=>a+(s.st||0),0)/3; B.done(sc); }
      if(ram>0){ ram+=1; if(ram>18) ram=0; }
      const ry=ram?Math.min(150,60+ram*10):60; R(c,232,20,16,ry-20,'#555'); R(c,200,ry,80,14,'#c0392b'); R(c,210,ry+14,60,6,'#8e2a20');
      R(c,180,20,120,10,'#333'); };
    B.timeout=()=>sheets.reduce((a,s)=>a+(s.st||0),0)/3;
  });
}
/* 3D 프린터: 층을 하나씩 쌓기 */
function printGame(m,fit){
  return bench('🖨️ 3D 프린터 — 한 층씩 쌓기','노즐이 좌우로 움직여요. <b>클릭</b>하면 그 자리에 한 층이 쌓여요. 아래층과 딱 맞게! (6층) — 3D 프린터는 얇은 층을 쌓아 모양을 만들어요(적층 제조).',24,B=>{
    const layers=[{x:180,w:120}]; let nx=100, dir=1, w0=120; const N=7;
    const drop=()=>{ if(B.finished) return; const prev=layers[layers.length-1]; const x1=Math.max(prev.x,nx), x2=Math.min(prev.x+prev.w,nx+prev.w);
      const w=Math.max(0,x2-x1); layers.push({x:x1,w}); AU.sfx(w>prev.w*0.9?'hit':'miss');
      if(w<=0||layers.length>=N){ const sc=w<=0?0.2:w/w0; B.msg(sc>0.8?'✨ 반듯하게 쌓였어요!':'층이 어긋나 모양이 작아졌어요.'); B.done(sc); } else { nx=40; } };
    B.onDown=drop;
    B.draw=()=>{ const c=B.c; bgBench(c,true); R(c,60,30,360,10,'#555'); R(c,60,30,10,200,'#555'); R(c,410,30,10,200,'#555'); R(c,120,224,240,8,'#888');
      layers.forEach((l,i)=>{ R(c,l.x,216-i*18,l.w,16,i===0?'#888':matColor(m,i%2?0:2)); });
      if(!B.finished){ const prev=layers[layers.length-1]; nx+=dir*(fit===2?2.2:3); if(nx>360-prev.w+60||nx<60){dir*=-1;}
        const y=216-layers.length*18; R(c,nx,y,prev.w,16,'rgba(255,255,255,.25)'); R(c,nx+prev.w/2-8,y-26,16,20,'#f2c230'); R(c,nx+prev.w/2-3,y-6,6,6,'#e9573f'); } };
    B.timeout=()=>{ const l=layers[layers.length-1]; return l.w/w0*0.7; };
  });
}

/* ---------- 조립 ---------- */
function craftJoin(j,m,fit){
  const id=j.id;
  if(id==='nail') return nailGame(m,fit);
  if(id==='screw'||id==='bolt') return screwGame(m,fit,id==='bolt');
  if(id==='glue') return seamGame(m,fit,'glue');
  if(id==='weld') return seamGame(m,fit,'weld');
  if(id==='joint') return jointGame(m,fit);
  return bench('🟢 한 덩어리로 만들기','틀에서 한 덩어리로 나와서 따로 붙일 필요가 없어요!',4,B=>{ B.draw=()=>{ const c=B.c; bgBench(c); R(c,180,120,120,80,matColor(m,0)); R(c,180,120,120,6,matColor(m,2)); if(B.t>40&&!B.finished){ AU.sfx('good'); B.done(fit/2); } }; });
}
/* 못 박기: 못 머리를 정확히 클릭 */
function nailGame(m,fit){
  return bench('🔨 못 박기','망치가 마우스를 따라와요. <b>못 머리를 정확히 클릭</b>해서 박아요. 빗맞으면 못이 휘어요! (못 2개)',16,B=>{
    const nails=[{x:190,d:0,bent:false},{x:290,d:0,bent:false}]; let hits=0, good=0, sw=0;
    B.onDown=()=>{ if(B.finished) return; const n=nails.find(n=>n.d<3&&!n.bent); if(!n) return; sw=8; hits++;
      const hx=B.M.x, hy=B.M.y, headY=120-(3-n.d)*12; const d=Math.hypot(hx-n.x,hy-headY);
      if(d<10&&fit>0){ n.d++; good++; AU.sfx('hit'); } else if(d<10){ n.d+=0.5; good+=0.5; AU.sfx('hit'); B.msg('이 재료에는 못이 잘 안 들어가요…'); } else if(d<26){ n.bent=true; AU.sfx('bad'); B.msg('앗, 못이 휘었어요!'); } else { AU.sfx('miss'); }
      if(nails.every(n=>n.d>=3||n.bent)){ B.done(good/Math.max(hits,6)); } };
    B.draw=()=>{ const c=B.c; bgBench(c); plank(c,m,120,120,240,40); plank(c,m,140,160,200,60);
      nails.forEach(n=>{ const h=(3-Math.min(3,n.d))*12; if(n.bent){ R(c,n.x-2,120-h,4,h/2,'#9aa4ad'); R(c,n.x,120-h,12,4,'#9aa4ad'); } else { R(c,n.x-2,120-h,4,h,'#9aa4ad'); R(c,n.x-7,120-h-4,14,4,'#6e7780'); } });
      if(sw>0) sw--; const x=B.M.x, y=B.M.y; c.save(); c.translate(x+40,y-10); c.rotate((sw?0:-0.5)); R(c,-40,-2,46,8,'#8a5a2e'); R(c,-52,-12,20,26,'#555'); c.restore(); };
    B.timeout=()=>good/6;
  });
}
/* 나사·볼트: 누른 채 빙글빙글 돌리기 */
function screwGame(m,fit,bolt){
  return bench(bolt?'🔩 볼트·너트 조이기':'🪛 나사 조이기',`마우스를 <b>누른 채 나사 둘레를 빙글빙글</b> 돌려요(시계 방향). 끝까지 조여요!`,14,B=>{
    let ang=0, last=null, depth=0, strip=fit===0&&m.screwWeak;
    B.onDown=()=>{ last=Math.atan2(B.M.y-150,B.M.x-240); };
    B.onMove=()=>{ if(!B.M.down||B.finished||last===null) return; const a=Math.atan2(B.M.y-150,B.M.x-240); let d=a-last; if(d>Math.PI)d-=2*Math.PI; if(d<-Math.PI)d+=2*Math.PI; last=a;
      if(d>0){ ang+=d; const nd=Math.min(1,ang/(Math.PI*2*(bolt?3:4)));
        if(strip&&nd>0.5){ B.msg('헛돌아요! MDF는 나사가 잘 안 박혀요…'); } else depth=nd; if(Math.random()<0.1)AU.sfx('blip');
        if(depth>=1){ AU.sfx('good'); B.msg('✨ 단단히 조였어요!'); B.done(fit===2?1:0.8); } } };
    B.draw=()=>{ const c=B.c; bgBench(c); plank(c,m,140,150,200,60); if(bolt) plank(c,m,150,110,180,40);
      const top=bolt?110:150, h=40*(1-depth); R(c,236,top-h,8,h+10,'#9aa4ad'); c.save(); c.translate(240,top-h-6); c.rotate(ang); R(c,-12,-5,24,10,'#6e7780'); R(c,-10,-1,20,2,'#333'); if(!bolt) R(c,-1,-10,2,20,'#333'); c.restore();
      c.setLineDash([4,6]); c.strokeStyle='rgba(60,154,74,.6)'; c.lineWidth=2; c.beginPath(); c.arc(240,150,60,0,Math.PI*2); c.stroke(); c.setLineDash([]);
      txt(c,'↻',300,96,'#3c9a4a',22); R(c,20,20,120*depth,8,'#3c9a4a'); };
    B.timeout=()=>depth*0.8;
  });
}
/* 접착제·용접: 이음매를 따라 끌기 */
function seamGame(m,fit,kind){
  const weld=kind==='weld';
  return bench(weld?'⚡ 용접하기':'🧴 접착제 바르기',`마우스를 <b>누른 채 이음매(점선)를 따라</b> 천천히 끌어요. ${weld?'너무 빠르면 군데군데 비어요!':'고르게 발라요!'}`,14,B=>{
    const seg=new Array(32).fill(0); let off=0, tot=0;
    B.onMove=()=>{ if(!B.M.down||B.finished) return; const sp=Math.hypot(B.M.x-B.M.px,B.M.y-B.M.py); tot++;
      if(Math.abs(B.M.y-150)<10&&B.M.x>80&&B.M.x<400){ const i=Math.floor((B.M.x-80)/10); seg[i]=Math.min(1,seg[i]+(weld?(sp>14?0.25:0.6):0.6)); } else off++;
      const cov=seg.reduce((a,b)=>a+b,0)/seg.length; if(cov>=0.95){ const sc=cov*(1-Math.min(0.4,off/Math.max(1,tot))); AU.sfx('good'); B.msg('✨ 이음매를 꼼꼼하게 붙였어요!'); B.done(fit===0?sc*0.5:sc); } };
    B.draw=()=>{ const c=B.c; bgBench(c,weld); plank(c,m,80,120,160,30); plank(c,m,240,120,160,30); plank(c,m,80,150,320,40);
      for(let x=80;x<400;x+=10) R(c,x,149,5,2,'#c0392b');
      seg.forEach((v,i)=>{ if(v>0) R(c,80+i*10,145,10,8,weld?`rgba(255,${180-v*80|0},80,${0.4+v*0.6})`:`rgba(250,250,240,${0.3+v*0.7})`); });
      if(B.M.down&&!B.finished){ if(weld){ sparks(c,B.M.x,B.M.y,B.t,'#9fe6ff'); sparks(c,B.M.x,B.M.y,B.t+3); if(B.t%4===0)AU.sfx('blip'); } }
      if(weld){ R(c,B.M.x-4,B.M.y-40,8,34,'#555'); R(c,B.M.x-12,B.M.y-60,24,22,'#2f80c9'); } else { R(c,B.M.x-6,B.M.y-46,12,40,'#f6eedc'); R(c,B.M.x-3,B.M.y-8,6,8,'#e9573f'); }
      const cov=seg.reduce((a,b)=>a+b,0)/seg.length; R(c,20,20,120*cov,8,'#3c9a4a'); };
    B.timeout=()=>seg.reduce((a,b)=>a+b,0)/seg.length*0.8;
  });
}
/* 끼워 맞춤: 부품을 끌어 홈에 맞추기 */
function jointGame(m,fit){
  return bench('🧩 끼워 맞춤','왼쪽 부품을 <b>끌어서</b> 오른쪽 홈에 딱 맞게 놓아요. 정확할수록 꽉 맞물려요! (2개)',14,B=>{
    const slots=[{x:300,y:120},{x:300,y:180}]; let pieces=[{x:90,y:110,sx:300,sy:120},{x:90,y:180,sx:300,sy:180}], drag=null, sc=[];
    B.onDown=()=>{ drag=pieces.find(p=>!p.done&&Math.abs(B.M.x-p.x-20)<30&&Math.abs(B.M.y-p.y-10)<20)||null; };
    B.onMove=()=>{ if(drag){ drag.x=B.M.x-20; drag.y=B.M.y-10; } };
    B.onUp=()=>{ if(!drag) return; const d=Math.hypot(drag.x-drag.sx+0,drag.y-drag.sy); if(d<30){ drag.done=true; const s=d<6?1:d<14?0.7:0.4; sc.push(s); drag.x=drag.sx; drag.y=drag.sy; AU.sfx(s>0.8?'hit':'click'); B.msg(s===1?'✨ 딸깍! 딱 맞았어요.':'조금 헐겁게 끼워졌어요.'); }
      drag=null; if(pieces.every(p=>p.done)) B.done((sc.reduce((a,b)=>a+b,0)/2)*(fit===0?0.5:1)); };
    B.draw=()=>{ const c=B.c; bgBench(c); plank(c,m,280,100,140,120);
      slots.forEach(s=>{ R(c,s.x,s.y,40,20,'#2a1a12'); });
      pieces.forEach(p=>{ R(c,p.x-60,p.y-10,60,40,matColor(m,0)); R(c,p.x,p.y,40,20,matColor(m,2)); R(c,p.x-60,p.y-10,60,4,matColor(m,2)); }); };
    B.timeout=()=>sc.reduce((a,b)=>a+b,0)/2*0.8;
  });
}

/* ---------- 마무리 ---------- */
function finishKind(m){ if(m.cat==='metal') return (m.wat<=2)?'paint':'polish'; if(m.cat==='plastic'||m.kind==='thermo') return 'burr'; if(m.id==='ceramic') return 'glaze'; return 'sand'; }
function craftFinish(m){
  const k=finishKind(m);
  if(k==='burr') return burrGame(m);
  const T={paint:['🖌️ 녹 방지 칠하기','붓을 <b>누른 채 문질러</b> 부품 전체를 칠해요. 칠하면 녹이 잘 슬지 않아요(도장)!'],
    polish:['✨ 광내기','천을 <b>누른 채 문질러</b> 반짝반짝 광을 내요.'],
    glaze:['🏺 유약 바르기','붓을 <b>누른 채 문질러</b> 유약을 고르게 발라요. 유약은 물이 스며들지 않게 해 줘요.'],
    sand:['🧽 사포질하기','사포를 <b>누른 채 문질러</b> 빨간 표시(거친 곳)를 매끈하게 다듬어요. 아이 손이 다치지 않게!']}[k];
  return bench(T[0],T[1],12,B=>{
    const G=12, cells=[]; for(let i=0;i<G*5;i++) cells.push(k==='sand'?(i%3===0?1:0):1);
    const total=cells.filter(v=>v>0).length;
    B.onMove=()=>{ if(!B.M.down||B.finished) return; const cx=Math.floor((B.M.x-120)/20), cy=Math.floor((B.M.y-120)/20);
      for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){ const x=cx+dx,y=cy+dy; if(x>=0&&x<G&&y>=0&&y<5) cells[y*G+x]=Math.max(0,cells[y*G+x]-(k==='sand'?0.08:0.12)); }
      if(Math.random()<0.15) AU.sfx('blip');
      const left=cells.reduce((a,b)=>a+b,0)/total; if(left<=0.08){ AU.sfx('good'); B.msg('✨ 깔끔하게 마무리했어요!'); B.done(1); } };
    B.draw=()=>{ const c=B.c; bgBench(c); plank(c,m,120,120,240,100);
      cells.forEach((v,i)=>{ if(v<=0) { if(k!=='sand') R(c,120+(i%G)*20,120+Math.floor(i/G)*20,20,20,k==='paint'?'rgba(47,128,201,.85)':k==='glaze'?'rgba(120,200,220,.55)':'rgba(255,255,255,.35)'); return; }
        const x=120+(i%G)*20,y=120+Math.floor(i/G)*20; if(k==='sand'){ R(c,x+4,y+8,12,3,`rgba(192,57,43,${v})`); R(c,x+8,y+4,3,10,`rgba(192,57,43,${v*0.7})`);} else if(k==='paint'&&m.wat<=2){ R(c,x+6,y+6,6,6,`rgba(181,80,43,${v*0.5})`); } });
      R(c,B.M.x-14,B.M.y-10,28,18,k==='sand'?'#d9b27a':k==='paint'?'#2f80c9':'#f6eedc'); R(c,B.M.x-4,B.M.y-28,8,18,'#8a5a2e');
      const left=cells.reduce((a,b)=>a+b,0)/total; R(c,20,20,120*(1-left),8,'#3c9a4a'); };
    B.timeout=()=>1-cells.reduce((a,b)=>a+b,0)/total;
  }).then(sc=>{ if(k==='paint') S.make.painted=sc>=0.7; if(k==='glaze') S.make.glazed=sc>=0.7; return sc; });
}
/* 플라스틱 거스러미(버) 자르기: 클릭 */
function burrGame(m){
  return bench('✂️ 거스러미(버) 다듬기','성형할 때 삐져나온 <b>거스러미를 클릭</b>해서 잘라내요. 아이가 다치지 않게 하나도 남기지 말아요!',10,B=>{
    const burrs=[]; for(let i=0;i<7;i++){ const side=i%4; burrs.push({x:side===0?150+i*28:side===1?350:side===2?150+i*20:130,y:side===0?118:side===1?130+i*10:side===2?222:140+i*9,on:true}); }
    B.onDown=()=>{ const b=burrs.find(b=>b.on&&Math.hypot(B.M.x-b.x,B.M.y-b.y)<14); if(b){ b.on=false; AU.sfx('hit'); if(burrs.every(b=>!b.on)){ B.msg('✨ 매끈해졌어요!'); B.done(1); } } else AU.sfx('miss'); };
    B.draw=()=>{ const c=B.c; bgBench(c); R(c,140,120,210,100,matColor(m,0)); R(c,140,120,210,6,matColor(m,2));
      burrs.forEach(b=>{ if(b.on){ R(c,b.x-4,b.y-4,8,8,matColor(m,1)); R(c,b.x-2,b.y-8,4,4,matColor(m,1)); } });
      R(c,B.M.x-2,B.M.y-20,4,16,'#9aa4ad'); R(c,B.M.x-10,B.M.y-4,8,8,'#e9573f'); R(c,B.M.x+2,B.M.y-4,8,8,'#e9573f'); };
    B.timeout=()=>burrs.filter(b=>!b.on).length/burrs.length;
  });
}
