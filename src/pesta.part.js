// ================= Pulau Pesta: semua bisa disentuh, plus lomba tradisional
const pesta={th:[],npc:[],fer:[],hop:[],lamp:[],t:0};
function sail3(to){kidOff(true);$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();
  const x=to?S3.x+25:pesta.fer[0].x-1.5,z=to?S3.z:pesta.fer[0].z-2;respawn(x,terrainH(x,z),z,1);safeA=safeB={x,y:P.y,z};cam.yaw=to?Math.PI/2:0;P.rot=to?-Math.PI/2:Math.PI;updCam(0,true);sfx.splash();
  toast(to?'Selamat datang di Pulau Pesta! Sentuh apa saja di sini.':'Kembali ke Pulau Embun.',3.4);hud();}
function pestaTouch(id){if(!save.pt)save.pt=[];if(save.pt.indexOf(id)<0){save.pt.push(id);persist();if(save.pt.length<=12)toast('Benda seru ke-'+save.pt.length+' dari 12 sudah disentuh!',2);stkCheck();}}
(()=>{
  const X=S3.x,Z=S3.z,Y=(x,z)=>terrainH(x,z),RED=0xe2382f,WH=0xffffff;
  const g0=new THREE.PlaneGeometry(96,96,84,84);g0.rotateX(-Math.PI/2);g0.translate(X,0,Z);
  {const pos=g0.attributes.position,col=new Float32Array(pos.count*3),c=new THREE.Color();
    for(let i=0;i<pos.count;i++){const h=groundCol(pos.getX(i),pos.getZ(i),c);pos.setY(i,h);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
    g0.setAttribute('color',new THREE.BufferAttribute(col,3));g0.computeVertexNormals();const m=new THREE.Mesh(g0,groundMat());m.receiveShadow=true;scene.add(m);}
  // tali bendera merah putih
  const flags=[];
  const bunting=(x0,z0,x1,z1,h)=>{const n=Math.max(4,Math.round(Math.hypot(x1-x0,z1-z0)/.9));for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),y=Math.max(Y(x0,z0),Y(x1,z1))+h-Math.sin(t*Math.PI)*.7;
      _d.position.set(x,y,z);_d.scale.set(.22,.42,.05);_d.rotation.set(0,Math.atan2(x1-x0,z1-z0),Math.PI);_d.updateMatrix();flags.push([_d.matrix.clone(),i%2?RED:WH]);}};
  const pole=(x,z,h,c)=>{const p=part(CYL,c||0x8a5a2b,x,Y(x,z)+h/2,z,.09,h,.09);scene.add(p);return p;};
  // gapura
  {const gx=X+21;for(const s of[-1,1]){pole(gx,Z+s*2.6,4.6,RED);const b=part(SPH,0xffd84a,gx,Y(gx,Z+s*2.6)+4.7,Z+s*2.6,.22);scene.add(b);circles.push({x:gx,z:Z+s*2.6,r:.3,top:Y(gx,Z)+4.6});}
    const bar=part(BOX,WH,gx,Y(gx,Z)+4.3,Z,.25,.5,5.6);scene.add(bar);const bar2=part(BOX,RED,gx,Y(gx,Z)+4.75,Z,.27,.4,5.6);scene.add(bar2);bunting(gx,Z-2.6,gx,Z+2.6,3.6);}
  const posts=[[12,-12],[12,12],[-12,12],[-12,-12]];posts.forEach((q,i)=>{pole(X+q[0],Z+q[1],6.2,i%2?RED:WH);const n=posts[(i+1)%4];bunting(X+q[0],Z+q[1],X+n[0],Z+n[1],6);bunting(X+q[0],Z+q[1],X,Z,6.4);});
  // panjat pinang di tengah: disentuh, hadiahnya goyang dan jatuh koin
  {const p=part(CYL,0x6b4a2b,X,Y(X,Z)+4,Z,.22,8,.22);scene.add(p);circles.push({x:X,z:Z,r:.45,top:Y(X,Z)+8});const ring=new THREE.Group();ring.position.set(X,Y(X,Z)+7.6,Z);scene.add(ring);
    [0xff7a9c,0x4aa3ff,0xffd84a,0x5cc46a,0xb07ae0,0xff8a3a].forEach((c,i)=>{const a=i/6*6.283;part(i%2?BOX:SPH,c,Math.cos(a)*1.1,-.5,Math.sin(a)*1.1,.3,.34,.3,ring);part(CYL,0x8a5a2b,Math.cos(a)*1.1,-.1,Math.sin(a)*1.1,.02,.6,.02,ring);});
    part(TOR,0x8a5a2b,0,.2,0,1.1,1.1,.4,ring).rotation.x=Math.PI/2;pesta.th.push({id:'pinang',x:X,z:Z,r:1.5,cd:0,w:0,g:ring,fn(o){o.w=1.4;sfx.coin();save.coins+=2;burst(X,P.y+2.5,Z,10,0xffd84a,4,.12);toast('Hadiah panjat pinang goyang! Dapat 2 koin.',2);hud();}});}
  // kentongan
  [[8,-4,392],[-8,5,330]].forEach((q,i)=>{const x=X+q[0],z=Z+q[1],y=Y(x,z);pole(x-.5,z,2.4);pole(x+.5,z,2.4);const top=part(BOX,0x8a5a2b,x,y+2.4,z,1.3,.12,.14);scene.add(top);const k=new THREE.Group();k.position.set(x,y+2.3,z);part(CYL,0xb9773a,0,-.75,0,.2,1.1,.2,k);part(BOX,0x4a2f1a,0,-.75,.2,.05,.7,.03,k);scene.add(k);
    pesta.th.push({id:'ktg'+i,x,z,r:1.3,cd:0,w:0,g:k,sw:1,fn(o){o.w=1.2;tone(q[2],.18,'square',.09,-40);tone(q[2],.18,'square',.08,-40,.22);tone(q[2]*1.5,.3,'triangle',.08,0,.44);}});});
  // gamelan injak: lima bilah bernada
  [0,2,4,7,9].forEach((sv,i)=>{const x=X-6+i*1.5,z=Z-9,y=Y(x,z),c=[0xffd84a,0xffb347,0xff8a3a,0xff7a9c,0xb07ae0][i],m=new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:0}),b=part(BOX,m,x,y+.12,z,1.25,.2,1.9);b.receiveShadow=true;scene.add(b);boxes.push({x0:x-.62,x1:x+.62,z0:z-.95,z1:z+.95,y0:y-.2,y1:y+.22,dx:0,dy:0,dz:0,mv:null});
    pesta.th.push({id:'gam'+i,x,z,r:.85,cd:0,w:0,m,stand:1,fn(o){o.w=.6;tone(523.25*Math.pow(2,sv/12),.6,'triangle',.14);tone(1046.5*Math.pow(2,sv/12),.4,'sine',.05);}});});
  // bedug pegas
  [[-9,-3],[9,7]].forEach((q,i)=>{const s=addSpring(X+q[0],Z+q[1],13,false);pesta.th.push({id:'bdg'+i,x:s.x,z:s.z,r:1.1,cd:0,w:0,air:1,fn(){tone(90,.3,'sine',.3,-30);}});});
  // lampion: disentuh menyala
  [[5,10],[-5,10],[14,0],[-14,-2],[0,-14],[3,-5]].forEach((q,i)=>{const x=X+q[0],z=Z+q[1],y=Y(x,z);pole(x,z,2.6,0x4a2f1a);const m=new THREE.MeshLambertMaterial({color:0xe2382f,emissive:0xff6a2a,emissiveIntensity:0}),l=part(SPH,m,x,y+2.9,z,.42,.5,.42);scene.add(l);part(CYL,0xffd84a,0,.95,0,.5,.12,.5,l);part(CYL,0xffd84a,0,-.95,0,.5,.12,.5,l);const gl=glow(0xffb060,3.2,scene,0,0);if(gl){gl.position.set(x,y+2.9,z);gl.visible=false;}circles.push({x,z,r:.25,top:y+2.6});
    const o={id:'lmp'+i,x,z,r:1.4,cd:0,w:0,m,gl,on:false,fn(o){o.on=!o.on;m.emissiveIntensity=o.on?.9:0;if(gl)gl.visible=o.on;tone(o.on?880:440,.2,'sine',.1);}};pesta.th.push(o);pesta.lamp.push(o);});
  // balon: disentuh meletus, nanti tumbuh lagi
  [[10,-9,0xff7a9c],[-11,9,0x4aa3ff],[4,14,0xffd84a],[-3,6,0x5cc46a],[15,6,0xb07ae0]].forEach((q,i)=>{const x=X+q[0],z=Z+q[1],y=Y(x,z),g=new THREE.Group();g.position.set(x,y,z);part(CYL,0xffffff,0,.7,0,.015,1.4,.015,g);part(SPH,shiny(q[2]),0,1.75,0,.42,.5,.42,g);scene.add(g);
    pesta.th.push({id:'bal'+i,x,z,r:1,cd:0,w:0,g,bal:1,c:q[2],fn(o){o.g.visible=false;o.cd=14;noise(.08,.3,'highpass',2500);save.coins++;burst(x,y+1.7,z,14,q[2],5,.1);hud();}});});
  // semak rimbun: digoyang, jatuh koin
  [[17,-8],[-17,8],[6,-15],[-8,-13]].forEach((q,i)=>{const x=X+q[0],z=Z+q[1],y=Y(x,z),g=new THREE.Group();g.position.set(x,y,z);part(ICO,0x4fae52,0,.5,0,.95,.75,.95,g);part(ICO,0x66c468,.6,.4,.3,.6,.5,.6,g);part(SPH,0xff5a6e,.3,.9,.5,.1,.1,.1,g);part(SPH,0xff5a6e,-.4,.7,.6,.1,.1,.1,g);scene.add(g);
    pesta.th.push({id:'smk'+i,x,z,r:1.25,cd:0,w:0,g,shake:1,fn(o){o.w=1;o.cd=8;noise(.2,.08,'highpass',3000);save.coins++;sfx.coin();burst(x,y+.8,z,8,0x7fd45a,3,.09);hud();}});});
  // ayam yang kabur kalau didekati
  [[2,4],[-4,-4],[7,2]].forEach((q,i)=>{const m=makeNPC('duck');m.mark.visible=false;m.g.scale.setScalar(.5);const x=X+q[0],z=Z+q[1];m.g.position.set(x,Y(x,z),z);scene.add(m.g);pesta.hop.push({g:m.g,x,z,vx:0,vz:0,t:0,i});});
  // warung lomba dan warganya
  const stall=(x,z,c)=>{const y=Y(x,z),g=new THREE.Group();part(BOX,0xb9773a,0,.5,0,2.6,1,1,g);for(const s of[-1,1]){part(CYL,0x8a5a2b,s*1.25,1.5,-.45,.06,3,.06,g);part(CYL,0x8a5a2b,s*1.25,1.4,.45,.06,2.8,.06,g);}for(let i=0;i<4;i++){const m=part(BOX,i%2?WH:c,-.98+i*.65,2.95,0,.65,.08,1.5,g);m.rotation.x=.2;}g.position.set(x,y,z);g.rotation.y=Math.atan2(X-x,Z-z);scene.add(g);boxes.push({x0:x-1.2,x1:x+1.2,z0:z-1.2,z1:z+1.2,y0:y,y1:y+1.05,dx:0,dy:0,dz:0,mv:null});};
  [['ps_dayung','gull','Kak Camar',0,-19,0x2ec4b6],['ps_sepeda','hedge','Bang Roda',0,15,0xff8a3a],['ps_suit','frog','Kak Dodo',9,-9,0x5cc46a],['ps_tambang','mole','Pak Beno',-9,-9,0x4aa3ff],['ps_karung','rabbit','Kiki Kecil',-9,10,0xff7a9c],['ps_kerupuk','duck','Bu Meri',9,10,0xffd84a],['ps_bakiak','turtle','Mbah Kura',-14,-7,0xb07ae0],['ps_pinang','frog','Bang Koko',3,2,0xe2382f]].forEach(q=>{const x=X+q[3],z=Z+q[4];stall(x+Math.sign(q[3])*2.6,z+(Math.sign(q[4])||1)*2.6,q[5]);const n=addNPC(q[0],q[1],q[2],x,z);pesta.npc.push(n);});
  // dermaga kapal hias di dua pulau
  const ferry=(x,z,to)=>{const y=Y(x,z);for(const s of[-1,1]){pole(x+s*1.3,z,3.2,s>0?RED:WH);circles.push({x:x+s*1.3,z,r:.25,top:y+3.2});}bunting(x-1.3,z,x+1.3,z,2.9);const b=part(BOX,WH,x,y+2.2,z,2.2,.6,.12);scene.add(b);const r=part(BOX,RED,x,y+2.5,z,2.2,.3,.14);scene.add(r);
    const o={x,z};pesta.fer.push(o);kid.acts.push({label:to?'Naik kapal ke Pulau Pesta':'Naik kapal pulang',r:2.4,o,ok:()=>!kid.ride,fn:()=>sail3(to)});};
  {const s=spot(9,57);ferry(s[0],s[1],true);ferry(X+27,Z,false);}
  {const im=new THREE.InstancedMesh(CONE,new THREE.MeshLambertMaterial({color:0xffffff}),flags.length);flags.forEach((f,i)=>{im.setMatrixAt(i,f[0]);_col.setHex(f[1]);im.setColorAt(i,_col);});im.frustumCulled=false;scene.add(im);}
  // pohon kelapa sederhana
  [[20,14],[-20,-12],[-22,6],[14,-20],[-6,21],[22,-14]].forEach(q=>{const x=X+q[0],z=Z+q[1],y=Y(x,z);if(y<1.2)return;palmAt(x,y,z,1.25,true);circles.push({x,z,r:.35,top:y+4.4});});
})();
function updPesta(dt){
  updBud(dt);if(P.x>-112)return;const stand=P.ground;
  for(const o of pesta.th){if(o.cd>0){o.cd-=dt;if(o.cd<=0&&o.bal)o.g.visible=true;}
    if(o.w>0){o.w=Math.max(0,o.w-dt);const k=o.w;if(o.sw)o.g.rotation.z=Math.sin(k*14)*.5*k;else if(o.shake)o.g.rotation.z=Math.sin(k*30)*.12*k;else if(o.m&&o.stand)o.m.emissiveIntensity=k*1.4;else if(o.id==='pinang')o.g.rotation.y+=dt*6*k;}
    const d=Math.hypot(o.x-P.x,o.z-P.z),near=d<o.r&&(!o.air||!stand)&&(!o.stand||stand)&&(!o.bal||o.g.visible);
    if(near&&!o.in&&o.cd<=0){o.in=true;o.fn(o);pestaTouch(o.id);}else if(!near&&d>o.r+.3)o.in=false;}
  for(const h of pesta.hop){const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz);if(d<3.2&&d>.01){if(h.t<=0){h.t=.5;noise(.05,.08,'bandpass',1800);tone(700,.08,'square',.04,300);pestaTouch('aym'+h.i);}h.vx=dx/d*6;h.vz=dz/d*6;}
    h.t-=dt;h.vx*=1-Math.min(1,dt*3);h.vz*=1-Math.min(1,dt*3);let nx=h.x+h.vx*dt,nz=h.z+h.vz*dt;if(Math.hypot(nx-S3.x,nz-S3.z)>22){h.vx=(S3.x-h.x)*.5;h.vz=(S3.z-h.z)*.5;nx=h.x;nz=h.z;}h.x=nx;h.z=nz;const sp=Math.hypot(h.vx,h.vz);
    h.g.position.set(h.x,terrainH(h.x,h.z)+(sp>.5?Math.abs(Math.sin(T0*18+h.i))*.35:0),h.z);if(sp>.5)h.g.rotation.y=Math.atan2(h.vx,h.vz);}
}
const COOP={dayung:1,bakiak:1,pinang:1};
const LOMBA={bakiak:['Bakiak Kompak','\u{1F97F}'],pinang:['Panjat Pinang','\u{1F381}'],dayung:['Dayung Kompak','\u{1F6F6}'],sepeda:['Balap Sepeda','\u{1F6B2}'],suit:['Suit','✊'],tambang:['Tarik Tambang','\u{1FAA2}'],karung:['Balap Karung','\u{1F3C3}'],kerupuk:['Makan Kerupuk','\u{1F358}']};
function lombaWins(){const l=save.lm||{};return['suit','tambang','karung','kerupuk'].filter(k=>l[k]>0).length;}
function pestaGoal(){const l=save.lm||{},T=(e,t,o)=>({e,t,x:o.x,z:o.z});
  for(const n of pesta.npc){const k=n.id.slice(3);if(!l[k])return T(LOMBA[k][1],'Ikut lomba '+LOMBA[k][0]+' bareng '+n.name,n);}
  if((save.pt||[]).length<12){const o=nearestOf(pesta.th,o=>save.pt.indexOf(o.id)<0);if(o)return T('\u{1F3AA}','Sentuh benda seru '+save.pt.length+'/12',o);}
  {const sb=save.sb||[],s2=save.sb2||[];for(let i=0;i<BUD.pl.length;i++)if(!sb[i])return T('\u{1F91D}','Injak dua pelat bareng temanmu, buka peti '+(i+1)+'/3',BUD.pl[i].a);if(s2.length<10){const o=nearestOf(BUD.st,o=>s2.indexOf(o.i)<0);if(o)return T('\u{1F31F}','Ambil bintang kembar sambil dekat temanmu '+s2.length+'/10',o);}}
  return{e:'\u{1F389}',t:'Kamu juara pesta! Ulangi lomba atau main berdua'};}
