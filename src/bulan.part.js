// ================= Roket dan Bulan: Popo terbang ke Bulan, mengusir alien usil dengan gelembung, dan berkeliling planet.
// Semua tokoh rekaan dan lucu. Tidak ada yang terluka: alien yang kena gelembung meletup jadi bintang lalu kabur sambil tertawa.
// Gambar planet, Bulan, dan Bumi berasal dari NASA (bebas hak cipta), dimuat saat roket dipakai supaya awal game tetap ringan.
const S7={x:0,z:-900},BY=60;
const onBul=()=>P.z<-700;
const PLN={bulan:{n:'Bulan',e:'\u{1F319}',need:8},bumi:{n:'Bumi',e:'\u{1F30D}',need:5,f:'Bumi rumah kita. Dari jauh warnanya biru karena lautnya luas sekali.'},
  venus:{n:'Venus',e:'\u{1F7E0}',need:7,f:'Venus planet paling panas. Awannya tebal sekali sampai permukaannya tertutup.'},
  mars:{n:'Mars',e:'\u{1F534}',need:8,f:'Mars dijuluki planet merah, karena tanahnya penuh karat besi.'},
  jupiter:{n:'Jupiter',e:'\u{1F7E4}',need:9,f:'Jupiter planet terbesar. Bintik merahnya adalah badai raksasa.'},
  saturnus:{n:'Saturnus',e:'\u{1FA90}',need:9,f:'Saturnus punya cincin indah dari es dan batu.'},
  neptunus:{n:'Neptunus',e:'\u{1F535}',need:10,f:'Neptunus planet terjauh dari Matahari. Anginnya kencang sekali.'},
  pluto:{n:'Pluto',e:'\u26AA',need:10,f:'Pluto planet kerdil yang mungil dan sangat dingin.'}};
const PLIST=['venus','mars','jupiter','saturnus','neptunus','pluto'];
function bulSave(){const b=save.bul||(save.bul={});b.rk=b.rk||[];b.eg=b.eg||[];b.pl=b.pl||{};b.w=b.w||0;b.o=b.o||{g:1,s:1,m:0};return b;}
function buzz(p){try{if(bulSave().o.g&&typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(p);}catch(e){}}

// ---------- alien rekaan: bulat, bermata besar, berantena
function mkAlien(c,saucer){const g=new THREE.Group(),b=part(SPH,c,0,.55,0,.5,.55,.5,g);
  for(const s of[-1,1]){part(SPH,0xffffff,s*.2,.72,.4,.17,.2,.1,g);part(SPH,0x1b1030,s*.2,.72,.48,.08,.1,.05,g);part(CYL,c,s*.18,1.2,0,.03,.3,.03,g);part(SPH,0xffe27a,s*.18,1.38,0,.09,.09,.09,g);}
  part(SPH,0x1b1030,0,.42,.47,.13,.05,.04,g);
  if(saucer){part(SPH,0xc9d2e6,0,.12,0,1.05,.2,1.05,g);part(SPH,0x8fe3ff,0,.02,0,.5,.12,.5,g);}
  g.traverse(m=>{m.castShadow=false;});g.userData.nolod=1;return g;}

// ---------- gambar planet (dimuat belakangan)
const PTEX={};
function plTex(n){if(PTEX[n]!==undefined)return PTEX[n];let t=null;try{t=new THREE.TextureLoader().load('planet/'+n+'.jpg');}catch(e){t=null;}return PTEX[n]=t;}

// ================= terbang dengan roket (pandangan dari dalam kokpit)
const RK={on:false,scene:null,cam:null,t:0,ph:0,dest:'bulan',from:'bumi',al:[],pop:0,need:8,lx:0,ly:0,tx:0,ty:0,gx:0,gy:0,g0:null,sh:0,cd:0,spT:0,goo:0,planet:null,ring:null,stars:null,streak:null,bub:[],drag:null,mouse:false,done:null,side:null};
const RMX=.62,RMY=.36,GY={o:null};
function rkInit(){if(RK.scene)return;const s=RK.scene=new THREE.Scene();s.background=new THREE.Color(0x03030c);
  RK.cam=new THREE.PerspectiveCamera(70,(window.innerWidth||800)/(window.innerHeight||600),.5,3000);
  s.add(new THREE.AmbientLight(0x5a6080,.75));const d=new THREE.DirectionalLight(0xffffff,1.05);d.position.set(-60,50,80);s.add(d);
  const mk=(n,R,size,col)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=rand(0,6.283),y=rand(-1,1),q=Math.sqrt(1-y*y);a[i*3]=Math.cos(t)*q*R;a[i*3+1]=y*R;a[i*3+2]=Math.sin(t)*q*R;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));return new THREE.Points(g,new THREE.PointsMaterial({color:col,size,sizeAttenuation:false,fog:false}));};
  s.add(RK.stars=mk(700,1500,1.6,0xffffff));s.add(mk(160,1500,2.6,0xbfd8ff));s.add(mk(70,1500,3.2,0xffe6b0));
  {const n=220,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rand(-90,90);a[i*3+1]=rand(-55,55);a[i*3+2]=rand(-320,10);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));s.add(RK.streak=new THREE.Points(g,new THREE.PointsMaterial({color:0xcfe4ff,size:2.2,sizeAttenuation:false,transparent:true,opacity:.8})));}
  for(let i=0;i<5;i++){const b=part(SPH,new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:.75}),0,0,0,.5,.5,.5);b.visible=false;s.add(b);RK.bub.push({m:b,t:0,a:null});}
  RK.fx=[];for(let i=0;i<40;i++){const m=part(SPH,new THREE.MeshBasicMaterial({color:0xffe27a}),0,0,0,.3,.3,.3);m.visible=false;s.add(m);RK.fx.push({m,vx:0,vy:0,vz:0,l:0});}}
