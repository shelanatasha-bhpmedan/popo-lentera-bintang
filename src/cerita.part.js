// ================= Cerita Lentera: misi lanjutan 3 babak di tiap pulau lama
// Jenis babak: umpet, irama, gembala, hujan (lihat seru.part.js), kumpul (ambil benda berkilau), kejar (sentuh Si Kilau yang kabur), datang (pergi ke suar), vr (tamatkan 1 babak misi VR).
// Kemajuan tersimpan per benda dan per babak. Tidak ada waktu, tidak ada gagal.
const CER={il:-1,objs:[],kil:null,bea:null,built:'',fw:0,fwT:0,tip:{}};
const CERD=[
  {n:'Lentera yang Hilang',e:'\u{1F3EE}',st:[{k:'kumpul',t:'Kumpulkan pecahan lentera',n:6,c:0xb57bff},{k:'umpet',t:'Cari anak ayam yang bersembunyi',n:4},{k:'vr',t:'Buka tombol peta, pilih Kapal Selam, lalu tamatkan 1 babak',v:'selam'}],fin:'Lentera desa menyala lagi! Warga Pulau Embun bersorak buat Popo.'},
  {n:'Rahasia Mercusuar',e:'\u{1F5FC}',st:[{k:'kumpul',t:'Kumpulkan daun perak',n:6,c:0xcfe8ff},{k:'irama',t:'Injak lentera sesuai urutan nyalanya',n:3},{k:'vr',t:'Buka tombol peta, pilih Teropong Bintang, lalu tamatkan 1 babak',v:'teropong'}],fin:'Mercusuar memancarkan cahaya pelangi! Nek Sasa bangga sekali.'},
  {n:'Karnaval Lentera',e:'\u{1F386}',st:[{k:'kumpul',t:'Tangkap balon yang lepas',n:6,c:0xff7fb0},{k:'gembala',t:'Giring anak ayam ke kandang',n:4},{k:'datang',t:'Pergi ke suar di tengah pulau buat menyalakan kembang api'}],fin:'Kembang api karnaval menyala! Seluruh Pulau Pesta bertepuk tangan.'},
  {n:'Permata Awan',e:'\u{1F48E}',st:[{k:'kumpul',t:'Lompat ambil permata di atas Checkpoint',n:8,c:0x7ad0ff},{k:'mulus',t:'Lewati tantangan berturut-turut tanpa jatuh'},{k:'vr',t:'Buka tombol peta, pilih Terjun Payung, lalu tamatkan 1 babak',v:'payung'}],fin:'Semua permata awan terkumpul! Langit Pulau Awan berkilau.'},
  {n:'Lencana Rahasia Wowo',e:'\u{1F396}',st:[{k:'kumpul',t:'Lompat ambil lencana di pos 1 sampai 6',n:6,c:0x9be36a},{k:'mulus',t:'Lewati pos latihan berturut-turut tanpa nyebur'},{k:'datang',t:'Lapor ke suar di garis akhir'}],fin:'Komandan Wowo memberi hormat: "Hidup Popowi!!" Semua lencana rahasia lengkap.'},
  {n:'Ayam Nakal Stumble',e:'\u{1F414}',st:[{k:'kejar',t:'Tangkap Si Kilau di lapangan gerbang',n:3},{k:'kumpul',t:'Kumpulkan telur emas di lapangan',n:6,c:0xffd23c},{k:'kejar',t:'Si Kilau makin lincah, tangkap lagi',n:5}],fin:'Piala Kilau jadi milik Popo! Teman-teman bot ikut joget.'}];
function D0(il){return CERD[il].e;}
function cerSave(il){if(!save.cer)save.cer={};if(!save.cer[il])save.cer[il]={s:0,g:[],h:0,v0:-1};return save.cer[il];}
function cerOnLand(x,z,il){const g=groundAt(x,z,99).y;if(il===5)return Math.abs(g-8)<.3;if(Math.abs(g-terrainH(x,z))>.25||g<1.5||g>7.5||slopeAt(x,z)>.45)return false;for(const c of circles)if(Math.hypot(c.x-x,c.z-z)<c.r+1.1)return false;return true;}
function cerSpots(il,n,ph){const C=[{x:0,z:14,a:9,b:44},{x:S2.x,z:S2.z,a:7,b:30},{x:S3.x,z:S3.z,a:7,b:27},null,null,{x:S6.x-3,z:S6.z,a:2.5,b:9}][il],out=[];
  for(let k=0;k<n*40&&out.length<n;k++){const a=ph+k*2.39996,r=C.a+(((k*37+ph*13)%100)/100)*(C.b-C.a),x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;
    if(il===0&&(z>112||Math.hypot(x-MT.x,z-MT.z)<16))continue;if(il===1&&z<124)continue;if(il===2&&x>-118)continue;if(il===5&&(x>S6.x+1||Math.abs(z-S6.z)>9))continue;
    if(!cerOnLand(x,z,il)||out.some(o=>Math.hypot(o.x-x,o.z-z)<6-(il===5?3:0)))continue;out.push({x,z,y:groundAt(x,z,99).y});}
  return out;}
