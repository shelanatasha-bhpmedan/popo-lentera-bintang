// ================= Seru: lima cara main yang berbeda. Dipakai Cerita Lentera dan Gerbang Kejutan.
// umpet (cari yang bersembunyi, petunjuk panas-dingin), irama (ingat urutan nyala), gembala (giring ke kandang),
// cincin (lewati cincin berurutan), hujan (tangkap yang jatuh). Tidak ada waktu dan tidak ada hukuman: salah berarti coba lagi.
const SR={m:null,run:null,port:null,pil:-1,tipT:0,last:''};
const SRK={umpet:'Cari anak ayam yang bersembunyi',irama:'Injak lentera sesuai urutan nyalanya',gembala:'Giring anak ayam ke kandang',cincin:'Lewati cincin sesuai urutan',hujan:'Tangkap bintang yang jatuh'};
const SRE={umpet:'\u{1F425}',irama:'\u{1F3B5}',gembala:'\u{1F423}',cincin:'\u2B55',hujan:'\u{1F320}'};
function srSave(){if(!save.kj)save.kj={lv:1,n:0};return save.kj;}
// Tingkat tantangan: 0 Santai (tidak bisa gagal), 1 Biasa (bawaan), 2 Jagoan. Gagal berarti ulang babak itu dari dekat, koin dan hasil lama tidak hilang.
const DFN=['Santai','Biasa','Jagoan'];
function srDf(){return save.df===0||save.df===2?save.df:1;}
function srDfSet(v){save.df=v;persist();const b=$('btnDf');if(b)b.textContent='Tantangan: '+DFN[srDf()];}
function srFail(m,msg){m.h=m.h0;m.miss=0;m.fails=(m.fails||0)+1;try{tone(220,.3,'triangle',.1,-80);}catch(e){}toast(msg+(m.fails>=3?' Kalau terlalu sulit, tingkat Santai ada di menu jeda.':''),m.fails>=3?5:3.2);hud();}
function srY(x,z){return groundAt(x,z,99).y;}
function srLand(x,z,il){if(il===5&&(x>S6.x+.5||Math.abs(z-S6.z)>8.5))return false;return cerOnLand(x,z,il);}
function srCentre(il,ph){const c=cerSpots(il,12,ph);let best=null,bR=0;
  for(const p of c){let R=0;for(const r of[6,5,4,3]){let ok=true;for(let a=0;a<8&&ok;a++){const x=p.x+Math.cos(a*.785)*r,z=p.z+Math.sin(a*.785)*r;if(!srLand(x,z,il)||Math.abs(srY(x,z)-p.y)>.7)ok=false;}if(ok){R=r;break;}}
    if(R>bR){bR=R;best=p;}}
  if(!best)best=c[0]||{x:P.x,z:P.z,y:P.y};return{x:best.x,z:best.z,y:best.y,R:Math.max(3,bR)};}
function srChick(col){const g=new THREE.Group();g.userData.nolod=true;part(SPH,col||0xffe07a,0,.3,0,.27,.26,.3,g);part(SPH,col||0xffe07a,0,.62,.1,.19,.18,.19,g);part(CONE,0xff9f3c,0,.6,.3,.06,.12,.06,g).rotation.x=Math.PI/2;
  for(const s of[-1,1]){part(SPH,0x2a1b4a,s*.08,.67,.25,.03,.035,.02,g).castShadow=false;part(SPH,col||0xffe07a,s*.25,.32,-.02,.07,.14,.16,g);}return g;}
