// ================= Pulau Awan: lintasan rintangan di atas awan dengan pos singgah.
// Jatuh tidak mengurangi hati: Popo kembali ke pos terakhir.
const S4={x:150,z:40};
const SKYR={cp:0,cps:[],t:0,run:false,tiles:[],movers:[],fan:null,u:null,uni:null,br:null,fin:null,meter:null,L:26,bx0:S4.x+37,by:9.35,
  names:['Batu Loncat','Jembatan Goyang','Ubin Pelangi','Kincir Angin','Puncak Awan']};
function skyGo(){kidOff(true);$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();
  SKYR.cp=0;SKYR.t=0;SKYR.run=false;const c=SKYR.cps[0];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;updCam(0,true);sfx.check();
  for(const q of SKYR.cps)q.fm.color.setHex(q.i?0xe2382f:0x5cc46a);
  toast('Selamat datang di Pulau Awan! Lompati rintangan sampai Puncak Awan. Kalau jatuh, kamu balik ke pos terakhir.',5);hud();}
function skyBack(msg){const c=SKYR.cps[SKYR.cp];respawn(c.x,c.y,c.z,1);safeA=safeB={x:c.x,y:c.y,z:c.z};cam.yaw=-Math.PI/2;P.rot=Math.PI/2;sfx.splash();burst(c.x,c.y+.5,c.z,12,0xffffff,4,.14);toast(msg||'Ups! Popo balik ke pos '+SKYR.names[SKYR.cp]+'. Coba lagi ya.',2.4);}
function skyGoal(){const T=(e,t,o)=>o?{e,t,x:o.x,z:o.z}:{e,t};if(kid.ride==='uni')return T('\u{1F3AA}','Jaga titik tetap di tengah. Geser ke kiri atau kanan');
  if(SKYR.cp>=4)return T('\u{1F3C6}','Kamu sampai di Puncak Awan! Ulangi buat waktu lebih cepat');
  if(SKYR.cp===1)return T('\u{1F3AA}','Naik sepeda roda satu, seberangi jembatan gantung',{x:SKYR.bx0-1.5,z:S4.z});
  return T('\u{2601}\u{FE0F}',['Lompati batu awan sampai bendera','','Lari cepat di ubin pelangi sebelum hilang','Lompati kincir, lalu naik pegas ke puncak'][SKYR.cp],SKYR.cps[SKYR.cp+1]);}
