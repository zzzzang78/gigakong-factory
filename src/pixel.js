/* ===== 도트 그림: 공방 장면 + 물건 아이콘 ===== */
const PX = {W:384,H:192,img:{},ready:false};
PX.load = function(names){
  return Promise.all(names.map(n=>new Promise(res=>{const i=new Image();i.onload=()=>{PX.img[n]=i;res()};i.onerror=res;i.src='img/'+n+'.png';})));
};
function R(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0);}

const MATCOL = {wood:['#b07a45','#8a5a2e','#d39a5c'],metal:['#9aa4ad','#6e7780','#c9d0d6'],plastic:['#e9573f','#2f80c9','#f2c230'],etc:['#c98e6a','#7aa35a','#e8e0d0']};
function matColor(m,i){ if(!m) return '#d39a5c'; if(m.id==='stain') return ['#c7d0d8','#8d98a2','#eef2f5'][i]; if(m.id==='alu') return ['#d0d6dc','#a3abb3','#f0f3f6'][i];
  if(m.id==='pp') return ['#4fb3e0','#2b84ad','#a8e0f5'][i]; if(m.id==='abs') return ['#e9573f','#b8402d','#f7a08f'][i];
  if(m.id==='melamine') return ['#5a4b44','#3a302b','#8a7a70'][i]; if(m.id==='recyc') return ['#6fa86a','#4c7d48','#b9d98a'][i];
  if(m.id==='bio') return ['#e8d79a','#bca863','#f6eec8'][i]; if(m.id==='ceramic') return ['#e6dccb','#b8a98f','#fbf6ee'][i];
  if(m.id==='mdf') return ['#c9a57a','#a08058','#e0c59c'][i]; if(m.id==='ply') return ['#d9b27a','#a9824c','#f0d29f'][i];
  return MATCOL[m.cat][i]; }

/* --- 물건 아이콘 (16x16 칸) --- */
function drawToy(c,type,x,y,s,m,defect){
  const a=matColor(m,0),b=matColor(m,1),h=matColor(m,2),u=s/16;
  const r=(X,Y,W,H,col)=>R(c,x+X*u,y+Y*u,W*u,H*u,col);
  switch(type){
    case 'rattle': r(5,1,6,6,a);r(6,2,2,2,h);r(7,7,2,8,b);r(6,14,4,1,b);break;
    case 'top': r(3,4,10,4,a);r(4,8,8,2,b);r(6,10,4,2,a);r(7,12,2,3,b);r(7,1,2,3,b);r(4,5,8,1,h);break;
    case 'duck': r(2,8,12,5,a);r(3,13,10,1,b);r(9,3,4,5,a);r(13,5,2,2,'#f29b2f');r(10,4,1,1,'#222');r(3,9,5,1,h);break;
    case 'house': r(2,7,12,8,a);r(1,4,14,3,b);r(4,2,8,2,b);r(6,10,4,5,'#5a3a22');r(3,8,2,2,h);break;
    case 'axle': r(1,7,14,2,a);r(0,5,3,6,b);r(13,5,3,6,b);r(2,7,12,1,h);break;
    case 'chair': r(3,2,2,13,b);r(3,8,10,2,a);r(11,8,2,7,b);r(3,2,8,2,a);r(4,8,8,1,h);break;
    case 'block': r(2,4,12,10,a);r(3,2,3,2,a);r(10,2,3,2,a);r(2,12,12,2,b);r(3,5,4,1,h);break;
    case 'cup': r(4,3,8,12,a);r(12,6,3,5,b);r(5,4,2,9,h);r(4,14,8,1,b);break;
    case 'pot': r(3,6,10,7,'#5d6670');r(4,7,3,2,'#8f98a2');r(0,7,3,2,a);r(13,7,3,2,a);r(3,13,10,1,'#3d444b');r(6,4,4,2,'#5d6670');break;
    case 'pinwheel': r(7,7,2,8,b);r(3,3,4,4,a);r(9,3,4,4,h);r(3,9,4,2,h);r(9,9,4,2,a);r(7,5,2,2,b);break;
    case 'planter': r(3,6,10,8,a);r(2,5,12,2,b);r(5,1,2,4,'#4c9a4a');r(8,2,2,3,'#6dbb5c');r(4,7,3,1,h);break;
    case 'bucket': r(3,5,10,9,a);r(2,4,12,2,b);r(4,1,8,1,b);r(3,1,1,4,b);r(12,1,1,4,b);r(4,6,2,6,h);break;
    case 'gift': r(2,5,12,10,a);r(1,4,14,3,b);r(7,4,2,11,'#f2c230');r(5,1,3,3,'#f2c230');r(8,1,3,3,'#f2c230');break;
    default: r(2,2,12,12,a);
  }
  if(defect==='crack'){ c.fillStyle='#1d1410'; [[8,3],[7,5],[8,7],[9,9],[8,11]].forEach(([X,Y])=>c.fillRect(x+X*u,y+Y*u,u,2*u)); }
  else if(defect==='chip'){ c.clearRect(x+11*u,y+2*u,5*u,5*u); }
  else if(defect==='color'){ R(c,x+4*u,y+8*u,6*u,4*u,'#7d2fb3'); }
  else if(defect==='bent'){ c.save(); c.globalCompositeOperation='source-atop'; R(c,x,y+11*u,16*u,5*u,'rgba(0,0,0,.35)'); c.restore(); R(c,x+12*u,y+12*u,3*u,3*u,'#1d1410'); }
}

