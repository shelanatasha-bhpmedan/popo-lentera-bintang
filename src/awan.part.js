// ================= Pulau Awan: lintasan rintangan di atas awan dengan pos singgah.
// Jatuh tidak mengurangi hati: Popo kembali ke pos terakhir.
const S4={x:150,z:40};
const SKYR={cp:0,cps:[],t:0,run:false,tiles:[],movers:[],fan:null,u:null,uni:null,br:null,fin:null,meter:null,L:26,bx0:S4.x+37,by:9.35,
  pushers:[],orbit:[],FIN:25,st:0,dyn:[],rs:[],CK:{0:1,1:1,3:1,5:1,7:1,10:1,13:1,16:1,19:1,22:1},SP:{3:1,7:1,13:1,19:1},
  names:['Batu Loncat','Jembatan Goyang','Ubin Pelangi','Kincir Angin','Karusel Awan','Lorong Pendorong','Trampolin Awan','Lift Awan','Titian Sempit','Ubin Kedip','Ban Berjalan','Lorong Angin','Bola Gelinding','Palu Ayun','Jamur Pantul','Awan Menyusut','Jembatan Runtuh','Lompat Tali','Labirin Awan','Kejar Bintang','Tombol Jembatan','Awan Feri','Awan Ringan','Angin Naik','Bianglala','Puncak Awan'],
  tips:['Lompati batu awan sampai ke seberang','','Lari cepat di ubin pelangi sebelum hilang','Lompati kincir, lalu naik pegas merah','Naik karusel awan, lalu lompat ke seberang','Lewati lorong, lompati balok pendorong','Pantul dari pegas ke pegas','Tunggu lift sejajar, lalu lompat','Jalan pelan di titian sempit','Lompat saat ubin berikutnya muncul','Lawan arah ban berjalan','Tahan dorongan angin dari samping','Hindari bola yang menggelinding','Lewat saat palu menjauh','Pantul dari jamur ke jamur','Lompat saat awan sedang besar','Lari terus, jembatannya runtuh di belakangmu','Lompati tali yang menyapu lantai','Cari jalan keluar labirin','Ambil 5 bintang supaya jembatan muncul','Injak tombol, lalu lari sebelum jembatan hilang','Naik awan feri, pindah di tengah','Di sini lompatanmu melayang jauh','Masuk tiupan angin supaya terangkat','Naik bianglala sampai ke seberang']};
function skyGo(){kidOff(true);$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();
  SKYR.cp=0;SKYR.st=0;SKYR.t=0;SKYR.run=false;SKYR.spinT=0;for(const r of SKYR.rs)r();const c=SKYR.cps[0];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;updCam(0,true);sfx.check();
  for(const q of SKYR.cps)if(q.ck)q.fm.color.setHex(q.i?0xe2382f:0x5cc46a);
  toast('Selamat datang di Pulau Awan! Lompati rintangan sampai Puncak Awan. Kalau jatuh, kamu balik ke checkpoint terakhir.',5);hud();}
function skyBack(msg){CER.fell=1;const c=SKYR.cps[srDf()===0?Math.max(SKYR.cp,Math.min(SKYR.st,SKYR.FIN-1)):SKYR.cp];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;sfx.splash();burst(c.x,c.y+.5,c.z,12,0xffffff,4,.14);toast(msg||'Ups! Popo balik ke checkpoint terakhir. Coba lagi ya.',2.4);}
function skyKnock(vx,vz){if(skB)return false;P.vx=vx;P.vz=vz;P.vy=4.5;P.kb=.3;P.ground=false;noise(.12,.15,'lowpass',600);tone(220,.15,'square',.05,-60);burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);return true;}
function skyGoal(){const T=(e,t,o)=>o?{e,t,x:o.x,z:o.z}:{e,t};if(kid.ride==='uni')return T('\u{1F3AA}','Jaga titik tetap di tengah. Geser ke kiri atau kanan');const st=SKYR.st;
  if(st>=SKYR.FIN)return T('\u{1F3C6}','Kamu sampai di Puncak Awan! Ulangi buat waktu lebih cepat');
  if(st===1)return T('\u{1F3AA}','Naik sepeda roda satu, seberangi jembatan gantung',{x:SKYR.bx0-1.5,z:S4.z});
  return T('\u{2601}\u{FE0F}',(st+1)+'/25 '+SKYR.names[st]+': '+SKYR.tips[st],SKYR.cps[st+1]);}