function rkPlanet(n){const s=RK.scene;if(RK.planet){s.remove(RK.planet);RK.planet=null;}if(RK.side){s.remove(RK.side);RK.side=null;}
  const t=plTex(n);let m;
  if(n==='bulan'){m=new THREE.Mesh(new THREE.CircleGeometry(30,56),new THREE.MeshBasicMaterial(t?{map:t,fog:false}:{color:0xc9c9cf,fog:false}));}
  else{m=new THREE.Mesh(new THREE.SphereGeometry(30,44,30),new THREE.MeshLambertMaterial(t?{map:t}:{color:0xb9a27a}));m.rotation.z=.2;
    if(n==='saturnus'){const r=new THREE.Mesh(new THREE.RingGeometry(38,64,72),new THREE.MeshBasicMaterial({color:0xdcc9a0,transparent:true,opacity:.72,side:THREE.DoubleSide}));r.rotation.x=1.32;m.add(r);const r2=new THREE.Mesh(new THREE.RingGeometry(46,49,72),new THREE.MeshBasicMaterial({color:0x7a6a4a,transparent:true,opacity:.5,side:THREE.DoubleSide}));r2.rotation.x=1.32;m.add(r2);}}
  s.add(m);RK.planet=m;
  // yang ditinggalkan tampak mengecil di samping
  const f=RK.from,ft=plTex(f==='bulan'?'bulan':f==='bumi'?'bumi':f);let sd;
  if(f==='bulan')sd=new THREE.Mesh(new THREE.CircleGeometry(16,40),new THREE.MeshBasicMaterial(ft?{map:ft}:{color:0xc9c9cf}));else sd=new THREE.Mesh(new THREE.SphereGeometry(16,32,22),new THREE.MeshLambertMaterial(ft?{map:ft}:{color:0x3a7ad0}));
  sd.position.set(-58,-26,-120);s.add(sd);RK.side=sd;}
function rkUi(){const R=RK,p=PLN[R.dest];$('rkDest').textContent=p.e+' '+p.n;$('rkCnt').textContent='\u{1F47E} '+Math.min(R.pop,R.need)+'/'+R.need;
  const k=R.ph===0?0:R.ph===1?Math.min(1,R.pop/R.need)*.8:R.ph===2?.8+.2*Math.min(1,R.pt/3.6):1;$('rkFill').style.width=(k*100).toFixed(0)+'%';$('rkShip').style.left=(k*100).toFixed(0)+'%';
  const o=bulSave().o;$('rkV').classList.toggle('off',!o.g);$('rkS').classList.toggle('off',!o.s);$('rkM').classList.toggle('off',!o.m);}
function rkMsg(t,secs){const e=$('rkMsg');e.textContent=t;e.classList.add('on');RK.mT=secs||3;}
function rkStart(dest,done){if(state!=='play')return;if(touchUI&&!bulSave().o.ma){vrAsk(()=>rkStart(dest,done));return;}kidOff(true);if(racing)endRace(false);rkInit();const R=RK;
  R.from=onBul()?'bulan':'bumi';R.dest=dest;R.done=done||null;R.need=PLN[dest].need;R.pop=0;R.t=0;R.ph=0;R.pt=0;R.lx=R.ly=R.tx=R.ty=0;GY.o=null;R.sh=0;R.cd=0;R.spT=1.2;R.goo=0;R.cdN=-1;
  for(const a of R.al)R.scene.remove(a.g);R.al.length=0;for(const b of R.bub)b.m.visible=false;for(const f of R.fx)f.m.visible=false;
  rkPlanet(dest);for(const q in keys)keys[q]=false;state='roket';show(null);document.body.classList.add('roket');$('rkGoo').style.opacity=0;rkUi();
  rkMsg(touchUI?'Geser layar buat melihat sekeliling. Ketuk tombol gelembung buat mengusir alien!':'Gerakkan mouse buat membidik. Klik atau tekan Spasi buat menembak gelembung!',6);
  try{noise(3.4,.1,'lowpass',170);}catch(e){}}
function rkLeave(){const R=RK;document.body.classList.remove('roket');state='play';for(const q in keys)keys[q]=false;try{if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(0);}catch(e){}}
function rkAbort(){if(state!=='roket')return;rkLeave();if(RK.from==='bulan')bulLand(true);else{toast('Roket kembali ke landasan. Coba lagi kapan saja ya!',3);}hud();}
function rkArrive(){const R=RK,d=R.dest,b=bulSave();rkLeave();buzz([120,60,260]);
  if(d==='bulan'){if(!b.v){b.v=1;save.coins+=10;}persist();bulLand(false);}
  else if(d==='bumi'){const L=BUL.pad;respawn(L.x+2.4,terrainH(L.x+2.4,L.z+1.5)+.2,L.z+1.5,1);safeA=safeB={x:P.x,y:P.y,z:P.z};updCam(0,true);sfx.win();toast('Selamat datang kembali di Bumi, Astronaut Popo!',4);song=-2;hud();}
  else{const first=!b.pl[d];b.pl[d]=1;if(first)save.coins+=8;persist();bulLand(true);$('rkCardT').textContent=PLN[d].e+' '+PLN[d].n;$('rkCardP').textContent=PLN[d].f+(first?' Kamu dapat cap planet dan 8 koin!':'');state='rkcard';show('rkCard');sfx.win();}
  stkCheck();}
function rkFire(){const R=RK;if(state!=='roket'||R.ph!==1||R.cd>0)return;R.cd=.26;
  const dir=new THREE.Vector3(0,0,-1).applyEuler(R.cam.rotation);let best=null,bd=1e9;
  for(const a of R.al){if(a.st>1)continue;const v=a.g.position,dist=v.length(),ang=Math.acos(clamp((v.x*dir.x+v.y*dir.y+v.z*dir.z)/dist,-1,1));if(ang<.1+1.6/dist&&ang<bd){bd=ang;best=a;}}
  const b=R.bub.find(q=>q.t<=0)||R.bub[0];b.t=.2;b.a=best;b.from=new THREE.Vector3(.0,-1.6,-2).applyEuler(R.cam.rotation);b.to=best?best.g.position.clone():dir.clone().multiplyScalar(60);b.m.visible=true;
  try{tone(700,.09,'sine',.05,500);}catch(e){}}
function rkPop(a){const R=RK;a.st=2;R.scene.remove(a.g);R.pop++;save.coins++;buzz(35);try{tone(520,.07,'triangle',.06,400);tone(980,.12,'triangle',.05,300,.06);}catch(e){}
  let n=0;for(const f of R.fx){if(f.l>0)continue;f.m.position.copy(a.g.position);f.vx=rand(-9,9);f.vy=rand(-9,9);f.vz=rand(-4,8);f.l=rand(.4,.8);f.m.visible=true;f.m.material.color.setHex([0xffe27a,0xff9ad5,0x9af0ff,0xb6ff9a][n%4]);if(++n>=9)break;}
  if(R.pop===R.need)rkMsg('Hebat! Semua alien usil kabur. Bersiap mendarat di '+PLN[R.dest].n+'!',3);rkUi();}
