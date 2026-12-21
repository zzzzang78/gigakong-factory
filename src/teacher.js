/* ===== 교사 화면 ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let T={room:null,rooms:[],tab:'open',cls:'all',students:[],board:[],un:null,sel:null};
function toast(t,ms=2200){const d=document.createElement('div');d.innerHTML=t;$('#toast').appendChild(d);setTimeout(()=>d.remove(),ms);}
function modal(html){$('#modal').innerHTML=`<div class="box"><button class="x" onclick="closeModal()">✕</button>${html}</div>`;$('#modal').classList.remove('hide');}
function closeModal(){$('#modal').classList.add('hide');}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
/* 두 번 눌러 확인 */
function twice(btn,fn,label='한 번 더 누르면 실행'){if(btn.dataset.arm){fn();return;}const o=btn.textContent;btn.dataset.arm=1;btn.textContent=label;setTimeout(()=>{btn.dataset.arm='';btn.textContent=o;},3000);}

function loginView(msg){
  $('#tapp').innerHTML=`<div class="tlogin"><h1>👩‍🏫 ${GAME_NAME}<br><small>선생님 화면</small></h1>
   ${DB.online?'<p class="muted">🟢 서버 연결됨</p>':'<p class="muted">🧪 연습 모드 — config.js에 Firebase 설정을 넣으면 서버 모드가 돼요.</p>'}
   <label>교사 비밀번호</label><input id="pw" type="password" autocomplete="current-password"><div class="err" id="err">${esc(msg||'')}</div>
   <button class="btn" id="go" style="width:100%">로그인</button>
   <p class="muted" style="margin-top:14px">처음이라면 한 번만 👉 <button class="btn ghost" id="mk" style="font-size:13px;padding:4px 8px">교사 계정 만들기</button><br>한글 자판으로 쳐도 영문 자판으로 바꿔 인식해요.</p>
   <p><a href="index.html">← 학생 화면으로</a></p></div>`;
  const go=async()=>{const r=await DB.teacherLogin($('#pw').value);if(r.err)return $('#err').textContent=r.err;main();};
  $('#go').onclick=go;$('#pw').onkeydown=e=>{if(e.key==='Enter')go();};
  $('#mk').onclick=async()=>{const r=await DB.teacherCreate($('#pw').value);if(r.err)return $('#err').textContent=r.err;toast('교사 계정을 만들었어요!');main();};
}

async function main(){
  T.rooms=await DB.listRooms(); T.rooms.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const last=localStorage.getItem('gkf_troom'); T.room=T.rooms.find(r=>r.code===last)||T.rooms[0]||null;
  if(!T.room) T.tab='rooms';
  frame(); if(T.room) watch(); render();
}
function frame(){
  $('#tapp').innerHTML=`<header class="th"><b>👩‍🏫 ${GAME_NAME}</b>
   <select id="rsel">${T.rooms.map(r=>`<option value="${r.code}" ${T.room&&r.code===T.room.code?'selected':''}>${esc(r.name)} (${r.code})</option>`).join('')||'<option>방 없음</option>'}</select>
   <nav>${[['rooms','🏫 방 관리'],['open','📅 날짜 열기'],['prog','📊 진행 현황'],['stats','📈 엔딩 통계'],['set','⚙️ 설정'],['pw','🔑 비밀번호']].map(([k,n])=>`<button data-t="${k}" class="${T.tab===k?'on':''}">${n}</button>`).join('')}</nav>
   <button class="btn sm" id="stu" title="모든 날짜가 열린 선생님 미리보기로 학생 화면을 새 탭에 열어요. 기록은 반 통계에 들어가지 않아요">👀 학생 화면 미리보기</button>
   <button class="btn ghost sm" id="stucopy" title="학생들에게 알려 줄 주소를 복사해요">🔗 학생 주소 복사</button>
   <span class="muted">${DB.online?'🟢 서버':'🧪 연습'}</span><button class="btn ghost" id="out" style="padding:4px 8px;font-size:13px">로그아웃</button></header><main id="tm"></main>`;
  $('#rsel').onchange=e=>{T.room=T.rooms.find(r=>r.code===e.target.value);localStorage.setItem('gkf_troom',T.room.code);watch();render();};
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{T.tab=b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));render();});
  $('#out').onclick=async()=>{await DB.teacherLogout();location.reload();};
  const stuUrl=location.href.replace(/teacher\.html.*$/,'');
  $('#stu').onclick=()=>window.open(stuUrl+'index.html?preview=1','_blank');
  $('#stucopy').onclick=async()=>{ try{ await navigator.clipboard.writeText(stuUrl); toast('학생 주소를 복사했어요: '+stuUrl);}catch(e){ toast('주소: '+stuUrl,6000);} };
}
function watch(){ if(T.un)T.un(); if(!T.room)return; T.un=DB.watchRoom(T.room.code,r=>{if(r){T.room=r;if(T.tab==='open')render();}}); }
async function loadData(){ if(!T.room)return; [T.students,T.board]=await Promise.all([DB.listStudents(T.room.code),DB.listBoard(T.room.code)]); }
const classes=()=>Array.from({length:(T.room&&T.room.classes)||8},(_,i)=>i+1);
const openOf=c=>{const o=(T.room&&T.room.open)||{};return o[c]??T.room.defOpen??2;};