(()=>{const X=S4.x,Z=S4.z,WH=0xffffff,cloud=(x,z,w,d,top,c)=>addBox(x,z,w,d,top-.8,top,c||0xeaf4ff,WH);
  const cpAt=(i,x,z,w,top)=>{const b=addBox(x,z,w,w,top-.8,top,0xffe9a8,0xffd84a);const p=part(CYL,0x8a5a2b,x-w/2+.6,top+1.5,z-w/2+.6,.07,3,.07);scene.add(p);const fm=new THREE.MeshLambertMaterial({color:i?0xe2382f:0x5cc46a}),f=part(BOX,fm,x-w/2+1.15,top+2.6,z-w/2+.6,1,.6,.05);scene.add(f);SKYR.cps.push({i,x,y:top,z,fm,b});};
  // pos 0 dan batu loncat
  cpAt(0,X,Z,9,8);
  [[7.5,0,8,0],[11.5,1.6,8.3,1],[15.5,-1.2,8.6,0],[19.5,.8,9,0],[23.5,-1,9,1],[27.5,.5,9,0]].forEach((q,i)=>{const b=cloud(X+q[0],Z+q[1],2.8,2.8,q[2],[0xffe3ee,0xe3f1ff,0xfff3cf][i%3]);addCoin(X+q[0],Z+q[1],q[2]+1);if(q[3]){b.mv={ax:'y',base:q[2],range:0,spd:0,t:0};SKYR.movers.push({b,z0:Z+q[1],ph:i,amp:2.2});}});
  cpAt(1,X+33,Z,6.5,9);
  // jembatan gantung: papan sempit, tali, tiang
  {const L=SKYR.L,x0=SKYR.bx0,g=new THREE.Group();scene.add(g);SKYR.br=g;for(let i=0;i<=26;i++){const t=i/26,x=x0+t*L,y=SKYR.by-.35-Math.sin(t*Math.PI)*.9;const pl=part(BOX,i%2?0xc98f4e:0xb9773a,x,y,Z,.8,.1,1.5,g);pl.receiveShadow=true;for(const s of[-1,1]){part(CYL,0xe9dcc0,x,y+.55,Z+s*.72,.025,1.1,.025,g);}}
    for(const s of[-1,1]){for(let i=0;i<26;i++){const t=(i+.5)/26,x=x0+t*L,y=SKYR.by+.75-Math.sin(t*Math.PI)*.9,r=part(CYL,0xe9dcc0,x,y,Z+s*.72,.035,L/26+.05,.035,g);r.rotation.z=Math.PI/2-Math.cos(t*Math.PI)*.1;}for(const ex of[x0-.3,x0+L+.3]){const p=part(CYL,0x8a5a2b,ex,SKYR.by+.3,Z+s*.9,.12,2.6,.12);scene.add(p);}}
    const u=new THREE.Group(),w=part(TOR,0x2a1b4a,0,.34,0,.34,.34,.5,u);w.rotation.y=Math.PI/2;const hub=part(CYL,0xffd84a,0,.34,0,.3,.06,.3,u);hub.rotation.z=Math.PI/2;part(CYL,0xe2382f,0,.62,0,.04,.56,.04,u);part(BOX,0x2a1b4a,0,.92,0,.3,.07,.36,u);u.position.set(x0-1.5,9,Z);scene.add(u);SKYR.uni=u;SKYR.wheel=w;
    kid.acts.push({label:'Naik sepeda roda satu',r:2.3,o:{x:x0-1.5,z:Z},ok:()=>!kid.ride&&P.x>120&&P.y>8,fn:()=>skyUniOn()});}
  cpAt(2,X+67,Z,6.5,9);
  // ubin pelangi yang hilang setelah diinjak
  [0xff7a9c,0xff8a3a,0xffd84a,0x5cc46a,0x4aa3ff,0xb07ae0,0xff7a9c,0xff8a3a].forEach((c,i)=>{const x=X+72.2+i*2.5,z=Z+[0,1.3,-1.1,.9,-1.4,.4,-.8,0][i],top=9+i*.14,b=addBox(x,z,2.3,2.3,top-.4,top,c,c);SKYR.tiles.push({b,t:0,st:0,y0:top-.4,y1:top});if(i%2)addCoin(x,z,top+1);});
  cpAt(3,X+95,Z,6,10.2);
  // kincir angin: balok berputar yang harus dilompati
  {const cx=X+104.5,top=10.2;addBox(cx,Z,10,10,top-.8,top,0xe3f1ff,WH);const g=new THREE.Group();g.position.set(cx,top,Z);part(CYL,0x8a5a2b,0,.5,0,.35,1,.35,g);const arm=new THREE.Group();arm.position.y=.45;part(BOX,0xe2382f,0,0,0,9,.45,.45,arm);part(BOX,WH,2.2,0,0,1.2,.47,.47,arm);part(BOX,WH,-2.2,0,0,1.2,.47,.47,arm);g.add(arm);scene.add(g);circles.push({x:cx,z:Z,r:.45,top:top+1});SKYR.fan={x:cx,z:Z,y:top,arm,a:0,cd:0};
    for(const q of[[2.8,2.8],[-2.8,-2.8],[2.8,-2.8]])addCoin(cx+q[0],Z+q[1],top+1);
    cloud(cx+7.2,Z,3.4,3.4,top+.2,0xfff3cf);addSpring(cx+7.2,Z,20,true);}
  // puncak awan
  {const x=X+119,top=15;SKYR.cps.push({i:4,x,y:top,z:Z,fm:new THREE.MeshLambertMaterial({color:0xffd84a})});addBox(x,Z,9,9,top-.9,top,0xffffff,0xfff3cf);const g=new THREE.Group();g.position.set(x+2.2,top,Z);part(CYL,0x8a5a2b,0,.25,0,.5,.5,.5,g);part(CYL,shiny(0xffd84a,0x6b4200),0,.95,0,.38,.7,.38,g);part(SPH,shiny(0xffd84a,0x6b4200),0,1.5,0,.45,.3,.45,g);for(const s of[-1,1]){const h=part(TOR,shiny(0xffd84a,0x6b4200),s*.45,1.05,0,.2,.2,.3,g);}scene.add(g);SKYR.fin={x:x+2.2,z:Z,g};circles.push({x:x+2.2,z:Z,r:.55,top:top+1.6});
    [0xe2382f,0xff8a3a,0xffd84a,0x5cc46a,0x4aa3ff,0xb07ae0].forEach((c,i)=>{const r=part(TOR,c,x,top-1,Z,5.6-i*.32,5.6-i*.32,.5);r.rotation.y=Math.PI/2;scene.add(r);});}
  // gumpalan awan hiasan
  for(let i=0;i<16;i++){const x=X-6+i*8.6,z=Z+(i%2?1:-1)*(9+(i*7)%6),y=3.5+(i*5)%4,g=new THREE.Group();g.position.set(x,y,z);const m=new THREE.MeshLambertMaterial({color:WH,emissive:0x8899aa,emissiveIntensity:.25});part(ICO,m,0,0,0,3.2,1.5,2.4,g);part(ICO,m,2,.4,.6,2.1,1.3,1.8,g);part(ICO,m,-2.1,.2,-.4,2.3,1.2,1.9,g);scene.add(g);}
  SKYR.meter=$('balM');
})();
function skyUniOn(){const u=SKYR.uni;kid.ride='uni';kid.rb=null;popo.g.add(u);u.position.set(0,0,0);u.rotation.set(0,0,0);SKYR.u={s:0,tilt:0,tv:0,t:0,ph:Math.random()*6};P.vx=P.vy=P.vz=0;sfx.check();SKYR.meter.style.display='block';toast('Sepeda roda satu! Geser ke kiri atau kanan supaya titik merah tetap di tengah.',4.5);}
function skyUniOff(done){const u=SKYR.uni;scene.add(u);u.position.set(SKYR.bx0-1.5,9,S4.z);u.rotation.set(0,0,0);kid.ride=null;popo.g.rotation.z=0;SKYR.u=null;SKYR.meter.style.display='none';if(!done)skyBack('Ups, oleng! Popo balik ke awal jembatan. Coba lagi ya.');}
function skyUni(dt,ix,iy){const u=SKYR.u,L=SKYR.L;u.t+=dt;const ramp=Math.min(1,u.t/2.5),gust=(Math.sin(u.t*.8+u.ph)*.8+Math.sin(u.t*1.9+u.ph*2)*.2)*ramp;
  u.tv+=(gust*1.0+u.tilt*.7+ix*2.6)*dt;u.tv*=1-Math.min(1,dt*2.4);u.tilt+=u.tv*dt;
  u.s+=(2.1+Math.max(0,iy)*1.1)*(1-Math.min(1,Math.abs(u.tilt))*.5)*dt;const t=Math.min(1,u.s/L);
  P.x=SKYR.bx0+u.s;P.z=S4.z+u.tilt*.3;P.y=SKYR.by-.3-Math.sin(t*Math.PI)*.9+Math.sin(u.t*2.2)*.04;P.vx=P.vy=P.vz=0;P.rot=Math.PI/2;P.ground=false;P.on=null;P.glide=false;jumpQ=false;atkQ=false;dashQ=false;P.atk=0;
  cam.yaw+=wrapA(-Math.PI/2-cam.yaw)*Math.min(1,dt*3);SKYR.wheel.rotation.x+=dt*6;
  const d=$('balD');if(d)d.style.left=(50+clamp(u.tilt,-1,1)*46)+'%';const w=$('balW');if(w)w.textContent=gust>.35?'Angin \u{1F4A8} \u{27A1}\u{FE0F}':gust<-.35?'\u{2B05}\u{FE0F} \u{1F4A8} Angin':'';
  if(Math.abs(u.tilt)>1.12){noise(.2,.12,'lowpass',500);skyUniOff(false);return;}
  if(u.s>=L){skyUniOff(true);const c=SKYR.cps[2];respawn(c.x-1.5,c.y,c.z,.6);if(!save.sk)save.sk={};const first=!save.sk.uni;save.sk.uni=1;if(first)save.coins+=10;persist();sfx.win();burst(P.x,P.y+1.5,P.z,26,0xffe27a,6,.15);toast(first?'Hebat! Kamu menyeberang pakai sepeda roda satu. Dapat 10 koin.':'Hebat! Jembatan gantung terlewati lagi.',3.5);stkCheck();hud();}}
