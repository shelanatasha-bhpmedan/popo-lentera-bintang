// ================= Stumble Popo: lomba rintangan ramai-ramai lawan teman-teman bot yang jahil.
// Semua babak, nama, dan tokoh dibuat sendiri. Jahilnya lucu dan sebentar: sleding bikin terpental, kentut bikin pusing 1 detik.
const S6={x:150,z:-380};
const STB={r:-1,ph:0,t:0,bots:[],rounds:[],gates:[],gcd:0,imm:0,stun:0,nfin:0,rank:0,clouds:[],far:0,budFin:false,bud:{x:0,y:0,z:0,on:false},stars:null,
  pay:[15,10,8,5,4,3,2,2,2],names:['Kiki','Bubu','Momo','Lala','Dodo','Tutu','Nini']};
const onStb=()=>P.x>120&&P.z<-230;
const STUI={ic:['\u{1F300}','\u{1F6AA}','\u{26BD}','\u{1F3DD}\u{FE0F}','\u{1F4A6}','\u{1F9E9}','\u{1F30A}'],col:['#e2382f','#ff8a3a','#2c9a4a','#3a8fe0','#c2358a','#5b4bc4','#1f9fc0'],dots:[],fxT:0,rk:0};
function stFx(t){const e=$('stFx');if(!e)return;e.textContent=t;e.style.display='block';e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');STUI.fxT=1.1;}
function stUi(){const on=onStb()&&(STB.ph===1||STB.ph===2)&&state==='play',h=$('stHud');if(!h||!h.style)return;if(on!==STUI.on){STUI.on=on;h.style.display=on?'flex':'none';if(document.body.classList)document.body.classList.toggle('strace',on);if(!on)$('stCnt').style.display='none';}
  if(STUI.fxT>0){STUI.fxT-=1/60;if(STUI.fxT<=0)$('stFx').style.display='none';}if(!on)return;const R=STB.rounds[STB.r];let pos=1,of=STB.bots.length+1;
  if(R.surv){pos=STB.bots.filter(b=>!b.out).length+1;$('stOf').textContent=' tersisa';}else{for(const b of STB.bots)if(b.fin||b.x>P.x)pos++;if(STB.bud.on){of++;if(STB.budFin||STB.bud.x>P.x)pos++;}$('stOf').textContent='/'+of;}
  if(pos!==STUI.rk){STUI.rk=pos;$('stRk').textContent=pos;}if(STUI.nm!==R.name){STUI.nm=R.name;$('stNm').textContent=STUI.ic[R.i]+' '+R.name;}
  const bar=$('stBar');if(!bar||!bar.appendChild)return;bar.style.display=R.surv?'none':'';if(R.surv)return;if(!STUI.dots.length){STB.bots.forEach(b=>{const d=document.createElement('s');d.style.background='#'+b.bd.material.color.getHexString();bar.appendChild(d);STUI.dots.push(d);});STUI.me=document.createElement('u');bar.appendChild(STUI.me);}
  const L=R.fx-R.sx,u=x=>clamp((x-R.sx)/L,0,1)*100+'%';STB.bots.forEach((b,i)=>{STUI.dots[i].style.left=u(b.x);});STUI.me.style.left=u(P.x);}
function stPick(){if(state!=='play'||!onStb()||STB.ph!==0)return;const g=$('stGrid');if(!g)return;const pl=(save.stb||{}).p||{};let h='';STB.rounds.forEach((R,i)=>{h+='<button class="stR" data-i="'+i+'" style="background:'+STUI.col[i]+'"><span>'+STUI.ic[i]+'</span><b>'+R.name+'</b><i>'+R.tip+'</i>'+(pl[i]?'<em>\u{2705}</em>':'')+'</button>';});g.innerHTML=h;for(const q in keys)keys[q]=false;state='stpick';show('stPick');}
function stResult(){const S=STB,R=S.rounds[S.r],rk=S.rank,l=$('stList');if(!l)return;$('stTitle').textContent=rk===1?'\u{1F3C6} Juara 1!':rk<=3?'\u{1F389} Urutan '+rk+'!':'Urutan '+rk;$('stSub').textContent=STUI.ic[R.i]+' Babak '+R.name+(S.msg?'. '+S.msg:'');
  let h='';S.order.forEach((o,i)=>{h+='<div class="stRow'+(o.me?' me':'')+'"><i>'+(i<3?['\u{1F947}','\u{1F948}','\u{1F949}'][i]:(i+1))+'</i><u style="background:'+o.c+'"></u><b>'+o.n+'</b></div>';});l.innerHTML=h;$('stCoin').textContent='\u{1FA99} +'+S.coin+' koin';
  const guest=NET.on&&!NET.host;$('stAgain').style.display=guest?'none':'';$('stBack').textContent=guest?'Tunggu temanmu memilih':'Pilih babak lain';for(const q in keys)keys[q]=false;state='stres';show('stRes');}
function stHub(msg,init){STB.r=-1;STB.ph=0;STB.stun=0;const X=S6.x,Z=S6.z;if(!init){respawn(X-2,8,Z,1);safeA=safeB={x:X-2,y:8,z:Z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;}STB.bots.forEach((b,i)=>{b.x=X-6.5;b.z=Z-9+i*3;b.y=8;b.out=false;b.fin=false;b.st=0;b.sl=0;b.g.visible=true;b.g.rotation.set(0,Math.PI/2,0);b.g.position.set(b.x,b.y,b.z);});if(init)return;if(msg)toast(msg,4.5);hud();}
function stGo(remote){kidOff(true);$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();stHub('Selamat datang di Stumble Popo! Masuk salah satu gerbang buat pilih babak. Awas, teman-teman bot suka jahil!');updCam(0,true);sfx.check();if(NET.on&&!remote)netSend({t:'sp',go:1});if(!(NET.on&&!NET.host))setTimeout(()=>{if(onStb()&&STB.ph===0)stPick();},700);}
function stStart(i,remote){const R=STB.rounds[i];if(!R||STB.ph===1||STB.ph===2)return;if(NET.on&&!remote){if(!NET.host){toast('Biar temanmu yang memilih babak ya. Kamu ikut otomatis.',3);return;}netSend({t:'sp',r:i});}
  if(state==='stres'||state==='stpick'){state='play';show(null);}
  STB.r=i;STB.ph=1;STB.t=0;STB.order=[];STB.msg='';STB.nfin=0;STB.rank=0;STB.imm=5;STB.gcd=5;STB.stun=0;STB.budFin=false;STB.far=R.sx;STB.cnt=4;if(R.reset)R.reset();
  respawn(R.sx,R.sy||8,R.z+(NET.on&&!NET.host?1.2:0),1);safeA=safeB={x:R.sx,y:R.sy||8,z:R.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;updCam(0,true);
  STB.bots.forEach((b,k)=>{b.out=false;b.fin=false;b.st=0;b.sl=0;b.zi=0;b.cd=3+Math.random()*5;b.sp=(5.1+Math.random()*1.2)*(R.bsp||1);b.g.visible=true;if(R.surv){const q=R.spawn(k);b.ti=q.i;b.tj=q.j;b.x=q.x;b.z=q.z;b.mt=1+Math.random();b.mv=0;}else{b.x=R.sx-1.2-(k%2)*1.2;b.z=R.z-3.6+k*1.2;b.tz=b.z;}b.y=R.sy||8;});
  toast(R.tip+'. Siap-siap!',2.4);hud();}
function stEnd(rank,msg){const S=STB,R=S.rounds[S.r];S.ph=3;S.t=0;S.rank=rank;S.msg=msg||'';if(!save.stb)save.stb={p:{},w:0};save.stb.p[S.r]=1;if(rank===1)save.stb.w=(save.stb.w||0)+1;const c=S.pay[Math.min(rank,9)-1];S.coin=c;save.coins+=c;persist();
  const col=b=>'#'+b.bd.material.color.getHexString(),me={n:'Kamu',c:'#ff8a3a',me:true};
  if(R.surv){const al=S.bots.filter(b=>!b.out).map(b=>({n:b.name,c:col(b)}));S.order=rank===1?[me].concat(al,S.order.slice().reverse()):al.concat([me],S.order.slice().reverse());}
  else{S.order.push(me);S.bots.filter(b=>!b.fin).sort((a,b)=>b.x-a.x).forEach(b=>S.order.push({n:b.name,c:col(b)}));if(S.bud.on&&!S.budFin)S.order.push({n:'Temanmu',c:'#e5632a'});}
  if(rank<=3){sfx.win();starT=Math.max(starT,1.5);burst(P.x,P.y+2,P.z,36,0xffe27a,7,.16);}else sfx.star();stFx(rank===1?'JUARA 1!':R.surv?'BYUR!':'FINIS!');stkCheck();hud();}
function stNet(m){if(m.go){if(!onStb())stGo(true);return;}if(m.r!==undefined){const i=+m.r;if(i>=0&&i<STB.rounds.length){if(!onStb())stGo(true);if(state==='stres'||state==='stpick'){state='play';show(null);}STB.ph=0;stStart(i,true);}return;}if(m.f){STB.budFin=true;if(STB.ph===2){STB.nfin++;STB.order.push({n:'Temanmu',c:'#e5632a'});}}}
function stGoal(){const T=(e,t)=>({e,t});if(STB.ph===0||STB.r<0)return T('\u{1F3C1}','Masuk salah satu gerbang buat pilih babak lomba');const R=STB.rounds[STB.r];
  if(STB.ph===3)return T('\u{1F3C6}','Kamu urutan '+STB.rank+'! Sebentar lagi balik ke gerbang');
  if(R.surv)return T('\u{1F3C1}',R.name+': '+R.tip+'. Sisa teman '+STB.bots.filter(b=>!b.out).length);
  let pos=1;for(const b of STB.bots)if(b.fin||b.x>P.x)pos++;return T('\u{1F3C1}',R.name+': '+R.tip+'. Posisi '+pos+'/'+(STB.bots.length+1));}
function stPrank(b,kind){const nm=b.name;STB.imm=3.6;STB.gcd=2.6;if(kind==='slide'){if(skB){toast(nm+' nyeleding, tapi Popo Pelangi tahan dorongan!',2.4);return;}P.vx=3;P.vz=(Math.random()-.5)*4;P.vy=6;P.kb=.55;P.ground=false;shake=.3;noise(.15,.15,'lowpass',500);tone(300,.25,'sawtooth',.05,-200);burst(P.x,P.y+.4,P.z,10,0xffffff,4,.1);stFx('WUSS!');toast(nm+' nyeleding kamu. Hehehe!',2);}
  else{STB.stun=1.1;tone(180,.12,'sine',.04,200);stFx('PRRT!');toast('Kena kentut '+nm+'. Popo pusing sebentar!',2);}}
(()=>{const X=S6.x,Z=S6.z,y=8,GR=0x7fcf58,PU=0x7a5cc4,WH=0xffffff;
  const fl=(x,z,w,d,c,cap)=>addBox(x,z,w,d,y-.8,y,c||0x5a4a9a,cap||0x8f7fe0);
  const hide=(b,h)=>{if(h&&!b.hid){b.hid=1;b.y0-=80;b.y1-=80;b.m.visible=false;}else if(!h&&b.hid){b.hid=0;b.y0+=80;b.y1+=80;b.m.visible=true;}};
  const stub=b=>{b.mv={ax:'y',base:b.y1,range:0,spd:0,t:0};return b;};
  const shift=(b,dx,dz)=>{b.dx=dx;b.dz=dz;b.x0+=dx;b.x1+=dx;b.z0+=dz;b.z1+=dz;b.m.position.x+=dx;b.m.position.z+=dz;};
  const grp=(x,yy,z)=>{const g=new THREE.Group();g.userData.nolod=1;g.position.set(x,yy,z);scene.add(g);return g;};
  const label=(txt,w,h,bg,fg)=>{const t=canvasTex(256,(x,S)=>{x.fillStyle=bg;x.fillRect(0,0,S,S);x.fillStyle=fg;x.font='800 '+(txt.length>9?30:txt.length>6?40:54)+'px "Baloo 2",Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,S/2,S/2);});const m=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial(t?{map:t}:{color:parseInt(bg.slice(1),16)}));m.scale.set(.1,h,w);return m;};
  const arch=(x,z,txt,bg,w)=>{const g=grp(x,y,z);for(const s of[-1,1]){part(CYL,0xffd84a,0,1.7,s*(w/2),.16,3.4,.16,g);part(CYL,0xe2574c,0,.18,s*(w/2),.3,.36,.3,g);part(SPH,0xe2574c,0,4.25,s*(w/2),.24,.24,.24,g);for(const k of[1.0,2.2])part(CYL,0xffffff,0,k,s*(w/2),.17,.2,.17,g).castShadow=false;}const l=label(txt,w+.3,.9,bg,'#ffffff');l.position.set(0,3.6,0);g.add(l);return g;};
  // lumpur ungu di bawah semua lintasan
  {const m=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:0x6a54c4,map:tclone(HT.goo,22,26)}));m.position.set(X+95,6.3,Z);m.scale.set(260,.3,300);m.userData.nolod=1;m.receiveShadow=true;scene.add(m);}
  // gerbang babak di halaman tengah
  fl(X,Z,18,40,0x9a6a3a,GR);
  const mk=(name,tip,len,build)=>{const i=STB.rounds.length,z=Z+(i-2.5)*36,x0=X+40,R={i,name,tip,z,x0,sx:x0+4,len,fx:x0+8+len,dyn:[],zones:[],cps:[x0+4],h:null,gaps:[]};build(R,x0+8,z);if(!R.sy)fl(x0+4,z,8,9.4,0x9a6a3a,GR);if(!R.surv){fl(R.fx+4,z,8,9.4,0x9a6a3a,0xffd84a);arch(R.fx+.4,z,'FINISH','#e2382f',8.6);}{const a=arch(x0+7.6,z,'START','#2c7a3a',8.6);if(R.sy)a.position.y=R.sy;}
    const gz=Z-16.2+i*5.4,g=arch(X+8.2,gz,name.toUpperCase(),['#e2382f','#ff8a3a','#2c7a3a','#4aa3ff','#b0257a','#5b4bc4','#1f9fc0'][i],3.6);STB.gates.push({x:X+8.2,z:gz,i,g});STB.rounds.push(R);return R;};
  const knockZ=(v)=>skyKnock(0,(v>=0?1:-1)*8),bar=(R,cx,z,spd)=>{const g=grp(cx,y,z);part(CYL,0x8a5a2b,0,.5,0,.35,1,.35,g);const arm=new THREE.Group();arm.position.y=.45;part(BOX,0xe2382f,0,0,0,8.6,.45,.45,arm);part(BOX,WH,2.2,0,0,1.2,.47,.47,arm);part(BOX,WH,-2.2,0,0,1.2,.47,.47,arm);g.add(arm);const o={a:Math.random()*6,cd:0};
      R.dyn.push(dt=>{o.a+=dt*spd;arm.rotation.y=o.a;if(o.cd>0)o.cd-=dt;const dx=P.x-cx,dz=P.z-z,c=Math.cos(o.a),s=Math.sin(o.a),al=dx*c-dz*s,pe=dx*s+dz*c;if(o.cd<=0&&Math.abs(al)<4.4&&Math.abs(al)>.3&&Math.abs(pe)<.6&&P.y<y+.85&&P.y>y-.3){const sg=al>0?1:-1;if(skyKnock(-s*sg*7*Math.sign(spd),-c*sg*7*Math.sign(spd)))o.cd=.6;}});R.zones.push([cx-3,cx+3,.4]);};
  const pusher=(R,px,z,i)=>{const g=grp(px,y,z);part(BOX,[0xe2382f,0x4aa3ff,0x5cc46a][i%3],0,.6,0,1.3,1.2,2.6,g);part(BOX,WH,0,.6,0,1.34,.3,2.64,g);const o={cd:0,pz:z};R.dyn.push(dt=>{const nz=z+Math.sin(T0*(1.5+i*.25)+i*2.1)*3.3,v=nz-o.pz;o.pz=nz;g.position.z=nz;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-px)<1.05&&Math.abs(P.z-nz)<1.7&&P.y<y+1.15&&P.y>y-.3&&knockZ(v))o.cd=.6;});R.zones.push([px-1.5,px+1.5,.3]);};
  const ball=(R,xa,xb,dz,z,v,hf,col)=>{const m=part(SPH,col,xb,y+.85,z+dz,.85);part(BOX,WH,0,0,0,2.02,.3,.3,m).scale.set(1.2,.18,.18);m.userData.nolod=1;scene.add(m);const o={x:xa+Math.random()*(xb-xa),cd:0};R.dyn.push(dt=>{o.x-=v*dt;if(o.x<xa)o.x=xb;const h=hf?hf(o.x):y;m.position.set(o.x,h+.85,z+dz);m.rotation.z+=v*dt/.85;if(o.cd>0)o.cd-=dt;if(o.cd<=0&&Math.abs(P.x-o.x)<1&&Math.abs(P.z-(z+dz))<1.05&&P.y<h+1.3&&P.y>h-.5&&skyKnock(-8,0))o.cd=.7;});};
  // 1 Palang Putar
  mk('Palang Putar','Lompati palang dan hindari pendorong',92,(R,x,z)=>{fl(x+46,z,92,9.4);bar(R,x+14,z,1.2);pusher(R,x+26,z,0);bar(R,x+38,z,-1.4);pusher(R,x+50,z,1);pusher(R,x+56,z,2);bar(R,x+68,z,1.6);bar(R,x+80,z,-1.3);R.cps.push(x+20,x+44,x+62,x+74);for(let k=0;k<8;k++)addCoin(x+8+k*11,z+(k%2?2.5:-2.5),y+1);});
  // 2 Pintu Tipuan
  mk('Pintu Tipuan','Tabrak pintu, ada yang palsu dan ada yang keras',78,(R,x,z)=>{fl(x+39,z,78,9.4);const rows=[];[14,30,46,62].forEach((dx,ri)=>{const row=[];for(let k=0;k<5;k++){const dz=-3.76+k*1.88,c=[0xff7ab8,0x7ad1ff,0xffd84a,0x8fe08a][ri],b=addBox(x+dx,z+dz,.5,1.8,y,y+2.7,c,c),p=part(BOX,c,x+dx,y+1.35,z+dz,.5,2.7,1.8);p.userData.nolod=1;scene.add(p);row.push({b,p,x:x+dx,z:z+dz});}rows.push(row);R.zones.push([x+dx-1,x+dx+1,.45]);R.cps.push(x+dx+3);});
      R.reset=()=>{for(const row of rows){const s=[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,2);row.forEach((d,k)=>{const solid=s.indexOf(k)>=0;hide(d.b,!solid);d.p.visible=!solid;d.solid=solid;});}};R.reset();
      R.dyn.push(()=>{for(const row of rows)for(const d of row){if(d.solid||!d.p.visible)continue;let hit=Math.abs(P.x-d.x)<.6&&Math.abs(P.z-d.z)<1&&P.y<y+2.7;if(!hit)for(const b of STB.bots)if(Math.abs(b.x-d.x)<.5&&Math.abs(b.z-d.z)<1){hit=true;break;}if(hit){d.p.visible=false;burst(d.x,y+1.3,d.z,14,d.p.material.color.getHex(),5,.14);noise(.08,.1,'highpass',1500);}}});});
  // 3 Tanjakan Bola
  mk('Tanjakan Bola','Naik tangga sambil menghindari bola raksasa',70,(R,x,z)=>{const N=14,D=3.6,RS=.42;for(let k=0;k<N;k++)addBox(x+k*D+D/2,z,D,9.4,y-.8,y+k*RS,0x5a4a9a,k%2?0x8f7fe0:0xa594f0);const top=y+(N-1)*RS;addBox(x+N*D+9.8,z,19.6,9.4,y-.8,top,0x5a4a9a,0x8f7fe0);
      R.h=q=>q<x?y:q<x+N*D?y+Math.floor((q-x)/D)*RS:top;R.top=top;[-3,0,3].forEach((dz,k)=>ball(R,x+1,x+N*D+16,dz,z,6+k*1.5,R.h,[0xe2382f,0xffd84a,0x4aa3ff][k]));R.zones.push([x+10,x+12,.35],[x+25,x+27,.35],[x+40,x+42,.35],[x+55,x+57,.3]);R.cps.push(x+18.5,x+36.5,x+52);});
  // 4 Lompat Pulau
  mk('Lompat Pulau','Lompat dari pulau ke pulau, ada yang bergeser',86,(R,x,z)=>{let cx=x;for(let k=0;k<11;k++){const L=k===10?86-cx+x:5.6,b=fl(cx+L/2,z,L,k%3===1?4.4:6.4,0x2c7a3a,[0x8fe08a,0xffd84a,0x7ad1ff][k%3]);if(k%3===1){stub(b);const pz=k;R.dyn.push(()=>{shift(b,0,z+Math.sin(T0*.9+pz)*2.4-(b.z0+b.z1)/2);});}else R.cps.push(cx+2);addCoin(cx+L/2,z,y+1.1);if(k<10){R.gaps.push([cx+L,cx+L+2.3]);R.zones.push([cx+L-.6,cx+L,.22]);}cx+=L+2.3;}});
  // 5 Banjir Semprot
  mk('Banjir Semprot','Lawan ban berjalan dan hindari semprotan air',84,(R,x,z)=>{[[0,14,0],[14,18,-2.6],[32,12,0],[44,18,-3.2],[62,22,0]].forEach(q=>{const b=fl(x+q[0]+q[1]/2,z,q[1],9.4,q[2]?0x6b7a8f:0x5a4a9a,q[2]?0x8e9bb0:0x8f7fe0);if(q[2]){const st=[];for(let k=0;k<6;k++){const m=part(BOX,0xffd84a,0,y+.02,z,.35,.04,7);scene.add(m);st.push(m);}R.dyn.push(dt=>{st.forEach((m,k)=>{m.position.x=x+q[0]+(((T0*q[2]+k*3)%q[1])+q[1])%q[1];});if(P.on===b&&P.ground)P.x+=q[2]*dt;});R.zones.push([x+q[0],x+q[0]+1,.6],[x+q[0]+9,x+q[0]+10,.6]);}else R.cps.push(x+q[0]+2);});
      [8,24,37,52,66,76].forEach((dx,i)=>{const jx=x+dx,sd=i%2?1:-1,nz=grp(jx,y,z-sd*5.2);part(CYL,0x4aa3ff,0,.7,0,.35,1.4,.35,nz);const w=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:0x7ad1ff,transparent:true,opacity:.55,depthWrite:false}));w.position.set(jx,y+1.1,z);w.scale.set(1.5,.7,9.6);w.userData.nolod=1;w.visible=false;scene.add(w);
        R.dyn.push(dt=>{const ph=(T0+i*1.3)%3.4,on=ph<1.4;w.visible=on;nz.position.x=jx+(ph>2.9?Math.sin(T0*50)*.06:0);if(on&&!skB&&Math.abs(P.x-jx)<.95&&P.y<y+1.7&&P.y>y-.3&&Math.abs(P.z-z)<4.8){P.z+=sd*7.5*dt;if(Math.random()<.5)burst(P.x,P.y+.8,P.z,1,0x7ad1ff,3,.1);}});R.zones.push([jx-1,jx+1,.25]);});});
  // 6 Ubin Hilang: babak gugur
  mk('Ubin Hilang','Ubin hilang setelah diinjak. Bertahan paling lama',0,(R,x,z)=>{R.surv=true;const N=7,S=2.5,tiles=[],ox=x+4+S/2,oz=z-(N-1)*S/2;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const b=addBox(ox+i*S,oz+j*S,S-.12,S-.12,y-.5,y,0x5a4a9a,[0xff7ab8,0x7ad1ff,0xffd84a,0x8fe08a][(i+j)%4]);tiles.push({b,i,j,st:0,t:0,x:ox+i*S,z:oz+j*S});}
      const at=(i,j)=>i<0||j<0||i>=N||j>=N?null:tiles[i*N+j];R.at=at;R.tiles=tiles;R.sx=ox+3*S;R.cps=[R.sx];R.spawn=k=>{const q=[[0,0],[6,6],[0,6],[6,0],[1,3],[5,3],[3,5]][k%7],t=at(q[0],q[1]);return{i:q[0],j:q[1],x:t.x,z:t.z};};
      R.reset=()=>{for(const t of tiles){t.st=0;hide(t.b,false);t.b.m.position.y=y-.25;}};R.step=t=>{if(t&&t.st===0){t.st=1;t.t=.75;tone(700,.06,'triangle',.05);}};
      R.dyn.push(dt=>{if(STB.ph!==2)return;if(P.ground&&STB.t>1)for(const t of tiles)if(P.on===t.b)R.step(t);for(const t of tiles)if(t.st===1){t.t-=dt;t.b.m.position.y=y-.25+Math.sin(T0*40)*.04;if(t.t<=0){t.st=2;hide(t.b,true);noise(.06,.07,'highpass',2000);}}});});
  // 7 Perosotan Air: seluncur air raksasa menurun, hindari pelampung bebek
  mk('Perosotan Air','Meluncur di perosotan air raksasa, hindari bebek pelampung',104,(R,x,z)=>{const N=48,D=2,DR=.375,H=N*DR,top=y+H;R.sy=top;R.bsp=1.75;addBox(R.x0+4,z,8,9.4,y-.8,top,0x1f6f9a,0x7ad1ff);const sl=[];
      for(let k=0;k<N;k++){const b=addBox(x+k*D+D/2,z,D,9.4,y-.8,top-(k+1)*DR,0x1f6f9a,0x4ab8e8);b.m.visible=false;sl.push(b);}fl(x+N*D+4,z,8,9.4,0x1f6f9a,0x7ad1ff);
      R.h=q=>q<x?top:q<x+N*D?top-(q-x)/D*DR:y;const L=Math.hypot(N*D,H),an=Math.atan2(H,N*D),g=grp(x+N*D/2,y+H/2-.2,z);g.rotation.z=-an;
      part(BOX,tmat(0x45c2f2,tclone(HT.goo,Math.round(L/5),2)),0,0,0,L,.3,9.4,g);for(const s of[-1,1])part(BOX,0xffd84a,0,.45,s*4.9,L,1.1,.4,g);const foam=[];for(let k=0;k<9;k++){const f=part(BOX,0xffffff,0,.17,(k%3-1)*2.8,2.2,.04,.5,g);f.material=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.7});foam.push(f);}
      for(let k=0;k<4;k++){const t=part(CYL,0x1f6f9a,x+10+k*26,y-.8+(R.h(x+10+k*26)-y)/2,z,.6,Math.max(.5,R.h(x+10+k*26)-y+.8),.6);scene.add(t);}
      const ducks=[];[[12,-2.6],[20,2.2],[30,0],[40,-3],[48,2.8],[58,-1],[66,1.8],[76,-2.8],[84,.6],[90,3]].forEach((q,i)=>{const dx=x+q[0],dz=z+q[1],d=grp(dx,R.h(dx),dz);part(TOR,0xff8a3a,0,.3,0,.75,.75,.6,d).rotation.x=Math.PI/2;part(SPH,0xffd84a,0,.75,0,.5,.45,.5,d);part(SPH,0xffd84a,.35,1.25,0,.3,.3,.3,d);part(CONE,0xff8a3a,.68,1.22,0,.1,.26,.1,d).rotation.z=-Math.PI/2;ducks.push({x:dx,z:dz,g:d,cd:0});R.zones.push([dx-1.5,dx,.3]);if(i%2)addCoin(dx,z-q[1],R.h(dx)+1.2);});
      R.cps.push(x+24.5,x+48.5,x+72.5);
      R.dyn.push(dt=>{foam.forEach((f,k)=>{f.position.x=((T0*9+k*L/9)%L)-L/2;});for(const d of ducks){d.g.rotation.y=Math.sin(T0*2+d.x)*.3;if(d.cd>0)d.cd-=dt;if(d.cd<=0&&Math.hypot(P.x-d.x,P.z-d.z)<1.25&&Math.abs(P.y-R.h(d.x))<1.4&&skyKnock(-3,(P.z>=d.z?1:-1)*6))d.cd=.7;}
        if(P.x>x&&P.x<x+N*D&&P.vy<=.01&&P.y<R.h(P.x)+.1&&P.y>R.h(P.x)-.7&&Math.abs(P.z-z)<4.7){P.y=R.h(P.x);P.vy=0;P.ground=true;P.jumps=0;}
        if(STB.ph===2&&P.x>x&&P.x<x+N*D&&P.y<R.h(P.x)+.7&&P.kb<=0){P.x+=6.5*dt;if(Math.random()<.5)burst(P.x-.4,P.y+.1,P.z+rand(-.4,.4),1,0xffffff,2,.08);}});});
  // teman-teman bot
  const mkBot=(c,i)=>{const g=new THREE.Group();g.userData.nolod=1;const bd=part(SPH,c,0,.48,0,.36,.4,.33,g);part(SPH,WH,0,.44,.14,.24,.27,.22,g);const hd=new THREE.Group();hd.position.set(0,1.02,.02);g.add(hd);part(SPH,c,0,0,0,.4,.36,.37,hd);for(const s of[-1,1]){if(i%3===0)part(SPH,c,s*.17,.5,0,.09,.3,.07,hd);else if(i%3===1)part(SPH,c,s*.3,.3,0,.14,.14,.08,hd);else part(CONE,c,s*.24,.4,0,.13,.26,.1,hd);part(SPH,0x21110a,s*.15,.06,.33,.06,.075,.04,hd);part(SPH,0x3f2015,s*.17,.1,.03,.15,.1,.21,g);}part(SPH,WH,0,-.08,.3,.17,.13,.13,hd);part(SPH,0x21110a,0,-.04,.42,.05,.04,.03,hd);for(const s of[-1,1]){part(SPH,eyeHi,s*.15+.018,.085,.362,.019,.021,.012,hd).castShadow=false;part(SPH,0xff9f8a,s*.26,-.04,.27,.05,.035,.03,hd).castShadow=false;const ar=part(SPH,c,s*.37,.6,.03,.095,.2,.1,g);ar.rotation.z=s*.35;part(SPH,0x3f2015,s*.44,.44,.05,.07,.07,.07,g);}{const hb=part(TOR,WH,0,.15,0,.385,.385,.22,hd);hb.rotation.x=Math.PI/2-.12;hb.castShadow=false;const bib=part(CYL,WH,0,.5,.325,.15,.02,.15,g);bib.rotation.x=Math.PI/2-.12;bib.castShadow=false;part(SPH,c,0,.4,-.31,.12,.12,.1,g);}
    const num=part(BOX,WH,0,.52,-.31,.3,.3,.04,g);scene.add(g);return{g,bd,hd,name:STB.names[i],x:0,y:8,z:0,sp:5.5,st:0,sl:0,cd:5,zi:0,tz:0,out:false,fin:false,ph:Math.random()*6};};
  [0xff7ab8,0x8a5a3a,0x4aa3ff,0xffd84a,0x5cc46a,0xb07ae0,0x2ec4b6].forEach((c,i)=>STB.bots.push(mkBot(c,i)));
  for(let k=0;k<3;k++){const m=new THREE.Mesh(SPH,new THREE.MeshLambertMaterial({color:0x9bd45a,transparent:true,opacity:.5,depthWrite:false}));m.visible=false;m.userData.nolod=1;scene.add(m);STB.clouds.push({m,t:0,x:0,y:0,z:0,by:''});}
  {const g=new THREE.Group();g.userData.nolod=1;for(let k=0;k<3;k++)part(ICO,shiny(0xffe27a,0x8a6a00),Math.cos(k*2.09)*.5,0,Math.sin(k*2.09)*.5,.12,.12,.12,g);g.visible=false;scene.add(g);STB.stars=g;}
  // papan ajak teman dari HP lain
  {const sx=X-5,sz=Z+12,g=grp(sx,y,sz);part(CYL,0x8a5a2b,0,.8,0,.08,1.6,.08,g);const l=label('MAIN BERDUA',2.6,.8,'#4aa3ff','#ffffff');l.position.set(0,1.8,0);l.rotation.y=Math.PI/2;g.add(l);
    kid.acts.push({get label(){return BUD.net?'Selesai main berdua':'Ajak teman dari HP lain';},r:2.4,o:{x:sx,z:sz},ok:()=>!kid.ride&&onStb()&&STB.ph===0,fn:()=>{if(BUD.net){netStop();toast('Sambungan ditutup.',3);}else{miniOpen('suit','Teman');BUD.ww=1;netPanel();}}});}
  kid.acts.push({label:'Pilih babak',r:3,o:{x:X+2,z:Z},ok:()=>!kid.ride&&onStb()&&STB.ph===0,fn:()=>stPick()});
  {const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};on('stPickX',()=>{sfx.tap();state='play';show(null);hud();});on('stAgain',()=>{sfx.tap();const r=STB.r;state='play';show(null);stHub();stStart(r);});on('stBack',()=>{sfx.tap();state='play';show(null);stHub();if(!(NET.on&&!NET.host))stPick();});
    const g=$('stGrid');if(g&&g.addEventListener)g.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('.stR'):null;if(b){sfx.tap();state='play';show(null);stStart(+b.dataset.i);}});}
  stHub(null,true);
})();
function updStb(dt){if(!onStb())return;const S=STB,R=S.r>=0?S.rounds[S.r]:null;if(S.imm>0)S.imm-=dt;if(S.gcd>0)S.gcd-=dt;
  // teman dari HP lain
  {const a=BUD.a,net=BUD.net&&NET.on&&BUD.rt>0&&BUD.rx>120&&BUD.rz<-230;if(a){if(net){const b=S.bud,k=Math.min(1,dt*12);if(!b.on||Math.hypot(BUD.rx-b.x,BUD.rz-b.z)>8){b.x=BUD.rx;b.y=BUD.ry;b.z=BUD.rz;}b.x+=(BUD.rx-b.x)*k;b.y+=(BUD.ry-b.y)*k;b.z+=(BUD.rz-b.z)*k;b.on=true;a.g.visible=true;a.g.position.set(b.x,b.y,b.z);a.g.rotation.y=BUD.rr;}else if(S.bud.on){S.bud.on=false;a.g.visible=false;}}}
  // pusing kena kentut
  if(S.stun>0){S.stun-=dt;P.kb=Math.max(P.kb,.08);P.vx=P.vz=0;S.stars.visible=true;S.stars.position.set(P.x,P.y+1.9,P.z);S.stars.rotation.y+=dt*9;}else if(S.stars.visible)S.stars.visible=false;
  for(const c of S.clouds){if(c.t<=0)continue;c.t-=dt;const u=1-c.t/1.8,r=.5+u*1.3;c.m.visible=c.t>0;c.m.position.set(c.x,c.y+.7+u*.5,c.z);c.m.scale.set(r,r*.7,r);c.m.material.opacity=.55*(1-u*.7);if(S.ph===2&&S.imm<=0&&Math.hypot(P.x-c.x,P.z-c.z)<r+.2&&Math.abs(P.y-c.y)<1.5)stPrank({name:c.by},'fart');}
  if(S.ph===0){stUi();for(const g of S.gates){g.g.rotation.y=Math.sin(T0*1.5+g.i)*.06;if(Math.hypot(P.x-g.x,P.z-g.z)<1.5&&P.ground){stStart(g.i);return;}}for(const b of S.bots){b.g.position.set(b.x,b.y+Math.abs(Math.sin(T0*3+b.ph))*.12,b.z);}if(P.y<6.9)stHub();return;}
  for(const d of R.dyn)d(dt);
  if(S.ph===1){S.t+=dt;const c=Math.ceil((2.6-S.t)/.8);if(c!==S.cnt){S.cnt=c;tone(c>0?520:880,.18,'triangle',.12);const e=$('stCnt');if(e&&e.classList){e.textContent=c>0?c:'MULAI!';e.style.display='block';e.style.fontSize=c>0?'':'min(20vh,90px)';e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}}if(!R.surv&&P.x>R.sx+2.2){P.x=R.sx+2.2;P.vx=0;}for(const b of S.bots)b.g.position.set(b.x,b.y+Math.abs(Math.sin(T0*8+b.ph))*.08,b.z);if(S.t>=2.6){S.ph=2;S.t=0;}stUi();return;}
  if(S.ph===3){S.t+=dt;for(const b of S.bots)if(!b.out)b.g.position.set(b.x,b.y+Math.abs(Math.sin(T0*6+b.ph))*.25,b.z);stUi();if(S.t>1.5&&state==='play'){if($('stList'))stResult();else if(S.t>3.6)stHub('Pilih babak lagi yuk!');}return;}
  S.t+=dt;if(S.t>.9){const e=$('stCnt');if(e&&e.style&&e.style.display!=='none')e.style.display='none';}stUi();
  if(R.surv){let alive=0;for(const b of S.bots){if(b.out){if(b.y>5){b.y-=dt*9;b.g.position.y=b.y;b.g.rotation.z+=dt*6;}else b.g.visible=false;continue;}alive++;const cur=R.at(b.ti,b.tj);
      if(b.mv>0){b.mv-=dt;const k=Math.min(1,dt*9);b.x+=(cur.x-b.x)*k;b.z+=(cur.z-b.z)*k;if(b.mv<=0)R.step(cur);}
      else{b.mt-=dt;if(cur.st===2){b.out=true;S.order.push({n:b.name,c:'#'+b.bd.material.color.getHexString()});sfx.splash();continue;}if(b.mt<=0||cur.st===1&&cur.t<.3){const op=[[1,0],[-1,0],[0,1],[0,-1]].map(q=>R.at(b.ti+q[0],b.tj+q[1])).filter(t=>t&&t.st===0&&!S.bots.some(o=>o!==b&&!o.out&&o.ti===t.i&&o.tj===t.j));if(op.length){const t=op[Math.floor(Math.random()*op.length)];b.ti=t.i;b.tj=t.j;b.mv=.32;b.g.rotation.y=Math.atan2(t.x-b.x,t.z-b.z);}b.mt=.7+Math.random()*.8;}}
      b.g.position.set(b.x,8+(b.mv>0?Math.sin((1-b.mv/.32)*3.14)*.5:0),b.z);}
    if(P.y<6.9){const c=R.cps[0];respawn(c,8,R.z,1);P.kb=0;R.reset();stEnd(alive+1,alive?'Byur, kamu jatuh!':null);return;}
    if(!alive||S.t>75){stEnd(1,alive?'Waktu habis dan kamu masih bertahan. Hebat!':null);}return;}
  // lomba lari
  S.far=Math.max(S.far,P.x);
  for(const b of S.bots){if(b.fin){b.g.position.set(b.x,b.y+Math.abs(Math.sin(T0*6+b.ph))*.2,b.z);continue;}
    if(b.sl>0){b.sl-=dt;b.x+=b.svx*dt;b.z+=b.svz*dt;b.g.rotation.x=-1.25;if(S.imm<=0&&P.ground&&Math.hypot(P.x-b.x,P.z-b.z)<.95&&Math.abs(P.y-b.y)<.8)stPrank(b,'slide');if(b.sl<=0){b.g.rotation.x=0;b.st=.5;}}
    else if(b.st>0){b.st-=dt;b.g.rotation.y+=dt*12;b.g.rotation.z=Math.sin(b.st*9)*.25;if(b.st<=0){b.g.rotation.y=Math.PI/2;b.g.rotation.z=0;}}
    else{const d=b.x-P.x,rb=d>14?.82:d<-14?1.12:1;b.x+=b.sp*rb*dt;const zn=R.zones[b.zi];if(zn&&b.x>=zn[0]){b.zi++;if(Math.random()<zn[2])b.st=.6+Math.random()*.7;}
      if(Math.random()<dt*.5)b.tz=R.z+(Math.random()-.5)*6.4;b.z+=(b.tz-b.z)*Math.min(1,dt*2);b.g.rotation.set(0,Math.PI/2-clamp((b.tz-b.z)*.12,-.5,.5),0);
      // jahil: sleding dari dekat, atau kentut kalau ada di depan pemain
      b.cd-=dt;if(b.cd<=0&&S.gcd<=0&&S.imm<=0&&S.t>3&&S.stun<=0){const dz=P.z-b.z,dd=Math.hypot(d,dz);if(dd<3.2&&dd>.6){b.cd=5+Math.random()*5;S.gcd=2.4;b.sl=.42;b.svx=-d/dd*8.5+3;b.svz=dz/dd*8.5;tone(500,.3,'sawtooth',.04,-300);toast(b.name+' mau nyeleding! Lompat!',1.2);}
        else if(d>1.5&&d<6&&Math.abs(dz)<2.6){const c=S.clouds.find(q=>q.t<=0);if(c){b.cd=5+Math.random()*5;S.gcd=2.4;c.t=1.8;c.x=b.x-.5;c.y=b.y;c.z=b.z;c.by=b.name;tone(90,.35,'sawtooth',.09,60);noise(.3,.06,'lowpass',300);}}}}
    let gy=R.h?R.h(b.x):8,hop=Math.abs(Math.sin(T0*10+b.ph))*.12;for(const g of R.gaps)if(b.x>g[0]-.6&&b.x<g[1]+.6)hop=Math.sin((b.x-g[0]+.6)/(g[1]-g[0]+1.2)*3.14)*1.3;b.y+=(gy-b.y)*Math.min(1,dt*10);b.g.position.set(b.x,b.y+hop,b.z);
    if(b.x>=R.fx+1.5){b.fin=true;S.order.push({n:b.name,c:'#'+b.bd.material.color.getHexString()});b.x=R.fx+2+Math.random()*4;b.g.rotation.set(0,-Math.PI/2,0);S.nfin++;}}
  // pemain menyerang balik: putaran serang bikin bot terpeleset
  if(P.atk>0)for(const b of S.bots)if(!b.fin&&b.st<=0&&Math.hypot(P.x-b.x,P.z-b.z)<1.5){b.st=1.2;b.sl=0;b.g.rotation.x=0;burst(b.x,b.y+.6,b.z,8,0xffffff,4,.1);toast('Kena! '+b.name+' terpeleset.',1.4);}
  if(P.y<(R.h?6.9:6.9)){let c=R.cps[0];for(const q of R.cps)if(q<=S.far+.5&&q>c)c=q;respawn(c,(R.h?R.h(c):8),R.z,1);sfx.splash();toast('Byur! Lanjut dari titik terakhir.',1.6);}
  if(P.x>=R.fx+1){if(NET.on)netSend({t:'sp',f:1});stEnd(S.nfin+1);return;}
  if(S.t>120)stEnd(S.nfin+1,'Waktu habis!');
}
function stMap(x){x.save();x.clearRect(0,0,200,200);x.beginPath();x.arc(100,100,100,0,6.283);x.clip();x.fillStyle='#4a3a8a';x.fillRect(0,0,200,200);const S=STB,R=S.r>=0?S.rounds[S.r]:null;x.strokeStyle='#fff';x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(20,100);x.lineTo(180,100);x.stroke();
  const dot=(u,c,r,dy)=>{x.beginPath();x.arc(20+clamp(u,0,1)*160,100+(dy||0),r,0,6.283);x.fillStyle=c;x.fill();x.lineWidth=2.5;x.strokeStyle='#2a1b4a';x.stroke();};
  if(R&&!R.surv&&S.ph>0){const L=R.fx-R.sx;S.bots.forEach((b,i)=>dot((b.x-R.sx)/L,'#'+b.bd.material.color.getHexString(),5,(i%2?9:-9)));dot((P.x-R.sx)/L,'#ff8a3a',8);dot(1,'#ffd84a',6,-22);}else dot(.5,'#ff8a3a',8);x.restore();}