function pestaTalk(n){const k=n.id.slice(3),w=(save.lm||{})[k]||0;
  if(NET.on&&!NET.host){toast('Biar temanmu yang memilih lomba ya. Kamu ikut otomatis.',3);return;}
  say(n.name,[w?'Mau tanding '+LOMBA[k][0]+' lagi? Kamu sudah menang '+w+' kali!':'Halo Popo! Ini lomba '+LOMBA[k][0]+'. Berani coba?'],()=>{miniOpen(k,n.name);if(NET.on&&NET.host)miniStart(true);});}

// ---------- lomba: layar main sendiri, bisa lawan warga atau berdua di satu HP
const BEAT=.75;
const MG={id:null,two:false,run:false,ctx:null,W:800,H:400,t:0,p:null,rival:''};
const MGHELP={suit:'Pilih batu, kertas, atau gunting. Batu kalah dari kertas, kertas kalah dari gunting, gunting kalah dari batu. Yang lebih dulu menang 3 kali jadi juara.',
  tambang:'Ketuk layar secepat-cepatnya buat menarik tali ke sisimu!',karung:'Ketuk tepat saat karung mendarat supaya lompat lagi. Kalau mengetuk waktu masih melayang, kamu tersandung.',kerupuk:'Kerupuknya berayun. Ketuk layar di mana saja saat lingkaran menyala kuning buat menggigit. Lima gigitan dan kamu menang!',
  dayung:'Ini lomba kerja sama. Dayung bergantian dengan temanmu: kamu, lalu teman, lalu kamu lagi. Kalau main sendiri, teman bot ikut mendayung. Sampai di garis akhir sebelum waktu habis!',
  bakiak:'Ini lomba kerja sama. Kalian berdiri di satu bakiak panjang. Ketuk tepat saat lingkaran putih menyentuh lingkaran kuning, bareng temanmu, supaya melangkah. Kalau main sendiri, teman bot ikut melangkah.',
  pinang:'Ini lomba kerja sama. Satu anak menahan di bawah, satu anak memanjat. Pemanjat mengetuk hanya saat temannya sedang menahan kuat. Kalau main sendiri, teman bot yang menahan. Ambil hadiah di puncak sebelum waktu habis!',
  sepeda:'Sepedamu melaju sendiri. Ketuk buat melompati batang kayu dan batu. Jangan melompat waktu ada awan Gumpil di atas! Lompat di puncak gundukan bikin tambah ngebut.'};
