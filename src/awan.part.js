// ================= Pulau Awan: lintasan rintangan di atas awan dengan pos singgah.
// Jatuh tidak mengurangi hati: Popo kembali ke pos terakhir.
const S4={x:150,z:40};
const SKYR={cp:0,cps:[],t:0,run:false,tiles:[],movers:[],fan:null,u:null,uni:null,br:null,fin:null,meter:null,L:26,bx0:S4.x+37,by:9.35,
  pushers:[],orbit:[],FIN:7,
  names:['Batu Loncat','Jembatan Goyang','Ubin Pelangi','Kincir Angin','Karusel Awan','Lorong Pendorong','Trampolin Awan','Puncak Awan']};
function skyGo(){kidOff(true);$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();
  SKYR.cp=0;SKYR.t=0;SKYR.run=false;const c=SKYR.cps[0];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;updCam(0,true);sfx.check();
  for(const q of SKYR.cps)q.fm.color.setHex(q.i?0xe2382f:0x5cc46a);
  toast('Selamat datang di Pulau Awan! Lompati rintangan sampai Puncak Awan. Kalau jatuh, kamu balik ke checkpoint terakhir.',5);hud();}
function skyBack(msg){const c=SKYR.cps[SKYR.cp];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;sfx.splash();burst(c.x,c.y+.5,c.z,12,0xffffff,4,.14);toast(msg||'Ups! Popo balik ke checkpoint '+SKYR.names[SKYR.cp]+'. Coba lagi ya.',2.4);}
function skyGoal(){const T=(e,t,o)=>o?{e,t,x:o.x,z:o.z}:{e,t};if(kid.ride==='uni')return T('\u{1F3AA}','Jaga titik tetap di tengah. Geser ke kiri atau kanan');
  if(SKYR.cp>=SKYR.FIN)return T('\u{1F3C6}','Kamu sampai di Puncak Awan! Ulangi buat waktu lebih cepat');
  if(SKYR.cp===1)return T('\u{1F3AA}','Naik sepeda roda satu, seberangi jembatan gantung',{x:SKYR.bx0-1.5,z:S4.z});
  return T('\u{2601}\u{FE0F}',['Lompati batu awan sampai bendera','','Lari cepat di ubin pelangi sebelum hilang','Lompati kincir, lalu naik pegas merah','Naik karusel awan, lalu lompat ke seberang','Lewati lorong, lompati balok pendorong','Pantul dari pegas ke pegas sampai puncak'][SKYR.cp],SKYR.cps[SKYR.cp+1]);}