/* --- 공방 장면 --- */
PX.shop = function(c,o,tick){
  const mech=o.mech||0, t=tick||0, d=o.deco||[];
  c.imageSmoothingEnabled=false;
  // 벽
  const wallA = mech>=3?'#cfd8de':mech>=2?'#d9cbb5':'#e7cfa6', wallB = mech>=3?'#b9c4cc':mech>=2?'#c8b79b':'#d6b98a';
  R(c,0,0,384,124,wallA);
  for(let y=0;y<124;y+=12) R(c,0,y,384,1,wallB);
  if(mech<2) for(let x=0;x<384;x+=32) R(c,x,0,1,124,wallB);
  // 바닥
  R(c,0,124,384,68,mech>=2?'#8f8a80':'#9b6a3e');
  for(let x=0;x<384;x+=24) R(c,x,124,1,68,mech>=2?'#7d786f':'#86592f');
  R(c,0,124,384,3,'#5a3a22');
  if(d.includes('rug')) { R(c,120,160,150,24,'#c0392b'); R(c,124,164,142,16,'#d9544a'); }
  // 창문
  const night=o.night;
  R(c,18,18,66,52,'#5a3a22'); R(c,22,22,58,44,night?'#25305a':'#9fd6f2');
  if(!night){R(c,30,40,20,6,'#fff');R(c,52,32,16,5,'#fff');} else {R(c,60,28,6,6,'#f6e9a8');R(c,32,34,1,1,'#fff');R(c,44,50,1,1,'#fff');}
  R(c,50,22,2,44,'#5a3a22'); R(c,22,43,58,2,'#5a3a22');
  if(d.includes('curtain')){ R(c,16,16,12,58,'#f0a5c0'); R(c,74,16,12,58,'#f0a5c0'); for(let y=20;y<70;y+=8){R(c,19,y,3,3,'#fff');R(c,78,y+4,3,3,'#fff');} }
  if(d.includes('plant')){ R(c,40,70,16,10,'#b5653b'); R(c,44,58,3,12,'#4c9a4a'); R(c,48,54,3,16,'#6dbb5c'); R(c,52,60,3,10,'#4c9a4a'); }
  // 간판
  R(c,136,4,112,20,'#5a3a22'); R(c,138,6,108,16,o.signCol||'#f2c230');
  c.fillStyle='#3a241a'; c.font='bold 10px "Galmuri11",monospace'; c.textAlign='center';
  c.fillText((o.sign||'콩콩 공방')+(mech>=3?' (스마트)':mech>=2?' (공장)':''),192,18);
  // 문 (오른쪽)
  R(c,334,46,44,78,'#6b4426'); R(c,338,50,36,74,'#8a5a2e'); R(c,366,86,4,4,'#f2c230');
  // 장식
  if(d.includes('clock')){ R(c,104,20,18,22,'#6b4426'); R(c,107,24,12,12,'#f6eedc'); R(c,112,26,2,5,'#222'); R(c,112,30,4,1,'#222'); R(c,112,42,2,6+((t/8|0)%2)*2,'#b08a2e'); }
  if(d.includes('photo')){ R(c,256,22,22,18,'#b08a2e'); R(c,259,25,16,12,'#e7cfa6'); R(c,264,28,6,6,'#8a5a2e'); }
  if(d.includes('flag')){ for(let i=0;i<10;i++){ const cols=['#e9573f','#f2c230','#4fb3e0','#6dbb5c']; c.fillStyle=cols[i%4]; c.beginPath(); c.moveTo(90+i*24,2); c.lineTo(102+i*24,2); c.lineTo(96+i*24,12); c.fill(); } R(c,88,1,240,1,'#5a3a22'); }
  if(d.includes('lights')){ for(let i=0;i<16;i++){ R(c,8+i*24,28+(i%2)*3,3,3,((i+(t/6|0))%3===0)?'#fff7a8':'#f2c230'); } }
  if(d.includes('fish')){ R(c,282,96,30,22,'#6fc3e8'); R(c,282,94,30,2,'#e6f6fc'); R(c,290+((t/4|0)%10),104,5,3,'#f29b2f'); R(c,282,118,30,4,'#6b4426'); }
  if(d.includes('bear')){ R(c,10,84,40,40,'#6b4426'); R(c,13,87,34,34,'#d9b27a'); R(c,22,96,12,14,'#a0683a'); R(c,20,92,5,5,'#a0683a'); R(c,32,92,5,5,'#a0683a'); }

  // ---- 기계화 단계별 설비 ----
  // 공구판
  R(c,96,48,80,42,'#c49a62'); for(let x=100;x<172;x+=6) for(let y=52;y<88;y+=6) R(c,x,y,1,1,'#8a5a2e');
  R(c,102,56,4,24,'#6b4426'); R(c,100,54,8,4,'#9aa4ad'); // 망치
  R(c,114,54,20,6,'#c9d0d6'); R(c,130,54,6,10,'#8a5a2e'); // 톱
  R(c,144,56,3,22,'#c9d0d6'); R(c,143,72,5,8,'#e9573f'); // 끌
  R(c,156,58,12,4,'#8a5a2e'); R(c,158,56,8,2,'#c9d0d6'); // 대패
  // 작업대
  R(c,150,108,120,8,'#8a5a2e'); R(c,150,108,120,2,'#b07a45'); R(c,156,116,6,30,'#6b4426'); R(c,258,116,6,30,'#6b4426');
  // 작업대 위 재료
  R(c,170,100,22,8,'#d39a5c'); R(c,196,103,14,5,'#c9d0d6');
  if(mech>=1){ // 전동 톱 + 드릴 프레스
    R(c,60,104,50,8,'#f2c230'); R(c,62,112,6,30,'#555'); R(c,102,112,6,30,'#555'); R(c,80,98,10,6,'#c9d0d6');
    if(t%8<4) R(c,84,96,2,2,'#fff');
    R(c,282,70,8,72,'#555'); R(c,272,66,30,14,'#f2c230'); R(c,284,80,4,10,'#c9d0d6'); R(c,274,110,26,4,'#777');
    if(o.gear){ R(c,240,60,14,8,'#3fa9f5'); R(c,240,60,14,2,'#fff'); }
  }
  if(mech>=2){ // 컨베이어 + 사출 성형기
    R(c,20,158,300,10,'#444'); R(c,20,156,300,2,'#777');
    for(let x=20;x<320;x+=10) R(c,x+((t*1)%10),160,4,6,'#666');
    for(let k=0;k<6;k++){ const bx=20+((t*1+k*52)%300); R(c,bx,148,10,8,['#e9573f','#2f80c9','#f2c230'][k%3]); R(c,bx+1,146,3,2,['#e9573f','#2f80c9','#f2c230'][k%3]); }
    R(c,300,118,30,40,'#2f80c9'); R(c,304,124,22,10,'#1b4f80'); R(c,306,126,6,3,(t%10<5)?'#6dfb6d':'#2a7a2a');
  }
  if(mech>=3){ // 로봇 팔 + 모니터 + 센서
    R(c,196,20,52,32,'#333'); R(c,199,23,46,26,'#0f2a1f');
    for(let i=0;i<8;i++){ const hh=4+((i*7+(t/6|0))%14); R(c,202+i*5,47-hh,3,hh,'#6dfb6d'); }
    const ang = Math.sin(t/12);
    R(c,230,146,14,10,'#f29b2f'); R(c,235,118,4,28,'#f29b2f'); R(c,235+ang*10,112,18,4,'#f29b2f'); R(c,251+ang*10,110,4,8,'#555');
    R(c,20,150,3,3,(t%6<3)?'#ff3b3b':'#6dfb6d');
  }
  if(o.printer){ R(c,216,84,26,24,'#2d2d2d'); R(c,219,87,20,16,'#7fd3f7'); R(c,226+((t/3|0)%8),88,3,2,'#f2c230'); R(c,226,98,8,4,'#e8d79a'); }
  if(d.includes('cat')){ const cx=262+((t/20|0)%3); R(c,cx,98,12,8,'#555'); R(c,cx+9,94,5,5,'#555'); R(c,cx+9,93,1,2,'#555'); R(c,cx+13,93,1,2,'#555'); R(c,cx-2,96,2,4,'#555'); }
  if(o.dust && mech<=1) for(let i=0;i<5;i++) R(c,180+((t*3+i*17)%40),104-((t+i*5)%10),1,1,'#f0d29f');
  if(o.festival){ R(c,0,0,384,192,'rgba(255,240,200,.12)'); }

  // ---- 선택의 흔적 ----
  if(o.signs){ R(c,296,14,26,22,'#f2c230'); R(c,298,16,22,18,'#222'); R(c,300,18,18,14,'#f2c230'); R(c,308,20,2,7,'#222'); R(c,308,29,2,2,'#222'); }
  if(o.waste>0){ const n=o.waste; for(let i=0;i<n*6;i++){ const x=292+((i*37)%40)-((i*13)%9), y=124-((i*7)%(6+n*4)); R(c,x,y,4,3,['#c9a57a','#e9573f','#2f80c9','#a08058','#888'][i%5]); } }
  if(o.jig){ R(c,240,102,14,6,'#3c9a4a'); R(c,242,100,3,2,'#3c9a4a'); }
  PX.chars(c,o,t);
  if(o.smog){ for(let i=0;i<8;i++){ const x=(i*61+t)%420-30; c.fillStyle='rgba(90,90,90,.18)'; c.fillRect(x,10+(i%3)*24,70,18); } c.fillStyle='rgba(120,110,90,.15)'; c.fillRect(0,0,384,192); }
  if(night){ R(c,0,0,384,192,'rgba(20,24,60,.35)'); }
  if(o.empty){ R(c,0,0,384,192,'rgba(60,50,40,.35)'); }
};
PX.chars = function(c,o,t){

  (o.chars||[]).forEach(ch=>{
    if(ch.lie){ const im=PX.img[ch.img]; if(!im) return; c.save(); c.translate(ch.x,ch.y||150); c.rotate(-Math.PI/2); c.drawImage(im,-im.width/2,-im.height/2); c.restore(); return; }
    const im=PX.img[ch.img]; if(!im) return;
    const bob = ch.bob? ((t/8|0)%2) : 0;
    const x=Math.round(ch.x-im.width/2), y=(ch.base||188)-im.height-bob;
    if(ch.flip){ c.save(); c.translate(x+im.width,y); c.scale(-1,1); c.drawImage(im,0,0); c.restore(); }
    else c.drawImage(im,x,y);
  });
};