function rkStep(dt){const R=RK,C=R.cam,o=bulSave().o;R.t+=dt;if(R.cd>0)R.cd-=dt;
  // arah pandang: tombol, geser, mouse, atau miringkan HP
  const kx=(keys.right?1:0)-(keys.left?1:0),ky=(keys.up?1:0)-(keys.down?1:0);if(kx||ky){R.tx=clamp(R.tx+kx*1.3*dt,-RMX,RMX);R.ty=clamp(R.ty+ky*1.1*dt,-RMY,RMY);}
  const gx=o.m?R.gx:0,gy=o.m?R.gy:0;R.lx=lerp(R.lx,clamp(R.tx+gx,-RMX,RMX),Math.min(1,dt*9));R.ly=lerp(R.ly,clamp(R.ty+gy,-RMY,RMY),Math.min(1,dt*9));
  if(keys.jump&&!R.kj)rkFire();R.kj=keys.jump;
  // guncangan
  let sh=R.sh;if(R.sh>0)R.sh=Math.max(0,R.sh-dt*1.6);const eng=R.ph===0?(R.t>2.4?.9:.25):R.ph===2?.7:.12;sh=o.s?Math.max(sh,eng):0;
  C.rotation.set(R.ly+rand(-1,1)*sh*.012,-R.lx+rand(-1,1)*sh*.012,rand(-1,1)*sh*.006,'YXZ');C.position.set(rand(-1,1)*sh*.05,rand(-1,1)*sh*.05,0);
  const fr=$('rkFrame');if(fr&&fr.style)fr.style.transform='translate('+(R.lx*-22+rand(-1,1)*sh*2.2).toFixed(1)+'px,'+(R.ly*22+rand(-1,1)*sh*2.2).toFixed(1)+'px)';
  // bintang melesat
  {const p=R.streak.geometry.attributes.position,a=p.array,v=(R.ph===0?(R.t>2.4?140:0):R.ph===2?60:95)*dt;for(let i=2;i<a.length;i+=3){a[i]+=v;if(a[i]>10){a[i]-=330;a[i-2]=rand(-90,90);a[i-1]=rand(-55,55);}}p.needsUpdate=true;}
  if(R.side){R.side.position.z+=dt*(R.ph===0?0:9);R.side.position.x-=dt*(R.ph===0?0:3.5);if(R.side.rotation&&R.from!=='bulan')R.side.rotation.y+=dt*.05;}
  const pl=R.planet;if(R.dest!=='bulan')pl.rotation.y+=dt*.06;
  if(R.ph===0){const n=R.t<.8?3:R.t<1.6?2:R.t<2.4?1:0;if(n!==R.cdN){R.cdN=n;const e=$('rkBig');e.textContent=n?String(n):'Meluncur!';e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');e.style.display='block';buzz(n?60:[260,60,260,60,420]);try{tone(n?440:880,n?.14:.5,'square',.06);}catch(e2){}}
    pl.position.set(26,14,-900);if(R.t>3.5){R.ph=1;$('rkBig').style.display='none';}}
  else if(R.ph===1){const k=Math.min(1,R.pop/R.need);pl.position.z=lerp(pl.position.z,-900+k*640,Math.min(1,dt*1.2));
    R.spT-=dt;const alive=R.al.filter(a=>a.st<2).length;if(R.spT<=0&&alive<3&&R.pop+alive<R.need+2){R.spT=rand(1,1.8);const g=mkAlien([0x7be36a,0xff8ad0,0x7ad0ff,0xffc24a,0xb69aff][(R.pop+alive)%5],true),ax=rand(-.5,.5),ay=rand(-.24,.26),D=150;g.position.set(Math.sin(ax)*Math.cos(ay)*D,Math.sin(ay)*D,-Math.cos(ax)*Math.cos(ay)*D);g.scale.setScalar(2.2);R.scene.add(g);R.al.push({g,st:0,t:0,d:D,ax,ay,ph:rand(0,6)});}
    if(R.pop<R.need&&R.t>[48,44,36][srDf()]&&srDf()>0&&(R.fl||0)<2){R.fl=(R.fl||0)+1;R.t=0;R.pop=0;rkMsg('Alien usilnya masih banyak! Usir '+R.need+' alien sebelum waktunya habis. Hitungan diulang.',3.5);try{tone(220,.3,'triangle',.1,-80);}catch(e){}}
    else if(R.pop>=R.need||R.t>48){R.fl=0;R.ph=2;R.pt=0;for(const a of R.al)if(a.st<2){a.st=2;R.scene.remove(a.g);}if(R.pop<R.need)rkMsg('Alien usilnya menyerah. Bersiap mendarat di '+PLN[R.dest].n+'!',3);try{noise(3.6,.09,'lowpass',150);}catch(e){}buzz([80,80,80,80,80,80,200]);}}
  else if(R.ph===2){R.pt+=dt;const k=Math.min(1,R.pt/3.6),e=k*k*(3-2*k);pl.position.set(lerp(26,0,e),lerp(14,-2,e),lerp(-260,-46,e));if(R.pt>3.9){rkArrive();return;}}
  // alien
  for(const a of R.al){if(a.st>1)continue;a.t+=dt;const g=a.g;
    if(a.st===0){const nd=a.d=Math.max(15,a.d-34*dt),wx=a.ax+Math.sin(a.t*1.3+a.ph)*.12,wy=a.ay+Math.cos(a.t*1.7+a.ph)*.07,cy=Math.cos(wy);g.position.set(Math.sin(wx)*cy*nd,Math.sin(wy)*nd,-Math.cos(wx)*cy*nd);if(nd<=15.01){a.st=1;a.t=0;}}
    else{const wx=a.ax+Math.sin(a.t*2.2+a.ph)*.2,wy=a.ay+Math.cos(a.t*2.6+a.ph)*.1;const cy=Math.cos(wy);g.position.set(Math.sin(wx)*cy*15,Math.sin(wy)*15,-Math.cos(wx)*cy*15);
      if(a.t>5.5){a.st=2;R.scene.remove(g);R.goo=1.6;R.sh=1;buzz([50,40,50]);try{tone(220,.18,'sawtooth',.05,-90);tone(180,.2,'sawtooth',.05,-80,.14);}catch(e){}rkMsg('Ceprot! Alien usil melempar lendir. Usir sebelum dia mendekat ya!',2.4);}}
    g.rotation.y=Math.sin(a.t*3+a.ph)*.5;g.rotation.z=Math.sin(a.t*2.1)*.2;g.lookAt(0,0,0);}
  for(let i=R.al.length-1;i>=0;i--)if(R.al[i].st===2)R.al.splice(i,1);
  // gelembung dan bintang letupan
  for(const b of R.bub){if(b.t<=0)continue;b.t-=dt;const k=1-Math.max(0,b.t)/.2;b.m.position.lerpVectors(b.from,b.a&&b.a.st<2?b.a.g.position:b.to,k);b.m.scale.setScalar(.25+k*.9);if(b.t<=0){b.m.visible=false;if(b.a&&b.a.st<2)rkPop(b.a);b.a=null;}}
  for(const f of R.fx){if(f.l<=0)continue;f.l-=dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.m.scale.setScalar(.12+f.l*.5);if(f.l<=0)f.m.visible=false;}
  if(R.goo>0){R.goo-=dt;$('rkGoo').style.opacity=Math.max(0,Math.min(.85,R.goo)).toFixed(2);}
  if(R.mT>0){R.mT-=dt;if(R.mT<=0)$('rkMsg').classList.remove('on');}
  // bidikan menyala kalau ada alien di tengah
  {const dir=new THREE.Vector3(0,0,-1).applyEuler(C.rotation);let hit=false;for(const a of R.al){if(a.st>1)continue;const v=a.g.position,dist=v.length();if(Math.acos(clamp((v.x*dir.x+v.y*dir.y+v.z*dir.z)/dist,-1,1))<.1+1.6/dist){hit=true;break;}}if(hit!==R.hit){R.hit=hit;$('rkAim').classList.toggle('hot',hit);}}
  if(((R.uiN=(R.uiN||0)+1)%10)===0)rkUi();}
(()=>{const r=$('rk');if(!r||!r.addEventListener)return;
  r.addEventListener('pointerdown',e=>{if(state!=='roket')return;audioInit();if(e.pointerType==='touch'&&!touchUI)setTouch(true);if(e.target&&e.target.closest&&e.target.closest('button'))return;e.preventDefault();RK.drag={id:e.pointerId,x:e.clientX,y:e.clientY};if(e.pointerType==='mouse')rkFire();});
  r.addEventListener('pointermove',e=>{if(state!=='roket')return;const R=RK;if(e.pointerType==='mouse'){const W=window.innerWidth||800,H=window.innerHeight||600;R.tx=clamp((e.clientX/W-.5)*2.3*RMX,-RMX,RMX);R.ty=clamp(-(e.clientY/H-.5)*2.3*RMY,-RMY,RMY);}else if(R.drag&&e.pointerId===R.drag.id){R.tx=clamp(R.tx+(e.clientX-R.drag.x)*.0045,-RMX,RMX);R.ty=clamp(R.ty-(e.clientY-R.drag.y)*.0045,-RMY,RMY);R.drag.x=e.clientX;R.drag.y=e.clientY;}});
  const up=e=>{if(RK.drag&&e.pointerId===RK.drag.id)RK.drag=null;};r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
  $('rkFire').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();if(state==='vr')vrFire();else rkFire();});
  $('rkHome').onclick=()=>{sfx.tap();if(state==='vr')vrExit();else rkAbort();};
  const tog=k=>{const o=bulSave().o;o[k]=o[k]?0:1;if(k==='m')o.ma=1;persist();sfx.tap();(state==='vr'?vrUi:rkUi)();return o[k];};
  $('rkV').onclick=()=>{if(tog('g'))buzz(80);rkMsg(bulSave().o.g?'Getaran nyala. Getaran hanya terasa di HP Android.':'Getaran mati.',2.5);};
  $('rkS').onclick=()=>{rkMsg(tog('s')?'Guncangan layar nyala.':'Guncangan layar mati.',2);};
  $('rkM').onclick=()=>{const on=tog('m');GY.o=null;if(on){try{const D=window.DeviceOrientationEvent;if(D&&D.requestPermission)D.requestPermission().catch(()=>{});}catch(e){}}rkMsg(on?'Miringkan HP buat melihat sekeliling, seperti kacamata VR.':'Mode miring mati.',3);};
  window.addEventListener('deviceorientation',e=>{if((state!=='roket'&&state!=='vr')||e.beta===null||e.gamma===null)return;const d=tiltDir(e.alpha||0,e.beta,e.gamma);if(!GY.o)GY.o=d;
    let dy=d.yaw-GY.o.yaw;if(dy>Math.PI)dy-=2*Math.PI;if(dy<-Math.PI)dy+=2*Math.PI;const dp=d.pit-GY.o.pit;RK.gx=clamp(dy,-RMX,RMX);RK.gy=clamp(dp,-RMY,RMY);VR.gx=dy;VR.gy=dp;});
  window.addEventListener('keydown',e=>{if(state==='roket'){if(e.key==='Escape')rkAbort();}else if(state==='rkcard'&&(e.key==='Enter'||e.key===' '))$('rkCardOk').click();});
  $('rkCardOk').onclick=()=>{sfx.tap();rkCardClose();};
  $('rkPickX').onclick=()=>{sfx.tap();state='play';show(null);};
})();
function rkCardClose(){if(state!=='rkcard')return;state='play';show(null);hud();}
function rkPick(){if(state!=='play')return;const b=bulSave(),g=$('rkGrid');let h='<button class="mapB rkP" data-d="bumi"><span>\u{1F30D}</span><b>Pulang ke Bumi</b><i>Balik ke Pulau Embun</i></button>';
  for(const k of PLIST)h+='<button class="mapB rkP'+(b.pl[k]?' here':'')+'" data-d="'+k+'"><span>'+PLN[k].e+'</span><b>'+PLN[k].n+'</b><i>'+(b.pl[k]?'\u2705 Sudah dapat cap':'Belum dikunjungi')+'</i></button>';
  g.innerHTML=h;try{g.querySelectorAll('.rkP').forEach(q=>{q.onclick=()=>{const d=q.getAttribute('data-d');sfx.tap();state='play';show(null);rkStart(d);};});}catch(e){}
  for(const q in keys)keys[q]=false;state='rkpick';show('rkPick');}

