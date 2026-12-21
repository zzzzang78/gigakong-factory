/* ===== 소리: WebAudio 칩튠 배경 음악 + 효과음 (파일 없이 코드로) ===== */
const AU = {
  ctx:null, master:null, bgmGain:null, on: localStorage.getItem('gkf_sound')!=='off',
  track:null, timer:null, step:0, nextT:0,
  init(){ if(this.ctx) return; try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.master=this.ctx.createGain(); this.master.gain.value=this.on?0.5:0; this.master.connect(this.ctx.destination);
    this.bgmGain=this.ctx.createGain(); this.bgmGain.gain.value=0.22; this.bgmGain.connect(this.master);}catch(e){} },
  toggle(){ this.on=!this.on; localStorage.setItem('gkf_sound',this.on?'on':'off'); this.init(); if(this.master) this.master.gain.value=this.on?0.5:0; if(this.ctx&&this.ctx.state==='suspended') this.ctx.resume(); return this.on; },
  note(freq,t,dur,type='square',vol=0.2,dest){ if(!this.ctx||!freq) return; const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g); g.connect(dest||this.master); o.start(t); o.stop(t+dur+0.02); },
  hz(m){ return m?440*Math.pow(2,(m-69)/12):0; },
  /* 효과음 */
  sfx(name){ if(!this.on) return; this.init(); if(!this.ctx) return; const t=this.ctx.currentTime;
    const S={
      blip:()=>this.note(this.hz(72+Math.floor(Math.random()*5)),t,0.04,'square',0.05),
      click:()=>this.note(880,t,0.05,'square',0.08),
      good:()=>{[72,76,79,84].forEach((m,i)=>this.note(this.hz(m),t+i*0.07,0.12,'square',0.12));},
      bad:()=>{[60,56].forEach((m,i)=>this.note(this.hz(m),t+i*0.12,0.2,'sawtooth',0.1));},
      coin:()=>{this.note(this.hz(88),t,0.06,'square',0.1);this.note(this.hz(93),t+0.06,0.18,'square',0.1);},
      hit:()=>this.note(this.hz(84),t,0.08,'triangle',0.2),
      miss:()=>this.note(this.hz(48),t,0.12,'square',0.1),
      machine:()=>{for(let i=0;i<6;i++)this.note(this.hz(40+(i%2)*2),t+i*0.06,0.06,'sawtooth',0.06);},
      saw:()=>{for(let i=0;i<4;i++)this.note(this.hz(64+(i%2)*3),t+i*0.08,0.07,'sawtooth',0.05);},
      day:()=>{[67,72,76,79,84].forEach((m,i)=>this.note(this.hz(m),t+i*0.09,0.18,'triangle',0.15));},
      phone:()=>{for(let i=0;i<2;i++)for(let k=0;k<6;k++)this.note(i%2?1320:1100,t+i*0.5+k*0.05,0.05,'square',0.04);},
      ending:()=>{[60,64,67,72,76,79,84].forEach((m,i)=>this.note(this.hz(m),t+i*0.12,0.35,'triangle',0.15));}
    }; (S[name]||(()=>{}))(); },
  /* 배경 음악: 8분음표 단위 [멜로디, 베이스] (0 = 쉼) */
  TRACKS:{
    day:{bpm:112,mel:[72,0,76,79,76,0,72,74, 76,0,74,72,69,0,67,0, 69,0,72,76,74,0,72,69, 67,0,69,72,72,0,0,0],bas:[48,0,55,0,53,0,55,0, 48,0,55,0,50,0,55,0, 53,0,57,0,55,0,50,0, 48,0,55,0,48,0,0,0],w:'square'},
    night:{bpm:72,mel:[69,0,72,0,76,0,74,72, 71,0,0,0,67,0,0,0, 69,0,72,0,77,0,76,74, 72,0,0,0,0,0,0,0],bas:[45,0,0,0,52,0,0,0, 43,0,0,0,50,0,0,0, 41,0,0,0,48,0,0,0, 45,0,0,0,40,0,0,0],w:'triangle'},
    festival:{bpm:140,mel:[79,77,76,77,79,0,79,0, 81,79,77,76,74,0,74,0, 76,77,79,81,83,0,84,0, 83,81,79,77,79,0,0,0],bas:[48,55,48,55,53,57,53,57, 50,57,50,57,55,59,55,59, 48,55,48,55,53,57,53,57, 55,59,55,59,48,55,48,0],w:'square'},
    tension:{bpm:96,mel:[69,0,70,0,69,0,65,0, 64,0,65,0,64,0,0,0, 69,0,72,0,71,0,70,0, 69,0,0,0,0,0,0,0],bas:[45,45,0,45,45,0,44,0, 43,43,0,43,43,0,44,0, 45,45,0,45,45,0,44,0, 45,0,0,0,40,0,0,0],w:'square'},
    ending:{bpm:84,mel:[72,0,76,0,79,0,84,0, 83,0,79,0,76,0,79,0, 77,0,81,0,84,0,81,0, 79,0,0,0,0,0,0,0],bas:[48,0,0,0,55,0,0,0, 52,0,0,0,55,0,0,0, 53,0,0,0,57,0,0,0, 55,0,0,0,48,0,0,0],w:'triangle'}
  },
  bgm(name){ this.init(); if(!this.ctx||this.track===name) return; this.track=name; this.step=0; this.nextT=this.ctx.currentTime+0.1;
    clearInterval(this.timer); if(!name) return;
    this.timer=setInterval(()=>{ const T=this.TRACKS[this.track]; if(!T||!this.ctx) return; const dt=60/T.bpm/2;
      while(this.nextT<this.ctx.currentTime+0.25){ const i=this.step%T.mel.length;
        this.note(this.hz(T.mel[i]),this.nextT,dt*0.9,T.w,0.16,this.bgmGain);
        this.note(this.hz(T.bas[i]),this.nextT,dt*1.6,'triangle',0.22,this.bgmGain);
        this.nextT+=dt; this.step++; } },80); }
};
document.addEventListener('pointerdown',()=>{AU.init();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();},{once:false});
