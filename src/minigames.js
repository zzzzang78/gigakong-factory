/* ===== 날마다 다른 미니게임 ===== 모두 0~1 점수를 돌려줌 */
/* 기계화: 선반 깎기 — 누르고 있으면 깊이 깎임, 빨간 선에서 떼기 */
function lathe(p,fit){
  return new Promise(res=>{
    const N=3, tol=fit===2?14:fit===1?9:6, targets=[0,1,2].map(()=>35+Math.random()*40), depth=[0,0,0]; let cur=0, holding=false, raf, scores=[];
    side(`<h2>🌀 선반 깎기</h2><p>재료가 빙글빙글 도는 동안 <b>버튼(또는 스페이스바)을 누르고 있으면</b> 날이 깎아 들어가요. <b style="color:#e9573f">빨간 선</b>에서 손을 떼요! (${N}군데)</p>
     <div class="lathe">${[0,1,2].map(i=>`<div class="seg" id="sg${i}"><div class="stock"><i id="fl${i}"></i></div><div class="tg" style="top:${targets[i]}%"></div></div>`).join('')}</div>
     <div style="text-align:center;margin-top:10px"><button class="btn" id="hold">누르고 있기 (스페이스)</button></div><p class="muted" id="lmsg">선반은 둥근 축·팽이·손잡이를 정밀하게 깎는 기계예요.</p>`);
    const mark=()=>document.querySelectorAll('.lathe .seg').forEach((e,i)=>e.classList.toggle('on',i===cur));
    mark(); timingActive=true;
    const loop=()=>{ if(holding&&cur<N){ depth[cur]=Math.min(100,depth[cur]+0.9); $('#fl'+cur).style.height=depth[cur]+'%'; if(Math.random()<0.15)AU.sfx('blip'); } raf=requestAnimationFrame(loop); };
    loop();
    const down=()=>{ if(cur<N) holding=true; };
    const up=()=>{ if(!holding) return; holding=false; const d=Math.abs(depth[cur]-targets[cur]); const sc=d<=tol?1:d<=tol*2?0.5:0; scores.push(sc);
      AU.sfx(sc===1?'hit':sc?'click':'miss'); $('#lmsg').textContent=sc===1?'딱 맞게 깎았어요!':depth[cur]>targets[cur]?'앗, 너무 깊이 깎았어요!':'조금 덜 깎였어요.';
      cur++; mark(); if(cur>=N){ cancelAnimationFrame(raf); cleanup(); setTimeout(()=>res(scores.reduce((a,b)=>a+b,0)/N),600);} };
    const kd=e=>{if(e.key===' '){e.preventDefault();if(!e.repeat)down();}}, ku=e=>{if(e.key===' '){e.preventDefault();up();}};
    const cleanup=()=>{timingActive=false;document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);};
    document.addEventListener('keydown',kd); document.addEventListener('keyup',ku);
    const b=$('#hold'); b.onpointerdown=down; b.onpointerup=up; b.onpointerleave=up;
  });
}
/* 대량 생산: 사출 성형 온도 맞추기 — 누르면 데워지고, 떼면 식음 */
function moldTemp(p,fit){
  return new Promise(res=>{
    const lo=fit===2?40:fit===1?45:48, hi=fit===2?70:fit===1?65:60, total=8; let t=30,v=0,inside=0,el=0,heat=false,last=performance.now(),raf;
    side(`<h2>🏭 ${esc(p.n)} — 온도 맞추기</h2><p>플라스틱을 녹여 틀에 쏘아 넣어요. <b>누르고 있으면 데워지고</b>, 떼면 식어요. 바늘을 <b style="color:#3c9a4a">초록 칸</b> 안에 ${total}초 동안 지켜요!</p>
     <div class="therm"><div class="tz" style="left:${lo}%;width:${hi-lo}%"></div><div class="tn" id="tn"></div><span class="tl">차가움(덜 채워짐)</span><span class="tr">뜨거움(탐·변형)</span></div>
     <div class="timer"><i id="tb" style="width:100%"></i></div><div style="text-align:center;margin-top:10px"><button class="btn" id="hold">🔥 데우기 (스페이스)</button></div>
     <p class="muted">대량 생산에서는 온도·압력 같은 공정 조건을 일정하게 지켜야 100개가 모두 같은 품질로 나와요.</p>`);
    timingActive=true;
    const loop=now=>{ const dt=Math.min(0.05,(now-last)/1000); last=now; el+=dt;
      v+= (heat?55:-38)*dt; v*=0.92; t=Math.max(0,Math.min(100,t+v*dt*3+(Math.random()-0.5)*0.6));
      if(t>=lo&&t<=hi) inside+=dt; $('#tn').style.left=t+'%'; $('#tn').classList.toggle('bad',t<lo||t>hi); $('#tb').style.width=Math.max(0,100-el/total*100)+'%';
      if(el>=total){ cleanup(); const sc=Math.min(1,inside/total*1.15); AU.sfx(sc>0.7?'good':'bad'); setTimeout(()=>res(sc),300); return; }
      raf=requestAnimationFrame(loop); };
    raf=requestAnimationFrame(loop);
    const kd=e=>{if(e.key===' '){e.preventDefault();heat=true;}}, ku=e=>{if(e.key===' '){e.preventDefault();heat=false;}};
    const cleanup=()=>{timingActive=false;cancelAnimationFrame(raf);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);};
    document.addEventListener('keydown',kd); document.addEventListener('keyup',ku);
    const b=$('#hold'); b.onpointerdown=()=>heat=true; b.onpointerup=()=>heat=false; b.onpointerleave=()=>heat=false;
  });
}
/* 스마트 공장: 센서 그래프에서 이상이 시작된 순간 찾기 */
function sensorGraph(p,fit){
  return new Promise(res=>{
    const rounds=[{n:'진동 센서',u:'진동',c:'#2f80c9'},{n:'온도 센서',u:'온도',c:'#e9573f'}]; let r=0, ok=0;
    const next=()=>{
      if(r>=rounds.length){ AU.sfx(ok?'good':'bad'); return setTimeout(()=>res(ok/rounds.length*(fit===2?1:0.8)),500); }
      const R=rounds[r], N=30, start=10+Math.floor(Math.random()*12), data=[];
      for(let i=0;i<N;i++) data.push(40+Math.sin(i*1.3)*4+(Math.random()-0.5)*6+(i>=start?(i-start)*3.2:0));
      side(`<h2>🤖 ${esc(p.n)} — 센서 데이터 읽기 (${r+1}/${rounds.length})</h2><p>${R.n} 그래프예요. 불량이 생기기 시작한 <b>이상 신호가 처음 나타난 순간</b>을 그래프에서 눌러요.</p>
        <canvas id="sg" width="520" height="200" style="width:100%;background:#0f2a1f;border:3px solid var(--line);cursor:crosshair"></canvas><p class="muted" id="smsg">스마트 공장에서는 사람이 이런 데이터를 보고 원인을 찾아 공정을 고쳐요.</p>`);
      const cv=$('#sg'), c=cv.getContext('2d'), X=i=>20+i*(480/(N-1)), Y=v=>190-v*1.6;
      c.strokeStyle='#1f5a3f'; for(let y=20;y<200;y+=30){c.beginPath();c.moveTo(0,y);c.lineTo(520,y);c.stroke();}
      c.strokeStyle='#ffd34d'; c.setLineDash([6,4]); c.beginPath(); c.moveTo(0,Y(62)); c.lineTo(520,Y(62)); c.stroke(); c.setLineDash([]);
      c.fillStyle='#ffd34d'; c.font='12px sans-serif'; c.fillText('경고선',470,Y(62)-4);
      c.strokeStyle=R.c; c.lineWidth=3; c.beginPath(); data.forEach((v,i)=>i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v))); c.stroke();
      data.forEach((v,i)=>{c.fillStyle='#6dfb6d';c.fillRect(X(i)-2,Y(v)-2,4,4);});
      cv.onclick=e=>{ const b=cv.getBoundingClientRect(), x=(e.clientX-b.left)*520/b.width, i=Math.round((x-20)/(480/(N-1)));
        const good=Math.abs(i-start)<=2; if(good) ok++; cv.onclick=null;
        c.fillStyle=good?'rgba(109,251,109,.35)':'rgba(255,80,80,.35)'; c.fillRect(X(Math.max(0,i))-6,0,12,200);
        c.fillStyle='rgba(255,211,77,.35)'; c.fillRect(X(start)-6,0,12,200);
        $('#smsg').textContent=good?'정확해요! 이 순간부터 값이 꾸준히 올라가기 시작했어요.':'노란 칸이 이상이 시작된 순간이에요. 값이 계속 올라가기 시작한 곳을 찾아요.';
        AU.sfx(good?'hit':'miss'); r++; setTimeout(next,1400); };
    };
    next();
  });
}
/* 대량 생산 검사: 컨베이어 위로 지나가는 불량 집어내기 */
function conveyorQC(o,m,N,defs,dk,guide){
  return new Promise(res=>{
    side(`<h2>④ 품질 검사 — 컨베이어</h2>${guide||''}<p>물건이 벨트 위로 지나가요. <b>견본과 다른 불량품</b>을 지나가기 전에 눌러서 빼내요!</p>
      <div class="belt" id="belt"></div><div style="display:flex;justify-content:space-between;margin-top:8px"><span class="muted" id="cleft">지나간 물건 0 / ${N}</span><button class="btn ghost" id="done">검사 끝</button></div>`);
    const belt=$('#belt'), W=belt.clientWidth||500, marked=new Set(), items=[]; let spawned=0, gone=0, fin=false, last=performance.now(), nextSpawn=0, raf;
    const speed=W/4.2;
    const loop=now=>{ if(fin) return; const dt=Math.min(0.05,(now-last)/1000); last=now; nextSpawn-=dt;
      if(nextSpawn<=0&&spawned<N){ const i=spawned++; nextSpawn=0.8; const b=document.createElement('button'); b.className='item';
        const cv=toyCanvas(o.toy,m,dk[i],i+1); b.appendChild(cv);
        b.onclick=()=>{ if(marked.has(i)) return; marked.add(i); b.classList.add('mark'); AU.sfx(defs.has(i)?'hit':'miss'); };
        belt.appendChild(b); items.push({b,x:-76}); }
      if(!$('.sample canvas')&&$('.sample')) $('.sample').appendChild(toyCanvas(o.toy,m,null,0));
      for(const it of items){ if(it.done) continue; it.x+=speed*dt; it.b.style.left=it.x+'px';
        if(it.x>W){ it.done=true; it.b.remove(); gone++; const cl=$('#cleft'); if(cl) cl.textContent=`지나간 물건 ${gone} / ${N}`; } }
      if(gone>=N) return end();
      raf=requestAnimationFrame(loop); };
    const end=()=>{ if(fin) return; fin=true; cancelAnimationFrame(raf); res(marked); };
    $('#done').onclick=end; raf=requestAnimationFrame(loop);
  });
}