// ================= peta Bulan
const BUL={pad:{x:0,z:0},rocks:[],eggs:[],pets:[],al:[],bb:[],wave:0,wT:0,left:0,spawn:0,lamp:null,flag:null,sk:false,stars:null,earth:null,helm:null,hist:[],msgT:0,base:{x:S7.x,z:S7.z-4},rk:{x:S7.x-16,z:S7.z+16},top:{x:0,y:0,z:0}};
function bulLand(quiet){const r=BUL.rk;$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);bossSleep();respawn(r.x+3,BY+.3,r.z+2.5,1);safeA=safeB={x:P.x,y:P.y,z:P.z};cam.yaw=Math.PI*.2;P.rot=Math.PI*1.2;updCam(0,true);song=-2;BUL.hist.length=0;
  if(!quiet){sfx.win();toast('Popo mendarat di Bulan! Di sini badan terasa ringan, lompatanmu jadi tinggi sekali.',5.5);}hud();}
function bulGo(){rkStart('bulan');}
function bulGoal(){const T=(e,t,o)=>o?{e,t,x:o.x,z:o.z}:{e,t},b=bulSave(),B=BUL;
  if(B.wave>0)return T('\u{1F47E}','Usir alien usil dengan gelembung! Sisa '+B.left,B.base);
  if(b.rk.length<8){const q=nearestOf(B.rocks,o=>!o.got);return T('\u{1F48E}','Kumpulkan batu bulan '+b.rk.length+'/8',q);}
  if(b.eg.length<3){const q=nearestOf(B.eggs,o=>!o.got);return T('\u{1F95A}','Cari telur alien '+b.eg.length+'/3 di dalam kawah',q);}
  if(b.w<3)return T('\u{1F6E1}\uFE0F','Jaga Markas Bulan. Gelombang '+(b.w+1)+' dari 3, mulai di lampu markas',B.base);
  if(!b.fl)return T('\u{1F6A9}','Lompat naik ke Puncak Bulan dan tancapkan bendera',B.top);
  const n=Object.keys(b.pl).length;if(n<6)return T('\u{1FA90}','Naik roket dan kunjungi planet '+n+'/6',B.rk);
  return T('\u{1F31F}','Semua misi Bulan tuntas! Main bebas atau pulang ke Bumi naik roket',B.rk);}
