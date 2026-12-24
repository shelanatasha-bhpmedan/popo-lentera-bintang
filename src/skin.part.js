// ================= Skin Popo: tiap skin punya satu keahlian. Bisa dibeli pakai koin atau didapat dari roda hadiah.
const SKINS=[{id:'asli',n:'Popo Asli',p:0,sk:'Tanpa skill khusus',c:'#e5632a',col:[0xe5632a,0xb5421a,0x3f2015]},
  {id:'salju',n:'Popo Salju',p:60,sk:'Lompat lebih tinggi',c:'#e9f1ff',col:[0xf2f6ff,0xbfd9f2,0x5a7fa8]},
  {id:'kilat',n:'Popo Kilat',p:80,sk:'Lari lebih cepat',c:'#ffd23c',col:[0xffd23c,0xff9a1f,0x3a2a10]},
  {id:'daun',n:'Popo Daun',p:100,sk:'Menarik koin dari jauh',c:'#6cc24a',col:[0x6cc24a,0x3f8f3a,0x244d22]},
  {id:'malam',n:'Popo Malam',p:120,sk:'Bisa lompat tiga kali',c:'#5b4bc4',col:[0x5b4bc4,0x3a2f8f,0x1c1640]},
  {id:'pelangi',n:'Popo Pelangi',p:150,sk:'Tahan dorongan dan jago seimbang',c:'#ff7ab8',col:[0xff7ab8,0x7ad1ff,0x8a3fa8]}];
const skinM=[[],[],[]];
(()=>{const base=[0xe5632a,0xb5421a,0x3f2015];popo.g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color||m.material===olMat)return;const k=base.indexOf(m.material.color.getHex());if(k<0)return;m.material=m.material.clone();if(!lite&&TX.nrm&&m.material.isMeshPhongMaterial){m.material.normalMap=TX.nrm;m.material.normalScale=new THREE.Vector2(.55,.55);m.material.shininess=6;}skinM[k].push(m.material);});})();
function skinOwn(){if(!save.skins)save.skins=['asli'];if(save.skins.indexOf('asli')<0)save.skins.unshift('asli');return save.skins;}
function applySkin(){skinOwn();const s=SKINS.find(q=>q.id===save.skin)||SKINS[0];for(let k=0;k<3;k++)for(const m of skinM[k])m.color.setHex(s.col[k]);
  skJ=s.id==='salju'?1.2:1;skR=s.id==='kilat'?1.22:1;skN=s.id==='malam'?3:2;skM=s.id==='daun'?3.2:1;skB=s.id==='pelangi';}
function renderSkins(){const own=skinOwn();$('skinCoins').textContent='Koinmu: '+save.coins;let h='';for(const s of SKINS){const o=own.indexOf(s.id)>=0,on=(save.skin||'asli')===s.id;
    h+='<button class="it'+(o?' own':'')+(on?' on':'')+'" data-id="'+s.id+'"><i style="background:'+s.c+'">'+({asli:'\u2B50',salju:'\u2744\uFE0F',kilat:'\u26A1',daun:'\u{1F343}',malam:'\u{1F319}',pelangi:'\u{1F308}'}[s.id]||'\u{1F43E}')+'</i><span>'+s.n+'<small>Skill: '+s.sk+'</small><small><b>'+(on?'Sedang dipakai':o?'Punya. Ketuk buat pakai':'Beli '+s.p+' koin')+'</b></small></span></button>';}$('skinGrid').innerHTML=h;}
function skinClick(id){const s=SKINS.find(q=>q.id===id);if(!s)return;const own=skinOwn();
  if(own.indexOf(id)<0){if(save.coins<s.p){toast('Koinmu belum cukup. Kurang '+(s.p-save.coins)+' koin.',2.6);sfx.hurt();return;}save.coins-=s.p;own.push(id);sfx.star();toast('Skin baru: '+s.n+'! Skill: '+s.sk+'.',3.5);}else sfx.tap();
  save.skin=id;persist();applySkin();renderSkins();hud();stkCheck();}