function miniOpen(k,rival){MG.id=k;MG.rival=rival||'Warga';MG.run=false;MG.p=null;MG.btn=null;state='mini';for(const q in keys)keys[q]=false;$('mgTitle').textContent='Lomba '+LOMBA[k][0];$('mgHelp').textContent=MGHELP[k]+(touchUI?'':k==='suit'?' Di PC: pemain 1 tekan A, S, D untuk batu, kertas, gunting. Pemain 2 tekan J, K, L. Kalau main dari dua PC, tiap pemain pakai A, S, D.':' Di PC: pemain 1 tekan Spasi, pemain 2 tekan Enter. Kalau main dari dua PC, tiap pemain tekan Spasi.');$('mgStart').style.display='flex';$('mgEnd').style.display='none';$('mgOne').textContent=COOP[k]?'Main dengan teman bot':'Lawan warga';show('mini');miniSize();miniDraw();}
function miniSize(){const c=$('mg');if(!c||!c.getContext)return;const r=c.getBoundingClientRect?c.getBoundingClientRect():{width:800,height:400},d=Math.min(window.devicePixelRatio||1,2);MG.W=Math.max(320,r.width||800);MG.H=Math.max(200,r.height||400);c.width=MG.W*d;c.height=MG.H*d;MG.ctx=c.getContext('2d');if(MG.ctx&&MG.ctx.setTransform)MG.ctx.setTransform(d,0,0,d,0,0);}
function miniStart(two){if(NET.on&&!NET.host)return;MG.two=two||NET.on;MG.run=true;MG.t=-2.4;MG.fx=[];MG.sh=0;MG.cnt=4;MG.over=0;MG.win=-1;$('mgStart').style.display='none';$('mgEnd').style.display='none';sfx.check();
  const k=MG.id;if(k==='suit')MG.p={sc:[0,0],pick:[-1,-1],ph:0,pt:0,ai:0};
  else if(k==='tambang')MG.p={x:0,ai:.4,pull:[0,0]};
  else if(k==='karung')MG.p={pos:[0,0],air:[0,0],st:[0,0],ai:.5};
  else if(k==='dayung')MG.p={pos:0,last:1,tl:40,wob:0,bot:0,str:[0,0]};
  else if(k==='bakiak')MG.p={pos:0,tl:45,wob:0,tb:[-1,-1],ft:0,hop:0};
  else if(k==='pinang')MG.p={pos:0,tl:45,sup:0,rest:0,slip:0,cl:0,bot:.6};
  else if(k==='sepeda'){const ob=[];let d=14;for(let i=0;i<22;i++){const r=Math.random();ob.push([d,r<.42?0:r<.62?1:r<.82?2:3]);d+=9+Math.random()*7;}MG.p={pos:[0,0],v:[9,9],air:[0,0],st:[0,0],hit:[-1,-1],ob,len:d+6,bo:[0,0]};}
  else MG.p={bite:[0,0],cd:[0,0],ph:[0,1.9],ai:1,chomp:[0,0]};miniSize();if(NET.on)netSend({t:'start',id:MG.id});}
function mgFx(dt){if(MG.sh>0)MG.sh-=dt;if(!MG.fx)MG.fx=[];for(const f of MG.fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;}MG.fx=MG.fx.filter(f=>f.t>0);}
function mgPuff(x,y,n,c,sp,g){if(!MG.fx)MG.fx=[];if(MG.fx.length>160)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.3+Math.random())*sp;MG.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.6,g:g===undefined?600:g,t:.5+Math.random()*.6,c:Array.isArray(c)?c[i%c.length]:c,s:3+Math.random()*5});}}
// bot lomba: tempo ikut tingkat tantangan dan makin gesit tiap kali pemain menang (hanya Biasa dan Jagoan)
function mgBf(){const d=srDf();return[1.25,.95,.74][d]*(d?Math.max(.72,1-(save.mgw||0)*.035):1);}
function miniEnd(w){if(MG.over)return;MG.over=1;if(!MG.two&&w===0)save.mgw=(save.mgw||0)+1;try{MG.endAt=performance.now();}catch(e){}MG.win=w;MG.run=false;MG.cf=3;mgPuff(MG.W*(w?.72:.28),MG.H*.4,60,['#e2382f','#fff','#ffd84a','#4aa3ff','#5cc46a'],MG.H*.9,500);noise(1.2,.12,'bandpass',1400);noise(.9,.08,'highpass',3000,.15);const me=w===0;if(!save.lm)save.lm={};
  if(COOP[MG.id]?me:(me||MG.two)){save.lm[MG.id]=(save.lm[MG.id]||0)+1;save.coins+=5;persist();sfx.win();stkCheck();}else sfx.over();
  if(NET.on&&NET.host)netSend({t:'end',w,p:MG.p});
  $('mgRes').textContent=COOP[MG.id]?(me?(MG.id==='pinang'?'Kalian kompak sekali! Hadiahnya dapat!':'Kalian kompak sekali! Sampai garis akhir!'):'Waktunya habis. Coba lagi bareng-bareng ya!'):NET.on?((w===0)===NET.host?'Hore, kamu menang!':'Temanmu menang. Seru!'):MG.two?(w===0?'Pemain kiri menang!':'Pemain kanan menang!'):(me?'Hore, Popo menang! Dapat 5 koin.':MG.rival+' menang. Coba lagi yuk!');$('mgEnd').style.display='flex';hud();}
function miniClose(){const walk=NET.on;if(walk){BUD.net=true;netSend({t:'walk'});}else netStop();MG.run=false;MG.id=null;MG.p=null;state='play';show(null);hud();if(walk){if(onStb())toast('Kalian sekarang main bareng di Stumble Popo!',3);else{if(P.x>-112)sail3(true);toast('Kalian sekarang jalan bareng di Pulau Pesta!',3);}}}
// sisi 0 = kiri (Popo), sisi 1 = kanan. a = pilihan suit 0..2 kalau ada
function miniTap(side,a,remote){const p=MG.p;if(!MG.run||!p||MG.t<0)return;if(NET.on&&!remote){if(!NET.host){netSend({t:'tap',a});return;}side=0;}if(!MG.two&&side===1)side=0;const k=MG.id;
  if(k==='suit'){if(p.ph!==0||p.pick[side]>=0||a===undefined)return;p.pick[side]=a;sfx.tap();}
  else if(k==='tambang'){p.x+=side?.045:-.045;p.pull[side]=.12;MG.sh=.08;mgPuff(MG.W*(side?.8:.2),MG.H*.72,2,'#d9c08a',MG.H*.25);if(side===0||MG.two)sfx.tap();}
  else if(k==='karung'){if(p.st[side]>0)return;if(p.air[side]>0){p.st[side]=.7;p.air[side]=0;noise(.1,.15,'lowpass',400);}else{p.air[side]=.42;sfx.jump();mgPuff(MG.W*.1+p.pos[side]*MG.W*.76,MG.H*(.57+side*.27),4,'#e9dcc0',MG.H*.2);}}
  else if(k==='dayung'){if(p.wob>0)return;if(side===p.last){p.wob=.6;MG.sh=.15;tone(160,.2,'sine',.08,-50);return;}p.last=side;p.pos+=.03;p.str[side]=.3;sfx.splash();mgPuff(MG.W*(.3+p.pos*.4)+(side?30:-30),MG.H*.74,5,'#cfeeff',MG.H*.25);if(!MG.two&&side===0)p.bot=.22*mgBf();}
  else if(k==='bakiak'){if(p.wob>0)return;const b=Math.round(MG.t/BEAT);if(b<1||Math.abs(MG.t-b*BEAT)>.27){p.wob=.45;MG.sh=.1;tone(170,.15,'sine',.07,-40);return;}if(p.tb[side]===b)return;p.tb[side]=b;if(!MG.two&&side===0)p.tb[1]=b;sfx.tap();
    if(p.tb[0]===b&&p.tb[1]===b){p.pos+=1/14;p.ft^=1;p.hop=.25;tone(p.ft?330:392,.12,'square',.08);noise(.05,.15,'lowpass',700);mgPuff(MG.W*(.14+p.pos*.66),MG.H*.84,6,'#e9dcc0',MG.H*.2);}}
  else if(k==='pinang'){if(side===1){if(p.sup>0||p.rest>0)return;p.sup=1;tone(196,.25,'triangle',.1);mgPuff(MG.W*.5,MG.H*.86,5,'#e9dcc0',MG.H*.15);}
    else{if(p.slip>0)return;if(p.sup>0){p.pos+=.035;p.cl=.2;sfx.jump();mgPuff(MG.W*.5,MG.H*(.78-p.pos*.56),3,'#fff',MG.H*.15);}else{p.pos=Math.max(0,p.pos-.04);p.slip=.5;MG.sh=.12;tone(300,.3,'sawtooth',.05,-200);}}}
  else if(k==='sepeda'){if(p.air[side]>0||p.st[side]>0)return;p.air[side]=.62;sfx.jump();for(const o of p.ob)if(o[1]===2&&Math.abs(o[0]-p.pos[side])<1.6){p.bo[side]=1.6;tone(880,.2,'triangle',.1,300);mgPuff(MG.W*.3,MG.H*(.56+side*.24),8,'#ffe07a',MG.H*.3);}}
  else{if(p.cd[side]>0)return;const th=Math.sin(MG.t*2+p.ph[side]);if(Math.abs(th)<.45){p.bite[side]++;p.chomp[side]=.25;p.cd[side]=.4;MG.sh=.12;mgPuff(MG.W*(side?.72:.28),MG.H*.55,10,'#f3d28a',MG.H*.35);noise(.06,.2,'highpass',1800);tone(300,.08,'square',.06,-80);}else{p.cd[side]=.22;tone(180,.1,'sine',.06,-40);}}}