(()=>{const X=S4.x,Z=S4.z,WH=0xffffff,cloud=(x,z,w,d,top,c)=>addBox(x,z,w,d,top-.8,top,c||0xeaf4ff,WH);
  const cpAt=(i,x,z,w,top)=>{const ck=!!SKYR.CK[i],b=addBox(x,z,w,w,top-.8,top,ck?0xffe9a8:0xeaf4ff,ck?0xffd84a:WH),fm=new THREE.MeshLambertMaterial({color:i?0xe2382f:0x5cc46a});if(ck){const p=part(CYL,0x8a5a2b,x-w/2+.6,top+1.5,z-w/2+.6,.07,3,.07);scene.add(p);const f=part(BOX,fm,x-w/2+1.15,top+2.6,z-w/2+.6,1,.6,.05);scene.add(f);}SKYR.cps.push({i,x,y:top,z,fm,b,ck,sp:!!SKYR.SP[i]});};
  // pos 0 dan batu loncat
  cpAt(0,X,Z,9,8);
  [[7.5,0,8,0],[11.5,1.6,8.3,1],[15.5,-1.2,8.6,0],[19.5,.8,9,0],[23.5,-1,9,1],[27.5,.5,9,0]].forEach((q,i)=>{const b=cloud(X+q[0],Z+q[1],2.8,2.8,q[2],[0xffe3ee,0xe3f1ff,0xfff3cf][i%3]);addCoin(X+q[0],Z+q[1],q[2]+1);if(q[3]){b.mv={ax:'y',base:q[2],range:0,spd:0,t:0};SKYR.movers.push({b,z0:Z+q[1],ph:i,amp:2.2});}});
  cpAt(1,X+33,Z,6.5,9);
  // jembatan gantung: papan sempit, tali, tiang
  {const L=SKYR.L,x0=SKYR.bx0,g=new THREE.Group();g.userData.nolod=1;scene.add(g);SKYR.br=g;for(let i=0;i<=26;i++){const t=i/26,x=x0+t*L,y=SKYR.by-.35-Math.sin(t*Math.PI)*.9;const pl=part(BOX,i%2?0xc98f4e:0xb9773a,x,y,Z,.8,.08,.62,g);pl.receiveShadow=true;if(i%2===0)for(const s of[-1,1]){part(CYL,0xe9dcc0,x,y+.5,Z+s*.34,.018,1,.018,g);}}
    for(const s of[-1,1]){for(let i=0;i<26;i++){const t=(i+.5)/26,x=x0+t*L,y=SKYR.by+.75-Math.sin(t*Math.PI)*.9,r=part(CYL,0xe9dcc0,x,y,Z+s*.34,.025,L/26+.05,.025,g);r.rotation.z=Math.PI/2-Math.cos(t*Math.PI)*.1;}for(const ex of[x0-.3,x0+L+.3]){const p=part(CYL,0x8a5a2b,ex,SKYR.by+.3,Z+s*.42,.08,2.6,.08);scene.add(p);}}
    const u=new THREE.Group(),w=part(TOR,0x2a1b4a,0,.34,0,.34,.34,.5,u);w.rotation.y=Math.PI/2;const hub=part(CYL,0xffd84a,0,.34,0,.3,.06,.3,u);hub.rotation.z=Math.PI/2;part(CYL,0xe2382f,0,.62,0,.04,.56,.04,u);part(BOX,0x2a1b4a,0,.92,0,.3,.07,.36,u);u.userData.nolod=1;u.position.set(x0-1.5,9,Z);scene.add(u);SKYR.uni=u;SKYR.wheel=w;
    kid.acts.push({label:'Naik sepeda roda satu',r:2.3,o:{x:x0-1.5,z:Z},ok:()=>!kid.ride&&P.x>120&&P.z>-90&&P.y>8,fn:()=>skyUniOn()});}
  cpAt(2,X+67,Z,6.5,9);
  // ubin pelangi yang hilang setelah diinjak
  [0xff7a9c,0xff8a3a,0xffd84a,0x5cc46a,0x4aa3ff,0xb07ae0,0xff7a9c,0xff8a3a].forEach((c,i)=>{const x=X+72.2+i*2.5,z=Z+[0,1.3,-1.1,.9,-1.4,.4,-.8,0][i],top=9+i*.14,b=addBox(x,z,2.3,2.3,top-.4,top,c,c);SKYR.tiles.push({b,t:0,st:0,y0:top-.4,y1:top});if(i%2)addCoin(x,z,top+1);});
  cpAt(3,X+95,Z,6,10.2);
  // kincir angin: balok berputar yang harus dilompati
  {const cx=X+104.5,top=10.2;addBox(cx,Z,10,10,top-.8,top,0xe3f1ff,WH);const g=new THREE.Group();g.position.set(cx,top,Z);part(CYL,0x8a5a2b,0,.5,0,.35,1,.35,g);const arm=new THREE.Group();arm.position.y=.45;part(BOX,0xe2382f,0,0,0,9,.45,.45,arm);part(BOX,WH,2.2,0,0,1.2,.47,.47,arm);part(BOX,WH,-2.2,0,0,1.2,.47,.47,arm);g.add(arm);scene.add(g);circles.push({x:cx,z:Z,r:.45,top:top+1});SKYR.fan={x:cx,z:Z,y:top,arm,a:0,cd:0};
    for(const q of[[2.8,2.8],[-2.8,-2.8],[2.8,-2.8]])addCoin(cx+q[0],Z+q[1],top+1);
    cloud(cx+7.4,Z,3.4,3.4,top+.2,0xfff3cf);addSpring(cx+7.4,Z,18.5,true);}
  // karusel awan: pijakan yang berputar mengelilingi tiang
  cpAt(4,X+119,Z,6.5,14);
  {const cx=X+129.5,top=14;const pl=part(CYL,0xffd84a,cx,top-3,Z,.5,7,.5);scene.add(pl);const cap=part(SPH,0xe2382f,cx,top+.8,Z,.8,.8,.8);scene.add(cap);
    for(let i=0;i<5;i++){const b=addBox(cx,Z,2.7,2.7,top-.5,top,[0xffe3ee,0xe3f1ff,0xfff3cf,0xdff5e1,0xeadcff][i],WH);b.mv={ax:'y',base:top,range:0,spd:0,t:0};SKYR.orbit.push({b,cx,cz:Z,r:5.6,ph:i/5*6.283});}
    addCoin(cx,Z-5.6,top+1.2);addCoin(cx,Z+5.6,top+1.2);}
  cpAt(5,X+140,Z,6.5,14);
  // lorong pendorong: balok yang meluncur melintang, dilompati
  {const x0=X+144,top=14;addBox(x0+7.5,Z,15,3.4,top-.8,top,0xe3f1ff,WH);[3,7.5,12].forEach((dx,i)=>{const g=new THREE.Group();g.userData.nolod=1;part(BOX,[0xe2382f,0x4aa3ff,0x5cc46a][i],0,.6,0,1.3,1.2,2.6,g);part(BOX,WH,0,.6,0,1.34,.3,2.64,g);g.position.set(x0+dx,top,Z);scene.add(g);SKYR.pushers.push({g,x:x0+dx,z:Z,z0:Z,y:top,ph:i*2.1,spd:1.5+i*.25,cd:0,pz:Z});if(i<2)addCoin(x0+dx+2.2,Z,top+1);});}
  cpAt(6,X+163,Z,6,14);
  // trampolin awan: pegas beruntun naik ke puncak
  [[168.5,14],[174.5,16.5],[180.5,19]].forEach((q,i)=>{cloud(X+q[0],Z,3.4,3.4,q[1],[0xffe3ee,0xfff3cf,0xe3f1ff][i]);addSpring(X+q[0],Z,15.5,true);});
  // ---------- tantangan 8 sampai 25
  cpAt(7,X+188.5,Z,7,21.5);
  let cx=X+192,ny=21.5;const y=21.5,D=SKYR.dyn,dyn=(u)=>D.push({x:cx,u}),PAL=[0xffe3ee,0xe3f1ff,0xfff3cf,0xdff5e1,0xeadcff];
  const stub=b=>{b.mv={ax:'y',base:b.y1,range:0,spd:0,t:0};return b;};
  const shift=(b,dx,dz)=>{b.dx=dx;b.dz=dz;b.x0+=dx;b.x1+=dx;b.z0+=dz;b.z1+=dz;b.m.position.x+=dx;b.m.position.z+=dz;};
  const hide=(b,h)=>{if(h&&!b.hid){b.hid=1;b.y0-=80;b.y1-=80;b.m.visible=false;}else if(!h&&b.hid){b.hid=0;b.y0+=80;b.y1+=80;b.m.visible=true;}};
  const next=(i,len)=>{cx+=len;cpAt(i,cx+3.4,Z,6.8,ny);cx+=6.8;};
  const grp=(x,yy,z)=>{const g=new THREE.Group();g.userData.nolod=1;g.position.set(x,yy,z);scene.add(g);return g;};
  // 8 lift awan
  for(let i=0;i<4;i++){const b=cloud(cx+2.8+i*4.6,Z+(i%2?1:-1)*.8,3,3,y-1.6,PAL[i]);b.mv={ax:'y',base:y-1.6,range:3.2,spd:1.1+i*.15,t:i*1.7};addCoin(cx+2.8+i*4.6,Z+(i%2?1:-1)*.8,y+2.4);}
  next(8,19.3);
  // 9 titian sempit
  [[3.75,0],[10.2,1.9],[16.7,-1.3]].forEach((q,i)=>{addBox(cx+q[0],Z+q[1],5.5,.8,y-.5,y,0xc98f4e,0xb9773a);addCoin(cx+q[0],Z+q[1],y+1);});
  next(9,20.6);
  // 10 ubin kedip
  {const ts=[];for(let i=0;i<6;i++){const b=addBox(cx+2.5+i*3.3,Z+[0,.8,-.6,.7,-.8,0][i],2.6,2.6,y-.4,y,i%2?0x4aa3ff:0xff8a3a,i%2?0x7ad1ff:0xffb347);ts.push(b);}
    dyn(()=>{const ph=T0%3.4;ts.forEach((b,i)=>{const on=i%2?(ph>1.7||ph<.3):ph<2,warn=i%2?(ph<.3):(ph>1.65&&ph<2);hide(b,!on);const k=warn?.72:1;b.m.scale.x=b.m.scale.z=k;});});}
  next(10,21.3);
  // 11 ban berjalan
  {[[4.5,-3.6,0],[12.7,0,3.2],[20.9,-5,0]].forEach((q,i)=>{const bx=cx+q[0],b=addBox(bx,Z,7,3,y-.5,y,0x6b7a8f,0x8e9bb0),st=[];for(let k=0;k<4;k++){const m=part(BOX,0xffd84a,bx,y+.02,Z,q[2]?2.4:.35,.04,q[2]?.35:2.4);scene.add(m);st.push(m);}
      const X0=cx;D.push({x:X0,u:dt=>{st.forEach((m,k)=>{const o=((T0*(q[1]||q[2])*.5+k*1.6)%6.4+6.4)%6.4-3.2;if(q[2]){m.position.z=Z+o*.42;m.position.x=bx-2.4+k*1.6;}else m.position.x=bx+o;});if(P.on===b&&P.ground){P.x+=q[1]*dt;P.z+=q[2]*dt;}}});});}
  next(11,25.6);
  // 12 lorong angin
  {const x0=cx+1,x1=cx+23,b=addBox(cx+12,Z,22,3.6,y-.6,y,0xe3f1ff,WH),fl=[];for(let i=0;i<3;i++){const g=grp(cx+5+i*7,y,Z-1.6);part(CYL,0x8a5a2b,0,1.1,0,.05,2.2,.05,g);const f=new THREE.Group();f.position.y=2;part(BOX,0xe2382f,0,0,.5,.04,.4,1,f);g.add(f);fl.push(f);}
    dyn(dt=>{const w=Math.sin(T0*.9)*4.3+Math.sin(T0*2.3)*1.4;for(const f of fl){f.rotation.y=w>0?0:Math.PI;f.scale.z=.4+Math.min(1,Math.abs(w)/4);}if(!skB&&P.x>x0&&P.x<x1&&P.y>y-.5&&P.y<y+4&&Math.abs(P.z-Z)<4){P.z+=w*.8*dt;if(Math.random()<Math.abs(w)*.05)burst(P.x+rand(-2,2),P.y+1,P.z-Math.sign(w)*2,1,0xffffff,2,.07);}});}
  next(12,24.2);
  // 13 bola gelinding
  {const x0=cx+1.5,x1=cx+24.5;addBox(cx+13,Z,24,4.4,y-.6,y,0xdff5e1,WH);[-1.35,0,1.35].forEach((dz,i)=>{const m=part(SPH,[0xe2382f,0x4aa3ff,0xb07ae0][i],x1,y+.85,Z+dz,.85);const st=part(BOX,WH,0,0,0,2.02,.3,.3,m);st.scale.set(2.02/.85*.5,.18,.18);scene.add(m);m.userData.nolod=1;const o={m,x:x1-i*7,v:7+i*1.6,cd:0};
      dyn(dt=>{o.x-=o.v*dt;if(o.x<x0)o.x=x1;m.position.x=o.x;m.rotation.z+=o.v*dt/.85;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-o.x)<1.05&&Math.abs(P.z-(Z+dz))<1&&P.y<y+1.3&&P.y>y-.3&&skyKnock(-8,0))o.cd=.6;});});}
  next(13,26.2);
  // 14 palu ayun
  {addBox(cx+11,Z,20,2.8,y-.6,y,0xfff3cf,WH);[5,10.5,16].forEach((dx,i)=>{const L=4.9,g=grp(cx+dx,y+5.2,Z);part(CYL,0x8a5a2b,0,-L/2,0,.07,L,.07,g);part(BOX,[0xe2382f,0x4aa3ff,0x5cc46a][i],0,-L,0,1.3,1.2,1.5,g);for(const s of[-1,1]){const p=part(CYL,0x8a5a2b,cx+dx,y+2.6,Z+s*5.6,.1,5.4,.1);scene.add(p);}const bar=part(BOX,0x8a5a2b,cx+dx,y+5.3,Z,.16,.16,11.4);scene.add(bar);
      const o={cd:0,pz:Z},hx=cx+dx;dyn(dt=>{const a=Math.sin(T0*(1.5+i*.2)+i*2)*1.15,hz=Z+Math.sin(a)*L,hy=y+5.2-Math.cos(a)*L,v=hz-o.pz;o.pz=hz;g.rotation.x=-a;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-hx)<1.05&&Math.abs(P.z-hz)<1.15&&P.y<hy+.7&&P.y+1.3>hy-.7&&skyKnock(0,(v>=0?1:-1)*8))o.cd=.6;});});}
  next(14,22);
  // 15 jamur pantul
  for(let i=0;i<5;i++){const x=cx+2.6+i*4.1,z=Z+(i%2?.9:-.9);cloud(x,z,2.8,2.8,y-.6,PAL[i]);addSpring(x,z,10.5,false);}
  next(15,21);
  // 16 awan menyusut
  for(let i=0;i<5;i++){const x=cx+2.7+i*4.2,z=Z+(i%2?-.7:.7),b=cloud(x,z,3.4,3.4,y,PAL[i]);addCoin(x,z,y+1);dyn(()=>{const s=3.4*(.42+.58*(.5+.5*Math.sin(T0*1.2+i*1.3)));b.x0=x-s/2;b.x1=x+s/2;b.z0=z-s/2;b.z1=z+s/2;b.m.scale.x=b.m.scale.z=s/3.4;});}
  next(16,22.2);
  // 17 jembatan runtuh
  {const pl=[],o={run:false,t:0};for(let i=0;i<14;i++)pl.push(addBox(cx+1.8+i*1.6,Z,1.6,2.2,y-.3,y,i%2?0xc98f4e:0xb9773a,i%2?0xd9a55c:0xc98f4e));const x0=cx,rs=()=>{o.run=false;o.t=0;pl.forEach(b=>{hide(b,false);b.m.position.y=y-.15;});};SKYR.rs.push(rs);
    dyn(dt=>{if(!o.run){if(pl.indexOf(P.on)>=0){o.run=true;o.t=0;tone(300,.2,'sawtooth',.05,-80);}return;}o.t+=dt;const k=Math.floor((o.t-.5)*3.3);pl.forEach((b,i)=>{if(i<k)hide(b,true);else if(i<k+2&&!b.hid)b.m.position.y=y-.15+Math.sin(T0*40+i)*.05;});if(k>16||(P.x<x0+.5&&o.t>1))rs();});}
  next(17,24.4);
  // 18 lompat tali
  {addBox(cx+10.5,Z,19,3.6,y-.6,y,0xffe3ee,WH);[[6,1.4,0],[15,1.9,1]].forEach(q=>{const m=part(BOX,0xe2382f,cx+q[0],y+.34,Z,.34,.34,3.8);m.userData.nolod=1;scene.add(m);const o={cd:0,px:cx+q[0]};
      const cq=cx+q[0];dyn(dt=>{const bx=cq+Math.sin(T0*q[1]+q[2])*4.2,v=bx-o.px;o.px=bx;m.position.x=bx;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-bx)<.55&&P.y<y+.68&&P.y>y-.3&&Math.abs(P.z-Z)<1.95&&skyKnock((v>=0?1:-1)*7,0))o.cd=.6;});});}
  next(18,21.2);
  // 19 labirin awan
  {addBox(cx+11,Z,20,9,y-.6,y,0xdff5e1,WH);[[5,-1.25,6.5],[10,1.25,6.5],[15,-1.25,6.5]].forEach(q=>addBox(cx+q[0],Z+q[1],.6,q[2],y,y+3.4,0x5cc46a,0x7fd45a));[[7.5,2.2,.6,2],[12.5,-2.2,.6,2],[17.6,.3,.6,2.4]].forEach(q=>addBox(cx+q[0],Z+q[1],q[2],q[3],y,y+3.4,0x5cc46a,0x7fd45a));addCoin(cx+7.5,Z-2.5,y+1);addCoin(cx+12.5,Z+2.5,y+1);}
  next(19,22.2);
  // 20 kejar bintang
  {addBox(cx+5,Z,8,8,y-.6,y,0xeadcff,WH);const st=[],br=addBox(cx+18.4,Z,9.6,2.4,y-.4,y,0xffd84a,0xffe9a8);hide(br,true);
    [[5,-7],[5,7],[11,-5],[11,5],[11.6,0]].forEach((q,i)=>{const x=cx+q[0],z=Z+q[1];cloud(x,z,2.6,2.6,y,PAL[i]);const m=part(ICO,shiny(0xffe27a,0x8a6a00),x,y+1.2,z,.38);m.userData.nolod=1;scene.add(m);st.push({x,z,m,got:false});});
    const rs=()=>{st.forEach(o=>{o.got=false;o.m.visible=true;});hide(br,true);};SKYR.rs.push(rs);
    dyn(dt=>{for(const o of st){if(o.got)continue;o.m.rotation.y+=dt*2;if(Math.hypot(P.x-o.x,P.z-o.z)<1.4&&Math.abs(P.y-y)<3.2){o.got=true;o.m.visible=false;const n=st.filter(q=>q.got).length;sfx.star();burst(o.x,y+1.2,o.z,14,0xffe27a,5,.12);toast(n>=5?'Lima bintang terkumpul! Jembatan emas muncul.':'Bintang '+n+'/5',2.2);if(n>=5)hide(br,false);}}});}
  next(20,24.4);
  // 21 tombol jembatan
  {const cx_=cx+3,pb=addBox(cx+3,Z,4,4,y-.6,y,0xe3f1ff,WH),bt=part(CYL,0xe2382f,cx+3,y+.08,Z,.7,.16,.7);scene.add(bt);const pl=[],o={t:0};for(let i=0;i<7;i++){const b=addBox(cx+6.5+i*2.6,Z,2.6,2,y-.3,y,i%2?0x7ad1ff:0x4aa3ff,i%2?0xbfe6ff:0x7ad1ff);hide(b,true);pl.push(b);}
    const rs=()=>{o.t=0;pl.forEach(b=>hide(b,true));};SKYR.rs.push(rs);
    dyn(dt=>{bt.scale.y=o.t>0?.06:.16;if(o.t<=0){if(P.ground&&P.on===pb&&Math.hypot(P.x-(cx_-0),P.z-Z)<.9){o.t=4.6;pl.forEach(b=>hide(b,false));sfx.check();toast('Jembatan muncul! Cepat lari sebelum hilang.',2.4);}}else{o.t-=dt;if(o.t<1)pl.forEach(b=>{b.m.visible=Math.floor(T0*12)%2===0;});if(o.t<=0){pl.forEach(b=>{b.m.visible=true;hide(b,true);});noise(.1,.1,'highpass',2000);}}});}
  next(21,24.8);
  // 22 awan feri
  {const a=stub(cloud(cx+7.85,Z,3.4,3.4,y,0xffe3ee)),b=stub(cloud(cx+22.15,Z,3.4,3.4,y,0xe3f1ff)),c0=cx;addCoin(cx+15,Z,y+2);
    dyn(()=>{const ax=c0+7.85+Math.sin(T0*.7)*5.15,bx=c0+22.15-Math.sin(T0*.7)*5.15;shift(a,ax-(a.x0+a.x1)/2,0);shift(b,bx-(b.x0+b.x1)/2,0);});}
  next(22,29.8);
  // 23 awan ringan
  {const x0=cx-1,x1=cx+30.5;[[8.5,1.5],[16,-1.5],[23.5,1]].forEach((q,i)=>{cloud(cx+q[0],Z+q[1],2.8,2.8,y,[0xeadcff,0xd9c8ff,0xeadcff][i]);addCoin(cx+q[0],Z+q[1],y+1.2);});
    for(let i=0;i<6;i++){const m=new THREE.Mesh(SPH,new THREE.MeshLambertMaterial({color:0xcbb8ff,transparent:true,opacity:.35}));m.position.set(cx+3+i*5,y+2+(i%3),Z+(i%2?3:-3));m.scale.setScalar(.5+.2*(i%3));m.userData.nolod=1;scene.add(m);}
    dyn(dt=>{if(P.x>x0&&P.x<x1&&!P.ground&&P.y>y-3)P.vy+=GRAV*.55*dt;});}
  next(23,30.3);
  // 24 angin naik
  {addBox(cx+4,Z,6,6,y-.6,y,0xe3f1ff,WH);const ux=cx+4,col=new THREE.Mesh(CYL,new THREE.MeshLambertMaterial({color:0xbfe6ff,transparent:true,opacity:.22,depthWrite:false}));col.position.set(ux,y+5.2,Z);col.scale.set(2.2,10.4,2.2);col.userData.nolod=1;scene.add(col);const fan=part(CYL,0x8a9bb0,ux,y+.08,Z,2.2,.16,2.2);scene.add(fan);
    const yb=y;dyn(dt=>{if(Math.hypot(P.x-ux,P.z-Z)<2.2&&P.y<yb+10.5&&P.y>yb-.5){P.ground=false;P.on=null;P.vy=Math.min(10,Math.max(P.vy,2)+70*dt);if(Math.random()<.4)burst(ux+rand(-1.4,1.4),P.y,Z+rand(-1.4,1.4),1,0xffffff,1.5,.07);}});ny=y+7.5;SKYR.hiX=cx+7.6;}
  next(24,8.6);
  // 25 bianglala
  {const wx=cx+7.9,R=5.2,cy=ny,ring=new THREE.Mesh(new THREE.TorusGeometry(R,.12,6,44),new THREE.MeshLambertMaterial({color:0xe2382f}));ring.position.set(wx,cy-.3,Z-1.7);ring.userData.nolod=1;scene.add(ring);const ring2=ring.clone();ring2.position.z=Z+1.7;scene.add(ring2);const hub=part(CYL,0xffd84a,wx,cy-.3,Z,.5,3.6,.5);hub.rotation.x=Math.PI/2;scene.add(hub);
    for(let i=0;i<6;i++){const b=stub(addBox(wx,Z,2.6,2.6,cy-.5,cy,PAL[i%5],WH));dyn(()=>{const a=-T0*.42+i/6*6.2832,nx=wx+Math.cos(a)*R,ny=cy+Math.sin(a)*R;shift(b,nx-(b.x0+b.x1)/2,0);b.mv.base=ny;});}}
  cx+=14.9;
  // puncak awan
  {const x=cx+5.2,top=ny;SKYR.cps.push({i:25,x,y:top,z:Z,fm:new THREE.MeshLambertMaterial({color:0xffd84a}),ck:false,sp:true});addBox(x,Z,10,10,top-.9,top,0xffffff,0xfff3cf);const g=grp(x+2.6,top,Z);part(CYL,0x8a5a2b,0,.25,0,.5,.5,.5,g);part(CYL,shiny(0xffd84a,0x6b4200),0,.95,0,.38,.7,.38,g);part(SPH,shiny(0xffd84a,0x6b4200),0,1.5,0,.45,.3,.45,g);SKYR.fin={x:x+2.6,z:Z,g,top};circles.push({x:x+2.6,z:Z,r:.55,top:top+1.6});
    [0xe2382f,0xff8a3a,0xffd84a,0x5cc46a,0x4aa3ff,0xb07ae0].forEach((c,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(6.2-i*.38,.19,6,28,Math.PI),new THREE.MeshLambertMaterial({color:c}));r.position.set(x+4.6,top-.3,Z);r.rotation.y=Math.PI/2;r.userData.nolod=1;scene.add(r);});SKYR.end=x;}
  // gumpalan awan hiasan
  for(let i=0;i<40;i++){const x=X-6+i*17,z=Z+(i%2?1:-1)*(10+(i*7)%7),y=3.5+(i*5)%4+(i>12?10:0)+(i>34?7:0),g=new THREE.Group();g.position.set(x,y,z);const m=new THREE.MeshLambertMaterial({color:WH,emissive:0x8899aa,emissiveIntensity:.25});part(ICO,m,0,0,0,3.2,1.5,2.4,g);part(ICO,m,2,.4,.6,2.1,1.3,1.8,g);part(ICO,m,-2.1,.2,-.4,2.3,1.2,1.9,g);scene.add(g);}
  SKYR.meter=$('balM');
})();
function skyUniOn(){const u=SKYR.uni;kid.ride='uni';kid.rb=null;popo.g.add(u);u.position.set(0,0,0);u.rotation.set(0,0,0);SKYR.u={s:0,tilt:0,tv:0,t:0,ph:Math.random()*6};P.vx=P.vy=P.vz=0;sfx.check();SKYR.meter.style.display='block';toast('Sepeda roda satu! Geser ke kiri atau kanan supaya titik merah tetap di tengah.',4.5);}
function skyUniOff(done){const u=SKYR.uni;scene.add(u);u.position.set(SKYR.bx0-1.5,9,S4.z);u.rotation.set(0,0,0);kid.ride=null;popo.g.rotation.z=0;SKYR.u=null;SKYR.meter.style.display='none';if(!done)skyBack('Ups, oleng! Popo balik ke awal jembatan. Coba lagi ya.');}
function skyUni(dt,ix,iy){const u=SKYR.u,L=SKYR.L;u.t+=dt;const ramp=Math.min(1,u.t/2.5),gust=(Math.sin(u.t*.8+u.ph)*.8+Math.sin(u.t*1.9+u.ph*2)*.2)*ramp;
  u.tv+=(gust*(skB?.45:1)+u.tilt*.7+ix*2.6)*dt;u.tv*=1-Math.min(1,dt*2.4);u.tilt+=u.tv*dt;
  u.s+=(2.1+Math.max(0,iy)*1.1)*(1-Math.min(1,Math.abs(u.tilt))*.5)*dt;const t=Math.min(1,u.s/L);
  P.x=SKYR.bx0+u.s;P.z=S4.z+u.tilt*.3;P.y=SKYR.by-.3-Math.sin(t*Math.PI)*.9+Math.sin(u.t*2.2)*.04;P.vx=P.vy=P.vz=0;P.rot=Math.PI/2;P.ground=false;P.on=null;P.glide=false;jumpQ=false;atkQ=false;dashQ=false;P.atk=0;
  cam.yaw+=wrapA(-Math.PI/2-cam.yaw)*Math.min(1,dt*3);SKYR.wheel.rotation.x+=dt*6;
  const d=$('balD');if(d)d.style.left=(50+clamp(u.tilt,-1,1)*46)+'%';const w=$('balW');if(w)w.textContent=gust>.35?'Angin \u{1F4A8} \u{27A1}\u{FE0F}':gust<-.35?'\u{2B05}\u{FE0F} \u{1F4A8} Angin':'';
  if(Math.abs(u.tilt)>1.12){noise(.2,.12,'lowpass',500);skyUniOff(false);return;}
  if(u.s>=L){skyUniOff(true);const c=SKYR.cps[2];respawn(c.x-1.5,c.y,c.z,.6);if(!save.sk)save.sk={};const first=!save.sk.uni;save.sk.uni=1;if(first)save.coins+=10;persist();sfx.win();burst(P.x,P.y+1.5,P.z,26,0xffe27a,6,.15);toast(first?'Hebat! Kamu menyeberang pakai sepeda roda satu. Dapat 10 koin.':'Hebat! Jembatan gantung terlewati lagi.',3.5);stkCheck();hud();}}