async function render(){
  const m=$('#tm'); if(!m) return;
  if(T.tab==='rooms') return renderRooms(m);
  if(!T.room){m.innerHTML='<p>먼저 🏫 방 관리에서 수업 방을 만들어 주세요.</p>';return;}
  if(T.tab==='open') return renderOpen(m);
  if(T.tab==='prog'){m.innerHTML='<p>불러오는 중…</p>';await loadData();return renderProg(m);}
  if(T.tab==='stats'){m.innerHTML='<p>불러오는 중…</p>';await loadData();return renderStats(m);}
  if(T.tab==='set') return renderSet(m);
  if(T.tab==='pw') return renderPw(m);
}

function renderRooms(m){
  m.innerHTML=`<h2>🏫 방 관리</h2><div class="card"><h3>새 수업 방 만들기</h3>
   <div class="row"><label>방 이름 <input id="rn" value="2학년 제조기술"></label><label>방 코드 <input id="rc" maxlength="8" style="text-transform:uppercase" value="${Math.random().toString(36).slice(2,7).toUpperCase()}"></label><label>반 수 <input id="rcl" type="number" value="8" min="1" max="15" style="width:70px"></label>
   <button class="btn" id="mk">만들기</button></div><p class="muted">방 코드를 학생들에게 알려 주세요. 처음에는 모든 반이 1~2일차까지 열려 있어요(1차시 분량).</p></div>
   <h3>내 방 목록</h3>${T.rooms.map(r=>`<div class="card row" style="justify-content:space-between"><span><b>${esc(r.name)}</b> · 코드 <b class="code">${r.code}</b> · ${r.classes||8}개 반</span><span><button class="btn ghost" data-use="${r.code}">이 방 보기</button> <button class="btn ghost" data-del="${r.code}">삭제</button></span></div>`).join('')||'<p class="muted">아직 없어요.</p>'}`;
  $('#mk').onclick=async()=>{const code=$('#rc').value.trim().toUpperCase();if(!/^[A-Z0-9]{3,8}$/.test(code))return toast('코드는 영문·숫자 3~8자');
    if(T.rooms.find(r=>r.code===code))return toast('이미 있는 코드예요');
    await DB.setRoom(code,{name:$('#rn').value.trim()||'수업 방',classes:+$('#rcl').value||8,defOpen:2,open:{},createdAt:Date.now()});
    toast('방을 만들었어요!');localStorage.setItem('gkf_troom',code);main();};
  m.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{localStorage.setItem('gkf_troom',b.dataset.use);T.tab='open';main();});
  m.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>twice(b,async()=>{await DB.deleteRoom(b.dataset.del);toast('삭제했어요');localStorage.removeItem('gkf_troom');main();},'정말 삭제? 다시 누르기'));
}