function srClear(){const m=SR.m;if(!m)return;for(const g of m.gs)scene.remove(g);SR.m=null;}
function srAdd(m,g){scene.add(g);m.gs.push(g);return g;}
function srNote(i){try{tone([392,494,587,784,880,988,1175,1319][i%8],.22,'triangle',.16);}catch(e){}}
function srMake(k,il,ph,lv,n,h0,own){srClear();lv=Math.max(1,Math.min(9,lv||1));const df=srDf();lv=Math.max(1,Math.min(9,lv+(df-1)*2));const m={k,il,lv,df,n,h:Math.min(h0||0,n),own,gs:[],done:false,t:0,x:undefined,z:undefined,hint:'',miss:0,fails:0};m.h0=k==='hujan'||k==='cincin'?0:m.h;if(k==='hujan'||k==='cincin')m.h=0;
  if(k==='umpet'){const sp=cerSpots(il,n,ph);m.n=n=Math.min(n,sp.length)||1;m.h=Math.min(m.h,n);m.o=sp.map((p,i)=>{const g=srAdd(m,srChick());g.position.set(p.x,p.y,p.z);g.visible=false;return{g,x:p.x,y:p.y,z:p.z,got:i<m.h,j:0};});m.o.forEach(o=>{if(o.got){o.g.visible=true;}});m.cip=0;m.puf=1.5;
    const nd=df===0?0:df===1?1:3,dp=cerSpots(il,nd+n,ph+2.2).filter(p=>!sp.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<5)).slice(0,nd);m.dec=dp.map(p=>{const g=srAdd(m,srChick(0x6fcf6a));g.position.set(p.x,p.y,p.z);g.visible=false;return{g,x:p.x,y:p.y,z:p.z,got:false,j:0};});}
  else if(k==='irama'){const c=srCentre(il,ph),d=Math.max(2.1,c.R*.5);m.c=c;m.x=c.x;m.z=c.z;m.cols=[0xff5f6d,0x4aa3ff,0xffd23c,0x5cc46a];
    m.o=m.cols.map((col,i)=>{const a=i*Math.PI/2,x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d,y=srY(x,z),g=new THREE.Group();g.userData.nolod=true;g.position.set(x,y,z);const pad=part(CYL,shiny(col,0x000000),0,.07,0,.95,.14,.95,g);pad.castShadow=false;const lamp=part(SPH,basic(col,{transparent:true,opacity:.25}),0,1.5,0,.34,.42,.34,g);lamp.castShadow=false;part(CYL,0x6b4a2a,0,.75,0,.05,1.3,.05,g);const gl=glow(col,3.2,g,1.5,.0);srAdd(m,g);return{g,x,y,z,pad,lamp,gl,lit:0,on:false,col};});
    m.len=1+Math.min(3,Math.ceil(lv/2))+m.h;m.seq=[];m.ph='tunggu';m.i=0;m.st=0;}
  else if(k==='gembala'){const c=srCentre(il,ph);m.c=c;m.x=c.x;m.z=c.z;m.R=c.R+(il===5?0:4);const pen=new THREE.Group();pen.userData.nolod=true;pen.position.set(c.x,c.y,c.z);part(TOR,shiny(0xffd23c,0x8a5a00),0,.12,0,2,2,.5,pen).rotation.x=Math.PI/2;
    for(let a=0;a<10;a++){if(a===0)continue;part(CYL,0x8a5a3a,Math.cos(a*.628)*2,.4,Math.sin(a*.628)*2,.08,.8,.08,pen);}const fl=part(CYL,basic(0xffe27a,{transparent:true,opacity:.25,depthWrite:false}),0,.05,0,1.9,.04,1.9,pen);fl.castShadow=false;glow(0xffe27a,4,pen,1,.5);srAdd(m,pen);
    m.o=[];for(let i=0;i<n;i++){let x=c.x,z=c.z;for(let t=0;t<30;t++){const a=ph*3+i*2.4+t*.9,r=Math.min(m.R-1,4.5+((i*5+t*3)%4));x=c.x+Math.cos(a)*r;z=c.z+Math.sin(a)*r;if(srLand(x,z,il))break;}
      const g=srAdd(m,srChick([0xffe07a,0xfff3d0,0xffb86b][i%3]));const in_=i<m.h;if(in_){x=c.x+Math.cos(i*2.1)*.9;z=c.z+Math.sin(i*2.1)*.9;}g.position.set(x,srY(x,z),z);m.o.push({g,x,z,in:in_,wa:i*1.7,j:i});}}
  else if(k==='cincin'){const sp=cerSpots(il,n,ph);m.n=n=Math.min(n,sp.length)||1;m.h=Math.min(m.h,n);const ord=[];let cur={x:P.x,z:P.z};const left=sp.slice();while(left.length){let bi=0,bd=1e9;left.forEach((p,i)=>{const d=Math.hypot(p.x-cur.x,p.z-cur.z);if(d<bd){bd=d;bi=i;}});cur=left.splice(bi,1)[0];ord.push(cur);}
    m.o=ord.map((p,i)=>{const g=new THREE.Group();g.userData.nolod=true;const hi=i%2?2.7:1.3;g.position.set(p.x,p.y+hi,p.z);const nx=ord[i+1]||ord[i-1]||p;g.rotation.y=Math.atan2(nx.x-p.x,nx.z-p.z);const r=part(TOR,basic(0xffd23c,{transparent:true,opacity:.9}),0,0,0,1.25,1.25,.45,g);r.castShadow=false;const gl=glow(0xffe27a,4.5,g,0,.0);srAdd(m,g);g.visible=i>=m.h;return{g,r,gl,x:p.x,z:p.z,y0:p.y,hi,bob:lv>=3&&i%3===2};});}
  else if(k==='hujan'){const c=srCentre(il,ph);m.c=c;m.x=c.x;m.z=c.z;m.R=c.R;const ring=new THREE.Group();ring.userData.nolod=true;ring.position.set(c.x,c.y,c.z);const f=part(new THREE.TorusGeometry(1,.025,6,44),basic(0xb57bff,{transparent:true,opacity:.8}),0,.12,0,c.R,c.R,c.R,ring);f.rotation.x=Math.PI/2;f.castShadow=false;srAdd(m,ring);
    m.o=[];m.sp=.6;m.mk=()=>{const a=Math.random()*6.28,r=Math.sqrt(Math.random())*m.R*.85,x=m.c.x+Math.cos(a)*r,z=m.c.z+Math.sin(a)*r,y=srY(x,z),wet=m.lv>=2&&Math.random()<.22,col=wet?0x6ec6ff:0xffd23c,g=new THREE.Group();g.userData.nolod=true;
      const s=part(wet?SPH:ICO,shiny(col,wet?0x1a5a9a:0xb88a00),0,0,0,.4,.5,.4,g);s.castShadow=false;glow(col,2.4,g,0,.7);g.position.set(x,y+13,z);srAdd(m,g);const sh=part(TOR,basic(col,{transparent:true,opacity:.8}),x,y+.08,z,1.3,1.3,.14);sh.rotation.x=Math.PI/2;sh.castShadow=false;srAdd(m,sh);
      const T=Math.max(1.7,3.3-m.lv*.18);m.o.push({g,sh,x,y,z,t:T,T,wet});};}
  SR.m=m;return m;}