function bulShoot(){if(P.atkCd>0)return;P.atk=.2;P.atkCd=.32;const B=BUL;let best=null,bd=1e9;
  for(const a of B.al){if(!a.on)continue;const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);if(d>17)continue;let da=Math.atan2(dx,dz)-P.rot;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;if((Math.abs(da)<.95||d<5)&&d<bd){bd=d;best=a;}}
  const b=B.bb.find(q=>q.l<=0)||B.bb[0];let ang=P.rot;if(best){ang=Math.atan2(best.x-P.x,best.z-P.z);P.rot=ang;}
  b.x=P.x+Math.sin(ang)*.6;b.y=P.y+.9;b.z=P.z+Math.cos(ang)*.6;b.vx=Math.sin(ang)*17;b.vz=Math.cos(ang)*17;b.l=1.05;b.m.visible=true;try{tone(720,.08,'sine',.05,480);}catch(e){}buzz(12);}
function bulPop(a){const B=BUL;a.on=false;a.g.visible=false;B.left--;save.coins++;burst(a.x,a.y+.6,a.z,16,[0xffe27a,0xff9ad5,0x9af0ff][B.left%3],5,.16);try{tone(520,.07,'triangle',.06,400);tone(980,.12,'triangle',.05,300,.06);}catch(e){}buzz(30);hud();
  if(B.left<=0&&B.spawn<=0){const b=bulSave();b.w=Math.max(b.w,B.wave);B.wave=0;save.coins+=10;persist();sfx.win();starT=Math.max(starT,1.5);toast(b.w>=3?'Markas Bulan aman! Alien usilnya kabur semua sambil tertawa. Hadiah 10 koin.':'Gelombang '+b.w+' beres! Hadiah 10 koin. Siap gelombang berikutnya?',4.5);stkCheck();}}