function updAwan(dt){if(P.x<120)return;const R=SKYR;
  for(const m of R.movers){const nz=m.z0+Math.sin(T0*.9+m.ph)*m.amp,cz=(m.b.z0+m.b.z1)/2,d=nz-cz;m.b.dz=d;m.b.z0+=d;m.b.z1+=d;m.b.m.position.z+=d;}
  for(const q of R.tiles){if(q.st===0){if(P.on===q.b){q.st=1;q.t=.75;tone(700,.08,'triangle',.06);}}else if(q.st===1){q.t-=dt;q.b.m.position.y=(q.y0+q.y1)/2+Math.sin(T0*40)*.04;if(q.t<=0){q.st=2;q.t=3;q.b.y0-=60;q.b.y1-=60;q.b.m.visible=false;noise(.08,.08,'highpass',2000);}}else{q.t-=dt;if(q.t<=0){q.st=0;q.b.y0=q.y0;q.b.y1=q.y1;q.b.m.visible=true;q.b.m.position.y=(q.y0+q.y1)/2;}}}
  {const f=R.fan;f.a+=dt*1.15;f.arm.rotation.y=f.a;if(f.cd>0)f.cd-=dt;const dx=P.x-f.x,dz=P.z-f.z,c=Math.cos(f.a),s=Math.sin(f.a),al=dx*c-dz*s,pe=dx*s+dz*c;
    if(f.cd<=0&&Math.abs(al)<4.6&&Math.abs(al)>.3&&Math.abs(pe)<.6&&P.y<f.y+.85&&P.y>f.y-.3){f.cd=.6;const sg=al>0?1:-1;P.vx=-s*sg*7;P.vz=-c*sg*7;P.vy=5;P.kb=.3;P.ground=false;noise(.12,.15,'lowpass',600);tone(220,.15,'square',.05,-60);burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);}}
  if(kid.ride!=='uni'){for(const c of R.cps){if(c.i>R.cp&&c.i<4&&P.ground&&Math.abs(P.x-c.x)<2.6&&Math.abs(P.z-c.z)<2.6&&Math.abs(P.y-c.y)<.6){R.cp=c.i;c.fm.color.setHex(0x5cc46a);sfx.star();burst(c.x,c.y+2,c.z,18,0x5cc46a,5,.13);toast('Pos '+R.names[c.i]+' tercapai! Kalau jatuh, kamu mulai dari sini.',2.6);hud();}}
    if(!R.run&&R.cp===0&&P.x>S4.x+5){R.run=true;R.t=0;}if(R.run)R.t+=dt;
    if(P.y<3.2){skyBack();return;}
    const f=R.fin;if(R.cp<4&&Math.hypot(P.x-f.x,P.z-f.z)<2.2&&P.y>14.5){R.cp=4;if(!save.sk)save.sk={};const sec=Math.round(R.t),first=!save.sk.done,best=!save.sk.best||sec<save.sk.best;save.sk.done=(save.sk.done||0)+1;if(best&&R.run)save.sk.best=sec;save.coins+=first?25:5;R.run=false;persist();sfx.win();starT=Math.max(starT,2);burst(f.x,P.y+2,f.z,40,0xffe27a,7,.16);
      toast((first?'Hore! Kamu sampai di Puncak Awan! Dapat 25 koin.':'Puncak Awan lagi! Dapat 5 koin.')+' Waktumu '+sec+' detik'+(best&&!first?', rekor baru!':'.'),5);stkCheck();hud();}
    f.g.rotation.y+=dt*1.2;}
}
