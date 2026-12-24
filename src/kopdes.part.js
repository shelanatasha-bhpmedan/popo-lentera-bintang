// ================= Pulau Kopdes: Popo jadi manager koperasi desa dan ikut latihan halang rintang yang lucu.
// Semua tokoh rekaan. Tanpa senjata. Jatuh ke lumpur tidak mengurangi hati: Popo kembali ke checkpoint terakhir.
const S5={x:150,z:-170};
const KOP={st:0,cp:0,cps:[],dyn:[],rs:[],FIN:12,t:0,run:false,CK:{0:1,2:1,4:1,6:1,8:1,10:1},wo:null,woT:0,spinT:0,suit:null,end:0,
  names:['Zigzag Karung Beras','Titian Bambu','Lompat Ban','Kelapa Gelinding','Tembok Panjat','Ayunan Karung','Papan Goyang','Angkut Karung','Ban Berjalan Gudang','Semprotan Air','Palang Sapu','Trampolin Terpal','Menara Bendera'],
  tips:['Lari zigzag di antara tumpukan karung','Jalan pelan di bambu, jangan nyebur ke lumpur','Lompat dari ban ke ban','Lompati kelapa yang menggelinding','Panjat tembok satu per satu, lalu turun','Lewat saat karung berayun menjauh','Naik papan yang bergeser kiri kanan','Ambil 5 karung beras supaya jalan ke gudang terbuka','Lawan arah ban berjalan','Lewat saat air berhenti menyemprot','Lompati palang yang menyapu lantai','Pantul naik ke Menara Bendera'],
  lyr:['Kopdes, kopdes, koperasi desa!','Beras, gula, kerupuk, ada semua!','Manager Popo siap siaga,','utang dicatat, senyum dijaga!','Satu, dua, tiga, baris yang rapi!','Yang nyalip antrean, push-up lagi!','Komandan Wowo teriak lagi:','Hidup Popowi! Hidup Popowi!']};
const onKop=()=>P.x>120&&P.z<-90&&P.z>-230;
function kopGo(){if(KOP.deco)mdlLoad('kopdes',KOP.deco);kidOff(true);$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();
  KOP.cp=0;KOP.st=0;KOP.t=0;KOP.run=false;KOP.spinT=0;KOP.woT=0;KOP.lk=-1;song=-2;musicPlay(6);for(const r of KOP.rs)r();const c=KOP.cps[0];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;updCam(0,true);sfx.check();kopWoAt(1);
  for(const q of KOP.cps)if(q.ck)q.fm.color.setHex(q.i?0xe2382f:0x5cc46a);
  toast('Selamat datang, Manager Kopdes Popo! Ikuti latihan Komandan Wowo sampai Menara Bendera.',5);hud();}