function srRm(m,g){scene.remove(g);const i=m.gs.indexOf(g);if(i>=0)m.gs.splice(i,1);}
function srUpd(dt){const m=SR.m;if(!m||m.done)return;m.t+=dt;const k=m.k;
  if(k==='umpet'){let nd=1e9,no=null;for(const o of m.o){if(o.got){if(o.j>0){o.j-=dt;o.g.position.y=o.y+Math.abs(Math.sin(o.j*9))*.5;}o.g.rotation.y+=dt*2;continue;}const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<nd){nd=d;no=o;}}
    if(!no){m.done=true;return;}let tn=nd;for(const o of m.dec){if(o.got){if(o.j>0){o.j-=dt;o.g.position.y=o.y+Math.abs(Math.sin(o.j*8))*.9;o.g.position.x+=dt*2.5;if(o.j<=0)o.g.visible=false;}continue;}const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<nd)nd=d;if(d<2&&Math.abs(P.y-o.y)<3){o.got=true;o.g.visible=true;o.j=1.4;m.miss++;try{tone(160,.18,'square',.07);}catch(e){}toast('\u{1F438} Kwek! Ini katak, bukan anak ayam. Cari lagi ya.',2.4);}}m.x=undefined;m.z=undefined;m.hint=nd<4?'Panas sekali, dekat banget!':nd<9?'Panas!':nd<17?'Hangat':'Dingin, cari ke tempat lain';
    m.cip-=dt;if(m.cip<=0){m.cip=Math.max(.22,Math.min(2.4,nd/9));try{if(nd<30&&!save.muted)tone(1500+Math.max(0,20-nd)*45,.06,'sine',.07+Math.max(0,12-nd)*.01);}catch(e){}}
    if(m.df<2){m.puf-=dt;if(m.puf<=0){m.puf=2.6;burst(no.x,no.y+.3,no.z,4,0xfff3d0,1.4,.09);}}
    if(tn<2&&Math.abs(P.y-no.y)<3){no.got=true;no.g.visible=true;no.j=1.2;m.h++;sfx.heart();burst(no.x,no.y+.6,no.z,16,0xffe07a,5,.14);toast('\u{1F425} Ketemu! '+m.h+' dari '+m.n+'.',2);if(m.h>=m.n)m.done=true;hud();}}
  else if(k==='irama'){const near=Math.hypot(P.x-m.c.x,P.z-m.c.z)<m.c.R+5;for(const o of m.o){o.lit=Math.max(0,o.lit-dt*2.6);const u=Math.min(1,o.lit);o.lamp.material.opacity=.25+u*.75;if(o.gl)o.gl.material.opacity=u*.85;o.pad.position.y=.07-u*.03;}
    if(m.ph==='tunggu'){m.hint='Datangi empat lentera warna';if(near){m.seq=[];let last=-1;for(let i=0;i<m.len;i++){let v;do{v=Math.floor(Math.random()*4);}while(v===last);m.seq.push(v);last=v;}m.ph='lihat';m.i=0;m.st=.9;toast('\u{1F3B5} Lihat urutan nyalanya, lalu injak lentera dengan urutan yang sama.',3.2);}}
    else if(m.ph==='lihat'){m.hint='Perhatikan urutan nyalanya';m.st-=dt;if(m.st<=0){if(m.i<m.seq.length){const o=m.o[m.seq[m.i]];o.lit=1.5;srNote(m.seq[m.i]);m.i++;m.st=Math.max(.5,.8-m.lv*.03);}else{m.ph='injak';m.i=0;for(const o of m.o)o.on=Math.hypot(P.x-o.x,P.z-o.z)<1;}}}
    else{m.hint='Giliranmu: injak lentera ke '+(m.i+1)+' dari '+m.seq.length;if(!near){m.ph='tunggu';return;}
      m.o.forEach((o,i)=>{const on=Math.hypot(P.x-o.x,P.z-o.z)<1&&Math.abs(P.y-o.y)<1.2;if(on&&!o.on){o.lit=1.5;if(i===m.seq[m.i]){srNote(i);m.i++;if(m.i>=m.seq.length){m.h++;sfx.star();burst(m.c.x,m.c.y+1.5,m.c.z,22,0xffe27a,6,.16);if(m.h>=m.n){m.done=true;}else{m.len++;m.ph='lihat';m.i=0;m.st=1.6;toast('\u{1F3B5} Benar! Sekarang '+m.len+' nyala. '+m.h+' dari '+m.n+'.',2.6);}hud();}}
          else{try{tone(180,.25,'sawtooth',.08);}catch(e){}m.miss++;if(m.df>0&&m.miss>=3){m.miss=0;m.fails++;m.ph='tunggu';toast('Tiga kali keliru, urutannya diganti yang baru. Perhatikan baik-baik ya!',3);}else{m.ph='lihat';m.i=0;m.st=1.3;toast('Ups, bukan yang itu. Lihat lagi urutannya ya.'+(m.df>0?' Kesempatan '+(3-m.miss)+' lagi.':''),2.4);}}}o.on=on;});}}
  else if(k==='gembala'){const c=m.c,sp=(m.df>0?3.9:3.1)+m.lv*.24,zg=m.df===2?1:m.df===1?.6:0;let cnt=0;m.hint='Jalan di belakang anak ayam supaya lari ke kandang kuning';
    for(const o of m.o){const dc=Math.hypot(o.x-c.x,o.z-c.z);if(o.in&&m.df>0&&(o.inT=(o.inT||0)+dt)>(m.df===2?16:28)&&m.o.some(q=>!q.in)){o.in=false;o.inT=0;m.h--;const a=o.j*2.3+m.t;o.x=c.x+Math.cos(a)*3.6;o.z=c.z+Math.sin(a)*3.6;o.sT=0;toast('\u{1F423} Satu anak ayam bosan menunggu lalu keluar lagi. Giring lebih cepat ya!',2.8);hud();}
      if(o.in){cnt++;o.g.position.y=srY(o.x,o.z)+Math.abs(Math.sin(T0*5+o.j))*.12;o.g.rotation.y+=dt;continue;}
      if(dc<1.7){o.in=true;o.inT=0;m.h++;cnt++;sfx.heart();burst(o.x,c.y+.6,o.z,14,0xffe27a,5,.14);toast('\u{1F423} Masuk kandang! '+m.h+' dari '+m.n+'.',2);hud();continue;}
      let vx=0,vz=0;const dx=o.x-P.x,dz=o.z-P.z,dp=Math.hypot(dx,dz)||1;if(dp<4.2){const a=Math.atan2(dz,dx)+Math.sin(T0*3+o.j*2)*zg;vx=Math.cos(a)*sp;vz=Math.sin(a)*sp;}else{o.wa+=dt*.6;vx=Math.cos(o.wa)*.6;vz=Math.sin(o.wa*1.3)*.6;}
      if(dc<3.4+Math.min(6,m.t/25)){vx+=(c.x-o.x)/dc*2.2;vz+=(c.z-o.z)/dc*2.2;}else if(dc>m.R-1.5){vx+=(c.x-o.x)/dc*1.4;vz+=(c.z-o.z)/dc*1.4;}
      let nx=o.x+vx*dt,nz=o.z+vz*dt;const nd=Math.hypot(nx-c.x,nz-c.z);if(nd>m.R){nx=c.x+(nx-c.x)/nd*m.R;nz=c.z+(nz-c.z)/nd*m.R;}
      if(srLand(nx,nz,m.il)||nd<3){o.x=nx;o.z=nz;}else if(srLand(nx,o.z,m.il))o.x=nx;else if(srLand(o.x,nz,m.il))o.z=nz;else{o.x+=(c.x-o.x)/dc*sp*dt;o.z+=(c.z-o.z)/dc*sp*dt;}
      if(dp<4.5){o.sT=(o.sT||0)+dt;if(o.sT>3.5){if(Math.hypot(o.x-(o.sx||0),o.z-(o.sz||0))<.5){const hop=Math.min(dc-1,2.6);o.x+=(c.x-o.x)/dc*hop;o.z+=(c.z-o.z)/dc*hop;burst(o.x,c.y+.4,o.z,6,0xfff3d0,2,.1);}o.sT=0;o.sx=o.x;o.sz=o.z;}}
      const mv=Math.hypot(vx,vz);o.g.position.set(o.x,srY(o.x,o.z)+(mv>1?Math.abs(Math.sin(T0*14+o.j))*.18:0),o.z);if(mv>.3)o.g.rotation.y=Math.atan2(vx,vz);}
    const q=nearestOf(m.o,o=>!o.in);m.x=q?q.x:c.x;m.z=q?q.z:c.z;if(cnt>=m.n)m.done=true;}
  else if(k==='cincin'){const o=m.o[m.h];if(!o){m.done=true;return;}m.x=o.x;m.z=o.z;m.hint=o.hi>2?'Cincin ini tinggi, lompat ya':'Lari menembus cincin yang menyala';
    if(m.df>0&&m.h>0){m.tl-=dt;if(m.tl<=0){m.o.forEach(q=>q.g.visible=true);srFail(m,'\u23F1 Waktunya habis sebelum sampai cincin berikutnya. Ulang dari cincin pertama, kali ini lari lebih cepat!');return;}m.hint+=' \u00b7 sisa '+Math.ceil(m.tl)+' detik';}
    m.o.forEach((q,i)=>{if(i<m.h)return;const act=i===m.h;if(q.bob)q.g.position.y=q.y0+2+Math.sin(T0*1.6+i)*.8;q.r.material.opacity=act?.95:.28;q.r.scale.setScalar(act?1.25+Math.sin(T0*6)*.06:1.05);q.r.scale.z=.45;if(q.gl)q.gl.material.opacity=act?.7:0;if(act)q.g.rotation.y=Math.atan2(P.x-q.x,P.z-q.z);});
    const dx=o.x-P.x,dz=o.z-P.z,dy=o.g.position.y-(P.y+.7);if(dx*dx+dz*dz+dy*dy<2.4){o.g.visible=false;srNote(m.h);m.h++;const nq=m.o[m.h];if(nq)m.tl=(m.df===2?2:3)+Math.hypot(nq.x-o.x,nq.z-o.z)/(m.df===2?5.6:4.6);burst(o.x,o.g.position.y,o.z,14,0xffd23c,5,.14);if(m.h>=m.n){m.done=true;sfx.star();}else toast('\u2B55 '+m.h+' dari '+m.n+'!',1.4);hud();}}
  else if(k==='hujan'){const near=Math.hypot(P.x-m.c.x,P.z-m.c.z)<m.R+6;m.hint=near?'Berdiri di lingkaran bayangan sebelum bintangnya mendarat'+(m.df>0?' \u00b7 kesempatan '+(3-m.miss):''):'Datangi lingkaran ungu';
    if(near){m.sp-=dt;const max=m.lv>=4?2:1;if(m.sp<=0&&m.o.length<max){m.mk();m.sp=m.lv>=4?1.1:.5;}}
    for(let i=m.o.length-1;i>=0;i--){const o=m.o[i];o.t-=dt;const u=Math.max(0,o.t/o.T);o.g.position.y=o.y+.5+u*12.5;o.g.rotation.y+=dt*3;o.sh.scale.set(.5+u*.8,.5+u*.8,.14);
      if(o.t<=0){const hit=Math.hypot(P.x-o.x,P.z-o.z)<1.5&&Math.abs(P.y-o.y)<2.5;if(o.wet){if(hit){m.miss++;toast('\u{1F4A6} Byur! Itu tetes air, bukan bintang. Hindari yang biru ya.',2.4);burst(o.x,o.y+1,o.z,18,0x6ec6ff,5,.14);try{tone(300,.2,'sine',.1,-120);}catch(e){}}}
        else if(hit){m.h++;srNote(m.h);burst(o.x,o.y+1,o.z,16,0xffd23c,5,.15);if(m.h>=m.n){m.done=true;sfx.star();}else toast('\u{1F320} Dapat! '+m.h+' dari '+m.n+'.',1.5);hud();}
        else{burst(o.x,o.y+.3,o.z,6,0xffffff,2,.1);m.miss++;}
        if(m.df>0&&m.miss>=3&&!m.done){srRm(m,o.g);srRm(m,o.sh);m.o.splice(i,1);srFail(m,'\u{1F320} Tiga kali lepas. Hitungan mulai dari awal, ayo coba lagi!');continue;}
        srRm(m,o.g);srRm(m,o.sh);m.o.splice(i,1);}}}}