function bulWave(){const B=BUL,b=bulSave();if(B.wave>0)return;B.wave=Math.min(3,b.w+1);B.spawn=[8,10,12][B.wave-1];B.left=B.spawn;B.wT=.6;sfx.check();toast('Awas, alien usil datang mau mencolek lampu markas! '+(touchUI?'Tekan tombol oranye':'Tekan J')+' buat menembak gelembung.',5);hud();}
(()=>{const X=S7.x,Z=S7.z,B=BUL;
  // tanah bulan
  const gt=canvasTex(256,(x,S)=>{x.fillStyle='#b4b6bf';x.fillRect(0,0,S,S);let s=11;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<900;i++){const v=150+r()*70|0;x.fillStyle='rgba('+v+','+v+','+(v+8)+',.5)';x.fillRect(r()*S,r()*S,1+r()*3,1+r()*3);}
    for(let i=0;i<16;i++){const cx=r()*S,cy=r()*S,rd=5+r()*16;const g=x.createRadialGradient(cx,cy,rd*.2,cx,cy,rd);g.addColorStop(0,'rgba(90,92,104,.75)');g.addColorStop(.8,'rgba(120,122,134,.4)');g.addColorStop(.92,'rgba(235,236,242,.75)');g.addColorStop(1,'rgba(180,182,191,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,rd,0,6.283);x.fill();}},7);
  const gb=addBox(X,Z,132,132,BY-4,BY,0x7d7f8a,0xb4b6bf);if(gt){try{gb.m.children[1].material=new THREE.MeshLambertMaterial({map:gt});}catch(e){}}
  // kawah dan batu hias
  const RIM=new THREE.MeshLambertMaterial({color:0xcfd1da}),PIT=new THREE.MeshLambertMaterial({color:0x6f717c});let sd=5;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  B.craters=[];for(let i=0;i<13;i++){const a=r()*6.283,d=14+r()*44,cx=X+Math.cos(a)*d,cz=Z+Math.sin(a)*d,R=2.2+r()*3.4;if(Math.hypot(cx-B.rk.x,cz-B.rk.z)<8||Math.hypot(cx-(X+34),cz-(Z-30))<16)continue;
    const p=part(CYL,PIT,cx,BY+.03,cz,R,.05,R);p.castShadow=false;p.receiveShadow=true;scene.add(p);const t=part(TOR,RIM,cx,BY+.05,cz,R,R,1.1);t.rotation.x=Math.PI/2;t.castShadow=false;scene.add(t);B.craters.push({x:cx,z:cz,R});}
  for(let i=0;i<26;i++){const a=r()*6.283,d=8+r()*54,s=.25+r()*.8;const m=part(DOD,i%3?0x8d8f9a:0xa9abb6,X+Math.cos(a)*d,BY+s*.45,Z+Math.sin(a)*d,s,s*.75,s);m.rotation.set(r()*3,r()*3,r()*3);scene.add(m);}
  // roket yang mendarat
  const mkRocket=(x,y,z,sc)=>{const g=new THREE.Group();part(CYL,0xf4f4f8,0,2.6,0,.9,3.4,.9,g);part(CONE,0xe2382f,0,5.1,0,.92,1.7,.92,g);part(CYL,0xe2382f,0,1,0,.95,.3,.95,g);part(SPH,0x8fd8ff,0,3.2,.82,.36,.36,.14,g);part(TOR,0xffc24a,0,3.2,.84,.4,.4,.5,g);
    for(let k=0;k<3;k++){const a=k*2.094,f=part(BOX,0xe2382f,Math.sin(a)*1.05,1,Math.cos(a)*1.05,.14,1.7,.9,g);f.rotation.y=a;}part(CONE,0x3a3f55,0,.45,0,.6,.7,.6,g).rotation.x=Math.PI;g.position.set(x,y,z);g.scale.setScalar(sc);g.userData.nolod=1;scene.add(g);return g;};
  mkRocket(B.rk.x,BY,B.rk.z,1.15);circles.push({x:B.rk.x,z:B.rk.z,r:1.3,top:BY+6});
  kid.acts.push({label:'Naik roket',r:4.4,o:B.rk,ok:()=>!kid.ride&&onBul()&&B.wave===0,fn:()=>rkPick()});
  // landasan roket di Pulau Embun
  {let px=11,pz=45;const C=[[11,45],[-11,45],[13,38],[-13,38],[8,52],[-8,52],[16,30],[-16,30]];for(const c of C){let ok=terrainH(c[0],c[1])>1.1;for(const q of circles)if(Math.hypot(q.x-c[0],q.z-c[1])<q.r+3.2)ok=false;for(const q of boxes)if(c[0]>q.x0-3&&c[0]<q.x1+3&&c[1]>q.z0-3&&c[1]<q.z1+3)ok=false;if(ok){px=c[0];pz=c[1];break;}}
    B.pad={x:px,z:pz};const h=terrainH(px,pz);const pd=part(CYL,0x8a8f9f,px,h+.08,pz,2.3,.16,2.3);pd.castShadow=false;pd.receiveShadow=true;scene.add(pd);mkRocket(px,h+.1,pz,1);circles.push({x:px,z:pz,r:1.15,top:h+6});
    kid.acts.push({label:'Terbang ke Bulan',r:3.4,o:B.pad,ok:()=>!kid.ride&&!onBul()&&P.x<120&&P.x>-112&&P.z<118,fn:()=>rkStart('bulan')});}
  // markas dan lampu bintang
  {const bx=B.base.x,bz=B.base.z;const dome=part(SPH,new THREE.MeshLambertMaterial({color:0xe9f4ff,transparent:true,opacity:.55}),bx-5,BY,bz-4,3.4,3.4,3.4);dome.castShadow=false;scene.add(dome);const dsk=part(CYL,0x9aa0b4,bx-5,BY+.15,bz-4,3.6,.3,3.6);scene.add(dsk);B.dome=[dome,dsk];circles.push({x:bx-5,z:bz-4,r:3.4,top:BY+3.4});
    scene.add(part(CYL,0x9aa0b4,bx,BY+1.1,bz,.14,2.2,.14));const lm=part(ICO,new THREE.MeshBasicMaterial({color:0xffe27a}),bx,BY+2.6,bz,.5,.5,.5);scene.add(lm);B.lamp=lm;const pl=new THREE.PointLight(0xffe2a0,.9,26);pl.position.set(bx,BY+2.8,bz);scene.add(pl);circles.push({x:bx,z:bz,r:.3,top:BY+2.2});
    kid.acts.push({label:'Jaga markas',r:3.2,o:B.base,ok:()=>!kid.ride&&onBul()&&B.wave===0&&bulSave().w<3&&bulSave().eg.length>=3,fn:()=>bulWave()});}
  // markas bulan dari model 3D siap pakai (CC0, lihat MODELS.md): dimuat saat Popo tiba, bentuk lama tetap kalau gagal
  B.deco=P=>{if(B.decoOn)return;B.decoOn=1;const inst={},I=(k,x,z,s,ry,rad)=>{(inst[k]||(inst[k]=[])).push([X+x,BY,Z+z,s,ry||0]);if(rad)circles.push({x:X+x,z:Z+z,r:rad,top:BY+6});};
    B.dome[0].visible=false;mdl(P,'basemodule_A',X-5,BY,Z-8,3,.4);I('solarpanel',-10.6,-5.4,3.2,1.2,1.1);I('solarpanel',-11.4,-8.6,3.2,1.5,1.1);I('solarpanel',-10.4,-11.8,3.2,1.9,1.1);
    I('basemodule_garage',7,-13,2.7,-.5,3.1);I('spacetruck_large',11.6,-9.2,3.6,.9,1.5);I('cargo_A_stacked',-9.5,-.5,1.7,.3,1.1);I('cargo_B_stacked',-11.6,1.4,1.7,1,1.1);I('containers_A',-8.2,1.9,2.6,.6);I('lights',4.2,-7.5,2.4,0,.6);
    {const lp=mdl(P,'landingpad_large',B.rk.x,BY,B.rk.z,1,0);lp.scale.set(2.3,.3,2.3);lp.castShadow=false;}
    I('lander_base',-34,-30,4.2,.3,3);{const l=mdl(P,'lander_A',X-34,BY+2.1,Z-30,4.2,.3);l.userData.nolod=1;}
    I('drill_structure',48,22,4,.2,3.7);I('structure_tall',20,57,4,.6,3.7);I('cargodepot_A',-30,53,3.1,2.2,3.3);I('spacetruck',-25,49.5,3.6,.4,1.3);
    I('windturbine_tall',-50,-40,3.6,.5,1);I('windturbine_tall',-57,-33,3.6,.9,1);I('windturbine_tall',-44,-47,3.6,.2,1);
    [[60,-52],[-61,10],[56,52],[-58,-58],[2,-62],[-20,62],[62,8]].forEach((q,i)=>I('rocks_B',q[0],q[1],5+(i%3),i*1.1,4.4));
    let s=31;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<34;i++){const a=r()*6.283,d=9+r()*54;I(i%4===0?'rocks_A':i%2?'rock_A':'rock_B',Math.cos(a)*d,Math.sin(a)*d,i%4===0?2.2:1.6+r()*2,r()*6);}
    for(const k in inst)mdlInst(P,k,inst[k]);};
  // batu bulan dan telur alien
  const RP=[[10,14],[-20,-8],[26,6],[-34,22],[18,-26],[-12,-36],[40,-12],[-44,-18]],GEM=new THREE.MeshPhongMaterial({color:0x6fe6ff,emissive:0x1f7f9f,shininess:80});
  RP.forEach((p,i)=>{const m=part(ICO,GEM,X+p[0],BY+.75,Z+p[1],.42,.6,.42);m.castShadow=false;scene.add(m);B.rocks.push({i,x:X+p[0],z:Z+p[1],m,got:false});});
  const EP=B.craters.slice(0,3).map(c=>[c.x,c.z]);while(EP.length<3)EP.push([X+[22,-26,4][EP.length],Z+[30,34,-44][EP.length]]);
  EP.forEach((p,i)=>{const g=new THREE.Group();part(SPH,[0xb6ff9a,0xffb3e0,0xa9d8ff][i],0,.5,0,.42,.56,.42,g);for(let k=0;k<5;k++)part(SPH,0xffffff,Math.sin(k*1.3)*.3,.4+k*.09,Math.cos(k*1.3)*.3,.07,.07,.07,g);g.position.set(p[0],BY,p[1]);g.userData.nolod=1;scene.add(g);B.eggs.push({i,x:p[0],z:p[1],g,got:false,t:0});
    const pet=mkAlien([0xb6ff9a,0xffb3e0,0xa9d8ff][i]);pet.scale.setScalar(.62);pet.visible=false;scene.add(pet);B.pets.push({g:pet,x:p[0],y:BY,z:p[1],on:false});});
  // Puncak Bulan
  {const hx=X+34,hz=Z-30;addBox(hx-11,hz+8,5.5,5.5,BY,BY+1.9,0x7d7f8a,0xb4b6bf);addBox(hx-6,hz+4,5.5,5.5,BY,BY+3.8,0x7d7f8a,0xb4b6bf);addBox(hx-1,hz,5.5,5.5,BY,BY+5.7,0x7d7f8a,0xb4b6bf);addBox(hx+5,hz-4,7,7,BY,BY+7.6,0x7d7f8a,0xc9cbd4);B.top={x:hx+5,y:BY+7.6,z:hz-4};
    scene.add(part(CYL,0xdadce6,hx+5,BY+9,hz-4,.06,2.8,.06));const f=part(BOX,0xe2382f,hx+5.75,BY+9.9,hz-4,1.4,.9,.05);f.visible=false;scene.add(f);B.flag=f;const st=part(BOX,0xffffff,hx+5.75,BY+9.9,hz-3.96,1.4,.3,.05);st.visible=false;scene.add(st);B.flag2=st;}
  // alien usil dan gelembung
  for(let i=0;i<12;i++){const g=mkAlien([0xb69aff,0x7be36a,0xff8ad0,0xffc24a][i%4]);g.visible=false;scene.add(g);B.al.push({g,x:0,y:BY,z:0,on:false,t:0,ph:i*1.7,spd:2});}
  for(let i=0;i<6;i++){const m=part(SPH,new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:.7}),0,0,0,.28,.28,.28);m.visible=false;scene.add(m);B.bb.push({m,x:0,y:0,z:0,vx:0,vz:0,l:0});}
  // langit: bintang dan Bumi (foto NASA dimuat saat pertama kali tiba)
  {const n=520,a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=r()*6.283,y=r()*1.1-.1,q=Math.sqrt(Math.max(0,1-y*y));a[i*3]=X+Math.cos(t)*q*640;a[i*3+1]=BY+y*640;a[i*3+2]=Z+Math.sin(t)*q*640;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.6,sizeAttenuation:false,fog:false}));m.visible=false;{const n2=140,a2=new Float32Array(n2*3);for(let i=0;i<n2;i++){const t=Math.random()*6.283,y=Math.random()*1.05-.05,q=Math.sqrt(Math.max(0,1-y*y));a2[i*3]=X+Math.cos(t)*q*630;a2[i*3+1]=BY+y*630;a2[i*3+2]=Z+Math.sin(t)*q*630;}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(a2,3));m.add(new THREE.Points(g2,new THREE.PointsMaterial({color:0xcfe0ff,size:5,sizeAttenuation:false,fog:false,map:typeof softTex!=='undefined'?softTex:null,transparent:true,depthWrite:false})));}m.frustumCulled=false;scene.add(m);B.stars=m;}
  {const e=new THREE.Mesh(new THREE.CircleGeometry(46,56),new THREE.MeshBasicMaterial({color:0x3a7ad0,fog:false}));e.position.set(X-150,BY+170,Z-360);e.visible=false;scene.add(e);B.earth=e;}
  try{const hm=part(SPH,new THREE.MeshPhongMaterial({color:0xdff3ff,transparent:true,opacity:.28,shininess:120,depthWrite:false}),0,1.02,.04,.56,.56,.56);hm.castShadow=false;hm.visible=false;popo.g.add(hm);B.helm=hm;}catch(e){}
  STK.push({id:'bulan',e:'\u{1F319}',n:'Astronaut Popo',h:'Mendarat di Bulan naik roket',p:()=>[(save.bul||{}).v?1:0,1]},{id:'telur',e:'\u{1F95A}',n:'Sahabat Alien',h:'Tetaskan 3 telur alien di Bulan',p:()=>[((save.bul||{}).eg||[]).length,3]},{id:'alien',e:'\u{1F47E}',n:'Penjaga Markas Bulan',h:'Usir 3 gelombang alien usil',p:()=>[Math.min(3,(save.bul||{}).w||0),3]},{id:'planet',e:'\u{1FA90}',n:'Penjelajah Planet',h:'Kunjungi 6 planet naik roket',p:()=>[Object.keys((save.bul||{}).pl||{}).length,6]});
})();
function bulSky(){// dipanggil di akhir updSky saat Popo di Bulan
  scene.fog.color.setHex(0x05060d);scene.background.setHex(0x05060d);scene.fog.far=420;hemi.intensity=.34;hemi.color.setHex(0xcfd6ff);sun.intensity=.95;sun.color.setHex(0xffffff);skyStars.material.opacity=0;popoL.intensity=.25;rainM.visible=false;if(popoG)popoG.material.opacity=0;}