function openSkins(){if(state!=='play'&&state!=='pause')return;state='skins';renderSkins();show('skins');}
// ---------- Roda hadiah: gratis, hanya dari lolos tantangan, selalu dapat sesuatu. Semua skin juga bisa dibeli pakai koin.
const SPIN={on:true,a:0,t:0,dur:0,from:0,to:0,st:0,res:null,ctx:null,q:0,kick:0,cf:[],T:0,N:12,
  // hadiah kecil paling sering, hadiah besar jarang. Spin tidak bisa dibeli.
  sl:[['1',1,'#ffd84a',11],['5',5,'#7ad1ff',9],['2',2,'#ff9ecb',10],['20',20,'#ff8a3a',6],['3',3,'#8fe08a',9],['1',1,'#c9a6ff',11],['10',10,'#4aa3ff',10],['2',2,'#ffd84a',10],['50',50,'#e2382f',3],['3',3,'#7ad1ff',9],['5',5,'#ff9ecb',7],['Skin',0,'#fff3cf',5]]};
function spinLeft(){const own=skinOwn();return SKINS.filter(s=>own.indexOf(s.id)<0);}
function spinOpen(){if(!SPIN.on||state!=='play')return;state='spin';SPIN.st=0;SPIN.res=null;SPIN.cf=[];for(const q in keys)keys[q]=false;$('spinRes').textContent='Bonus Spin Wheel! Isinya bisa kecil, bisa besar.';$('spinGo').style.display='';$('spinOk').style.display='none';show('spin');const c=$('spinC');SPIN.ctx=c&&c.getContext?c.getContext('2d'):null;spinDraw();}
function spinPick(){let r=Math.random()*100;for(let i=0;i<SPIN.N;i++){r-=SPIN.sl[i][3];if(r<0)return i;}return 0;}
function spinGo(){if(SPIN.st!==0)return;const k=spinPick(),W=6.2832/SPIN.N;SPIN.res=k;SPIN.st=1;SPIN.t=0;SPIN.dur=3.6;SPIN.from=SPIN.a%6.2832;
  SPIN.to=6.2832*5+(6.2832-(k+.5)*W)+(Math.random()-.5)*W*.7;$('spinGo').style.display='none';$('spinRes').textContent='Berputar…';sfx.check();}
function spinDone(){const k=SPIN.res,s=SPIN.sl[k];let txt,big=false;if(k===SPIN.N-1){big=true;const left=spinLeft();if(left.length){const g=left[Math.floor(Math.random()*left.length)];skinOwn().push(g.id);txt='Wow, skin baru: '+g.n+'! Skill: '+g.sk+'. Pakai lewat tombol baju.';}else{save.coins+=40;txt='Semua skin sudah kamu punya. Dapat 40 koin!';}}
  else{save.coins+=s[1];big=s[1]>=20;txt=s[1]>=20?'Mantap! Kamu dapat '+s[1]+' koin!':s[1]>=5?'Lumayan, dapat '+s[1]+' koin.':'Dapat '+s[1]+' koin. Kecil, tapi tetap nambah!';}
  persist();if(big){sfx.win();for(let i=0;i<70;i++)SPIN.cf.push({x:130+(Math.random()-.5)*60,y:120,vx:(Math.random()-.5)*260,vy:-120-Math.random()*220,c:['#ffd84a','#ff7ab8','#7ad1ff','#5cc46a','#ff8a3a'][i%5],r:2+Math.random()*3,l:1.6+Math.random()});}else sfx.star();
  $('spinRes').textContent=txt;$('spinOk').style.display='';SPIN.st=2;hud();stkCheck();}
function spinFrame(dt){SPIN.T+=dt;if(SPIN.kick>0)SPIN.kick=Math.max(0,SPIN.kick-dt*6);if(SPIN.st===1){SPIN.t+=dt;const u=Math.min(1,SPIN.t/SPIN.dur),e=1-Math.pow(1-u,4);SPIN.a=SPIN.from+(SPIN.to-SPIN.from)*e;const tick=Math.floor(SPIN.a/(6.2832/SPIN.N));if(tick!==SPIN.q){SPIN.q=tick;SPIN.kick=1;tone(700+((tick%3)*120),.03,'square',.04);}if(u>=1)spinDone();}
  for(const c of SPIN.cf){c.vy+=420*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.l-=dt;}if(SPIN.cf.length)SPIN.cf=SPIN.cf.filter(c=>c.l>0&&c.y<270);spinDraw();}