// ---------- Gerbang Kejutan: tiga babak acak yang beda tiap kali, levelnya naik pelan-pelan
function srPortal(il){if(SR.port){scene.remove(SR.port.g);SR.port=null;}SR.pil=il;if(il!==0&&il!==1&&il!==2)return;const p=cerSpots(il,1,7.7)[0];if(!p)return;
  const g=new THREE.Group();g.userData.nolod=true;g.position.set(p.x,p.y,p.z);[0xff5f6d,0xffd23c,0x5cc46a,0x4aa3ff,0xb57bff].forEach((c,i)=>{const r=part(TOR,basic(c),0,1.7,0,1.75-i*.17,1.75-i*.17,.35,g);r.castShadow=false;});
  const st=part(ICO,shiny(0xffe27a,0xffb000),0,1.7,0,.5,.62,.5,g);st.castShadow=false;glow(0xffe27a,5,g,1.7,.7);part(CYL,0xcfc6e2,0,.1,0,2,.2,2,g);scene.add(g);SR.port={g,st,x:p.x,y:p.y,z:p.z,cd:1.5};}
function srRunNext(){const r=SR.run;if(!r)return;if(r.i>=3){const sv=srSave(),lv=sv.lv,gain=6+lv*2;sv.n=(sv.n||0)+1;if(sv.lv<9)sv.lv++;save.coins+=gain;persist();sfx.win();CER.fw=8;CER.fwT=0;
    toast('\u{1F381} Gerbang Kejutan tamat! +'+gain+' koin.'+(sv.lv>lv?' Naik ke level '+sv.lv+', kejutan berikutnya sedikit lebih menantang.':' Kamu sudah di level tertinggi!'),5.5);SR.run=null;srClear();if(SR.port){SR.port.g.visible=true;SR.port.cd=4;}try{stkCheck();}catch(e){}hud();return;}
  const k=r.ks[r.i],lv=r.lv,n={umpet:3+Math.min(3,Math.floor(lv/2)),irama:2+Math.min(2,Math.floor(lv/3)),gembala:3+Math.min(3,Math.floor(lv/2)),cincin:6+Math.min(6,lv),hujan:5+Math.min(6,lv)}[k];
  srMake(k,r.il,Math.random()*6.28,lv,n,0,'kj');toast(SRE[k]+' Babak '+(r.i+1)+' dari 3: '+SRK[k]+'.',4);hud();}