function updAwan(dt){if(P.x<120||P.z<-90)return;const R=SKYR;
  for(const d of R.dyn)if(Math.abs(d.x+12-P.x)<48)d.u(dt);
  for(const m of R.movers){const nz=m.z0+Math.sin(T0*.9+m.ph)*m.amp,cz=(m.b.z0+m.b.z1)/2,d=nz-cz;m.b.dz=d;m.b.z0+=d;m.b.z1+=d;m.b.m.position.z+=d;}
  for(const q of R.tiles){if(q.st===0){if(P.on===q.b){q.st=1;q.t=.75;tone(700,.08,'triangle',.06);}}else if(q.st===1){q.t-=dt;q.b.m.position.y=(q.y0+q.y1)/2+Math.sin(T0*40)*.04;if(q.t<=0){q.st=2;q.t=3;q.b.y0-=60;q.b.y1-=60;q.b.m.visible=false;noise(.08,.08,'highpass',2000);}}else{q.t-=dt;if(q.t<=0){q.st=0;q.b.y0=q.y0;q.b.y1=q.y1;q.b.m.visible=true;q.b.m.position.y=(q.y0+q.y1)/2;}}}
  for(const o of R.orbit){const a=T0*.55+o.ph,nx=o.cx+Math.cos(a)*o.r,nz=o.cz+Math.sin(a)*o.r,b=o.b,dx=nx-(b.x0+b.x1)/2,dz=nz-(b.z0+b.z1)/2;b.dx=dx;b.dz=dz;b.x0+=dx;b.x1+=dx;b.z0+=dz;b.z1+=dz;b.m.position.x+=dx;b.m.position.z+=dz;}
  for(const q of R.pushers){const nz=q.z0+Math.sin(T0*q.spd+q.ph)*3.4,v=(nz-q.pz)/Math.max(dt,.001);q.pz=nz;q.g.position.z=nz;if(q.cd>0)q.cd-=dt;
    if(!skB&&q.cd<=0&&Math.abs(P.x-q.x)<1.05&&Math.abs(P.z-nz)<1.7&&P.y<q.y+1.15&&P.y>q.y-.3){q.cd=.6;P.vz=(v>=0?1:-1)*7;P.vx=0;P.vy=4.5;P.kb=.3;P.ground=false;noise(.12,.15,'lowpass',600);tone(220,.15,'square',.05,-60);burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);}}
  {const f=R.fan;f.a+=dt*1.15;f.arm.rotation.y=f.a;if(f.cd>0)f.cd-=dt;const dx=P.x-f.x,dz=P.z-f.z,c=Math.cos(f.a),s=Math.sin(f.a),al=dx*c-dz*s,pe=dx*s+dz*c;
    if(!skB&&f.cd<=0&&Math.abs(al)<4.6&&Math.abs(al)>.3&&Math.abs(pe)<.6&&P.y<f.y+.85&&P.y>f.y-.3){f.cd=.6;const sg=al>0?1:-1;P.vx=-s*sg*7;P.vz=-c*sg*7;P.vy=5;P.kb=.3;P.ground=false;noise(.12,.15,'lowpass',600);tone(220,.15,'square',.05,-60);burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);}}
  if(kid.ride!=='uni'){for(const c of R.cps){if(c.i>R.st&&c.i<R.FIN&&P.ground&&Math.abs(P.x-c.x)<3&&Math.abs(P.z-c.z)<3&&Math.abs(P.y-c.y)<.6){R.st=c.i;if(c.ck){R.cp=c.i;c.fm.color.setHex(0x5cc46a);sfx.star();burst(c.x,c.y+2,c.z,18,0x5cc46a,5,.13);toast('Checkpoint! Tantangan '+c.i+' dari 25 lolos. Kalau jatuh, kamu mulai dari sini.',2.8);if(c.sp)R.spinT=1;}else{sfx.check();toast('Tantangan '+c.i+' dari 25 lolos! Lanjut: '+R.names[c.i]+'.',2.2);}hud();}}
    if(R.spinT>0&&P.ground){R.spinT-=dt;if(R.spinT<=0)spinOpen();}
    if(!R.run&&R.st===0&&P.x>S4.x+5){R.run=true;R.t=0;}if(R.run)R.t+=dt;
    if(P.y<(P.x>S4.x+185?(P.x>R.hiX?22:16):3.2)){skyBack();return;}
    const f=R.fin;if(R.st<R.FIN&&Math.hypot(P.x-f.x,P.z-f.z)<2.4&&P.y>f.top-.5){R.st=R.FIN;if(!save.sk)save.sk={};const sec=Math.round(R.t),first=!save.sk.done,best=!save.sk.best||sec<save.sk.best;save.sk.done=(save.sk.done||0)+1;if(best&&R.run)save.sk.best=sec;save.coins+=first?25:5;R.run=false;persist();sfx.win();starT=Math.max(starT,2);burst(f.x,P.y+2,f.z,40,0xffe27a,7,.16);
      toast((first?'Hore! Kamu sampai di Puncak Awan! Dapat 25 koin.':'Puncak Awan lagi! Dapat 5 koin.')+' Waktumu '+sec+' detik'+(best&&!first?', rekor baru!':'.'),5);R.spinT=1.6;stkCheck();hud();}
    f.g.rotation.y+=dt*1.2;}
}