function miniStep(dt){const p=MG.p;if(NET.on&&!NET.host)return;if(!MG.run||!p)return;MG.t+=dt;mgFx(dt);if(MG.t<0){const c=Math.ceil(-MG.t/.8);if(c!==MG.cnt){MG.cnt=c;tone(c>0?520:880,.18,'triangle',.12);}if(NET.on){NET.tk=(NET.tk||0)+dt;if(NET.tk>.05){NET.tk=0;netSend({t:'s',p:MG.p,T:MG.t});}}return;}if(NET.on){NET.tk=(NET.tk||0)+dt;if(NET.tk>.05){NET.tk=0;netSend({t:'s',p:MG.p,T:MG.t});}}const k=MG.id,ai=!MG.two;
  if(k==='suit'){if(p.ph===0){if(ai&&p.pick[0]>=0&&p.pick[1]<0)p.pick[1]=Math.floor(Math.random()*3);if(p.pick[0]>=0&&p.pick[1]>=0){p.ph=1;p.pt=.9;}}
    else if(p.ph===1){p.pt-=dt;if(p.pt<=0){p.ph=2;p.pt=1.3;const a=p.pick[0],b=p.pick[1];p.rw=a===b?-1:((a+2)%3===b?0:1);if(p.rw>=0){p.sc[p.rw]++;sfx.coin();MG.sh=.2;mgPuff(MG.W*(p.rw?.62:.38),MG.H*.45,16,['#ffd84a','#fff'],MG.H*.5);}else sfx.tap();}}
    else{p.pt-=dt;if(p.pt<=0){if(p.sc[0]>=3)miniEnd(0);else if(p.sc[1]>=3)miniEnd(1);else{p.ph=0;p.pick=[-1,-1];}}}}
  else if(k==='tambang'){if(ai&&MG.t>.6){p.ai-=dt;if(p.ai<=0){p.ai=(.17+Math.random()*.12)*mgBf();p.x+=.045;p.pull[1]=.12;}}p.pull[0]-=dt;p.pull[1]-=dt;if(p.x<=-1)miniEnd(0);else if(p.x>=1)miniEnd(1);}
  else if(k==='karung'){for(let s=0;s<2;s++){if(p.st[s]>0)p.st[s]-=dt;if(p.air[s]>0){p.air[s]-=dt;p.pos[s]+=dt/.42*.07;if(p.air[s]<=0){p.air[s]=0;noise(.05,.1,'lowpass',500);}}}
    if(ai&&p.air[1]<=0&&p.st[1]<=0&&MG.t>.5){p.ai-=dt;if(p.ai<=0){p.ai=(.16+Math.random()*.22)*mgBf();p.air[1]=.42;}}if(p.pos[0]>=1)miniEnd(0);else if(p.pos[1]>=1)miniEnd(1);}
  else if(k==='dayung'){p.tl-=dt;if(p.wob>0)p.wob-=dt;p.str[0]-=dt;p.str[1]-=dt;if(p.bot>0){p.bot-=dt;if(p.bot<=0&&p.last===0){p.last=1;p.pos+=.03;p.str[1]=.3;mgPuff(MG.W*(.3+p.pos*.4)+30,MG.H*.74,5,'#cfeeff',MG.H*.25);}}if(p.pos>=1)miniEnd(0);else if(p.tl<=0)miniEnd(1);}
  else if(k==='bakiak'){p.tl-=dt;if(p.wob>0)p.wob-=dt;if(p.hop>0)p.hop-=dt;const b=Math.round(MG.t/BEAT);if(b!==p.bb){p.bb=b;if(b>=1)tone(b%2?262:294,.07,'triangle',.05);}if(p.pos>=.999)miniEnd(0);else if(p.tl<=0)miniEnd(1);}
  else if(k==='pinang'){p.tl-=dt;if(p.cl>0)p.cl-=dt;if(p.slip>0)p.slip-=dt;if(p.rest>0)p.rest-=dt;if(p.sup>0){p.sup-=dt;if(p.sup<=0)p.rest=.45;}else p.pos=Math.max(0,p.pos-.025*dt);
    if(ai&&p.sup<=0&&p.rest<=0){p.bot-=dt;if(p.bot<=0){p.bot=.25*mgBf();p.sup=1;tone(196,.25,'triangle',.1);}}if(p.pos>=1)miniEnd(0);else if(p.tl<=0)miniEnd(1);}
  else if(k==='sepeda'){for(let s=0;s<2;s++){if(p.st[s]>0)p.st[s]-=dt;if(p.air[s]>0)p.air[s]=Math.max(0,p.air[s]-dt);if(p.bo[s]>0)p.bo[s]-=dt;const tv=p.st[s]>0?3:p.bo[s]>0?15:10.5;p.v[s]+=(tv-p.v[s])*Math.min(1,dt*3);p.pos[s]+=p.v[s]*dt;
      for(let i=0;i<p.ob.length;i++){const o=p.ob[i];if(i<=p.hit[s]||Math.abs(o[0]-p.pos[s])>.7)continue;const up=p.air[s]>.08;if((o[1]<2&&!up)||(o[1]===3&&up)){p.hit[s]=i;p.st[s]=.9;p.air[s]=0;p.bo[s]=0;MG.sh=.15;noise(.15,.2,'lowpass',500);tone(200,.2,'sawtooth',.05,-90);mgPuff(MG.W*.3,MG.H*(.6+s*.24),8,'#e9dcc0',MG.H*.3);}}
      if(ai&&s===1&&p.air[1]<=0&&p.st[1]<=0)for(const o of p.ob){const dd=o[0]-p.pos[1];if(dd>0&&dd<(o[1]===2?.6:2.6)&&o[1]!==3&&!o.t){o.t=1;if(Math.random()<Math.min(.97,.78/mgBf())){p.air[1]=.62;if(o[1]===2)p.bo[1]=1.6;}}}}
    if(p.pos[0]>=p.len)miniEnd(0);else if(p.pos[1]>=p.len)miniEnd(1);}
  else{for(let s=0;s<2;s++){if(p.cd[s]>0)p.cd[s]-=dt;if(p.chomp[s]>0)p.chomp[s]-=dt;}
    if(ai){const th=Math.sin(MG.t*2+p.ph[1]);if(Math.abs(th)<.12&&p.cd[1]<=0){p.cd[1]=.6;if(Math.random()<Math.min(.9,.45/mgBf())){p.bite[1]++;p.chomp[1]=.25;}}}if(p.bite[0]>=5)miniEnd(0);else if(p.bite[1]>=5)miniEnd(1);}}