function cerPoints(il,si){const d=CERD[il].st[si];
  if(il===3){const c=SKYR.cps;return(si===0?[1,2,3,4,5,6,7,8]:[10,12,14,16,18,20,22,24]).map(i=>c[Math.min(i,c.length-1)]).filter(Boolean).map(q=>({x:q.x,z:q.z,y:q.y+2.4,air:true}));}
  if(il===4){const c=KOP.cps;if(d.k==='datang'){const q=c[Math.min(KOP.FIN,c.length-1)];return[{x:q.x,z:q.z,y:q.y}];}return(si===0?[1,2,3,4,5,6]:[7,8,9,10,11,12]).map(i=>c[Math.min(i,c.length-1)]).filter(Boolean).map(q=>({x:q.x,z:q.z,y:q.y+2.4,air:true}));}
  if(d.k==='datang')return cerSpots(il,1,5.1);
  return cerSpots(il,d.k==='kejar'?7:d.n,si*1.7+il*.9+.3);}
function cerClear(){for(const o of CER.objs)scene.remove(o.g);CER.objs.length=0;if(CER.kil){scene.remove(CER.kil.g);CER.kil=null;}if(CER.bea){scene.remove(CER.bea.g);CER.bea=null;}if(SR.m&&SR.m.own==='cer')srClear();CER.built='';}
function cerGem(p,c,i){const g=new THREE.Group();g.position.set(p.x,p.y+(p.air?0:1.1),p.z);g.userData.nolod=true;const m=part(ICO,shiny(c,c),0,0,0,.42,.56,.42,g);m.castShadow=false;glow(c,2.6,g,0,.75);
  if(!p.air){const b=part(CYL,basic(c,{transparent:true,opacity:.22,depthWrite:false}),0,5,0,.16,10,.16,g);b.castShadow=false;}scene.add(g);return{g,i,x:p.x,y:g.position.y,z:p.z,got:false,air:!!p.air};}
function cerBuild(il){const sv=cerSave(il),D=CERD[il];cerClear();CER.il=il;CER.built=il+'_'+sv.s;if(sv.s>=3)return;const d=D.st[sv.s],pts=cerPoints(il,sv.s);
  if(d.k==='kumpul'){pts.forEach((p,i)=>{if(sv.g.indexOf(i)>=0)return;CER.objs.push(cerGem(p,d.c,i));});}
  else if(d.k==='kejar'&&pts.length){const g=new THREE.Group();g.userData.nolod=true;part(SPH,shiny(0xffe27a,0xffc23c),0,0,0,.34,.34,.34,g).castShadow=false;const w1=part(SPH,basic(0xffffff,{transparent:true,opacity:.7}),-.36,.12,0,.3,.06,.2,g),w2=part(SPH,basic(0xffffff,{transparent:true,opacity:.7}),.36,.12,0,.3,.06,.2,g);
    part(SPH,0x2a1b4a,-.12,.08,.3,.06,.08,.04,g);part(SPH,0x2a1b4a,.12,.08,.3,.06,.08,.04,g);glow(0xffe27a,2.4,g,0,.8);scene.add(g);const i0=sv.h%pts.length;CER.kil={g,pts,i:i0,x:pts[i0].x,y:pts[i0].y,z:pts[i0].z,mv:0,fx:0,fy:0,fz:0,w1,w2};g.position.set(pts[i0].x,pts[i0].y+1.3,pts[i0].z);}
  else if(d.k==='datang'&&pts.length){const p=pts[0],g=new THREE.Group();g.userData.nolod=true;g.position.set(p.x,p.y,p.z);part(CYL,basic(0xffe27a,{transparent:true,opacity:.3,depthWrite:false}),0,7,0,.7,14,.7,g).castShadow=false;part(TOR,shiny(0xffd23c,0xb88a00),0,.15,0,1.3,1.3,.5,g).rotation.x=Math.PI/2;glow(0xffe27a,5,g,1,.6);scene.add(g);CER.bea={g,x:p.x,y:p.y,z:p.z};}
  else if(SRK[d.k]){if(!SR.run){if(sv.h>=d.n)sv.h=d.n-1;srMake(d.k,il,sv.s*1.7+il*.9+.3,3+il,d.n,sv.h,'cer');}}
  else if(d.k==='vr'&&sv.v0<0){sv.v0=(vrSave()['n'+d.v]||0);persist();}}