function skyMap(x){x.save();x.clearRect(0,0,200,200);x.beginPath();x.arc(100,100,100,0,6.283);x.clip();const g=x.createLinearGradient(0,0,0,200);g.addColorStop(0,'#7cc8ff');g.addColorStop(1,'#dff3ff');x.fillStyle=g;x.fillRect(0,0,200,200);
  const a=SKYR.cps[0].x,b=SKYR.cps[SKYR.FIN].x,Mx=v=>18+(v-a)/(b-a)*164,My=i=>140-i*3.2;x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';x.beginPath();SKYR.cps.forEach((c,i)=>{i?x.lineTo(Mx(c.x),My(i)):x.moveTo(Mx(c.x),My(i));});x.stroke();
  SKYR.cps.forEach((c,i)=>{x.beginPath();x.arc(Mx(c.x),My(i),i===SKYR.FIN?9:c.ck?6:3,0,6.283);x.fillStyle=i===SKYR.FIN?'#ffd84a':i<=SKYR.st?'#5cc46a':c.ck?'#e2382f':'#fff';x.fill();x.lineWidth=2.5;x.strokeStyle='#2a1b4a';x.stroke();});
  const t=clamp((P.x-a)/(b-a),0,1)*SKYR.FIN,py=My(t);x.beginPath();x.arc(Mx(clamp(P.x,a,b)),py-12,7,0,6.283);x.fillStyle='#ff8a3a';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.stroke();x.restore();}

// pelangi besar di belakang lintasan
(()=>{const g=new THREE.Group();[0xff6b6b,0xffa94d,0xffe066,0x8ce99a,0x74c0fc,0xb197fc].forEach((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(150-i*5,2.6,5,48,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,fog:false,depthWrite:false}));g.add(m);});g.position.set(S4.x+150,-14,S4.z-190);g.rotation.y=-.25;g.userData.nolod=true;scene.add(g);window.__pelangi=g;})();