function miniDraw(){const x=MG.ctx;if(!x||!x.fillRect)return;const W=MG.W,H=MG.H,p=MG.p,k=MG.id,E=(t,px,py,s)=>{x.font=s+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,px,py);},
    T=(t,px,py,s,c)=>{x.font='800 '+s+'px "Baloo 2",Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=s*.22;x.strokeStyle='#2a1b4a';x.lineJoin='round';x.strokeText(t,px,py);x.fillStyle=c||'#fff';x.fillText(t,px,py);};
  x.save();if(MG.sh>0)x.translate((Math.random()-.5)*10*MG.sh/.2,(Math.random()-.5)*10*MG.sh/.2);
  const gr=x.createLinearGradient(0,0,0,H*.62);gr.addColorStop(0,'#58b8ff');gr.addColorStop(1,'#e6f7ff');x.fillStyle=gr;x.fillRect(-20,-20,W+40,H*.62+20);
  const sg=x.createRadialGradient(W*.84,H*.16,0,W*.84,H*.16,H*.3);sg.addColorStop(0,'rgba(255,244,190,1)');sg.addColorStop(.25,'rgba(255,236,150,.8)');sg.addColorStop(1,'rgba(255,236,150,0)');x.fillStyle=sg;x.fillRect(W*.5,0,W*.5,H*.5);
  x.fillStyle='#9fd98a';x.beginPath();x.moveTo(-20,H*.62);for(let i=0;i<=20;i++)x.lineTo(i/20*W,H*(.5-.06*Math.sin(i*.9)-.03*Math.sin(i*2.3)));x.lineTo(W+20,H*.62);x.fill();
  x.fillStyle='#7cc46e';x.beginPath();x.moveTo(-20,H*.62);for(let i=0;i<=20;i++)x.lineTo(i/20*W,H*(.56-.035*Math.sin(i*1.4+2)));x.lineTo(W+20,H*.62);x.fill();
  {const n=Math.floor(W/34),cl=['#e2574c','#4aa3ff','#ffd84a','#b07ae0','#ff8a3a','#5cc46a','#ff7a9c'];for(let i=0;i<n;i++){const cx=(i+.5)/n*W,b=Math.abs(Math.sin(MG.t*5+i*1.7))*H*.018*(MG.run||MG.over?1:.3),cy=H*.585-b;x.fillStyle=cl[i%7];x.beginPath();x.arc(cx,cy+H*.045,H*.036,Math.PI,0);x.fill();x.fillStyle='#f3d0a8';x.beginPath();x.arc(cx,cy,H*.022,0,6.283);x.fill();if(i%3===0){x.fillStyle=i%2?'#e2382f':'#fff';x.fillRect(cx+H*.02,cy-H*.05,H*.03,H*.02);x.fillStyle='#8a5a2b';x.fillRect(cx+H*.018,cy-H*.05,2,H*.05);}}}
  const gg=x.createLinearGradient(0,H*.62,0,H);gg.addColorStop(0,'#86d46c');gg.addColorStop(1,'#3f9c47');x.fillStyle=gg;x.fillRect(-20,H*.62,W+40,H*.38+20);
  x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<9;i++)if(i%2)x.fillRect(i/9*W,H*.62,W/9,H*.38);
  for(let i=0;i<24;i++){const fx=i/23*W,fy=26+Math.sin(i/23*Math.PI)*16+Math.sin(MG.t*3+i)*2;x.fillStyle=i%2?'#e2382f':'#fff';x.beginPath();x.moveTo(fx-9,fy);x.lineTo(fx+9,fy);x.lineTo(fx,fy+20);x.closePath();x.fill();}
  const me='\u{1F98A}',ri=MG.two?'\u{1F43B}':({ps_suit:'\u{1F438}',ps_tambang:'\u{1F9AB}',ps_karung:'\u{1F430}',ps_kerupuk:'\u{1F425}',ps_sepeda:'\u{1F994}',ps_dayung:'\u{1F426}',ps_bakiak:'\u{1F422}',ps_pinang:'\u{1F438}'})['ps_'+k]||'\u{1F438}';
  if(!p){E(me,W*.3,H*.55,H*.3);E(ri,W*.7,H*.55,H*.3);x.restore();return;}
  if(k==='suit'){const HN=['✊','✋','✌️'];T(p.sc[0]+'  :  '+p.sc[1],W/2,H*.2,H*.12,'#ffe07a');E(me,W*.2,H*.42,H*.2);E(ri,W*.8,H*.42,H*.2);
    const sh=p.ph===1?Math.sin(p.pt*20)*H*.03:0;
    if(p.ph===2){E(HN[p.pick[0]],W*.38,H*.45,H*.22);E(HN[p.pick[1]],W*.62,H*.45,H*.22);T(p.rw<0?'Seri!':p.rw===0?(MG.two?'Kiri menang!':'Popo menang!'):(MG.two?'Kanan menang!':MG.rival+' menang!'),W/2,H*.68,H*.09);}
    else{E(p.ph===1||p.pick[0]>=0?'✊':'❔',W*.38,H*.45+sh,H*.2);E(p.ph===1||p.pick[1]>=0?'✊':'❔',W*.62,H*.45-sh,H*.2);if(p.ph===1)T('Gunting, batu, kertas!',W/2,H*.68,H*.08);}
    MG.btn=[];const B=(side,a,bx,by,r)=>{MG.btn.push({side,a,x:bx,y:by,r});x.beginPath();x.arc(bx,by,r,0,6.283);x.fillStyle=p.pick[side]===a&&(!MG.two||p.ph===2)?'#ffe07a':'#fff';x.fill();x.lineWidth=4;x.strokeStyle='#2a1b4a';x.stroke();E(HN[a],bx,by+2,r*1.1);};
    const r=Math.min(H*.115,W*.06);if(NET.on){const me_=NET.host?0:1;for(let a=0;a<3;a++)B(me_,a,W/2+(a-1)*r*2.6,H*.87,r*1.1);}else if(MG.two){for(let a=0;a<3;a++){B(0,a,W*.08+a*r*2.4,H*.87,r);B(1,a,W*.92-(2-a)*r*2.4,H*.87,r);}}else for(let a=0;a<3;a++)B(0,a,W/2+(a-1)*r*2.6,H*.87,r*1.1);}
  else if(k==='tambang'){const cx=W/2+p.x*W*.3,y=H*.6;x.strokeStyle='#b9773a';x.lineWidth=H*.03;x.beginPath();x.moveTo(cx-W*.34,y);x.lineTo(cx+W*.34,y);x.stroke();x.fillStyle='#e2382f';x.fillRect(cx-4,y-H*.09,8,H*.09);
    x.strokeStyle='#fff';x.lineWidth=4;x.setLineDash&&x.setLineDash([8,8]);for(const lx of[W/2,W*.2,W*.8]){x.beginPath();x.moveTo(lx,H*.66);x.lineTo(lx,H*.95);x.stroke();}x.setLineDash&&x.setLineDash([]);
    E(me,cx-W*.3-(p.pull[0]>0?8:0),y-H*.06,H*.24);E(ri,cx+W*.3+(p.pull[1]>0?8:0),y-H*.06,H*.24);T(MG.two&&!NET.on?'Ketuk sisimu secepatnya!':'Ketuk, ketuk, ketuk!',W/2,H*.26,H*.09);}
  else if(k==='karung'){for(let s=0;s<2;s++){const ly=H*(.5+s*.27),px=W*.1+p.pos[s]*W*.76,j=p.air[s]>0?Math.sin((1-p.air[s]/.42)*Math.PI)*H*.13:0;x.fillStyle='rgba(255,255,255,.35)';x.fillRect(W*.08,ly+H*.07,W*.84,5);
      x.fillStyle='#fff';x.fillRect(W*.86,ly-H*.12,6,H*.2);E('\u{1F3C1}',W*.89,ly-H*.1,H*.09);x.save();x.translate(px,ly-j);if(p.st[s]>0)x.rotate(Math.sin(MG.t*30)*.3);x.fillStyle='#c79a5b';x.beginPath();x.ellipse?x.ellipse(0,H*.03,H*.07,H*.075,0,0,6.283):x.arc(0,H*.03,H*.07,0,6.283);x.fill();E(s?ri:me,0,-H*.05,H*.15);x.restore();}
    T(MG.two&&!NET.on?'Kiri: ketuk kiri. Kanan: ketuk kanan.':'Ketuk saat karung mendarat!',W/2,H*.26,H*.075);}
  else if(k==='dayung'){const wy=H*.66;x.fillStyle='#3fa9e6';x.fillRect(-20,wy,W+40,H);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;for(let i=0;i<7;i++){const yy=wy+H*.05*i+8;x.beginPath();for(let q=0;q<=W;q+=24)x.lineTo(q,yy+Math.sin(q*.03+MG.t*2+i)*4);x.stroke();}
    const bx=W*(.3+p.pos*.4),by=wy+H*.04+Math.sin(MG.t*3)*3;x.fillStyle='#fff';x.fillRect(W*.82,wy-H*.16,5,H*.2);E('\u{1F3C1}',W*.82+H*.04,wy-H*.13,H*.08);x.save();x.translate(bx,by);x.rotate(p.wob>0?Math.sin(MG.t*30)*.15:Math.sin(MG.t*2)*.03);x.fillStyle='#b9773a';x.beginPath();x.moveTo(-H*.2,-H*.03);x.quadraticCurveTo(0,H*.1,H*.2,-H*.03);x.closePath();x.fill();x.fillStyle='#8a5a2b';x.fillRect(-H*.2,-H*.045,H*.4,H*.02);E(me,-H*.08,-H*.1,H*.11);E(ri,H*.08,-H*.1,H*.11);x.strokeStyle='#e9c98f';x.lineWidth=5;for(let s=0;s<2;s++){const a=p.str[s]>0?.9:.3,ox=(s?1:-1)*H*.1;x.beginPath();x.moveTo(ox,-H*.06);x.lineTo(ox+(s?1:-1)*Math.sin(a)*H*.12,-H*.06+Math.cos(a)*H*.12);x.stroke();}x.restore();
    T('Waktu '+Math.max(0,Math.ceil(p.tl)),W/2,H*.2,H*.08,p.tl<10?'#ffb3b3':'#ffe07a');T(p.wob>0?'Ups, gantian ya!':MG.two&&!NET.on?(p.last===0?'Giliran kanan!':'Giliran kiri!'):(p.last===1||NET.on&&(p.last===(NET.host?1:0))?'Dayung!':'Tunggu temanmu…'),W/2,H*.33,H*.065);}
  else if(k==='bakiak'){const gy=H*.84,px=W*(.14+p.pos*.66),hop=p.hop>0?Math.sin(p.hop/.25*Math.PI)*H*.04:0;x.fillStyle='rgba(255,255,255,.35)';x.fillRect(W*.08,gy+H*.03,W*.84,5);x.fillStyle='#fff';x.fillRect(W*.86,gy-H*.2,6,H*.23);E('\u{1F3C1}',W*.89,gy-H*.17,H*.09);
    x.save();x.translate(px,gy-hop);if(p.wob>0)x.rotate(Math.sin(MG.t*30)*.12);for(const s of[0,1]){x.fillStyle=s?'#8a5a2b':'#b9773a';const lift=(p.ft===s&&p.hop>0)?H*.02:0;x.fillRect(-H*.17,-H*.005+s*H*.022-lift,H*.34,H*.018);}E(me,-H*.08,-H*.085,H*.14);E(ri,H*.08,-H*.085,H*.14);x.restore();
    const ph=MG.t/BEAT-Math.round(MG.t/BEAT),on=Math.abs(ph*BEAT)<.27&&MG.t>BEAT*.6,cx=W/2,cy=H*.42,R=H*.085;x.beginPath();x.arc(cx,cy,R,0,6.283);x.fillStyle=on?'#ffe07a':'rgba(255,255,255,.25)';x.fill();x.lineWidth=5;x.strokeStyle='#2a1b4a';x.stroke();
    const rr=R*(1+(ph<0?-ph:1-ph)*2.2);x.beginPath();x.arc(cx,cy,rr,0,6.283);x.lineWidth=5;x.strokeStyle='#fff';x.stroke();const b=Math.round(MG.t/BEAT);
    if(MG.two){for(const s of[0,1]){x.beginPath();x.arc(cx+(s?1:-1)*R*1.9,cy,R*.3,0,6.283);x.fillStyle=p.tb[s]===b?'#5cc46a':'rgba(255,255,255,.4)';x.fill();}}
    T('Waktu '+Math.max(0,Math.ceil(p.tl)),W/2,H*.2,H*.07,p.tl<10?'#ffb3b3':'#ffe07a');T(p.wob>0?'Ups, tunggu lingkarannya!':on?(b%2?'Kiri!':'Kanan!'):'Siap…',W/2,H*.6,H*.07);T(Math.round(p.pos*14)+'/14 langkah',W/2,H*.7,H*.045);}
  else if(k==='pinang'){const top=H*.2,bot=H*.86,cy=bot-H*.1-p.pos*(bot-H*.1-top-H*.05);x.strokeStyle='#6b4a2b';x.lineWidth=H*.035;x.beginPath();x.moveTo(W/2,bot);x.lineTo(W/2,top);x.stroke();x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=3;for(let i=0;i<9;i++){const yy=top+(bot-top)*i/9+((MG.t*8)%((bot-top)/9))*(p.sup>0?0:1);x.beginPath();x.moveTo(W/2-H*.017,yy);x.lineTo(W/2+H*.017,yy+6);x.stroke();}
    x.strokeStyle='#8a5a2b';x.lineWidth=4;x.beginPath();x.ellipse?x.ellipse(W/2,top,H*.16,H*.03,0,0,6.283):x.arc(W/2,top,H*.1,0,6.283);x.stroke();['\u{1F381}','\u{1F9F8}','\u{1F6B2}','\u{1FA81}','\u{1F36C}'].forEach((g,i)=>E(g,W/2+(i-2)*H*.075,top+H*.06+Math.sin(MG.t*3+i)*3,H*.07));
    if(p.sup>0){x.beginPath();x.arc(W/2,bot-H*.03,H*.11,0,6.283);x.fillStyle='rgba(255,224,122,.55)';x.fill();}E(ri,W/2+(p.sup>0?0:Math.sin(MG.t*9)*3),bot-H*.03,H*.15);
    x.save();x.translate(W/2+H*.02,cy);if(p.slip>0)x.rotate(Math.sin(MG.t*30)*.3);E(me,0,p.cl>0?-H*.015:0,H*.13);x.restore();
    T('Waktu '+Math.max(0,Math.ceil(p.tl)),W*.2,H*.2,H*.07,p.tl<10?'#ffb3b3':'#ffe07a');T(Math.round(Math.min(1,p.pos)*100)+'%',W*.8,H*.2,H*.07,'#ffe07a');
    const net=NET.on,meSup=net&&!NET.host;T(p.slip>0?'Licin! Tunggu temanmu menahan.':p.sup>0?(meSup?'Kamu menahan kuat!':'Panjat sekarang!'):(MG.two?(net?(meSup?'Ketuk buat menahan!':'Tunggu temanmu menahan…'):'Kanan: ketuk buat menahan!'):'Tunggu… temanmu ambil napas'),W/2,H*.95,H*.055,p.sup>0?'#ffe07a':'#fff');
    if(MG.two&&!net){T('Kiri memanjat',W*.2,H*.5,H*.045);T('Kanan menahan',W*.8,H*.5,H*.045);}}
  else if(k==='sepeda'){const sc=W/34;for(let s=0;s<2;s++){const gy=H*(.6+s*.24),px=W*.3,cam=p.pos[s];x.fillStyle='#c9a36b';x.fillRect(-20,gy,W+40,H*.035);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(-20,gy+H*.035,W+40,4);
      for(let i=0;i<8;i++){const tx=((i*9-(cam*.5)%9)*sc)%(W+80);x.fillStyle='#3f9c47';x.beginPath();x.arc(tx,gy-H*.1,H*.05,0,6.283);x.fill();x.fillStyle='#8a5a2b';x.fillRect(tx-3,gy-H*.07,6,H*.07);}
      for(const o of p.ob){const ox=px+(o[0]-cam)*sc;if(ox<-60||ox>W+60)continue;if(o[1]===0)E('\u{1FAB5}',ox,gy-H*.03,H*.08);else if(o[1]===1)E('\u{1FAA8}',ox,gy-H*.035,H*.085);else if(o[1]===2){x.fillStyle='#b98d55';x.beginPath();x.moveTo(ox-sc*2,gy);x.quadraticCurveTo(ox,gy-H*.09,ox+sc*2,gy);x.fill();}else{E('☁️',ox,gy-H*.2+Math.sin(MG.t*4+o[0])*4,H*.09);E('\u{1F620}',ox,gy-H*.195+Math.sin(MG.t*4+o[0])*4,H*.035);}}
      const fx_=px+(p.len-cam)*sc;if(fx_<W+60){x.fillStyle='#fff';x.fillRect(fx_,gy-H*.2,5,H*.2);E('\u{1F3C1}',fx_+H*.04,gy-H*.17,H*.08);}
      let hop=p.air[s]>0?Math.sin((1-p.air[s]/.62)*Math.PI)*H*.14:0;for(const o of p.ob)if(o[1]===2){const dd=Math.abs(o[0]-cam);if(dd<2)hop=Math.max(hop,(1-dd/2)*H*.06);}
      x.save();x.translate(px,gy-hop);if(p.st[s]>0)x.rotate(Math.sin(MG.t*28)*.35);else if(p.air[s]>0)x.rotate(-.18);const wr=H*.032,spin=cam*2.2;for(const wx of[-wr*1.5,wr*1.5]){x.strokeStyle='#2a1b4a';x.lineWidth=4;x.beginPath();x.arc(wx,-wr,wr,0,6.283);x.stroke();x.lineWidth=1.5;x.beginPath();x.moveTo(wx+Math.cos(spin)*wr,-wr+Math.sin(spin)*wr);x.lineTo(wx-Math.cos(spin)*wr,-wr-Math.sin(spin)*wr);x.stroke();}
      x.strokeStyle=s?'#4aa3ff':'#e2382f';x.lineWidth=5;x.beginPath();x.moveTo(-wr*1.5,-wr);x.lineTo(-wr*.2,-wr*2.4);x.lineTo(wr*1.2,-wr*2.4);x.lineTo(wr*1.5,-wr);x.moveTo(-wr*.2,-wr*2.4);x.lineTo(wr*.3,-wr);x.lineTo(-wr*1.5,-wr);x.stroke();E(s?ri:me,-wr*.1,-wr*3.9,H*.1);if(p.bo[s]>0){x.fillStyle='rgba(255,224,122,.8)';for(let i=0;i<3;i++)x.fillRect(-wr*3-i*14-Math.random()*8,-wr*(1+i*.9),18,3);}x.restore();
      x.fillStyle='rgba(255,255,255,.6)';x.fillRect(W*.2,H*(.09+s*.035)+34,W*.6,5);x.fillStyle=s?'#4aa3ff':'#e2382f';x.beginPath();x.arc(W*.2+Math.min(1,cam/p.len)*W*.6,H*(.09+s*.035)+36,7,0,6.283);x.fill();}
    T(MG.two&&!NET.on?'Kiri: ketuk kiri. Kanan: ketuk kanan.':'Ketuk buat lompat!',W/2,H*.3,H*.06);}
  else{for(let s=0;s<2;s++){const cx=W*(s?.72:.28),th0=Math.sin(MG.t*2+p.ph[s]),th=th0*.9,inz=Math.abs(th0)<.45,L=H*.34,kx=cx+Math.sin(th)*L,ky=H*.2+Math.cos(th)*L,sz=H*.1*(1-p.bite[s]*.13);
      x.strokeStyle='#8a5a2b';x.lineWidth=6;x.beginPath();x.moveTo(cx-W*.12,H*.2);x.lineTo(cx+W*.12,H*.2);x.stroke();x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(cx,H*.2);x.lineTo(kx,ky);x.stroke();
      x.fillStyle=inz?'rgba(255,224,122,.55)':'rgba(255,255,255,.18)';x.beginPath();x.arc(cx,H*.2+L,H*.15,0,6.283);x.fill();if(inz&&p.cd[s]<=0)T('Gigit!',cx,H*.2+L-H*.2,H*.07,'#ffe07a');
      if(p.bite[s]<5){x.fillStyle='#f3d28a';x.beginPath();x.arc(kx,ky,sz,0,6.283);x.fill();x.strokeStyle='#c79a5b';x.lineWidth=3;x.stroke();}
      E(s?ri:me,cx,H*.72+(p.chomp[s]>0?-H*.05:0),H*.22);T(p.bite[s]+'/5',cx,H*.92,H*.08,'#ffe07a');if(p.cd[s]>0)T('Meleset!',cx,H*.42,H*.06,'#ffb3b3');}
    T('Ketuk di mana saja saat lingkaran menyala!',W/2,H*.1+30,H*.065);}
  if(MG.fx)for(const f of MG.fx){x.globalAlpha=Math.min(1,f.t*2);x.fillStyle=f.c;x.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s);}x.globalAlpha=1;
  if(MG.run&&MG.t<0){const c=Math.ceil(-MG.t/.8),s=1+((-MG.t/.8)%1)*.5;x.fillStyle='rgba(20,30,60,.25)';x.fillRect(-20,-20,W+40,H+40);T(c>0?String(c):'Mulai!',W/2,H*.5,H*.26*s,'#ffe07a');}
  x.restore();
}
function miniFrame(dt){if(state!=='mini')return;miniStep(dt);if(!MG.run)mgFx(dt);miniDraw();}
(()=>{const c=$('mg');if(!c||!c.addEventListener)return;
  c.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,side=px<r.width/2?0:1;
    if(MG.id==='suit'&&MG.btn){let b=null,bd=1e9;for(const q of MG.btn){const d=Math.hypot(q.x-px,q.y-py);if(d<q.r*1.5&&d<bd){bd=d;b=q;}}if(b)miniTap(b.side,b.a);}else miniTap(side);});
  window.addEventListener('keydown',e=>{if(state!=='mini'||e.repeat||(e.target&&e.target.tagName==='INPUT'))return;const k=e.key.toLowerCase();
    if(MG.id==='suit'){const a='asd'.indexOf(k),b='jkl'.indexOf(k);if(a>=0)miniTap(0,a);else if(b>=0)miniTap(1,b);}else if(k===' '||k==='a'||k==='s'||k==='d'){e.preventDefault();miniTap(0);}else if(k==='enter'||k==='j'||k==='k'||k==='l')miniTap(1);});
  window.addEventListener('resize',()=>{if(state==='mini')miniSize();});
  $('mgOne').onclick=()=>miniStart(false);$('mgNet').onclick=()=>{sfx.tap();netPanel();};$('netHost').onclick=()=>netHost();$('netJoin').onclick=()=>netJoin();$('netX').onclick=()=>{sfx.tap();netStop();$('mgNetP').style.display='none';$('mgStart').style.display='flex';};$('mgSwap').onclick=()=>{const ks=['suit','tambang','karung','kerupuk','sepeda','dayung','bakiak','pinang'];MG.id=ks[(ks.indexOf(MG.id)+1)%8];miniStart(true);};$('mgTwo').onclick=()=>miniStart(true);$('mgAgain').onclick=()=>miniStart(MG.two);$('mgDone').onclick=()=>{sfx.tap();miniClose();};$('mgBack').onclick=()=>{sfx.tap();miniClose();};
})();