(()=>{const X=S4.x,Z=S4.z,WH=0xffffff,cloud=(x,z,w,d,top,c)=>addBox(x,z,w,d,top-.8,top,c||0xeaf4ff,WH);
  const cpAt=(i,x,z,w,top)=>{const b=addBox(x,z,w,w,top-.8,top,0xffe9a8,0xffd84a);const p=part(CYL,0x8a5a2b,x-w/2+.6,top+1.5,z-w/2+.6,.07,3,.07);scene.add(p);const fm=new THREE.MeshLambertMaterial({color:i?0xe2382f:0x5cc46a}),f=part(BOX,fm,x-w/2+1.15,top+2.6,z-w/2+.6,1,.6,.05);scene.add(f);SKYR.cps.push({i,x,y:top,z,fm,b});};
  // pos 0 dan batu loncat
  cpAt(0,X,Z,9,8);
  [[7.5,0,8,0],[11.5,1.6,8.3,1],[15.5,-1.2,8.6,0],[19.5,.8,9,0],[23.5,-1,9,1],[27.5,.5,9,0]].forEach((q,i)=>{const b=cloud(X+q[0],Z+q[1],2.8,2.8,q[2],[0xffe3ee,0xe3f1ff,0xfff3cf][i%3]);addCoin(X+q[0],Z+q[1],q[2]+1);if(q[3]){b.mv={ax:'y',base:q[2],range:0,spd:0,t:0};SKYR.movers.push({b,z0:Z+q[1],ph:i,amp:2.2});}});
  cpAt(1,X+33,Z,6.5,9);
  // jembatan gantung: papan sempit, tali, tiang
  {const L=SKYR.L,x0=SKYR.bx0,g=new THREE.Group();g.userData.nolod=1;scene.add(g);SKYR.br=g;for(let i=0;i<=26;i++){const t=i/26,x=x0+t*L,y=SKYR.by-.35-Math.sin(t*Math.PI)*.9;const pl=part(BOX,i%2?0xc98f4e:0xb9773a,x,y,Z,.8,.1,1.5,g);pl.receiveShadow=true;for(const s of[-1,1]){part(CYL,0xe9dcc0,x,y+.55,Z+s*.72,.025,1.1,.025,g);}}
    for(const s of[-1,1]){for(let i=0;i<26;i++){const t=(i+.5)/26,x=x0+t*L,y=SKYR.by+.75-Math.sin(t*Math.PI)*.9,r=part(CYL,0xe9dcc0,x,y,Z+s*.72,.035,L/26+.05,.035,g);r.rotation.z=Math.PI/2-Math.cos(t*Math.PI)*.1;}for(const ex of[x0-.3,x0+L+.3]){const p=part(CYL,0x8a5a2b,ex,SKYR.by+.3,Z+s*.9,.12,2.6,.12);scene.add(p);}}
    const u=new THREE.Group(),w=part(TOR,0x2a1b4a,0,.34,0,.34,.34,.5,u);w.rotation.y=Math.PI/2;const hub=part(CYL,0xffd84a,0,.34,0,.3,.06,.3,u);hub.rotation.z=Math.PI/2;part(CYL,0xe2382f,0,.62,0,.04,.56,.04,u);part(BOX,0x2a1b4a,0,.92,0,.3,.07,.36,u);u.userData.nolod=1;u.position.set(x0-1.5,9,Z);scene.add(u);SKYR.uni=u;SKYR.wheel=w;
    kid.acts.push({label:'Naik sepeda roda satu',r:2.3,o:{x:x0-1.5,z:Z},ok:()=>!kid.ride&&P.x>120&&P.y>8,fn:()=>skyUniOn()});}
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
  // puncak awan
  {const x=X+188.5,top=21.5;SKYR.cps.push({i:7,x,y:top,z:Z,fm:new THREE.MeshLambertMaterial({color:0xffd84a})});addBox(x,Z,10,10,top-.9,top,0xffffff,0xfff3cf);const g=new THREE.Group();g.userData.nolod=1;g.position.set(x+2.6,top,Z);part(CYL,0x8a5a2b,0,.25,0,.5,.5,.5,g);part(CYL,shiny(0xffd84a,0x6b4200),0,.95,0,.38,.7,.38,g);part(SPH,shiny(0xffd84a,0x6b4200),0,1.5,0,.45,.3,.45,g);scene.add(g);SKYR.fin={x:x+2.6,z:Z,g,top};circles.push({x:x+2.6,z:Z,r:.55,top:top+1.6});
    [0xe2382f,0xff8a3a,0xffd84a,0x5cc46a,0x4aa3ff,0xb07ae0].forEach((c,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(6.2-i*.38,.19,6,28,Math.PI),new THREE.MeshLambertMaterial({color:c}));r.position.set(x+4.6,top-.3,Z);r.rotation.y=Math.PI/2;scene.add(r);});}
  // gumpalan awan hiasan
  for(let i=0;i<16;i++){const x=X-6+i*8.6,z=Z+(i%2?1:-1)*(9+(i*7)%6),y=3.5+(i*5)%4,g=new THREE.Group();g.position.set(x,y,z);const m=new THREE.MeshLambertMaterial({color:WH,emissive:0x8899aa,emissiveIntensity:.25});part(ICO,m,0,0,0,3.2,1.5,2.4,g);part(ICO,m,2,.4,.6,2.1,1.3,1.8,g);part(ICO,m,-2.1,.2,-.4,2.3,1.2,1.9,g);scene.add(g);}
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
function updAwan(dt){if(P.x<120)return;const R=SKYR;
  for(const m of R.movers){const nz=m.z0+Math.sin(T0*.9+m.ph)*m.amp,cz=(m.b.z0+m.b.z1)/2,d=nz-cz;m.b.dz=d;m.b.z0+=d;m.b.z1+=d;m.b.m.position.z+=d;}
  for(const q of R.tiles){if(q.st===0){if(P.on===q.b){q.st=1;q.t=.75;tone(700,.08,'triangle',.06);}}else if(q.st===1){q.t-=dt;q.b.m.position.y=(q.y0+q.y1)/2+Math.sin(T0*40)*.04;if(q.t<=0){q.st=2;q.t=3;q.b.y0-=60;q.b.y1-=60;q.b.m.visible=false;noise(.08,.08,'highpass',2000);}}else{q.t-=dt;if(q.t<=0){q.st=0;q.b.y0=q.y0;q.b.y1=q.y1;q.b.m.visible=true;q.b.m.position.y=(q.y0+q.y1)/2;}}}
  for(const o of R.orbit){const a=T0*.55+o.ph,nx=o.cx+Math.cos(a)*o.r,nz=o.cz+Math.sin(a)*o.r,b=o.b,dx=nx-(b.x0+b.x1)/2,dz=nz-(b.z0+b.z1)/2;b.dx=dx;b.dz=dz;b.x0+=dx;b.x1+=dx;b.z0+=dz;b.z1+=dz;b.m.position.x+=dx;b.m.position.z+=dz;}
  for(const q of R.pushers){const nz=q.z0+Math.sin(T0*q.spd+q.ph)*3.4,v=(nz-q.pz)/Math.max(dt,.001);q.pz=nz;q.g.position.z=nz;if(q.cd>0)q.cd-=dt;
    if(!skB&&q.cd<=0&&Math.abs(P.x-q.x)<1.05&&Math.abs(P.z-nz)<1.7&&P.y<q.y+1.15&&P.y>q.y-.3){q.cd=.6;P.vz=(v>=0?1:-1)*7;P.vx=0;P.vy=4.5;P.kb=.3;P.ground=false;noise(.12,.15,'lowpass',600);tone(220,.15,'square',.05,-60);burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);}}
  {const f=R.fan;f.a+=dt*1.15;f.arm.rotation.y=f.a;if(f.cd>0)f.cd-=dt;const dx=P.x-f.x,dz=P.z-f.z,c=Math.cos(f.a),s=Math.sin(f.a),al=dx*c-dz*s,pe=dx*s+dz*c;
    if(!skB&&f.cd<=0&&Math.abs(al)<4.6&&Math.abs(al)>.3&&Math.abs(pe)<.6&&P.y<f.y+.85&&P.y>f.y-.3){f.cd=.6;const sg=al>0?1:-1;P.vx=-s*sg*7;P.vz=-c*sg*7;P.vy=5;P.kb=.3;P.ground=false;noise(.12,.15,'lowpass',600);tone(220,.15,'square',.05,-60);burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);}}
  if(kid.ride!=='uni'){for(const c of R.cps){if(c.i>R.cp&&c.i<R.FIN&&P.ground&&Math.abs(P.x-c.x)<2.6&&Math.abs(P.z-c.z)<2.6&&Math.abs(P.y-c.y)<.6){R.cp=c.i;c.fm.color.setHex(0x5cc46a);sfx.star();burst(c.x,c.y+2,c.z,18,0x5cc46a,5,.13);toast('Checkpoint '+R.names[c.i]+'! Kalau jatuh, kamu mulai dari sini.',2.6);R.spinT=1;hud();}}
    if(R.spinT>0&&P.ground){R.spinT-=dt;if(R.spinT<=0)spinOpen();}
    if(!R.run&&R.cp===0&&P.x>S4.x+5){R.run=true;R.t=0;}if(R.run)R.t+=dt;
    if(P.y<3.2){skyBack();return;}
    const f=R.fin;if(R.cp<R.FIN&&Math.hypot(P.x-f.x,P.z-f.z)<2.4&&P.y>f.top-.5){R.cp=R.FIN;if(!save.sk)save.sk={};const sec=Math.round(R.t),first=!save.sk.done,best=!save.sk.best||sec<save.sk.best;save.sk.done=(save.sk.done||0)+1;if(best&&R.run)save.sk.best=sec;save.coins+=first?25:5;R.run=false;persist();sfx.win();starT=Math.max(starT,2);burst(f.x,P.y+2,f.z,40,0xffe27a,7,.16);
      toast((first?'Hore! Kamu sampai di Puncak Awan! Dapat 25 koin.':'Puncak Awan lagi! Dapat 5 koin.')+' Waktumu '+sec+' detik'+(best&&!first?', rekor baru!':'.'),5);R.spinT=1.6;stkCheck();hud();}
    f.g.rotation.y+=dt*1.2;}
}

