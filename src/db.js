/* ===== 저장소: Firebase(서버) 또는 연습 모드(이 브라우저) ===== */
const ROOT = 'factory_rooms';
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
async function sha(text){
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=0;for(const ch of text)h=(h*31+ch.charCodeAt(0))|0;return 'x'+h;
}
/* 한글 자판으로 친 비밀번호도 영문 자판으로 바꿔 인식 */
const KO = (()=>{const cho='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',jung='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',jong=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
 const key={ㄱ:'r',ㄲ:'R',ㄴ:'s',ㄷ:'e',ㄸ:'E',ㄹ:'f',ㅁ:'a',ㅂ:'q',ㅃ:'Q',ㅅ:'t',ㅆ:'T',ㅇ:'d',ㅈ:'w',ㅉ:'W',ㅊ:'c',ㅋ:'z',ㅌ:'x',ㅍ:'v',ㅎ:'g',
 ㅏ:'k',ㅐ:'o',ㅑ:'i',ㅒ:'O',ㅓ:'j',ㅔ:'p',ㅕ:'u',ㅖ:'P',ㅗ:'h',ㅘ:'hk',ㅙ:'ho',ㅚ:'hl',ㅛ:'y',ㅜ:'n',ㅝ:'nj',ㅞ:'np',ㅟ:'nl',ㅠ:'b',ㅡ:'m',ㅢ:'ml',ㅣ:'l',
 ㄳ:'rt',ㄵ:'sw',ㄶ:'sg',ㄺ:'fr',ㄻ:'fa',ㄼ:'fq',ㄽ:'ft',ㄾ:'fx',ㄿ:'fv',ㅀ:'fg',ㅄ:'qt'};
 return s=>[...s].map(ch=>{const c=ch.charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3){const i=c-0xAC00;return key[cho[(i/588)|0]]+key[jung[((i%588)/28)|0]]+(jong[i%28]?key[jong[i%28]]:'');}return key[ch]||ch;}).join('');})();

