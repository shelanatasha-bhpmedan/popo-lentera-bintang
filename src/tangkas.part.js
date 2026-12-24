// ================= Arena Tangkas: tiga game refleks singkat di layar sendiri. Sentuhan dulu: sasaran besar, cukup satu ketukan.
// Logika (tkStart, tkStep, tkTap) terpisah dari gambar supaya bisa diuji lewat skrip.
const TK={k:null,t:0,score:0,miss:0,over:true,df:1,f:1,raf:0,last:0,flash:0,msg:''};
const TKG={bintang:{e:'\u2B50',n:'Tepuk Bintang',h:'Ketuk bintang, jangan awannya'},pas:{e:'\u{1F3AF}',n:'Pas di Tengah',h:'Ketuk saat jarum di bagian hijau'},hindar:{e:'\u{1F965}',n:'Hindar Kelapa',h:'Ketuk kiri atau kanan, ambil bintang'}};
function tkSave(){if(!save.tk)save.tk={b:{},p:{}};return save.tk;}
function tkBest(k){return tkSave().b[k+srDf()]||0;}
function tkStart(k){TK.k=k;TK.t=0;TK.score=0;TK.miss=0;TK.over=false;TK.df=srDf();TK.f=[.75,1,1.3][TK.df];TK.flash=0;TK.msg='';
  if(k==='bintang'){TK.cells=[0,0,0,0,0,0].map(()=>({kind:0,t:0}));TK.sp=.6;}
  else if(k==='pas'){TK.p=0;TK.dir=1;TK.zc=.6;TK.idle=0;}
  else{TK.lane=1;TK.obj=[];TK.sp=.5;}}
function tkMiss(){TK.miss++;TK.flash=.25;try{tone(190,.12,'triangle',.07);}catch(e){}if(TK.df>0&&TK.miss>=3)tkEnd();}
function tkHit(){TK.score++;try{tone(660+Math.min(20,TK.score)*18,.07,'sine',.07);}catch(e){}}
function tkZw(){return Math.max(.05,.14-TK.score*.005)/Math.sqrt(TK.f);}
function tkStep(dt){if(TK.over)return;TK.t+=dt;if(TK.flash>0)TK.flash-=dt;const f=TK.f,k=TK.k;
  if(TK.df===0&&TK.t>=40){tkEnd();return;}
  if(k==='bintang'){for(const c of TK.cells){if(!c.kind)continue;c.t-=dt;if(c.t<=0){const was=c.kind;c.kind=0;if(was===1&&TK.df>0){tkMiss();if(TK.over)return;}}}
    TK.sp-=dt;if(TK.sp<=0){TK.sp=Math.max(.24,.95-TK.score*.012)/f;const free=TK.cells.filter(c=>!c.kind);if(free.length){const c=free[Math.floor(Math.random()*free.length)];c.kind=Math.random()<(TK.df?.22:.12)?2:1;c.t=c.t0=Math.max(.36,1.25-TK.score*.013)/f;}}}
  else if(k==='pas'){const v=Math.min(2.2,(.5+TK.score*.03)*f);TK.p+=TK.dir*v*dt;if(TK.p>1){TK.p=2-TK.p;TK.dir=-1;}else if(TK.p<0){TK.p=-TK.p;TK.dir=1;}TK.idle+=dt;if(TK.df>0&&TK.idle>6){TK.idle=0;tkMiss();}}
  else{const vy=Math.min(1.6,(.46+TK.t*.012)*f);for(const o of TK.obj){o.y+=vy*dt;if(!o.done&&o.y>=.84&&o.y<=.98&&o.lane===TK.lane){o.done=1;if(o.kind===1)tkHit();else{tkMiss();if(TK.over)return;}}}
    TK.obj=TK.obj.filter(o=>o.y<1.1&&!o.done);TK.sp-=dt;if(TK.sp<=0){TK.sp=Math.max(.4,.9-TK.t*.008)/f;TK.obj.push({lane:Math.floor(Math.random()*3),y:-.05,kind:Math.random()<.52?2:1});}}}
function tkTap(x,y){if(TK.over)return;const k=TK.k;
  if(k==='bintang'){const i=Math.min(2,Math.max(0,Math.floor(x*3)))+(y>.5?3:0),c=TK.cells[i];if(c.kind===1){c.kind=0;tkHit();}else if(c.kind===2){c.kind=0;tkMiss();}}
  else if(k==='pas'){TK.idle=0;if(Math.abs(TK.p-TK.zc)<=tkZw()){tkHit();let z;do{z=.12+Math.random()*.76;}while(Math.abs(z-TK.zc)<.2);TK.zc=z;}else tkMiss();}
  else{TK.lane=Math.max(0,Math.min(2,TK.lane+(x<.5?-1:1)));}}
function tkEnd(){if(TK.over)return;TK.over=true;const s=tkSave(),key=TK.k+TK.df,old=s.b[key]||0,rec=TK.score>old,coin=Math.min(8,Math.floor(TK.score/4));if(rec)s.b[key]=TK.score;s.p[TK.k]=1;save.coins+=coin;persist();
  TK.msg='Skor '+TK.score+(rec&&TK.score>0?'. Rekor baru!':'. Rekor: '+Math.max(old,TK.score))+(coin?' +'+coin+' koin':'');try{rec&&TK.score>0?sfx.win():sfx.check();stkCheck();}catch(e){}tkUi();}