const PLAN={1:'1차시',2:'1차시',3:'2차시',4:'2차시',5:'3차시',6:'3차시',7:'4차시'};
function renderOpen(m){
  m.innerHTML=`<h2>📅 반별 날짜 열기 <span class="muted">— 방 코드 <b class="code">${T.room.code}</b></span></h2>
   <p class="muted">학생은 열린 날까지만 진행할 수 있어요. 먼저 끝낸 학생은 재료 실험실·도감·꾸미기를 하며 기다려요. (추천: 1차시 1~2일 · 2차시 3~4일 · 3차시 5~6일 · 4차시 7일·엔딩)</p>
   <table class="tt"><tr><th>반</th>${[1,2,3,4,5,6,7].map(d=>`<th>${d}일<br><small>${PLAN[d]}</small></th>`).join('')}</tr>
   ${classes().map(c=>`<tr><td><b>${c}반</b></td>${[1,2,3,4,5,6,7].map(d=>`<td><button class="day ${d<=openOf(c)?'on':''}" data-c="${c}" data-d="${d}">${d<=openOf(c)?'🔓':'🔒'}</button></td>`).join('')}</tr>`).join('')}
   <tr><td><b>모든 반</b></td>${[1,2,3,4,5,6,7].map(d=>`<td><button class="btn ghost" data-all="${d}" style="padding:3px 8px">${d}일까지</button></td>`).join('')}</tr></table>
   <p class="muted">칸을 누르면 그 날까지 열려요. 학생 화면은 자동으로 바뀌어요(새로고침 필요 없음).</p>`;
  m.querySelectorAll('.day').forEach(b=>b.onclick=async()=>{const c=b.dataset.c,d=+b.dataset.d;const open={...(T.room.open||{})};open[c]=(openOf(+c)===d&&d>1)?d-1:d;T.room.open=open;await DB.setRoom(T.room.code,{open});renderOpen(m);toast(`${c}반: ${open[c]}일차까지 열림`);});
  m.querySelectorAll('[data-all]').forEach(b=>b.onclick=async()=>{const d=+b.dataset.all;const open={};classes().forEach(c=>open[c]=d);T.room.open=open;await DB.setRoom(T.room.code,{open,defOpen:d});T.room.defOpen=d;renderOpen(m);toast(`모든 반 ${d}일차까지 열림`);});
}