function spinDraw(){const x=SPIN.ctx;if(!x||!x.beginPath)return;const R=104,cx=130,cy=134,N=SPIN.N,W=6.2832/N;x.clearRect(0,0,260,260);const all=!spinLeft().length;
  // bingkai emas dengan lampu
  x.beginPath();x.arc(cx,cy,R+16,0,6.2832);const g0=x.createRadialGradient?x.createRadialGradient(cx,cy,R,cx,cy,R+16):null;if(g0){g0.addColorStop(0,'#b8791a');g0.addColorStop(.5,'#ffd84a');g0.addColorStop(1,'#c98a1f');}x.fillStyle=g0||'#ffd84a';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.stroke();
  for(let i=0;i<16;i++){const a=i*6.2832/16,on=(Math.floor(SPIN.T*(SPIN.st===1?8:2.5))+i)%2===0;x.beginPath();x.arc(cx+Math.cos(a)*(R+8),cy+Math.sin(a)*(R+8),3.6,0,6.2832);x.fillStyle=on?'#fffbe0':'#e09a2a';x.fill();}
  for(let i=0;i<N;i++){const a0=SPIN.a+i*W-1.5708,a1=a0+W,s=SPIN.sl[i],sk=i===N-1&&!all;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,a0,a1);x.closePath();x.fillStyle=s[2];x.fill();x.lineWidth=2;x.strokeStyle='rgba(255,255,255,.9)';x.stroke();
    x.save();x.translate(cx,cy);x.rotate((a0+a1)/2);x.textAlign='center';x.textBaseline='middle';
    if(sk){x.font='800 13px "Baloo 2",Fredoka,sans-serif';x.fillStyle='#b0257a';x.fillText('SKIN',R-30,0);}
    else{const v=i===N-1?40:s[1];x.beginPath();x.arc(R-40,0,v>=20?9:7,0,6.2832);x.fillStyle='#ffc21a';x.fill();x.lineWidth=1.5;x.strokeStyle='#8a5a00';x.stroke();x.font='800 '+(v>=20?19:16)+'px "Baloo 2",Fredoka,sans-serif';x.fillStyle=i===8?'#fff':'#2a1b4a';x.fillText(''+v,R-20,1);}
    x.restore();}
  x.beginPath();x.arc(cx,cy,R,0,6.2832);x.lineWidth=4;x.strokeStyle='#2a1b4a';x.stroke();
  // poros bintang
  x.beginPath();x.arc(cx,cy,20,0,6.2832);x.fillStyle='#fff';x.fill();x.lineWidth=3;x.stroke();x.beginPath();for(let i=0;i<10;i++){const a=i*.62832-1.5708+SPIN.a*.5,r=i%2?6:14;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.closePath();x.fillStyle='#ffd84a';x.fill();x.lineWidth=2;x.stroke();
  // penunjuk yang bergoyang tiap lewat sekat
  x.save();x.translate(cx,cy-R-14);x.rotate(-SPIN.kick*.45);x.beginPath();x.moveTo(-13,-10);x.lineTo(13,-10);x.lineTo(0,24);x.closePath();x.fillStyle='#e2382f';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.stroke();x.beginPath();x.arc(0,-6,4,0,6.2832);x.fillStyle='#fff';x.fill();x.restore();
  for(const c of SPIN.cf){x.fillStyle=c.c;x.fillRect(c.x,c.y,c.r*2,c.r*1.4);}}
(()=>{const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};on('spinGo',()=>spinGo());on('spinOk',()=>{sfx.tap();state='play';show(null);hud();});on('btnSkins',()=>{sfx.tap();openSkins();});on('btnSkinsX',()=>{sfx.tap();state='play';show(null);hud();});
  const g=$('skinGrid');if(g&&g.addEventListener)g.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('.it'):null;if(b)skinClick(b.dataset.id);});applySkin();})();