function skyMap(x){x.save();x.clearRect(0,0,200,200);x.beginPath();x.arc(100,100,100,0,6.283);x.clip();const g=x.createLinearGradient(0,0,0,200);g.addColorStop(0,'#7cc8ff');g.addColorStop(1,'#dff3ff');x.fillStyle=g;x.fillRect(0,0,200,200);
  const a=SKYR.cps[0].x,b=SKYR.cps[SKYR.FIN].x,Mx=v=>18+(v-a)/(b-a)*164,My=i=>128-i*8;x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';x.beginPath();SKYR.cps.forEach((c,i)=>{i?x.lineTo(Mx(c.x),My(i)):x.moveTo(Mx(c.x),My(i));});x.stroke();
  SKYR.cps.forEach((c,i)=>{x.beginPath();x.arc(Mx(c.x),My(i),i===SKYR.FIN?9:6,0,6.283);x.fillStyle=i===SKYR.FIN?'#ffd84a':i<=SKYR.cp?'#5cc46a':'#e2382f';x.fill();x.lineWidth=2.5;x.strokeStyle='#2a1b4a';x.stroke();});
  const t=clamp((P.x-a)/(b-a),0,1)*SKYR.FIN,py=My(t);x.beginPath();x.arc(Mx(clamp(P.x,a,b)),py-12,7,0,6.283);x.fillStyle='#ff8a3a';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.stroke();x.restore();}