function stOf(s){try{return JSON.parse(s.state||'null')}catch(e){return null}}
function ago(t){if(!t)return '-';const m=Math.round((Date.now()-t)/60000);return m<1?'방금':m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전';}
function renderProg(m){
  const list=T.students.filter(s=>T.cls==='all'||String(s.cls)===String(T.cls)).sort((a,b)=>(a.cls-b.cls)||String(a.num).localeCompare(String(b.num)));
  m.innerHTML=`<h2>📊 진행 현황</h2><div class="row">${clsSel()}<button class="btn ghost" id="rf">🔄 새로고침</button><span class="muted">${list.length}명</span></div>
  <table class="tt"><tr><th>반</th><th>학번</th><th>공방 이름</th><th>회차</th><th>진행</th><th>공방</th><th>🔧</th><th>⏱️</th><th>⛑️</th><th>🌿</th><th>🤝</th><th>🪙</th><th>엔딩 수</th><th>마지막 엔딩</th><th>마지막 접속</th><th></th></tr>
  ${list.map(s=>{const S=stOf(s)||{};const st=S.st||{};const last=S.history&&S.history.length?END[S.history[S.history.length-1].ending]:null;
   return `<tr><td>${s.cls}</td><td>${esc(s.num)}</td><td>${esc((S.shop||{}).name||'-')}</td><td>${S.run||1}</td><td>${S.step==='ending'?'🏁 엔딩':`${S.day||1}일 · ${stepName(S.step)}`}</td><td>${MECH[S.mech||0].n}</td>
   ${['q','p','s','e','t','m'].map(k=>`<td>${st[k]??'-'}</td>`).join('')}<td>${(S.endings||[]).length}</td><td>${last?last.i+' '+esc(last.n):'-'}</td><td>${ago(s.updatedAt)}</td>
   <td><button class="btn ghost sm" data-d="${s.id}">상세</button></td></tr>`}).join('')}</table>`;
  bindCls(m,renderProg); $('#rf').onclick=async()=>{await loadData();renderProg(m);};
  m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>detail(T.students.find(x=>x.id===b.dataset.d)));
}
const STEPN={finish:'마무리',crisis:'위기 사건',arc:'이야기',morning:'아침 주문',mat:'재료',proc:'가공',join:'조립',div:'분업',qc:'품질 검사',result:'납품',evMain:'사건',evSmall:'작은 사건',night:'밤 정리',smart:'스마트 설비',custom:'맞춤 생산',festival:'축제',final:'마지막 선택',ending:'엔딩'};
function stepName(s){return STEPN[s]||'-';}
function detail(s){
  const S=stOf(s)||{};
  modal(`<h2>${s.cls}반 ${esc(s.num)}</h2>
   <h3>지금 회차의 갈림길</h3>${Object.entries(S.keys||{}).map(([k,v])=>`<div class="res-row"><span>${KEYS[k].n}</span><span>${KEYS[k].o[v]}</span></div>`).join('')||'<p class="muted">아직 없음</p>'}
   <h3>지난 회차 (${(S.history||[]).length}번)</h3>${(S.history||[]).map(h=>`<div class="card">${h.run}회차 · ${END[h.ending].i} <b>${esc(END[h.ending].n)}</b><div class="muted">${Object.entries(h.keys||{}).map(([k,v])=>KEYS[k].o[v]).join(' → ')}</div></div>`).join('')||'<p class="muted">아직 없음</p>'}
   <h3>재료 도감 ${Object.keys(S.dex||{}).length}/${MATS.length} · 별조각 ⭐${S.stars||0}</h3>
   <div class="row" style="margin-top:12px"><button class="btn ghost" id="pinr">🔑 PIN 초기화</button><button class="btn ghost" id="del">🗑️ 기록 삭제</button></div>
   <p class="muted">PIN을 초기화하면 학생이 다음에 들어올 때 새 PIN을 정해요.</p>`);
  $('#pinr').onclick=e=>twice(e.target,async()=>{await DB.saveStudent(T.room.code,s.id,{pinHash:null});toast('PIN을 초기화했어요');closeModal();});
  $('#del').onclick=e=>twice(e.target,async()=>{await DB.deleteStudent(T.room.code,s.id);toast('삭제했어요');closeModal();await loadData();render();},'정말 삭제? 다시 누르기');
}
function clsSel(){return `<select id="csel"><option value="all">전체 반</option>${classes().map(c=>`<option value="${c}" ${String(T.cls)===String(c)?'selected':''}>${c}반</option>`).join('')}</select>`;}
function bindCls(m,fn){$('#csel').onchange=e=>{T.cls=e.target.value;fn(m);};}