function kopBack(msg){CER.fell=1;const c=KOP.cps[srDf()===0?Math.max(KOP.cp,Math.min(KOP.st,KOP.FIN-1)):KOP.cp];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;sfx.splash();burst(c.x,c.y+.5,c.z,12,0x8a5a3a,4,.14);toast(msg||'Byur! Popo nyebur ke lumpur. Balik ke checkpoint terakhir, coba lagi ya.',2.6);}
function kopWoAt(i){const c=KOP.cps[Math.min(i,KOP.FIN)],w=KOP.wo;if(!w||!c)return;w.position.set(c.x+(i>=KOP.FIN?-1.5:1.9),c.y,c.z-(i>=KOP.FIN?2.6:2.3));}
function kopCheer(){KOP.woT=1.7;if(save.muted)return;
  // genderang, seruan lantang bersuara berat (suara rekaan dari mesin suara HP), lalu sorak ramai
  for(let k=0;k<6;k++)noise(.05,.09,'lowpass',260,k*.07);tone(98,.5,'sawtooth',.06,0,.42);tone(196,.22,'square',.05,0,.45);tone(262,.22,'square',.05,0,.67);tone(392,.5,'square',.06,0,.89);
  noise(1.3,.07,'bandpass',1100,1.5);noise(1.1,.05,'bandpass',2100,1.7);for(let k=0;k<5;k++)tone(520+k*70,.12,'triangle',.03,60,1.6+k*.16);
  try{if(typeof SpeechSynthesisUtterance!=='undefined'&&typeof speechSynthesis!=='undefined'){speechSynthesis.cancel();const say=(t,p,r,v)=>{const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';u.pitch=p;u.rate=r;u.volume=v;speechSynthesis.speak(u);};say('Hidup! Popowi!',.1,.8,1);say('Hidup!',1.5,1.25,.7);}}catch(e){}}
// yel-yel: tiap baris lirik diserukan mesin suara HP mengikuti irama mars, berselang satu putaran nyanyi dan satu putaran musik saja
function kopSing(k,loop){if(save.muted||KOP.woT>0||loop%2||state!=='play')return;try{if(typeof SpeechSynthesisUtterance==='undefined'||typeof speechSynthesis==='undefined'||speechSynthesis.speaking)return;const u=new SpeechSynthesisUtterance(KOP.lyr[k].replace(/[!,:]/g,''));u.lang='id-ID';u.pitch=k%2?1.15:.9;u.rate=1.12;u.volume=.85;speechSynthesis.speak(u);}catch(e){}}
function kopGoal(){const T=(e,t,o)=>o?{e,t,x:o.x,z:o.z}:{e,t},st=KOP.st;
  if(st>=KOP.FIN)return T('\u{1F6A9}','Latihan selesai, Manager Kopdes! Ulangi buat waktu lebih cepat');
  return T('\u{1FA96}',(st+1)+'/12 '+KOP.names[st]+': '+KOP.tips[st],KOP.cps[st+1]);}
(()=>{const X=S5.x,Z=S5.z,y=8,GR=0x7fcf58,ED=0x9a6a3a,D=KOP.dyn;
  const grass=(x,z,w,d,top,c)=>addBox(x,z,w,d,top-.8,top,c||ED,c?c:GR);
  const camo=canvasTex(128,(x,S)=>{x.fillStyle='#5f7a3a';x.fillRect(0,0,S,S);let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};const C=['#3f5527','#7a6a3c','#2c3a1e','#8a9a55'];for(let i=0;i<46;i++){x.fillStyle=C[i%4];x.beginPath();x.ellipse(r()*S,r()*S,6+r()*14,4+r()*9,r()*3,0,6.283);x.fill();}},true);
  const camoM=new THREE.MeshLambertMaterial(camo?{map:camo}:{color:0x5f7a3a}),beretM=new THREE.MeshLambertMaterial({color:0x7a1f2b});
  KOP.camoM=camoM;
  const label=(txt,w,h,bg,fg)=>{const t=canvasTex(256,(x,S)=>{x.fillStyle=bg;x.fillRect(0,0,S,S);x.fillStyle=fg;x.font='800 '+(txt.length>8?34:52)+'px "Baloo 2",Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,S/2,S/2);});const m=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial(t?{map:t}:{color:parseInt(bg.slice(1),16)}));m.scale.set(w,h,.08);return m;};
  const cpAt=(i,x,w,top)=>{const ck=!!KOP.CK[i],b=grass(x,Z,w,w,top),fm=new THREE.MeshLambertMaterial({color:i?0xe2382f:0x5cc46a});if(ck){const p=part(CYL,0x8a5a2b,x-w/2+.6,top+1.5,Z-w/2+.6,.07,3,.07);scene.add(p);const f=part(BOX,fm,x-w/2+1.15,top+2.6,Z-w/2+.6,1,.6,.05);scene.add(f);}KOP.cps.push({i,x,y:top,z:Z,fm,b,ck});};
  const stub=b=>{b.mv={ax:'y',base:b.y1,range:0,spd:0,t:0};return b;};
  const shift=(b,dx,dz)=>{b.dx=dx;b.dz=dz;b.x0+=dx;b.x1+=dx;b.z0+=dz;b.z1+=dz;b.m.position.x+=dx;b.m.position.z+=dz;};
  const hide=(b,h)=>{if(h&&!b.hid){b.hid=1;b.y0-=80;b.y1-=80;b.m.visible=false;}else if(!h&&b.hid){b.hid=0;b.y0+=80;b.y1+=80;b.m.visible=true;}};
  const grp=(x,yy,z)=>{const g=new THREE.Group();g.userData.nolod=1;g.position.set(x,yy,z);scene.add(g);return g;};
  let cx=X+4.5;const dyn=u=>D.push({x:cx,u}),next=(i,len)=>{cx+=len;cpAt(i,cx+3.4,6.8,y);cx+=6.8;};
  // pos 0: halaman kopdes dengan warung koperasi
  cpAt(0,X,9,y);
  {const g=grp(X-1.5,y,Z-5.6);KOP.shop=g;part(BOX,0xfff3cf,0,1.3,0,5,2.6,2.2,g);const rf=part(PYR,0xe2382f,0,3.3,0,4.2,1.5,2.6,g);rf.rotation.y=Math.PI/4;const s=label('KOPDES POPO',3.6,.9,'#ffffff','#2c7a3a');s.position.set(0,2.2,1.16);g.add(s);part(BOX,0x8a5a2b,0,.55,1.2,3.2,.1,.6,g);for(let i=0;i<3;i++)part(BOX,[0xe9dcc0,0xffd84a,0xff8a3a][i],-1+i,.85,1.25,.6,.5,.4,g);}
  // 1 zigzag karung beras
  grass(cx+11,Z,20,8,y);KOP.sw=[];[[5,-1.5],[10,1.5],[15,-1.5]].forEach(q=>{KOP.sw.push(addBox(cx+q[0],Z+q[1],1.3,5,y,y+2.3,0xe9dcc0,0xd9c7a0));addCoin(cx+q[0],Z-q[1]*2,y+1);});
  next(1,22);
  // 2 titian bambu
  KOP.o2=[];[[3.75,0],[10.2,1.9],[16.7,-1.3]].forEach(q=>{KOP.o2.push(addBox(cx+q[0],Z+q[1],5.5,.85,y-.4,y,0x9bc46a,0xb9d98a));addCoin(cx+q[0],Z+q[1],y+1);});
  next(2,20.6);
  // 3 lompat ban
  for(let i=0;i<6;i++){const x=cx+2.3+i*3.4,z=Z+(i%2?1.1:-1.1),bb=addBox(x,z,2.2,2.2,y-.5,y,0x3a3a44,0x55555f);const t=part(TOR,0x22222a,x,y+.02,z,.95,.95,.9);t.rotation.x=Math.PI/2;scene.add(t);(KOP.o3||(KOP.o3=[])).push([bb,t,x,z]);if(i%2)addCoin(x,z,y+1.1);}
  next(3,21.6);
  // 4 kelapa gelinding
  {const x0=cx+1.5,x1=cx+24.5;grass(cx+13,Z,24,4.4,y);[-1.35,0,1.35].forEach((dz,i)=>{const m=part(SPH,0x7a4a22,x1,y+.7,Z+dz,.7);part(SPH,0x5a3414,.5,.5,.5,.25,.25,.25,m);m.userData.nolod=1;scene.add(m);const o={x:x1-i*7,v:6.5+i*1.4,cd:0};
      dyn(dt=>{o.x-=o.v*dt;if(o.x<x0)o.x=x1;m.position.x=o.x;m.rotation.z+=o.v*dt/.7;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-o.x)<.95&&Math.abs(P.z-(Z+dz))<1&&P.y<y+1.1&&P.y>y-.3&&skyKnock(-8,0))o.cd=.6;});});}
  next(4,26.2);
  // 5 tembok panjat
  [1.3,2.6,3.9,2.6,1.3].forEach((h,i)=>{addBox(cx+1.7+i*3,Z,3,4.4,y-.8,y+h,0xc96f4a,0xdb8a66);addCoin(cx+1.7+i*3,Z,y+h+1);});
  next(5,15.6);
  // 6 ayunan karung
  {grass(cx+11,Z,20,3.2,y);[5,10.5,16].forEach((dx,i)=>{const L=4.9,g=grp(cx+dx,y+5.2,Z);part(CYL,0xe9dcc0,0,-L/2,0,.05,L,.05,g);part(BOX,0xe9dcc0,0,-L,0,1.2,1.3,1.4,g);part(BOX,0x2c7a3a,0,-L,0,1.22,.3,1.42,g);(KOP.o6||(KOP.o6=[])).push([g,L]);for(const s of[-1,1]){const p=part(CYL,0x8a5a2b,cx+dx,y+2.6,Z+s*5.6,.1,5.4,.1);scene.add(p);}const bar=part(BOX,0x8a5a2b,cx+dx,y+5.3,Z,.16,.16,11.4);scene.add(bar);
      const o={cd:0,pz:Z},hx=cx+dx;dyn(dt=>{const a=Math.sin(T0*(1.4+i*.2)+i*2)*1.15,hz=Z+Math.sin(a)*L,hy=y+5.2-Math.cos(a)*L,v=hz-o.pz;o.pz=hz;g.rotation.x=-a;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-hx)<1&&Math.abs(P.z-hz)<1.1&&P.y<hy+.7&&P.y+1.3>hy-.7&&skyKnock(0,(v>=0?1:-1)*8))o.cd=.6;});});}
  next(6,22);
  // 7 papan goyang
  for(let i=0;i<5;i++){const x=cx+2+i*3.6,b=stub(addBox(x,Z,3,2.6,y-.4,y,i%2?0xc98f4e:0xb9773a,i%2?0xd9a55c:0xc98f4e));(KOP.o7||(KOP.o7=[])).push(b);if(i%2)addCoin(x,Z,y+1.2);dyn(()=>{shift(b,0,Z+Math.sin(T0*1.05+i*1.4)*1.7-(b.z0+b.z1)/2);});}
  next(7,18.6);
  // 8 angkut karung ke gudang
  {grass(cx+5,Z,8,8,y);const st=[],br=addBox(cx+18.4,Z,9.6,2.6,y-.4,y,0xc98f4e,0xd9a55c);hide(br,true);const gate=grp(cx+13.8,y,Z);for(const s of[-1,1])part(BOX,0x8a5a2b,0,1.6,s*1.6,.3,3.2,.3,gate);const sg=label('GUDANG',3,.8,'#2c7a3a','#ffffff');sg.position.set(0,3.4,0);sg.rotation.y=-Math.PI/2;gate.add(sg);
    [[5,-7],[5,7],[11,-5],[11,5],[11.6,0]].forEach((q,i)=>{const x=cx+q[0],z=Z+q[1];grass(x,z,2.6,2.6,y);const m=part(BOX,0xe9dcc0,x,y+.9,z,.7,.5,.5);part(BOX,0x2c7a3a,0,0,0,1.02,.3,1.02,m);m.userData.nolod=1;scene.add(m);st.push({x,z,m,got:false});});
    KOP.s8=st;KOP.rs.push(()=>{st.forEach(o=>{o.got=false;o.m.visible=true;});hide(br,true);});
    dyn(dt=>{for(const o of st){if(o.got)continue;o.m.rotation.y+=dt*2;o.m.position.y=y+.9+Math.sin(T0*3+o.x)*.12;if(Math.hypot(P.x-o.x,P.z-o.z)<1.4&&Math.abs(P.y-y)<3.2){o.got=true;o.m.visible=false;const n=st.filter(q=>q.got).length;sfx.star();burst(o.x,y+1.2,o.z,14,0xffe27a,5,.12);toast(n>=5?'Lima karung terkumpul! Jalan ke gudang terbuka.':'Karung beras '+n+'/5',2.2);if(n>=5)hide(br,false);}}});}
  next(8,24.4);
  // 9 ban berjalan gudang
  {[[4.5,-3.4,0],[12.7,0,3],[20.9,-4.6,0]].forEach(q=>{const bx=cx+q[0],b=addBox(bx,Z,7,3.2,y-.5,y,0x6b7a8f,0x8e9bb0),st=[];for(let k=0;k<4;k++){const m=part(BOX,0xffd84a,bx,y+.02,Z,q[2]?2.4:.35,.04,q[2]?.35:2.4);scene.add(m);st.push(m);}
      dyn(dt=>{st.forEach((m,k)=>{const o=((T0*(q[1]||q[2])*.5+k*1.6)%6.4+6.4)%6.4-3.2;if(q[2]){m.position.z=Z+o*.42;m.position.x=bx-2.4+k*1.6;}else m.position.x=bx+o;});if(P.on===b&&P.ground){P.x+=q[1]*dt;P.z+=q[2]*dt;}});});}
  next(9,25.6);
  // 10 semprotan air
  {const x0=cx+1;grass(cx+12,Z,22,3.6,y);[5.5,11.5,17.5].forEach((dx,i)=>{const jx=cx+dx,nz=grp(jx,y,Z-3.4);part(CYL,0x4aa3ff,0,.7,0,.35,1.4,.35,nz);const hd=part(CYL,0x8e9bb0,0,1.2,.5,.2,.9,.2,nz);hd.rotation.x=Math.PI/2;(KOP.o10||(KOP.o10=[])).push(nz);
      const w=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:0x7ad1ff,transparent:true,opacity:.55,depthWrite:false}));w.position.set(jx,y+1.1,Z+.3);w.scale.set(1.5,.7,6.4);w.userData.nolod=1;w.visible=false;scene.add(w);
      dyn(dt=>{const ph=(T0+i*1.1)%3.2,on=ph<1.5,warn=ph>2.75;w.visible=on;nz.position.x=jx+(warn?Math.sin(T0*50)*.06:0);if(on){w.scale.y=.6+Math.sin(T0*30)*.1;if(!skB&&Math.abs(P.x-jx)<.95&&P.y<y+1.7&&P.y>y-.3&&Math.abs(P.z-Z)<3.2){P.z+=8.5*dt;if(Math.random()<.5)burst(P.x,P.y+.8,P.z,1,0x7ad1ff,3,.1);}}});});}
  next(10,24);
  // 11 palang sapu
  {grass(cx+10.5,Z,19,3.8,y);[[6,1.3,0],[15,1.8,1]].forEach(q=>{const m=part(BOX,0xffd84a,cx+q[0],y+.34,Z,.34,.34,4);part(BOX,0x2a1b4a,0,0,0,1.02,1.02,.2,m);m.userData.nolod=1;scene.add(m);(KOP.o11||(KOP.o11=[])).push(m);const o={cd:0,px:cx+q[0]},cq=cx+q[0];
      dyn(dt=>{const bx=cq+Math.sin(T0*q[1]+q[2])*4.2,v=bx-o.px;o.px=bx;m.position.x=bx;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-bx)<.55&&P.y<y+.68&&P.y>y-.3&&Math.abs(P.z-Z)<2.05&&skyKnock((v>=0?1:-1)*7,0))o.cd=.6;});});}
  next(11,21.2);
  // 12 trampolin terpal naik ke menara bendera
  [[3,0],[9,2.5],[15,5]].forEach((q,i)=>{grass(cx+q[0],Z,3.4,3.4,y+q[1],[0x4aa3ff,0xff8a3a,0x5cc46a][i]);addSpring(cx+q[0],Z,15.5,true);});
  {const x=cx+24.5,top=y+7.5;KOP.cps.push({i:12,x,y:top,z:Z,fm:new THREE.MeshLambertMaterial({color:0xffd84a}),ck:false});addBox(x,Z,10,10,top-9,top,0xc96f4a,GR);const g=grp(x+2.6,top,Z);part(CYL,0xe9e9ef,0,2.6,0,.09,5.2,.09,g);part(SPH,0xffd84a,0,5.3,0,.2,.2,.2,g);const fl=label('KOPDES',2.4,1.3,'#2c7a3a','#ffd84a');fl.position.set(1.25,4.4,0);g.add(fl);KOP.fin={x:x+2.6,z:Z,g,top,fl};circles.push({x:x+2.6,z:Z,r:.3,top:top+5});KOP.end=x;}
  // lumpur di bawah lintasan
  {const L=KOP.end-X+40,m=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:0x86c95a,map:tclone(HT.dr,Math.round(L/7),5)}));m.position.set(X+L/2-20,6.3,Z);m.scale.set(L,.3,34);m.receiveShadow=true;m.userData.nolod=1;scene.add(m);{const mu=new THREE.Mesh(BOX,new THREE.MeshPhongMaterial({color:0x9a6740,map:tclone(HT.dr,Math.round(L/6),3),specular:0x554433,shininess:30}));mu.position.set(X+L/2-20,6.83,Z);mu.scale.set(L,.64,18.6);mu.receiveShadow=true;mu.userData.nolod=1;scene.add(mu);}for(let i=0;i<26;i++){const p=part(SPH,0x6f4526,X-10+i*(L/26),7.15,Z+(i%2?1:-1)*(2.5+(i*7)%6),1.6+(i%3)*.6,.12,1.2+(i%2)*.7);scene.add(p);}}
  // pohon kelapa dan bendera kecil hiasan
  for(let i=0;i<12;i++){const x=X+8+i*24,z=Z+(i%2?12:-12),g=palmAt(x,6.4,z,1.45,true);g.userData.nolod=1;part(SPH,i%2?0x5aa64a:0x4c9440,x+3.2,6.75,z+(i%2?-2.4:2.4),1.3,.7,1.1,scene);part(DOD,i%3?0x9b948a:0xb4ada2,x-4.5,6.7,z+(i%2?2:-2),.6+(i%3)*.25,.5,.7,scene);}
  // kampung koperasi dan kemah latihan di kiri kanan lintasan, dari model 3D siap pakai (CC0, lihat MODELS.md)
  KOP.deco=P=>{if(KOP.decoOn)return;KOP.decoOn=1;const GY=6.45,E=KOP.end,N=Z-13,S=Z+13,inst={},I=(k,x,yy,z,s,r)=>(inst[k]||(inst[k]=[])).push([x,yy,z,s,r||0]);
    {const g=KOP.shop;if(g&&g.children.length>2){g.children[0].visible=g.children[1].visible=false;mdl(P,'building_market_green',0,0,-.9,2.9,0,g);g.children[2].position.set(0,3.15,.2);}}
    // panggung Komandan Wowo dekat garis awal
    mdl(P,'building_stage_A',X+9,GY,N+1.5,6,0);I('flag_red',X+5.6,GY+1.6,N+1,11);I('flag_yellow',X+12.6,GY+1.6,N+1,11);
    {const s=label('MARKAS LATIHAN',6.4,1.1,'#2c7a3a','#ffd84a');s.position.set(X+9,GY+4.6,N-1.6);s.rotation.y=-Math.PI/2;s.userData.nolod=1;scene.add(s);for(const e of[-1,1])scene.add(part(CYL,0x8a5a2b,X+9+e*3,GY+2.3,N-1.6,.12,4.6,.12));}
    const F=[['building_home_A_green',5.5],['tent',7],['trees_A_medium',4.2],['building_windmill_green',5.5],['pile'],['building_home_B_green',5],['tent',7],['building_tower_A_green',4.2],['hills_B',4.6],['building_well_green',4.6],['tent',7],['pile']];
    for(const sd of[N,S]){const north=sd===N,rot=north?0:Math.PI;let j=0;for(let x=X+22;x<E+14;x+=12,j++){let palm=false;for(let i=0;i<12;i++)if((i%2===0)===north&&Math.abs(x-(X+8+i*24))<5.5)palm=true;if(palm)continue;
        const f=F[(j+(north?0:5))%F.length],z=sd+((j*37)%5-2)*.5;
        if(f[0]==='pile'){I('crate_A_big',x-1.2,GY,z,6);I('crate_B_big',x+.3,GY,z+.4,6,.4);I('crate_A_big',x-.5,GY+1.26,z+.15,5,.25);I('barrel',x+2,GY,z-.5,6);I('barrel',x+2.9,GY,z+.7,5.4,1);I('pallet',x-3,GY,z+.6,7,.3);for(let k=0;k<3;k++)I('sack',x-3+k*.25,GY+.56+k*.5,z+.6,10,.3+k*.5);mdl(P,'wheelbarrow',x+.8,GY,z+(north?2.6:-2.6),6,rot+.7);}
        else if(f[0]==='tent'){I('tent',x-1.9,GY,z,7,rot+.3);I('tent',x+2.2,GY,z+(north?-1:1),6.2,rot-.4);I('bucket_water',x+.3,GY,z+(north?2.2:-2.2),7);I('barrel',x+4.4,GY,z+(north?1.5:-1.5),5.5);}
        else mdl(P,f[0],x,GY,z+(f[0]==='building_tower_A_green'?(north?-1.5:1.5):0),f[1],rot);}
      // deret pohon di belakang, pagar kayu dan bendera di tepi lumpur
      let n=0;for(let x=X-17;x<E+18;x+=6.5,n++)I(n%2?'tree_single_A':'tree_single_B',x+((n*13)%5-2)*.6,GY+.4,sd+(north?-3.4:3.4)+((n*7)%3-1)*.4,5.2+(n%3)*.9,n*1.3);
      const zf=north?Z-9.8:Z+9.8;n=0;for(let x=X-15;x<E+16;x+=3.48,n++){if(n%6===5)continue;I('fence_wood_straight',x,GY,zf-3,3,Math.PI/2);if(n%4===0)I(['flag_green','flag_yellow','flag_red'][(n/4)%3],x-1.7,GY+1.5,zf,9,north?0:Math.PI);}
      for(let k=0;k<14;k++)I('rock_single_C',X+6+k*((E-X)/14)+(k%3),7.1,Z+(north?-1:1)*(6.2+(k*5)%3),5+(k%3)*1.5,k*2.1);}
    // karung beras sungguhan untuk tembok zigzag dan karung angkut
    for(const b of KOP.sw||[]){for(const c of b.m.children)c.visible=false;const bx=(b.x0+b.x1)/2;for(let ly=0;ly<4;ly++)for(let k=0;k<3;k++)I('sack',bx+((ly+k)%2?.07:-.07),b.y0+ly*.575,b.z0+.97+k*1.63,10.5,ly%2?.1:-.08);}
    for(const o of KOP.s8||[]){o.m.geometry=P.geo.sack;o.m.material=P.mat;o.m.scale.setScalar(12);for(const c of o.m.children)c.visible=false;}
    // rintangan: bambu ikat, ban bertumpuk, karung gantung, palet goyang, tong semprot, balok kayu
    const off=o=>{for(const c of o.children)c.visible=false;},BAM=new THREE.MeshPhongMaterial({color:0xc9c25a,specular:0x555533,shininess:40}),BND=0x7d7a2e,ROPE=0xd9c08a,TY=new THREE.MeshPhongMaterial({color:0x1d1d22,specular:0x444444,shininess:18});
    for(const b of KOP.o2||[]){const g=b.m;off(g);for(let k=-1;k<=1;k++){const c=part(CYL,BAM,0,.05-Math.abs(k)*.02,k*.28,.145,5.5,.145,g);c.rotation.z=Math.PI/2;for(let n=-2;n<=2;n++){const r=part(CYL,BND,n*1.1+k*.2,.05-Math.abs(k)*.02,k*.28,.16,.07,.16,g);r.rotation.z=Math.PI/2;r.castShadow=false;}}
      for(const e of[-1,1]){part(BOX,ROPE,e*2.35,.06,0,.16,.34,.92,g).castShadow=false;for(const s of[-1,1])part(CYL,0x8a5a2b,e*2.6,-.35,s*.62,.09,1.5,.09,g);}}
    for(const q of KOP.o3||[]){off(q[0].m);q[1].material=TY;q[1].scale.set(1.02,1.02,1.25);q[1].position.y=y-.12;const lo=part(TOR,TY,q[2],y-.62,q[3],1.02,1.02,1.25);lo.rotation.x=Math.PI/2;lo.userData.nolod=1;scene.add(lo);const hub=part(CYL,0x2c2c33,q[2],y-.45,q[3],.78,.9,.78);hub.userData.nolod=1;scene.add(hub);const rim=part(CYL,0xb9bcc6,q[2],y+.005,q[3],.5,.03,.5);rim.castShadow=false;rim.userData.nolod=1;scene.add(rim);}
    for(const q of KOP.o6||[]){const g=q[0],L=q[1];g.children[1].visible=g.children[2].visible=false;g.children[0].material=new THREE.MeshLambertMaterial({color:ROPE});g.children[0].scale.x=g.children[0].scale.z=.07;const s=mdl(P,'sack',0,-L-.62,.1,13,Math.PI/2,g);s.scale.set(13,21,13);part(TOR,ROPE,0,-L+.62,0,.2,.2,.3,g).castShadow=false;}
    for(const b of KOP.o7||[]){const g=b.m;off(g);const p=mdl(P,'pallet',0,-.2,0,1,0,g),bb=P.geo.pallet.boundingBox||(P.geo.pallet.computeBoundingBox(),P.geo.pallet.boundingBox);p.scale.set(3/(bb.max.x-bb.min.x),.4/(bb.max.y-bb.min.y),2.6/(bb.max.z-bb.min.z));p.position.y=-.2-bb.min.y*p.scale.y;}
    for(const g of KOP.o10||[]){g.children[0].visible=false;mdl(P,'barrel',0,0,0,6.2,0,g);}
    for(const m of KOP.o11||[]){m.material=new THREE.MeshBasicMaterial({visible:false});m.castShadow=false;off(m);const l=part(CYL,tmat(0x9a6a3a,HT.pk),0,0,0,.6,1,.6,m);l.rotation.x=Math.PI/2;for(const e of[-1,1]){const c=part(CYL,0xe8cf9a,0,0,e*.5,.56,.012,.56,m);c.rotation.x=Math.PI/2;c.castShadow=false;const r=part(CYL,0xe2382f,0,0,e*.36,.63,.06,.63,m);r.rotation.x=Math.PI/2;r.castShadow=false;}}
    for(const k in inst)mdlInst(P,k,inst[k]);};
  // Komandan Wowo: beruang rekaan berseragam loreng dan berbaret
  {const g=new THREE.Group(),BR=0x8a5a3a,LT=0xd9b48a;g.userData.nolod=1;part(SPH,BR,0,.62,0,.5,.56,.46,g);part(SPH,camoM,0,.6,0,.53,.5,.49,g);part(CYL,0x3f2015,0,.36,0,.478,.09,.442,g);
    const hd=new THREE.Group();hd.position.set(0,1.42,.02);g.add(hd);part(SPH,BR,0,0,0,.46,.42,.42,hd);for(const s of[-1,1]){part(SPH,BR,s*.33,.33,0,.15,.15,.09,hd);part(SPH,0x21110a,s*.16,.08,.37,.06,.07,.04,hd);}part(SPH,LT,0,-.1,.32,.22,.17,.17,hd);part(SPH,0x21110a,0,-.04,.48,.07,.05,.04,hd);
    const be=part(SPH,beretM,.06,.36,0,.44,.12,.42,hd);be.rotation.z=-.22;part(SPH,beretM,.3,.44,.05,.09,.07,.09,hd);
    const ar=[];for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.5,.95,0);part(SPH,camoM,0,-.22,0,.15,.3,.15,a);part(SPH,BR,0,-.5,0,.13,.13,.13,a);g.add(a);ar.push(a);part(SPH,0x3f2015,s*.22,.1,.03,.17,.12,.24,g);}
    // wajah dan seragam Wowo: alis tebal, kilau mata, pipi, kerah, gesper, peluit, dan sepatu bot
    for(const s of[-1,1]){const hi=part(SPH,eyeHi,s*.16+.02,.105,.405,.02,.022,.012,hd);hi.castShadow=false;const br=part(BOX,0x3f2015,s*.16,.2,.37,.15,.04,.04,hd);br.rotation.z=-s*.28;br.castShadow=false;part(SPH,0xff9f8a,s*.3,-.06,.28,.06,.04,.03,hd).castShadow=false;part(SPH,LT,s*.33,.33,.05,.09,.09,.04,hd);
      part(SPH,0x2a2420,s*.22,.11,.05,.19,.13,.27,g);part(CYL,0x2a2420,s*.22,.2,-.02,.15,.16,.15,g);part(SPH,camoM,s*.46,.98,0,.19,.16,.19,g);}
    {const co=part(TOR,0x3f5a2a,0,1.08,.01,.33,.33,.42,g);co.rotation.x=Math.PI/2;part(BOX,shiny(0xffd84a,0x6b4200),0,.36,.45,.16,.11,.04,g);const cd=part(new THREE.TorusGeometry(1,.045,6,22),0xc9c9d4,0,.99,.07,.37,.37,.37,g);cd.rotation.x=Math.PI/2+.32;cd.castShadow=false;part(CYL,shiny(0xdadce6,0x555566),0,.84,.45,.04,.1,.04,g).rotation.z=Math.PI/2;part(SPH,BR,0,.5,-.46,.12,.12,.1,g);}
    g.scale.setScalar(1.45);g.rotation.y=-Math.PI/2;scene.add(g);KOP.wo=g;KOP.woArm=ar;KOP.woHd=hd;}
  // seragam Popo: jaket loreng dan baret, hanya tampil di pulau ini
  {const s=new THREE.Group();part(SPH,camoM,0,.6,0,.395,.36,.355,s);part(BOX,0x3f2015,0,.4,0,.78,.06,.7,s);popo.body.add(s);const b=new THREE.Group();const be=part(SPH,beretM,.05,.37,0,.43,.11,.4,b);be.rotation.z=-.22;part(SPH,beretM,.3,.44,.04,.08,.06,.08,b);popo.head.add(b);s.visible=b.visible=false;KOP.suit=[s,b];}
  kopWoAt(1);
})();
function updKop(dt){const on=onKop(),K=KOP;if(K.suit[0].visible!==on){K.suit[0].visible=K.suit[1].visible=on;const L=$('lyr');if(L)L.style.display=on?'block':'none';}
  if(!on)return;
  {const L=$('lyr');if(L){if(mStep!==K.ms){K.ms=mStep;K.idle=0;}else K.idle=(K.idle||0)+dt;let k,lp;if(song===6&&K.idle<1.5){k=Math.floor((((mStep-1)%128)+128)%128/16);lp=Math.floor((mStep-1)/128);K.fb=k*4;}else{K.fb=(K.fb||0)+dt;k=Math.floor(K.fb/4)%8;lp=Math.floor(K.fb/32);}if(K.lk!==k){K.lk=k;L.textContent='\u{1F3B5} '+K.lyr[k];kopSing(k,lp);}}}
  for(const d of K.dyn)if(Math.abs(d.x+12-P.x)<48)d.u(dt);
  {const w=K.wo;if(K.woT>0){K.woT-=dt;const u=1.7-K.woT;w.position.y=K.cps[Math.min(K.st,K.FIN)].y+Math.abs(Math.sin(u*7))*.5*Math.max(0,1-u/1.7);K.woArm[0].rotation.z=-2.6;K.woArm[1].rotation.z=2.6;if(K.woT<=0){K.woArm[0].rotation.z=K.woArm[1].rotation.z=0;kopWoAt(K.st+1);}}else{K.woArm[1].rotation.z=Math.sin(T0*2)*.08;K.woHd.rotation.y=Math.sin(T0*.8)*.25;}}
  for(const c of K.cps){if(c.i>K.st&&c.i<K.FIN&&P.ground&&Math.abs(P.x-c.x)<3&&Math.abs(P.z-c.z)<3&&Math.abs(P.y-c.y)<.6){K.st=c.i;kopWoAt(c.i);kopCheer();if(c.ck){K.cp=c.i;c.fm.color.setHex(0x5cc46a);burst(c.x,c.y+2,c.z,18,0x5cc46a,5,.13);}else burst(c.x,c.y+2,c.z,10,0xffe27a,4,.12);sfx.star();
      toast('\u{1F43B} Komandan Wowo: "Hidup Popowi!!" Tantangan '+c.i+' dari 12 lolos.'+(c.ck?' Checkpoint!':''),3);hud();}}
  if(K.spinT>0&&P.ground){K.spinT-=dt;if(K.spinT<=0)spinOpen();}
  if(!K.run&&K.st===0&&P.x>S5.x+5){K.run=true;K.t=0;}if(K.run)K.t+=dt;
  if(P.y<6.9){kopBack();return;}
  const f=K.fin;if(K.st<K.FIN&&Math.hypot(P.x-f.x,P.z-f.z)<2.4&&P.y>f.top-.5){K.st=K.FIN;kopWoAt(K.FIN);kopCheer();if(!save.kop)save.kop={};const sec=Math.round(K.t),first=!save.kop.done,best=!save.kop.best||sec<save.kop.best;save.kop.done=(save.kop.done||0)+1;if(best&&K.run)save.kop.best=sec;save.coins+=first?30:5;K.run=false;persist();sfx.win();starT=Math.max(starT,2);burst(f.x,P.y+2,f.z,40,0xffe27a,7,.16);
    toast('\u{1F43B} Komandan Wowo: "Hidup Popowi!!" '+(first?'Latihan tuntas, Manager Kopdes! Dapat 30 koin.':'Latihan tuntas lagi! Dapat 5 koin.')+' Waktumu '+sec+' detik'+(best&&!first?', rekor baru!':'.'),5.5);K.spinT=1.8;stkCheck();hud();}
  f.fl.rotation.y=Math.sin(T0*2.2)*.18;
}
function kopMap(x){x.save();x.clearRect(0,0,200,200);x.beginPath();x.arc(100,100,100,0,6.283);x.clip();x.fillStyle='#a9744a';x.fillRect(0,0,200,200);x.fillStyle='#8fd46a';x.fillRect(0,60,200,80);
  const a=KOP.cps[0].x,b=KOP.cps[KOP.FIN].x,Mx=v=>18+(v-a)/(b-a)*164,My=i=>118-i*3;x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';x.beginPath();KOP.cps.forEach((c,i)=>{i?x.lineTo(Mx(c.x),My(i)):x.moveTo(Mx(c.x),My(i));});x.stroke();
  KOP.cps.forEach((c,i)=>{x.beginPath();x.arc(Mx(c.x),My(i),i===KOP.FIN?9:c.ck?6:3.5,0,6.283);x.fillStyle=i===KOP.FIN?'#ffd84a':i<=KOP.st?'#5cc46a':c.ck?'#e2382f':'#fff';x.fill();x.lineWidth=2.5;x.strokeStyle='#2a1b4a';x.stroke();});
  const t=clamp((P.x-a)/(b-a),0,1)*KOP.FIN;x.beginPath();x.arc(Mx(clamp(P.x,a,b)),My(t)-12,7,0,6.283);x.fillStyle='#ff8a3a';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.stroke();x.restore();}