/* 장면 캔버스 관리 */
PX.mount = function(canvas,getOpts){
  const c=canvas.getContext('2d'); let tick=0, alive=true;
  canvas.width=PX.W; canvas.height=PX.H;
  function loop(){ if(!alive) return; PX.scene(c,getOpts(),tick++); setTimeout(()=>requestAnimationFrame(loop),83); }
  loop();
  return ()=>{alive=false};
};

/* ===== 바깥 장면 ===== */
function sky(c,night,t){
  const cols=night?['#141a3a','#1d2550','#26306a','#33407e']:['#7cc8f0','#93d3f3','#aadcf5','#c4e7f8'];
  cols.forEach((col,i)=>R(c,0,i*30,384,30,col));
  if(night){ for(let i=0;i<40;i++){ const x=(i*97)%384,y=(i*53)%110; R(c,x,y,1,1,((i+(t/10|0))%7)?'#fff':'#ffe9a0'); } R(c,320,18,16,16,'#f6e9a8'); R(c,326,18,10,10,night?'#1d2550':'#fff'); }
  else { R(c,330,16,20,20,'#ffe066'); R(c,326,22,28,8,'#ffe066'); const cx=(t/3)%460-60; R(c,cx,24,34,8,'#fff');R(c,cx+8,18,18,8,'#fff'); R(c,(cx+200)%460-60,46,28,7,'#fff'); }
}
function house(c,x,y,w,h,wall,roof,lit){
  R(c,x,y,w,h,wall); c.fillStyle=roof; c.beginPath(); c.moveTo(x-6,y); c.lineTo(x+w/2,y-h*0.6); c.lineTo(x+w+6,y); c.fill();
  R(c,x+w/2-5,y+h-16,10,16,'#6b4426'); R(c,x+6,y+8,10,9,lit?'#ffe28a':'#9fd6f2'); R(c,x+w-16,y+8,10,9,lit?'#ffe28a':'#9fd6f2');
}
function tree(c,x,y){ R(c,x-2,y-14,5,14,'#6b4426'); R(c,x-10,y-34,21,20,'#4c9a4a'); R(c,x-7,y-40,15,8,'#6dbb5c'); }
PX.village = function(c,o,t){
  sky(c,o.night,t);
  R(c,0,96,384,40,'#8fcf7a'); c.fillStyle='#7bbf68'; c.beginPath(); c.moveTo(0,110); c.quadraticCurveTo(100,70,200,104); c.quadraticCurveTo(300,80,384,100); c.lineTo(384,140); c.lineTo(0,140); c.fill();
  R(c,0,136,384,56,'#a8d68a'); R(c,0,150,384,20,'#e6cf9a'); for(let x=0;x<384;x+=14) R(c,x,158,7,2,'#d4b97e');
  house(c,14,96,60,40,'#f3dcc0','#c0392b',o.night); house(c,300,98,64,38,'#e7e0f0','#2f80c9',o.night);
  house(c,150,92,84,44,'#f6ead2','#8a5a2e',o.night); R(c,166,74,52,10,'#5a3a22'); R(c,168,76,48,6,'#f2c230');
  tree(c,100,136); tree(c,262,136); tree(c,372,136);
  if(o.festival){
    for(let i=0;i<12;i++){ c.fillStyle=['#e9573f','#f2c230','#4fb3e0','#6dbb5c'][i%4]; c.beginPath(); c.moveTo(i*34,52); c.lineTo(i*34+14,52); c.lineTo(i*34+7,64); c.fill(); }
    R(c,0,51,384,1,'#5a3a22');
    [[30,'#e9573f'],[120,'#2f80c9'],[250,'#3c9a4a']].forEach(([x,col])=>{ R(c,x,124,64,22,'#f6ead2'); for(let k=0;k<8;k++) R(c,x+k*8,116,8,8,k%2?col:'#fff'); R(c,x+4,128,10,8,'#f2c230'); R(c,x+20,128,10,8,'#e9573f'); R(c,x+40,128,12,8,'#4fb3e0'); });
    for(let i=0;i<30;i++){ const x=(i*53+t*2)%384, y=(i*29+t*3)%140; R(c,x,y,2,2,['#e9573f','#f2c230','#4fb3e0','#6dbb5c','#fff'][i%5]); }
    R(c,120,6,144,18,'#5a3a22'); R(c,122,8,140,14,'#e9573f'); c.fillStyle='#fff'; c.font='bold 9px monospace'; c.textAlign='center'; c.fillText('콩콩 마을 축제',192,18);
  }
  PX.chars(c,o,t);
  if(o.night){ R(c,0,0,384,192,'rgba(20,24,60,.3)'); }
};
PX.hill = function(c,o,t){
  sky(c,false,t);
  c.fillStyle='#7bbf68'; c.beginPath(); c.moveTo(0,150); c.quadraticCurveTo(190,40,384,140); c.lineTo(384,192); c.lineTo(0,192); c.fill();
  R(c,0,160,384,32,'#a8d68a');
  // 공장
  R(c,130,62,130,46,'#8d969e'); R(c,130,62,130,6,'#6e7780'); for(let i=0;i<6;i++) R(c,138+i*20,74,12,10,'#cfe6f3');
  for(let i=0;i<3;i++){ R(c,150+i*36,26,10,38,'#6e7780'); R(c,150+i*36,26,10,4,'#e9573f');
    for(let k=0;k<4;k++){ const sy=22-((t/2+k*9+i*5)%36); c.fillStyle=`rgba(${o.dirty?'70,70,70':'200,200,200'},${0.6-k*0.12})`; c.fillRect(146+i*36+k*3+((t/4+k)%4),sy,14+k*3,9); } }
  R(c,186,92,20,16,'#444'); R(c,140,52,110,9,'#2d3a44'); c.fillStyle='#fff'; c.font='bold 7px monospace'; c.textAlign='center'; c.fillText('RACCOON MEGA FACTORY',195,59);
  // 크레인
  R(c,282,30,4,80,'#f2c230'); R(c,250,30,70,4,'#f2c230'); R(c,300,34,1,24,'#333'); R(c,296,58,9,6,'#8d969e');
  PX.chars(c,o,t);
};
PX.home = function(c,o,t){
  R(c,0,0,384,140,'#e9d3c8'); for(let x=0;x<384;x+=16) R(c,x,0,8,140,'#e2c8bd');
  R(c,0,140,384,52,'#b98a5c'); for(let x=0;x<384;x+=24) R(c,x,140,1,52,'#a0754b');
  R(c,250,20,70,52,'#6b4426'); R(c,254,24,62,44,'#1d2550'); R(c,300,30,8,8,'#f6e9a8'); for(let i=0;i<6;i++)R(c,258+i*9,30+(i*7)%30,1,1,'#fff');
  // 침대
  R(c,20,118,150,30,'#f6ead2'); R(c,20,110,150,10,'#c98ea0'); R(c,14,92,8,60,'#6b4426'); R(c,168,104,8,48,'#6b4426'); R(c,26,108,30,12,'#fff');
  // 선반 + 대패 + 사진
  R(c,90,44,90,4,'#6b4426'); R(c,100,34,22,10,'#8a5a2e'); R(c,104,32,14,2,'#c9d0d6'); R(c,140,26,22,18,'#b08a2e'); R(c,143,29,16,12,'#e7cfa6'); R(c,148,32,6,6,'#8a5a2e');
  // 탁자 + 전화
  R(c,196,120,44,6,'#8a5a2e'); R(c,200,126,4,24,'#6b4426'); R(c,232,126,4,24,'#6b4426'); R(c,206,110,22,10,'#c0392b'); R(c,204,106,26,4,'#8e2a20');
  if(o.ring&&(t%10<5)){ R(c,232,100,3,3,'#222'); R(c,236,96,3,3,'#222'); }
  R(c,340,92,6,48,'#6b4426'); R(c,330,82,26,12,'#f2c230');
  PX.chars(c,o,t);
  R(c,0,0,384,192,'rgba(30,24,60,.18)');
};
PX.outside = function(c,o,t){
  sky(c,o.night!==false,t);
  R(c,0,140,384,52,'#4a6b3e'); R(c,0,150,384,16,'#7a6a52');
  R(c,110,72,170,70,'#8a5a2e'); c.fillStyle='#5a3a22'; c.beginPath(); c.moveTo(100,74); c.lineTo(195,30); c.lineTo(290,74); c.fill();
  R(c,128,90,30,24,'#ffe28a'); R(c,232,90,30,24,o.machineLight?'#9fe6ff':'#ffe28a'); R(c,142,90,2,24,'#5a3a22'); R(c,128,101,30,2,'#5a3a22');
  R(c,182,104,26,38,'#5a3a22'); R(c,160,58,70,12,'#5a3a22'); R(c,162,60,66,8,'#f2c230'); c.fillStyle='#5a3a22'; c.font='bold 7px monospace'; c.textAlign='center'; c.fillText(o.sign||'콩콩 공방',195,67);
  for(let x=0;x<384;x+=12){ if(x>100&&x<290) continue; R(c,x,128,3,14,'#c9a57a'); } R(c,0,132,100,2,'#c9a57a'); R(c,290,132,94,2,'#c9a57a');
  if(o.tape){ R(c,40,160,300,1,'#f2c230'); for(let x=40;x<340;x+=20) R(c,x,158,1,5,'#f2c230'); }
  PX.chars(c,o,t);
};
PX.scene = function(c,o,tick){
  c.imageSmoothingEnabled=false;
  const f={village:PX.village,festival:PX.village,hill:PX.hill,home:PX.home,outside:PX.outside}[o.place]||PX.shop;
  if(o.place==='festival') o.festival=true;
  f(c,o,tick||0);
};