function renderStats(m){
  const B=T.board.filter(b=>T.cls==='all'||String(b.cls)===String(T.cls));
  const runs=B.flatMap(b=>b.runs||[]), n=B.length||1;
  const reach=Object.fromEntries(ENDINGS.map(e=>[e.id,0])), runCnt=Object.fromEntries(ENDINGS.map(e=>[e.id,0]));
  B.forEach(b=>(b.endings||[]).forEach(e=>reach[e]!=null&&reach[e]++)); runs.forEach(r=>runCnt[r.e]!=null&&runCnt[r.e]++);
  const maxR=Math.max(1,...Object.values(runCnt));
  const byCls=classes().map(c=>{const bb=T.board.filter(b=>String(b.cls)===String(c));const kinds=new Set(bb.flatMap(b=>b.endings||[]));return {c,n:bb.length,done:bb.filter(b=>(b.runs||[]).length).length,kinds:kinds.size};});
  m.innerHTML=`<h2>📈 엔딩 통계</h2><div class="row">${clsSel()}<button class="btn ghost" id="rf">🔄 새로고침</button><button class="btn ghost" id="big">🖥️ 크게 보기(수업 토의용)</button></div>
   <div class="cols"><div><h3>엔딩별 횟수 <span class="muted">(모든 회차 ${runs.length}번)</span></h3>
   ${ENDINGS.map(e=>`<div class="barrow"><span class="lb">${e.i} ${esc(e.n)}</span><span class="bb"><i style="width:${runCnt[e.id]/maxR*100}%"></i></span><span class="n">${runCnt[e.id]}번</span></div>`).join('')}
   <h3>그 엔딩을 본 학생 수 <span class="muted">(${B.length}명 중)</span></h3>
   ${ENDINGS.map(e=>`<div class="barrow"><span class="lb">${e.i} ${esc(e.n)}</span><span class="bb"><i style="width:${reach[e.id]/n*100}%;background:#3c9a4a"></i></span><span class="n">${reach[e.id]}명</span></div>`).join('')}</div>
   <div><h3>🔀 갈림길 선택 비율</h3>${Object.entries(KEYS).map(([k,K])=>{const tot=runs.filter(r=>r.k&&r.k[k]).length;return `<div class="card"><b>${K.n}</b> <span class="muted">${tot}번</span>${Object.entries(K.o).map(([o,lab])=>{const c=runs.filter(r=>r.k&&r.k[k]===o).length,p=tot?Math.round(c/tot*100):0;return `<div class="barrow"><span class="lb">${lab}</span><span class="bb"><i style="width:${p}%"></i></span><span class="n">${p}%</span></div>`}).join('')}</div>`}).join('')}
   <h3>🏫 반별 비교</h3><table class="tt"><tr><th>반</th><th>참여</th><th>엔딩 본 학생</th><th>모은 엔딩 종류</th></tr>${byCls.map(x=>`<tr><td>${x.c}반</td><td>${x.n}</td><td>${x.done}</td><td>${x.kinds} / ${ENDINGS.length}</td></tr>`).join('')}</table>
   <div class="card">🗣️ 토의 질문 예시<br>① 우리 반은 왜 이 엔딩이 많았을까?<br>② 기계화를 받아들인 친구와 거부한 친구의 이유는?<br>③ 불량을 숨기면 어떤 일이 생길까? 실제 기업의 리콜 사례는?<br>④ 생산성과 환경·안전을 함께 지키려면 어떻게 해야 할까?</div></div></div>`;
  bindCls(m,renderStats); $('#rf').onclick=async()=>{await loadData();renderStats(m);};
  $('#big').onclick=()=>{document.body.classList.toggle('big');};
}
function renderSet(m){
  m.innerHTML=`<h2>⚙️ 설정</h2><div class="card"><p>서버 상태: ${DB.online?'🟢 Firebase에 연결됨':'🧪 연습 모드 (이 브라우저에만 저장)'}</p><p>게임 버전: ${VERSION}</p>
  <p>방 이름 <input id="rn" value="${esc(T.room.name)}"> 반 수 <input id="rcl" type="number" value="${T.room.classes||8}" style="width:70px"> <button class="btn" id="sv">저장</button></p></div>
  <div class="card"><h3>학생 안내 문구 (복사해서 쓰세요)</h3><p>① 주소: <b>${location.href.replace(/teacher\.html.*$/,'')}</b><br>② 방 코드 <b>${T.room.code}</b>, 반, 학번, PIN 4자리를 넣고 「공방으로 출근하기」<br>③ 화면이 이상하면 Ctrl+F5</p></div>`;
  $('#sv').onclick=async()=>{await DB.setRoom(T.room.code,{name:$('#rn').value,classes:+$('#rcl').value||8});toast('저장했어요');main();};
}
function renderPw(m){
  m.innerHTML=`<h2>🔑 교사 비밀번호 바꾸기</h2><div class="card" style="max-width:420px"><label>지금 비밀번호<input id="o" type="password"></label><label>새 비밀번호 (6자 이상)<input id="n" type="password"></label><button class="btn" id="ch">바꾸기</button><div id="er" class="err"></div></div>`;
  $('#ch').onclick=async()=>{const r=await DB.teacherChangePw($('#o').value,$('#n').value);if(r.err)$('#er').textContent=r.err;else toast('바꿨어요!');};
}

(async function(){ await DB.init(); if(DB.isTeacher()) main(); else loginView(); })();