// ---- tampilan
function tkUi(){try{const play=!!TK.k&&!TK.over,end=!!TK.k&&TK.over;$('tkMenu').style.display=play||end?'none':'';$('tkC').style.display=play||end?'':'none';$('tkAgain').style.display=end?'':'none';$('tkBack').style.display=play||end?'':'none';
  $('tkMsg').textContent=end?TK.msg:play?TKG[TK.k].h:'Pilih game. Makin lama makin cepat. Tingkat: '+DFN[srDf()];
  if(!play&&!end){let h='';for(const k in TKG)h+='<button class="mapB" data-k="'+k+'"><span>'+TKG[k].e+'</span><b>'+TKG[k].n+'</b><i>'+TKG[k].h+' \u00b7 Rekor '+tkBest(k)+'</i></button>';$('tkMenu').innerHTML=h;}}catch(e){}}
function tkOpen(){if(state!=='play')return;if(kid.ride==='swing')kidOff(true);state='tangkas';for(const q in keys)keys[q]=false;TK.k=null;TK.over=true;tkUi();show('tangkas');}
function tkClose(){TK.over=true;TK.k=null;state='play';show(null);hud();}
function tkPlay(k){tkStart(k);tkUi();TK.last=0;try{cancelAnimationFrame(TK.raf);TK.raf=requestAnimationFrame(tkFrame);}catch(e){}}
function tkFrame(now){if(state!=='tangkas'||!TK.k)return;const dt=TK.last?Math.min(.05,(now-TK.last)/1000):0;TK.last=now;tkStep(dt);tkDraw();if(!TK.over)TK.raf=requestAnimationFrame(tkFrame);}
function tkDraw(){let c;try{c=$('tkC').getContext('2d');}catch(e){return;}if(!c)return;const W=520,H=236,k=TK.k;c.clearRect(0,0,W,H);c.fillStyle=TK.flash>0?'#ffd9d9':'#e9f6ff';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';
  if(k==='bintang'){for(let i=0;i<6;i++){const x=(i%3)*(W/3),y=i<3?0:H/2,cl=TK.cells[i];c.fillStyle='#cfe8c8';c.beginPath();c.ellipse(x+W/6,y+H/4+26,62,20,0,0,6.283);c.fill();if(cl.kind){const up=Math.min(1,(cl.t0-cl.t)*8,cl.t*8);c.font='56px sans-serif';c.fillText(cl.kind===1?'\u2B50':'\u2601\uFE0F',x+W/6,y+H/4+18-up*22);}}}
  else if(k==='pas'){const x0=40,x1=W-40,y=H/2,zw=tkZw();c.fillStyle='#cfd6e6';c.fillRect(x0,y-18,x1-x0,36);c.fillStyle='#5cc46a';c.fillRect(x0+(TK.zc-zw)*(x1-x0),y-18,2*zw*(x1-x0),36);c.fillStyle='#2a1b4a';c.fillRect(x0+TK.p*(x1-x0)-4,y-34,8,68);c.font='34px sans-serif';c.fillText('\u{1F3AF}',x0+TK.zc*(x1-x0),y-52);c.font='bold 16px sans-serif';c.fillText('Ketuk di mana saja',W/2,H-28);}
  else{for(let l=0;l<3;l++){c.fillStyle=l%2?'#dff0ff':'#d3e9fb';c.fillRect(l*W/3,0,W/3,H);}c.font='40px sans-serif';for(const o of TK.obj)c.fillText(o.kind===1?'\u2B50':'\u{1F965}',o.lane*W/3+W/6,o.y*H);c.fillStyle='#e5632a';c.beginPath();c.arc(TK.lane*W/3+W/6,H*.9,20,0,6.283);c.fill();c.beginPath();c.arc(TK.lane*W/3+W/6-14,H*.9-16,8,0,6.283);c.arc(TK.lane*W/3+W/6+14,H*.9-16,8,0,6.283);c.fill();c.fillStyle='#2a1b4a';c.font='bold 22px sans-serif';c.fillText('\u25C0',26,H*.9);c.fillText('\u25B6',W-26,H*.9);}
  c.fillStyle='#2a1b4a';c.font='bold 18px sans-serif';c.textAlign='left';c.fillText('Skor '+TK.score,12,16);c.textAlign='right';c.fillText(TK.df>0?'\u2764\uFE0F'.repeat(Math.max(0,3-TK.miss)):'Sisa '+Math.max(0,Math.ceil(40-TK.t))+' dtk',W-12,16);}
try{STK.push({id:'tk3',e:'\u26A1',n:'Coba Semua',h:'Mainkan ketiga game Arena Tangkas',p:()=>[Object.keys((save.tk||{}).p||{}).length,3]},{id:'tk20',e:'\u{1F3C5}',n:'Tangan Kilat',h:'Raih skor 20 di Arena Tangkas',p:()=>{let m=0;const b=(save.tk||{}).b||{};for(const k in b)m=Math.max(m,b[k]);return[Math.min(20,m),20];}});}catch(e){}