/* ===== 품질 검사용 물건 그림 (테두리 + 눈에 보이는 불량) ===== */
const DEFECTS = {crack:'금 감',chip:'깨진 조각',color:'색 얼룩',bent:'휨·삐뚤어짐',bubble:'기포·구멍',short:'덜 채워짐'};
function defectKinds(procId){
  if(['castp'].includes(procId)) return ['bubble','chip','crack'];
  if(['inject','mold','thermo','print3d'].includes(procId)) return ['short','bubble','color'];
  if(['press'].includes(procId)) return ['bent','chip','short'];
  if(['kiln'].includes(procId)) return ['crack','chip','color'];
  return ['crack','chip','bent'];
}
function toyCanvas(type,m,defect,seed){
  const S16=document.createElement('canvas'); S16.width=16; S16.height=16; const c=S16.getContext('2d');
  drawToy(c,type,0,0,16,m,null);
  const d=c.getImageData(0,0,16,16).data, op=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&d[(y*16+x)*4+3]>0;
  const pts=[]; for(let y=0;y<16;y++) for(let x=0;x<16;x++) if(op(x,y)) pts.push([x,y]);
  const rnd=k=>{const v=Math.sin((seed||1)*999+k*77)*10000;return v-Math.floor(v);};
  if(defect==='crack'){ c.save(); c.globalCompositeOperation='source-atop'; c.fillStyle='#1d1410'; let x=5+Math.floor(rnd(1)*6); for(let y=1;y<15;y++){ x+=Math.round(rnd(y)*2-1); c.fillRect(x,y,1,1); if(y%3===0) c.fillRect(x+1,y,1,1);} c.restore(); }
  if(defect==='chip'){ const edge=pts.filter(([x,y])=>!op(x+1,y)||!op(x,y-1)); const [ex,ey]=edge[Math.floor(rnd(2)*edge.length)]||[12,3]; c.save(); c.globalCompositeOperation='destination-out'; c.beginPath(); c.arc(ex,ey,3,0,Math.PI*2); c.fill(); c.restore(); }
  if(defect==='color'){ c.save(); c.globalCompositeOperation='source-atop'; const [px,py]=pts[Math.floor(pts.length/2)]||[8,8]; c.fillStyle='#7d2fb3'; c.fillRect(px-3,py-2,6,5); c.fillStyle='#b05fd8'; c.fillRect(px-2,py-1,3,2); c.restore(); }
  if(defect==='bubble'){ c.save(); c.globalCompositeOperation='destination-out'; for(let i=0;i<3;i++){ const [px,py]=pts[Math.floor(rnd(10+i)*pts.length)]||[8,8]; c.fillRect(px,py,2,2);} c.restore(); c.save(); c.globalCompositeOperation='source-atop'; }
  if(defect==='short'){ c.save(); c.globalCompositeOperation='destination-out'; c.fillRect(rnd(3)<0.5?0:10,0,6,16); c.restore(); }
  /* 테두리 + 확대(휨은 기울여 그림) */
  const out=document.createElement('canvas'); out.width=20; out.height=20; const o=out.getContext('2d');
  const d2=c.getImageData(0,0,16,16).data, op2=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&d2[(y*16+x)*4+3]>0;
  const tmp=document.createElement('canvas'); tmp.width=18; tmp.height=18; const t=tmp.getContext('2d');
  t.fillStyle='#3a241a'; for(let y=-1;y<=16;y++) for(let x=-1;x<=16;x++) if(!op2(x,y)&&(op2(x+1,y)||op2(x-1,y)||op2(x,y+1)||op2(x,y-1))) t.fillRect(x+1,y+1,1,1);
  t.drawImage(S16,1,1);
  if(defect==='bent'){ o.save(); o.translate(10,10); o.rotate(0.38); o.drawImage(tmp,-9,-9); o.restore(); } else o.drawImage(tmp,1,1);
  return out;
}