// ---------- main dari dua HP: kode ruangan, tanpa nama, tanpa obrolan. Data lomba lewat sambungan langsung antar HP.
const NET={on:false,host:false,pc:null,dc:null,poll:0,to:0};
const NETFAIL='Belum bisa tersambung. Coba sambungkan kedua HP ke Wi-Fi yang sama, lalu buat ruangan baru.';
function netGiveUp(){if(NET.on)return;netStop();netMsg(NETFAIL);$('netCode').textContent='';}
function netMsg(t){const e=$('netMsg');if(e)e.textContent=t;}
function netPanel(){$('mgStart').style.display='none';$('mgEnd').style.display='none';$('mgNetP').style.display='flex';$('netCode').textContent='';netMsg('Satu anak membuat ruangan, satu lagi mengetik kodenya.');}
function netStop(){clearInterval(NET.poll);NET.poll=0;clearTimeout(NET.to);NET.to=0;try{if(NET.dc)NET.dc.close();}catch(e){}try{if(NET.pc)NET.pc.close();}catch(e){}NET.pc=NET.dc=null;NET.on=false;NET.host=false;BUD.net=false;const s=$('mgSwap');if(s)s.style.display='none';const a=$('mgAgain');if(a)a.style.display='';}
function netSend(o){try{if(NET.dc&&NET.dc.readyState==='open')NET.dc.send(JSON.stringify(o));}catch(e){}}
function netPC(){const pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}]});NET.pc=pc;pc.onconnectionstatechange=()=>{if(pc!==NET.pc)return;if(NET.on&&(pc.connectionState==='failed'||pc.connectionState==='disconnected'||pc.connectionState==='closed'))netLost();else if(!NET.on&&pc.connectionState==='failed')netGiveUp();};return pc;}
function netLost(){if(!NET.on)return;netStop();MG.run=false;$('mgEnd').style.display='none';$('mgStart').style.display=MG.id?'flex':'none';toast('Sambungan ke temanmu putus. Yuk sambung lagi.',3.5);}
function netWire(dc){NET.dc=dc;dc.onopen=()=>{NET.on=true;clearInterval(NET.poll);clearTimeout(NET.to);$('mgNetP').style.display='none';$('mgSwap').style.display=NET.host?'':'none';$('mgAgain').style.display=NET.host?'':'none';sfx.win();if(NET.host){if(BUD.ww){BUD.ww=0;miniClose();}else miniStart(true);}else{$('mgEnd').style.display='none';}};
  dc.onclose=()=>netLost();
  dc.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}if(!m||typeof m!=='object')return;
    if(m.t==='pos'){const x=+m.x,y=+m.y,z=+m.z,r=+m.r;if(isFinite(x)&&isFinite(y)&&isFinite(z)&&isFinite(r)){BUD.rx=x;BUD.ry=y;BUD.rz=z;BUD.rr=r;BUD.rt=1.5;}return;}
    if(m.t==='sp'){stNet(m);return;}
    if(m.t==='walk'){BUD.net=true;BUD.ww=0;MG.run=false;MG.id=null;MG.p=null;$('mgNetP').style.display='none';if(state==='mini'){state='play';show(null);hud();}if(onStb())toast('Kalian sekarang main bareng di Stumble Popo!',3);else{if(P.x>-112)sail3(true);toast('Kalian sekarang jalan bareng di Pulau Pesta!',3);}return;}
    if(m.t==='star'){budStar(m.i|0,true);return;}
    if(NET.host){if(m.t==='tap')miniTap(1,typeof m.a==='number'?m.a:undefined,true);}
    else if(m.t==='start'&&LOMBA[m.id]){if(state==='play'){state='mini';for(const q in keys)keys[q]=false;show('mini');}if(state!=='mini')return;miniSize();MG.id=m.id;MG.two=true;MG.run=true;MG.over=0;MG.p=null;$('mgEnd').style.display='none';$('mgStart').style.display='none';$('mgTitle').textContent='Lomba '+LOMBA[m.id][0];}
    else if(m.t==='s'&&m.p){MG.p=m.p;MG.t=+m.T||0;}
    else if(m.t==='end'){MG.p=m.p||MG.p;MG.run=false;MG.over=1;MG.win=m.w;if(m.w===1)sfx.win();else sfx.over();$('mgRes').textContent=COOP[MG.id]?(m.w===0?'Kalian kompak sekali! Berhasil!':'Waktunya habis. Coba lagi ya!'):m.w===1?'Hore, kamu menang!':'Temanmu menang. Seru!';$('mgEnd').style.display='flex';}};}
