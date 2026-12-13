// ================= Skin Popo: tiap skin punya satu keahlian. Bisa dibeli pakai koin atau didapat dari roda hadiah.
const SKINS=[{id:'asli',n:'Popo Asli',p:0,sk:'Tanpa skill khusus',c:'#e5632a',col:[0xe5632a,0xb5421a,0x3f2015]},
  {id:'salju',n:'Popo Salju',p:60,sk:'Lompat lebih tinggi',c:'#e9f1ff',col:[0xf2f6ff,0xbfd9f2,0x5a7fa8]},
  {id:'kilat',n:'Popo Kilat',p:80,sk:'Lari lebih cepat',c:'#ffd23c',col:[0xffd23c,0xff9a1f,0x3a2a10]},
  {id:'daun',n:'Popo Daun',p:100,sk:'Menarik koin dari jauh',c:'#6cc24a',col:[0x6cc24a,0x3f8f3a,0x244d22]},
  {id:'malam',n:'Popo Malam',p:120,sk:'Bisa lompat tiga kali',c:'#5b4bc4',col:[0x5b4bc4,0x3a2f8f,0x1c1640]},
  {id:'pelangi',n:'Popo Pelangi',p:150,sk:'Tahan dorongan dan jago seimbang',c:'#ff7ab8',col:[0xff7ab8,0x7ad1ff,0x8a3fa8]}];
const skinM=[[],[],[]];
(()=>{const base=[0xe5632a,0xb5421a,0x3f2015];popo.g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color||m.material===olMat)return;const k=base.indexOf(m.material.color.getHex());if(k<0)return;m.material=m.material.clone();if(!touchUI&&TX.nrm&&m.material.isMeshPhongMaterial){m.material.normalMap=TX.nrm;m.material.normalScale=new THREE.Vector2(.55,.55);m.material.shininess=6;}skinM[k].push(m.material);});})();
function skinOwn(){if(!save.skins)save.skins=['asli'];if(save.skins.indexOf('asli')<0)save.skins.unshift('asli');return save.skins;}
function applySkin(){skinOwn();const s=SKINS.find(q=>q.id===save.skin)||SKINS[0];for(let k=0;k<3;k++)for(const m of skinM[k])m.color.setHex(s.col[k]);
  skJ=s.id==='salju'?1.2:1;skR=s.id==='kilat'?1.22:1;skN=s.id==='malam'?3:2;skM=s.id==='daun'?3.2:1;skB=s.id==='pelangi';}
function renderSkins(){const own=skinOwn();$('skinCoins').textContent='Koinmu: '+save.coins;let h='';for(const s of SKINS){const o=own.indexOf(s.id)>=0,on=(save.skin||'asli')===s.id;
    h+='<button class="it'+(o?' own':'')+(on?' on':'')+'" data-id="'+s.id+'"><i style="background:'+s.c+'"></i><span>'+s.n+'<small>Skill: '+s.sk+'</small><small><b>'+(on?'Sedang dipakai':o?'Punya. Ketuk buat pakai':'Beli '+s.p+' koin')+'</b></small></span></button>';}$('skinGrid').innerHTML=h;}
function skinClick(id){const s=SKINS.find(q=>q.id===id);if(!s)return;const own=skinOwn();
  if(own.indexOf(id)<0){if(save.coins<s.p){toast('Koinmu belum cukup. Kurang '+(s.p-save.coins)+' koin.',2.6);sfx.hurt();return;}save.coins-=s.p;own.push(id);sfx.star();toast('Skin baru: '+s.n+'! Skill: '+s.sk+'.',3.5);}else sfx.tap();
  save.skin=id;persist();applySkin();renderSkins();hud();stkCheck();}
function openSkins(){if(state!=='play'&&state!=='pause')return;state='skins';renderSkins();show('skins');}
// ---------- Roda hadiah: gratis, hanya dari lolos tantangan, selalu dapat sesuatu. Semua skin juga bisa dibeli pakai koin.
const SPIN={on:true,a:0,t:0,dur:0,from:0,to:0,st:0,res:null,ctx:null,q:0,
  sl:[['10 koin',10,'#ffd84a'],['Skin',0,'#ff7ab8'],['5 koin',5,'#7ad1ff'],['20 koin',20,'#ff8a3a'],['5 koin',5,'#5cc46a'],['15 koin',15,'#b07ae0'],['10 koin',10,'#4aa3ff'],['30 koin',30,'#e2382f']]};