function cerNext(il){const sv=cerSave(il),D=CERD[il];sv.s++;sv.g=[];sv.h=0;sv.v0=-1;save.coins+=8;persist();sfx.star();burst(P.x,P.y+1.4,P.z,24,0xffe27a,6,.16);
  if(sv.s>=3){save.coins+=12;persist();CER.fw=10;CER.fwT=0;sfx.win();toast(D.e+' '+D.fin+' +20 koin',5.5);stkCheck();}
  else toast(D.e+' '+D.n+': babak '+sv.s+' selesai, +8 koin. Babak '+(sv.s+1)+': '+D.st[sv.s].t+'.',5);
  cerBuild(il);hud();}
function cerGoal(il){if(il>5)return null;const sv=cerSave(il);if(sv.s>=3)return null;const D=CERD[il],d=D.st[sv.s],h=D.n+' '+(sv.s+1)+'/3: ';
  if(d.k==='kumpul'){const q=nearestOf(CER.objs,o=>!o.got);return{e:D.e,s:D.e+' '+sv.g.length+'/'+d.n,t:h+d.t+' '+sv.g.length+'/'+d.n,x:q?q.x:undefined,z:q?q.z:undefined};}
  if(d.k==='kejar'){const k=CER.kil;return{e:D.e,s:D.e+' '+sv.h+'/'+d.n,t:h+d.t+' '+sv.h+'/'+d.n,x:k?k.x:undefined,z:k?k.z:undefined};}
  if(d.k==='datang'){const b=CER.bea;return{e:D.e,s:D.e+' babak 3',t:h+d.t,x:b?b.x:undefined,z:b?b.z:undefined};}
  if(d.k==='mulus'){const nd=[3,5,8][srDf()];return{e:D.e,s:D.e+' '+Math.min(sv.h,nd)+'/'+nd+' tanpa jatuh',t:h+d.t+' '+Math.min(sv.h,nd)+'/'+nd};}
  if(SRK[d.k]){const m=SR.m&&SR.m.own==='cer'?SR.m:null;return{e:D.e,s:D.e+' '+sv.h+'/'+d.n+(m&&m.hint?' '+m.hint:''),t:h+d.t+' '+sv.h+'/'+d.n+(m&&m.hint?' \u00b7 '+m.hint:''),x:m?m.x:undefined,z:m?m.z:undefined};}
  return{e:D.e,s:D.e+' babak 3',t:h+d.t};}