function updBul(dt){const B=BUL,on=onBul();
  if(on!==B.sk){B.sk=on;if(on&&B.deco)mdlLoad('bulan',B.deco);if(typeof window!=='undefined'&&window.__pelangi)window.__pelangi.visible=!on;{const e=$('pcJ');if(e)e.textContent=on?'tembak gelembung':'putar ekor';}sky.visible=!on;water.visible=!on;for(const c of clouds)c.visible=!on;B.stars.visible=on;B.earth.visible=on;if(B.helm)B.helm.visible=on;if(typeof rainM!=='undefined')rainM.visible=rainM.visible&&!on;
    if(on){const b=bulSave();for(const q of B.rocks){q.got=b.rk.indexOf(q.i)>=0;q.m.visible=!q.got;}for(const q of B.eggs){q.got=b.eg.indexOf(q.i)>=0;q.g.visible=!q.got;B.pets[q.i].on=q.got;B.pets[q.i].g.visible=q.got;}B.flag.visible=B.flag2.visible=!!b.fl;
      const t=plTex('bumi-foto');if(t&&!B.earth.material.map){B.earth.material.map=t;B.earth.material.color.setHex(0xffffff);B.earth.material.needsUpdate=true;}}
    else{B.wave=0;for(const a of B.al){a.on=false;a.g.visible=false;}for(const p of B.pets)p.g.visible=false;}}
  if(!on)return;const b=bulSave();
  if(P.y<BY-9){const s=B.rk;respawn(s.x+3,BY+.3,s.z+2.5,1);toast('Ups, hampir melayang ke angkasa! Popo balik ke dekat roket.',2.6);}
  B.earth.lookAt(camera.position);B.lamp.rotation.y+=dt*1.5;B.lamp.scale.setScalar(.5+Math.sin(T0*4)*.05);
  for(const q of B.rocks){if(q.got)continue;q.m.rotation.y+=dt*1.6;q.m.position.y=BY+.75+Math.sin(T0*2+q.i)*.12;if(Math.hypot(q.x-P.x,q.z-P.z)<1.3&&P.y<BY+2.2){q.got=true;q.m.visible=false;b.rk.push(q.i);save.coins+=2;persist();sfx.coin();burst(q.x,BY+1,q.z,12,0x6fe6ff,5,.14);buzz(20);toast(b.rk.length>=8?'Batu bulan lengkap 8/8! Sekarang cari telur alien di dalam kawah.':'Batu bulan '+b.rk.length+'/8',2.4);hud();}}
  for(const q of B.eggs){if(q.got)continue;if(q.t>0){q.t-=dt;q.g.rotation.z=Math.sin(T0*30)*.25;if(q.t<=0){q.got=true;q.g.visible=false;b.eg.push(q.i);save.coins+=3;persist();const p=B.pets[q.i];p.on=true;p.g.visible=true;p.x=q.x;p.z=q.z;p.y=BY;burst(q.x,BY+.8,q.z,18,0xfff3a0,5,.15);sfx.win();buzz([40,40,90]);toast(b.eg.length>=3?'Telur ketiga menetas! Tiga alien kecil sekarang ikut Popo. Yuk jaga markas di lampu bintang.':'Telur menetas! Alien kecil yang lucu ini mau ikut Popo.',4);stkCheck();hud();}}
    else if(Math.hypot(q.x-P.x,q.z-P.z)<1.5&&b.rk.length>=8){q.t=1.1;sfx.check();}else q.g.rotation.z=Math.sin(T0*2+q.i)*.06;}
  // alien kecil peliharaan mengekor
  B.hist.unshift({x:P.x,y:P.y,z:P.z});if(B.hist.length>80)B.hist.length=80;let k=0;for(const p of B.pets){if(!p.on)continue;k++;const h=B.hist[Math.min(B.hist.length-1,k*16)],dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz);if(d>.05){p.x+=dx*Math.min(1,dt*5);p.z+=dz*Math.min(1,dt*5);p.g.rotation.y=Math.atan2(dx,dz);}p.y=lerp(p.y,Math.max(BY,h.y),Math.min(1,dt*6));p.g.position.set(p.x,p.y+Math.abs(Math.sin(T0*5+k))*.18*(d>.2?1:.2),p.z);}
  // bendera
  if(!b.fl&&P.ground&&Math.hypot(P.x-B.top.x,P.z-B.top.z)<2.6&&P.y>B.top.y-.3){b.fl=1;save.coins+=15;persist();B.flag.visible=B.flag2.visible=true;sfx.win();starT=Math.max(starT,1.5);burst(B.top.x,B.top.y+2,B.top.z,24,0xffe27a,6,.16);buzz([60,40,60,40,160]);toast('Bendera berkibar di Puncak Bulan! Hadiah 15 koin.',4.5);hud();}
  // gelombang alien usil
  if(B.wave>0){B.wT-=dt;if(B.spawn>0&&B.wT<=0){const a=B.al.find(q=>!q.on);if(a){B.wT=rand(.7,1.5);B.spawn--;const an=rand(0,6.283),d=rand(26,34);a.x=B.base.x+Math.cos(an)*d;a.z=B.base.z+Math.sin(an)*d;a.on=true;a.t=0;a.spd=1.9+B.wave*.45+rand(0,.5);a.g.visible=true;}else B.wT=.4;}
    for(const a of B.al){if(!a.on)continue;a.t+=dt;const dx=B.base.x-a.x,dz=B.base.z-a.z,d=Math.hypot(dx,dz);if(d<1.6){const an=rand(0,6.283);a.x=B.base.x+Math.cos(an)*30;a.z=B.base.z+Math.sin(an)*30;try{tone(660,.08,'square',.04,200);tone(880,.1,'square',.04,200,.09);}catch(e){}if(B.msgT<=0){B.msgT=6;toast('Hihihi! Alien usil mencolek lampu lalu kabur. Tembak gelembung sebelum dia sampai!',3);}}
      else{a.x+=dx/d*a.spd*dt;a.z+=dz/d*a.spd*dt;}a.y=BY+Math.abs(Math.sin(a.t*5+a.ph))*.7;a.g.position.set(a.x,a.y,a.z);a.g.rotation.y=Math.atan2(dx,dz);}
    if(B.msgT>0)B.msgT-=dt;}
  for(const q of B.bb){if(q.l<=0)continue;q.l-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.m.position.set(q.x,q.y+Math.sin(q.l*14)*.06,q.z);q.m.scale.setScalar(.28+(1.05-q.l)*.2);let hit=null;for(const a of B.al)if(a.on&&Math.hypot(a.x-q.x,a.z-q.z)<1.15){hit=a;break;}if(hit){q.l=0;bulPop(hit);}if(q.l<=0)q.m.visible=false;}}