function spinLeft(){const own=skinOwn();return SKINS.filter(s=>own.indexOf(s.id)<0);}
function spinOpen(){if(!SPIN.on||state!=='play')return;state='spin';SPIN.st=0;SPIN.res=null;for(const q in keys)keys[q]=false;$('spinRes').textContent='Kamu lolos tantangan! Saatnya Spin Wheel.';$('spinGo').style.display='';$('spinOk').style.display='none';show('spin');const c=$('spinC');SPIN.ctx=c&&c.getContext?c.getContext('2d'):null;spinDraw();}
function spinGo(){if(SPIN.st!==0)return;const r=Math.random(),k=r<.10?1:r<.25?2:r<.40?4:r<.55?0:r<.70?6:r<.85?5:r<.95?3:7;SPIN.res=k;SPIN.st=1;SPIN.t=0;SPIN.dur=2.8;SPIN.from=SPIN.a%6.2832;
  SPIN.to=6.2832*4+(6.2832-(k+.5)*6.2832/8)+(Math.random()-.5)*.4;$('spinGo').style.display='none';$('spinRes').textContent='Berputar…';sfx.check();}
function spinDone(){const k=SPIN.res,s=SPIN.sl[k];let txt;if(k===1){const left=spinLeft();if(left.length){const g=left[Math.floor(Math.random()*left.length)];skinOwn().push(g.id);txt='Skin baru: '+g.n+'! Skill: '+g.sk+'. Pakai lewat tombol baju.';}else{save.coins+=40;txt='Semua skin sudah kamu punya. Dapat 40 koin!';}}else{save.coins+=s[1];txt='Kamu dapat '+s[1]+' koin!';}
  persist();sfx.win();$('spinRes').textContent=txt;$('spinOk').style.display='';SPIN.st=2;hud();stkCheck();}
function spinFrame(dt){if(SPIN.st===1){SPIN.t+=dt;const u=Math.min(1,SPIN.t/SPIN.dur),e=1-Math.pow(1-u,3);SPIN.a=SPIN.from+(SPIN.to-SPIN.from)*e;const tick=Math.floor(SPIN.a/(6.2832/8));if(tick!==SPIN.q){SPIN.q=tick;tone(900,.03,'square',.04);}if(u>=1)spinDone();}spinDraw();}
function spinDraw(){const x=SPIN.ctx;if(!x||!x.beginPath)return;const R=120,cx=130,cy=130;x.clearRect(0,0,260,260);const all=!spinLeft().length;
  for(let i=0;i<8;i++){const a0=SPIN.a+i*6.2832/8-1.5708,a1=a0+6.2832/8;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,a0,a1);x.closePath();x.fillStyle=SPIN.sl[i][2];x.fill();x.lineWidth=3;x.strokeStyle='#fff';x.stroke();
    x.save();x.translate(cx,cy);x.rotate((a0+a1)/2);x.fillStyle='#2a1b4a';x.font='800 15px "Baloo 2",Fredoka,sans-serif';x.textAlign='right';x.textBaseline='middle';x.fillText(i===1&&all?'40 koin':SPIN.sl[i][0],R-10,0);x.restore();}
  x.beginPath();x.arc(cx,cy,R,0,6.2832);x.lineWidth=6;x.strokeStyle='#2a1b4a';x.stroke();x.beginPath();x.arc(cx,cy,16,0,6.2832);x.fillStyle='#fff';x.fill();x.stroke();
  x.beginPath();x.moveTo(cx-13,2);x.lineTo(cx+13,2);x.lineTo(cx,30);x.closePath();x.fillStyle='#e2382f';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.stroke();}
(()=>{const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};on('spinGo',()=>spinGo());on('spinOk',()=>{sfx.tap();state='play';show(null);hud();});on('btnSkins',()=>{sfx.tap();openSkins();});on('btnSkinsX',()=>{sfx.tap();state='play';show(null);hud();});
  const g=$('skinGrid');if(g&&g.addEventListener)g.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('.it'):null;if(b)skinClick(b.dataset.id);});applySkin();})();