function updCer(dt){const il=isleNow();if(il>5||state!=='play'){if(il>5&&CER.built)cerClear();return;}const sv=cerSave(il),key=il+'_'+sv.s;if(CER.built!==key)cerBuild(il);
  if(!CER.tip[il]&&sv.s<3&&T0>6){CER.tip[il]=1;if(sv.s===0&&!sv.g.length&&!sv.h)toast(CERD[il].e+' Cerita baru di pulau ini: '+CERD[il].n+'. Cari benda yang berkilau!',4.5);}
  if(CER.fw>0){CER.fwT-=dt;if(CER.fwT<=0){CER.fwT=.45;CER.fw--;const a=rand(0,6.28),r=rand(3,9);burst(P.x+Math.cos(a)*r,P.y+rand(5,9),P.z+Math.sin(a)*r,26,[0xff5f6d,0xffd23c,0x7ad0ff,0xb57bff,0x7be36a][CER.fw%5],7,.2);try{sfx.pop&&sfx.pop();}catch(e){}}}
  if(sv.s>=3)return;const d=CERD[il].st[sv.s];
  if(d.k==='kumpul'){for(const o of CER.objs){if(o.got)continue;o.g.rotation.y+=dt*1.8;o.g.position.y=o.y+Math.sin(T0*2+o.i)*.14;
      const dx=o.x-P.x,dz=o.z-P.z,dy=o.y-(P.y+.6);if(o.air?(dx*dx+dz*dz+dy*dy<2.6):(dx*dx+dz*dz<2.9&&Math.abs(dy)<3)){o.got=true;o.g.visible=false;sv.g.push(o.i);save.coins+=2;persist();sfx.heart();burst(o.x,o.y,o.z,14,d.c,5,.14);
        if(!CER.objs.some(q=>!q.got)){cerNext(il);return;}toast(CERD[il].e+' '+sv.g.length+' dari '+d.n+'!',1.8);hud();}}}
  else if(d.k==='kejar'&&CER.kil){const k=CER.kil,g=k.g;k.w1.rotation.z=Math.sin(T0*22)*.7;k.w2.rotation.z=-Math.sin(T0*22)*.7;
    if(k.mv>0){k.mv-=dt;const u=1-Math.max(0,k.mv)/.9,e=u*u*(3-2*u);g.position.set(lerp(k.fx,k.x,e),lerp(k.fy,k.y+1.3,e)+Math.sin(u*3.14)*2.2,lerp(k.fz,k.z,e));}
    else{if(srDf()>0&&(k.wt=(k.wt||0)+dt)>(srDf()===2?5:8)){k.wt=0;let best=k.i,bd=-1;k.pts.forEach((p,i)=>{if(i===k.i)return;const dd=Math.hypot(p.x-P.x,p.z-P.z);if(dd>bd){bd=dd;best=i;}});k.fx=g.position.x;k.fy=g.position.y;k.fz=g.position.z;k.i=best;k.x=k.pts[best].x;k.y=k.pts[best].y;k.z=k.pts[best].z;k.mv=.9;toast('Si Kilau bosan menunggu lalu pindah tempat. Kejar lebih cepat!',2.2);return;}
      g.position.set(k.x+Math.sin(T0*1.7)*.5,k.y+1.3+Math.sin(T0*3)*.25,k.z+Math.cos(T0*1.3)*.5);g.rotation.y=Math.atan2(P.x-k.x,P.z-k.z);
      if(Math.hypot(P.x-k.x,P.z-k.z)<1.9&&Math.abs(P.y-k.y)<3){sv.h++;persist();sfx.heart();burst(k.x,k.y+1.3,k.z,16,0xffe27a,5,.14);
        if(sv.h>=d.n){cerNext(il);return;}let best=k.i,bd=-1;k.pts.forEach((p,i)=>{if(i===k.i)return;const dd=Math.hypot(p.x-P.x,p.z-P.z)+((i*7+sv.h*3)%5);if(dd>bd){bd=dd;best=i;}});
        k.fx=g.position.x;k.fy=g.position.y;k.fz=g.position.z;k.i=best;k.x=k.pts[best].x;k.y=k.pts[best].y;k.z=k.pts[best].z;k.mv=.9;toast('Hihi, kena! Si Kilau kabur lagi. '+sv.h+' dari '+d.n+'.',2.2);hud();}}}
  else if(d.k==='mulus'){const st=il===3?SKYR.st:KOP.st,nd=[3,5,8][srDf()];if(CER.mil!==il){CER.mil=il;CER.mst=st;CER.fell=0;}if(CER.fell){CER.fell=0;if(sv.h>0){sv.h=0;toast(D0(il)+' Jatuh! Hitungan tanpa jatuh mulai lagi dari 0. Ayo, kamu bisa!',2.8);hud();}}
    if(st>CER.mst){sv.h+=st-CER.mst;persist();if(sv.h>=nd){CER.mst=st;cerNext(il);return;}toast(D0(il)+' '+sv.h+' dari '+nd+' tanpa jatuh!',1.8);hud();}CER.mst=st;}
  else if(SRK[d.k]){if(SR.run)return;const m=SR.m;if(!m||m.own!=='cer'||m.k!==d.k){cerBuild(il);return;}if(m.h>sv.h){sv.h=m.h;persist();}if(m.done){cerNext(il);return;}}
  else if(d.k==='datang'&&CER.bea){const b=CER.bea;b.g.rotation.y+=dt;if(Math.hypot(P.x-b.x,P.z-b.z)<2.6&&Math.abs(P.y-b.y)<3.5){cerNext(il);return;}}
  else if(d.k==='vr'){if(sv.v0<0){sv.v0=(vrSave()['n'+d.v]||0);persist();}if((vrSave()['n'+d.v]||0)>sv.v0){cerNext(il);return;}}}
try{CERD.forEach((D,il)=>STK.push({id:'cer'+il,e:D.e,n:D.n,h:'Tamatkan 3 babak cerita '+D.n,p:()=>[Math.min(3,((save.cer||{})[il]||{}).s||0),3]}));}catch(e){}