const netIce=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);r();}};pc.addEventListener('icegatheringstatechange',f);setTimeout(r,4000);});
async function netHost(){try{sfx.tap();netStop();if(typeof RTCPeerConnection==='undefined'){netMsg('HP ini belum bisa main dari dua HP.');return;}netMsg('Membuat ruangan…');NET.host=true;const pc=netPC();netWire(pc.createDataChannel('popo'));await pc.setLocalDescription(await pc.createOffer());await netIce(pc);
    const r=await fetch('api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({offer:pc.localDescription.sdp})}),j=await r.json();if(!j.code){netMsg('Ruangan belum bisa dibuat. Coba lagi sebentar ya.');return;}
    $('netCode').textContent=j.code;netMsg('Sebutkan kode ini ke temanmu. Menunggu teman masuk…');let n=0;
    NET.poll=setInterval(async()=>{if(++n>190){clearInterval(NET.poll);netMsg('Kodenya sudah kedaluwarsa. Buat ruangan lagi ya.');return;}try{const q=await(await fetch('api/room?w=1&code='+j.code+'&n='+n,{cache:'no-store'})).json();if(q.answer&&pc.signalingState==='have-local-offer'){clearInterval(NET.poll);await pc.setRemoteDescription({type:'answer',sdp:q.answer});netMsg('Teman ketemu! Menyambungkan…');NET.to=setTimeout(netGiveUp,30000);}}catch(e){}},1500);
  }catch(e){netMsg('Ruangan belum bisa dibuat. Periksa internetmu ya.');}}
async function netJoin(){try{sfx.tap();const code=($('netIn').value||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4){netMsg('Kodenya 4 huruf ya.');return;}netStop();if(typeof RTCPeerConnection==='undefined'){netMsg('HP ini belum bisa main dari dua HP.');return;}netMsg('Mencari ruangan…');
    let j={};for(let i=0;i<4&&!j.offer;i++){if(i){netMsg('Masih mencari ruangan…');await new Promise(r=>setTimeout(r,2000));}j=await(await fetch('api/room?code='+code+'&n='+i,{cache:'no-store'})).json();}if(!j.offer){netMsg('Ruangan tidak ketemu. Cek lagi kodenya ya.');return;}if(j.answer){netMsg('Ruangan itu sudah penuh.');return;}
    const pc=netPC();pc.ondatachannel=e=>netWire(e.channel);await pc.setRemoteDescription({type:'offer',sdp:j.offer});await pc.setLocalDescription(await pc.createAnswer());await netIce(pc);
    const w=await(await fetch('api/room',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({code,answer:pc.localDescription.sdp})})).json();if(!w.ok){netMsg('Ruangan itu sudah penuh. Minta temanmu membuat ruangan baru.');return;}netMsg('Kode benar! Menyambungkan ke temanmu, tunggu sebentar ya…');NET.to=setTimeout(netGiveUp,75000);
  }catch(e){netMsg('Belum bisa masuk. Periksa internetmu ya.');}}