const DB = {
  online:false, fb:null, fs:null, auth:null, user:null, local:null,
  async init(){
    const cfg = window.FB_CONFIG;
    if(cfg && cfg.apiKey){
      try{
        await loadScript(SDK+'firebase-app-compat.js'); await loadScript(SDK+'firebase-auth-compat.js'); await loadScript(SDK+'firebase-firestore-compat.js');
        this.fb = firebase.initializeApp(cfg); this.fs = firebase.firestore(); this.auth = firebase.auth();
        try{ this.fs.enablePersistence({synchronizeTabs:true}).catch(()=>{}); }catch(e){}
        await new Promise(r=>{const un=this.auth.onAuthStateChanged(u=>{this.user=u;un();r();});});
        this.online = true; return true;
      }catch(e){ console.warn('Firebase 연결 실패, 연습 모드로', e); }
    }
    this.local = JSON.parse(localStorage.getItem('gkf_local')||'{"rooms":{}}'); this.online=false; return false;
  },
  _saveLocal(){ localStorage.setItem('gkf_local', JSON.stringify(this.local)); },
  isTeacher(){ return this.online ? !!(this.user && this.user.email===window.TEACHER_EMAIL) : sessionStorage.getItem('gkf_t')==='1'; },
  async ensureStudentAuth(){ if(!this.online) return; if(!this.auth.currentUser){ await this.auth.signInAnonymously(); } this.user=this.auth.currentUser; },
  /* 교사 계정 */
  async teacherLogin(pw){
    pw = KO(pw);
    if(!this.online){ const h=await sha('t:'+pw); if(!this.local.tpw) return {err:'아직 교사 계정이 없어요. 「교사 계정 만들기」를 먼저 눌러 주세요.'}; if(this.local.tpw!==h) return {err:'비밀번호가 맞지 않아요.'}; sessionStorage.setItem('gkf_t','1'); return {ok:true}; }
    try{ await this.auth.signInWithEmailAndPassword(window.TEACHER_EMAIL,pw); this.user=this.auth.currentUser; return {ok:true}; }
    catch(e){ return {err: /user-not-found|invalid-credential|wrong-password|INVALID_LOGIN/.test(e.code+e.message)?'비밀번호가 맞지 않거나, 아직 교사 계정을 만들지 않았어요.':'로그인 실패: '+e.code}; }
  },
  async teacherCreate(pw){
    pw = KO(pw); if(pw.length<6) return {err:'비밀번호는 6자 이상으로 정해 주세요.'};
    if(!this.online){ if(this.local.tpw) return {err:'이미 교사 계정이 있어요.'}; this.local.tpw=await sha('t:'+pw); this._saveLocal(); sessionStorage.setItem('gkf_t','1'); return {ok:true}; }
    try{ await this.auth.createUserWithEmailAndPassword(window.TEACHER_EMAIL,pw); this.user=this.auth.currentUser; return {ok:true}; }
    catch(e){ return {err: /already-in-use/.test(e.code)?'이미 교사 계정이 있어요. 로그인해 주세요.':'만들기 실패: '+e.code}; }
  },
  async teacherChangePw(oldPw,newPw){
    newPw=KO(newPw); if(newPw.length<6) return {err:'새 비밀번호는 6자 이상이에요.'};
    if(!this.online){ if(this.local.tpw!==await sha('t:'+KO(oldPw))) return {err:'지금 비밀번호가 맞지 않아요.'}; this.local.tpw=await sha('t:'+newPw); this._saveLocal(); return {ok:true}; }
    try{ const cred=firebase.auth.EmailAuthProvider.credential(window.TEACHER_EMAIL,KO(oldPw)); await this.auth.currentUser.reauthenticateWithCredential(cred); await this.auth.currentUser.updatePassword(newPw); return {ok:true}; }
    catch(e){ return {err:'바꾸지 못했어요: '+e.code}; }
  },
  async teacherLogout(){ if(this.online) await this.auth.signOut(); sessionStorage.removeItem('gkf_t'); },
  /* 방 */
  async getRoom(code){ code=(code||'').toUpperCase();
    if(!this.online) return this.local.rooms[code]? {...this.local.rooms[code].info, code} : null;
    const d=await this.fs.collection(ROOT).doc(code).get(); return d.exists? {...d.data(),code} : null; },
  async listRooms(){ if(!this.online) return Object.entries(this.local.rooms).map(([k,v])=>({...v.info,code:k}));
    const q=await this.fs.collection(ROOT).get(); return q.docs.map(d=>({...d.data(),code:d.id})); },
  async setRoom(code,data){ code=code.toUpperCase();
    if(!this.online){ const r=this.local.rooms[code]||(this.local.rooms[code]={info:{},students:{},board:{}}); Object.assign(r.info,data); this._saveLocal(); return; }
    await this.fs.collection(ROOT).doc(code).set(data,{merge:true}); },
  async deleteRoom(code){ if(!this.online){ delete this.local.rooms[code]; this._saveLocal(); return; }
    for(const sub of ['students','board']){ const q=await this.fs.collection(ROOT).doc(code).collection(sub).get(); for(const d of q.docs) await d.ref.delete(); }
    await this.fs.collection(ROOT).doc(code).delete(); },
  watchRoom(code,cb){ if(!this.online){ const iv=setInterval(()=>{this.local=JSON.parse(localStorage.getItem('gkf_local')||'{"rooms":{}}'); this.getRoom(code).then(cb);},4000); this.getRoom(code).then(cb); return ()=>clearInterval(iv); }
    return this.fs.collection(ROOT).doc(code.toUpperCase()).onSnapshot(d=>cb(d.exists?{...d.data(),code}:null),()=>{}); },
  /* 학생 */
  async getStudent(code,id){ if(!this.online){ const r=this.local.rooms[code]; return r&&r.students[id]||null; }
    const d=await this.fs.collection(ROOT).doc(code).collection('students').doc(id).get(); return d.exists? d.data():null; },
  async saveStudent(code,id,data){ if(!this.online){ const r=this.local.rooms[code]; if(!r) return; r.students[id]=Object.assign(r.students[id]||{},data); this._saveLocal(); return; }
    await this.fs.collection(ROOT).doc(code).collection('students').doc(id).set(data,{merge:true}); },
  async listStudents(code){ if(!this.online){ const r=this.local.rooms[code]; return r? Object.entries(r.students).map(([k,v])=>({...v,id:k})):[]; }
    const q=await this.fs.collection(ROOT).doc(code).collection('students').get(); return q.docs.map(d=>({...d.data(),id:d.id})); },
  async deleteStudent(code,id){ if(!this.online){ const r=this.local.rooms[code]; delete r.students[id]; delete r.board[id]; this._saveLocal(); return; }
    await this.fs.collection(ROOT).doc(code).collection('students').doc(id).delete(); await this.fs.collection(ROOT).doc(code).collection('board').doc(id).delete(); },
  async saveBoard(code,id,data){ if(!this.online){ const r=this.local.rooms[code]; if(!r) return; r.board[id]=data; this._saveLocal(); return; }
    await this.fs.collection(ROOT).doc(code).collection('board').doc(id).set(data); },
  async listBoard(code){ if(!this.online){ const r=this.local.rooms[code]; return r? Object.entries(r.board).map(([k,v])=>({...v,id:k})):[]; }
    const q=await this.fs.collection(ROOT).doc(code).collection('board').get(); return q.docs.map(d=>({...d.data(),id:d.id})); }
};