function bulMap(x){x.save();x.clearRect(0,0,200,200);x.beginPath();x.arc(100,100,100,0,6.283);x.clip();x.fillStyle='#0b0d1a';x.fillRect(0,0,200,200);x.fillStyle='#b4b6bf';x.beginPath();x.arc(100,100,92,0,6.283);x.fill();
  const M=v=>100+v/70*92,B=BUL,dot=(px,pz,c,r)=>{x.fillStyle=c;x.beginPath();x.arc(M(px-S7.x),M(pz-S7.z),r,0,6.283);x.fill();};
  x.fillStyle='rgba(90,92,104,.55)';for(const c of B.craters){x.beginPath();x.arc(M(c.x-S7.x),M(c.z-S7.z),c.R*1.3,0,6.283);x.fill();}
  for(const q of B.rocks)if(!q.got)dot(q.x,q.z,'#22c7ee',3);for(const q of B.eggs)if(!q.got)dot(q.x,q.z,'#ff8ad0',3.5);for(const a of B.al)if(a.on)dot(a.x,a.z,'#7a3cff',3);
  dot(B.base.x,B.base.z,'#ffc12e',5);dot(B.rk.x,B.rk.z,'#e2382f',5);dot(B.top.x,B.top.z,'#2a1b4a',4);
  x.translate(M(P.x-S7.x),M(P.z-S7.z));x.rotate(-P.rot);x.fillStyle='#ff8a3a';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(0,8);x.lineTo(6,-6);x.lineTo(-6,-6);x.closePath();x.fill();x.stroke();x.restore();}