// ---------- Sobat: Popo kedua di Pulau Pesta. Teman bot bernama Pipi, atau teman dari HP lain.
const BUD={a:null,x:0,y:0,z:0,r:0,net:false,ww:0,tk:0,pl:[],st:[],rt:0,rx:0,ry:0,rz:0,rr:0,mv:0,hint:0,vis:false};
function budStar(i,remote){const o=BUD.st[i];if(!o)return;if(!save.sb2)save.sb2=[];if(save.sb2.indexOf(i)>=0)return;save.sb2.push(i);o.m.visible=false;save.coins+=2;persist();sfx.coin();burst(o.x,o.y+1.2,o.z,14,0xffe27a,5,.12);toast('Bintang kembar '+save.sb2.length+'/10! Dapat 2 koin.',2);if(!remote&&NET.on)netSend({t:'star',i});stkCheck();hud();}
(()=>{const X=S3.x,Z=S3.z,Y=(x,z)=>terrainH(x,z);
  const a=makePopo();a.hats.topi.visible=true;a.g.scale.setScalar(.92);a.g.visible=false;scene.add(a.g);BUD.a=a;BUD.x=X+22;BUD.z=Z+2;
  const plate=(x,z,c)=>{const y=Y(x,z),m=new THREE.MeshLambertMaterial({color:c,emissive:0xffd84a,emissiveIntensity:0}),b=part(CYL,m,x,y+.06,z,1.1,.12,1.1);b.receiveShadow=true;scene.add(b);const r=part(TOR,0x8a5a2b,x,y+.07,z,1.12,1.12,.3);r.rotation.x=Math.PI/2;scene.add(r);return{x,z,m,on:0};};
  [[[-7,18],[7,18],[0,20.5]],[[-19,-3],[-19,4],[-21.5,.5]],[[10,-17],[15,-12],[14.5,-16.5]]].forEach((q,i)=>{const cx=X+q[2][0],cz=Z+q[2][1],cy=Y(cx,cz),g=new THREE.Group();g.position.set(cx,cy,cz);g.rotation.y=Math.atan2(X-cx,Z-cz);
    part(BOX,0xb9773a,0,.35,0,1.2,.7,.8,g);part(BOX,0xffd84a,0,.35,.41,.2,.25,.04,g);const lid=new THREE.Group();lid.position.set(0,.7,-.4);part(BOX,0x8a5a2b,0,.12,.4,1.25,.24,.85,lid);g.add(lid);scene.add(g);boxes.push({x0:cx-.6,x1:cx+.6,z0:cz-.6,z1:cz+.6,y0:cy,y1:cy+.9,dx:0,dy:0,dz:0,mv:null});
    BUD.pl.push({a:plate(X+q[0][0],Z+q[0][1],0xe2382f),b:plate(X+q[1][0],Z+q[1][1],0xffffff),lid,x:cx,z:cz,t:0,i});if((save.sb||[])[i])lid.rotation.x=-1.9;});
  for(let i=0;i<10;i++){const an=i/10*6.283+.3,r=i%2?16.5:6.5,x=X+Math.cos(an)*r,z=Z+Math.sin(an)*r,y=Y(x,z),m=part(ICO,shiny(0xffe27a,0x8a6a00),x,y+1.2,z,.36,.36,.36);scene.add(m);const m2=part(ICO,shiny(0xff9ad1,0x8a2a5a),.9,0,0,.55,.55,.55,m);BUD.st.push({i,x,y,z,m,m2});if((save.sb2||[]).indexOf(i)>=0)m.visible=false;}
  {const x=X+17,z=Z-4,y=Y(x,z);const p=part(CYL,0x8a5a2b,x,y+1,z,.08,2,.08);scene.add(p);const b=part(BOX,0xffffff,x,y+1.8,z,1.5,.7,.08);b.rotation.y=Math.PI/2;scene.add(b);const b2=part(BOX,0x4aa3ff,x,y+1.8,z,1.3,.5,.1);b2.rotation.y=Math.PI/2;scene.add(b2);circles.push({x,z,r:.2,top:y+2});
    kid.acts.push({get label(){return BUD.net?'Selesai main berdua':'Ajak teman dari HP lain';},r:2.4,o:{x,z},ok:()=>!kid.ride,fn:()=>{if(BUD.net){netStop();toast('Sambungan ditutup. Pipi si teman bot kembali menemanimu.',3);}else{miniOpen('suit','Teman');BUD.ww=1;netPanel();}}});}
})();
function updBud(dt){const a=BUD.a;if(!a)return;const here=P.x<-112,net=BUD.net&&NET.on;let show_=here;
  if(net){BUD.tk+=dt;if(BUD.tk>.1&&state==='play'){BUD.tk=0;netSend({t:'pos',x:+P.x.toFixed(2),y:+P.y.toFixed(2),z:+P.z.toFixed(2),r:+P.rot.toFixed(2)});}
    BUD.rt-=dt;show_=here&&BUD.rt>0&&BUD.rx<-112;if(show_){const k=Math.min(1,dt*12),ox=BUD.x,oz=BUD.z;if(Math.hypot(BUD.rx-BUD.x,BUD.rz-BUD.z)>8){BUD.x=BUD.rx;BUD.z=BUD.rz;BUD.y=BUD.ry;}BUD.x+=(BUD.rx-BUD.x)*k;BUD.y+=(BUD.ry-BUD.y)*k;BUD.z+=(BUD.rz-BUD.z)*k;let d=BUD.rr-BUD.r;d=Math.atan2(Math.sin(d),Math.cos(d));BUD.r+=d*k;BUD.mv=Math.hypot(BUD.x-ox,BUD.z-oz)/Math.max(dt,.001);}}
  else if(here){let tx,tz,stop=2.2;const d0=Math.hypot(P.x-BUD.x,P.z-BUD.z);if(!BUD.vis||d0>16){BUD.x=P.x-Math.sin(P.rot)*2;BUD.z=P.z-Math.cos(P.rot)*2;}
    tx=P.x;tz=P.z;for(const q of BUD.pl){const onA=Math.hypot(P.x-q.a.x,P.z-q.a.z)<1.4,onB=Math.hypot(P.x-q.b.x,P.z-q.b.z)<1.4;if(onA||onB){const o=onA?q.b:q.a;tx=o.x;tz=o.z;stop=.25;}}
    const dx=tx-BUD.x,dz=tz-BUD.z,d=Math.hypot(dx,dz);BUD.mv=0;if(d>stop){const v=Math.min(8.5,(d-stop)*5+1.5);let nx=BUD.x+dx/d*v*dt,nz=BUD.z+dz/d*v*dt;for(const c of circles){const cx=nx-c.x,cz=nz-c.z,cd=Math.hypot(cx,cz),rr=c.r+.45;if(cd<rr&&cd>.001&&Math.abs(c.x-S3.x)<40){nx=c.x+cx/cd*rr;nz=c.z+cz/cd*rr;}}const hit=(x,z)=>{for(const b of boxes)if(x>b.x0-.4&&x<b.x1+.4&&z>b.z0-.4&&z<b.z1+.4&&b.y1>BUD.y+.45&&b.y0<BUD.y+1&&Math.abs(b.x0-S3.x)<40)return true;return false;};if(hit(nx,nz)){if(!hit(nx,BUD.z))nz=BUD.z;else if(!hit(BUD.x,nz))nx=BUD.x;else{nx=BUD.x;nz=BUD.z;}}BUD.x=nx;BUD.z=nz;BUD.mv=v;BUD.r=Math.atan2(dx,dz);}else if(stop>1){let dr=Math.atan2(P.x-BUD.x,P.z-BUD.z)-BUD.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));BUD.r+=dr*Math.min(1,dt*4);}
    BUD.y=terrainH(BUD.x,BUD.z);
    if(!BUD.hint&&BUD.vis){BUD.hint=1;setTimeout(()=>{if(P.x<-112&&state==='play')toast('Pipi ikut jalan bareng kamu! Injak dua pelat bersama buat membuka peti.',4.5);},4200);}}
  BUD.vis=show_;a.g.visible=show_;if(!here)return;
  if(show_){const w=Math.min(1,BUD.mv/6),sw=Math.sin(T0*13)*.7*w;a.g.position.set(BUD.x,BUD.y+Math.abs(Math.sin(T0*13))*.06*w,BUD.z);a.g.rotation.y=BUD.r;a.legs[0].rotation.x=sw;a.legs[1].rotation.x=-sw;a.arms[0].rotation.x=-sw;a.arms[1].rotation.x=sw;a.tail.rotation.y=Math.sin(T0*3)*.3;}
  const on=o=>Math.hypot(P.x-o.x,P.z-o.z)<1.15||(show_&&Math.hypot(BUD.x-o.x,BUD.z-o.z)<1.15);
  for(const q of BUD.pl){const A=on(q.a),B=on(q.b);q.a.m.emissiveIntensity=A?.9:0;q.b.m.emissiveIntensity=B?.9:0;if((A?1:0)+(B?1:0)!==q.n){q.n=(A?1:0)+(B?1:0);if(q.n)tone(q.n===2?660:440,.15,'triangle',.08);}
    if(A&&B&&q.t<=0){q.t=6;if(!save.sb)save.sb=[];const first=!save.sb[q.i];save.sb[q.i]=1;save.coins+=first?10:2;persist();sfx.win();burst(q.x,terrainH(q.x,q.z)+1.2,q.z,30,0xffd84a,6,.14);toast(first?'Kompak! Peti terbuka, dapat 10 koin.':'Kompak lagi! Dapat 2 koin.',3);stkCheck();hud();}
    if(q.t>0)q.t-=dt;const open=(save.sb||[])[q.i]?-1.9:0;q.lid.rotation.x+=(open-q.lid.rotation.x)*Math.min(1,dt*5);}
  const close=show_&&Math.hypot(P.x-BUD.x,P.z-BUD.z)<7;for(const o of BUD.st){if(!o.m.visible)continue;o.m.rotation.y+=dt*2;o.m.position.y=o.y+1.2+Math.sin(T0*2+o.i)*.15;o.m.scale.setScalar(close?.36:.22);if(close&&Math.hypot(P.x-o.x,P.z-o.z)<1.3&&Math.abs(P.y-o.y)<2.5)budStar(o.i);}
}