function srRunStart(il){const all=['umpet','irama','gembala','cincin','hujan'];for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),t=all[i];all[i]=all[j];all[j]=t;}if(all[0]===SR.last){all.push(all.shift());}SR.last=all[0];
  SR.run={il,i:0,ks:all.slice(0,3),lv:srSave().lv};if(SR.port)SR.port.g.visible=false;sfx.check&&sfx.check();srRunNext();}
function seruGoal(){const r=SR.run,m=SR.m;if(!r||!m)return null;return{e:'\u{1F381}',s:'\u{1F381} '+m.h+'/'+m.n,t:'Gerbang Kejutan level '+r.lv+', babak '+(r.i+1)+'/3: '+SRK[m.k]+' '+m.h+'/'+m.n+(m.hint?' \u00b7 '+m.hint:''),x:m.x,z:m.z};}
function updSeru(dt){const il=isleNow();if(state!=='play')return;
  if(!save.dfTold&&T0>14){save.dfTold=1;persist();toast('Baru: misi sekarang bisa gagal lalu dicoba lagi, dan makin jauh makin sulit. Tingkat Santai, Biasa, atau Jagoan ada di menu jeda.',6.5);}
  if(SR.run&&SR.run.il!==il){SR.run=null;srClear();toast('Gerbang Kejutan berhenti karena Popo pindah pulau. Masuk gerbang pelangi lagi kapan saja.',3.5);}
  if(SR.pil!==il)srPortal(il);
  if(SR.m&&SR.m.il!==il)srClear();
  const hb=SR.m?SR.m.hint+SR.m.h:'';srUpd(dt);if(SR.m&&SR.m.hint+SR.m.h!==hb&&(SR.tipT-=dt)<=0){SR.tipT=.5;hud();}
  if(SR.run&&SR.m&&SR.m.done&&SR.m.own==='kj'){SR.run.i++;save.coins+=2;srClear();srRunNext();}
  const p=SR.port;if(p&&p.g.visible){p.g.rotation.y+=dt*.6;p.st.rotation.y+=dt*2;p.st.position.y=1.7+Math.sin(T0*2)*.15;if(p.cd>0)p.cd-=dt;
    else if(!SR.run&&!kid.ride&&!racing&&!kid.carry&&Math.hypot(P.x-p.x,P.z-p.z)<1.7&&Math.abs(P.y-p.y)<3)srRunStart(il);}}
try{STK.push({id:'kj1',e:'\u{1F381}',n:'Kejutan Pertama',h:'Tamatkan Gerbang Kejutan 1 kali',p:()=>[Math.min(1,(save.kj||{}).n||0),1]},{id:'kj5',e:'\u{1F308}',n:'Jagoan Kejutan',h:'Tamatkan Gerbang Kejutan 5 kali',p:()=>[Math.min(5,(save.kj||{}).n||0),5]},{id:'kj15',e:'\u{1F451}',n:'Raja Kejutan',h:'Tamatkan Gerbang Kejutan 15 kali',p:()=>[Math.min(15,(save.kj||{}).n||0),15]});}catch(e){}
