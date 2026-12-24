// ================= misi VR: Kapal Selam, Teropong Bintang, Terjun Payung
// Dilihat dari dalam, seperti kokpit roket. Tiap misi punya 3 babak, kemajuan tersimpan per babak, dan tidak ada yang bisa gagal.
const VRM={
  selam:{n:'Kapal Selam',e:'\u{1F93F}',ce:'\u{1F4F8}',btn:'POTRET',be:'\u{1F4F8}',st:['Terumbu Karang','Laut Dalam','Gua Harta'],lim:[1.45,-.5,.55,0]},
  teropong:{n:'Teropong Bintang',e:'\u{1F52D}',ce:'\u2B50',btn:'TANDAI',be:'\u2728',st:['Rasi Layang-layang','Rasi Ikan','Rasi Popo'],lim:[1.1,-.1,1.08,.5]},
  payung:{n:'Terjun Payung',e:'\u{1FA82}',ce:'\u2B55',btn:'',be:'',st:['Cincin Awan','Balon Warna','Mendarat Tepat'],lim:[.62,-.4,.4,0]}};
const VR={scene:null,cam:null,k:'',s:0,ph:0,t:0,pt:0,lx:0,ly:0,tx:0,ty:0,gx:0,gy:0,objs:[],sway:[],got:0,need:1,cd:0,mT:0,bT:0,drag:null,sh:0,px:0,py:0,spT:0,n:0,aim:null,aimT:0,hot:false,uiN:0,mats:{},bub:null,fxs:[],land:0};
function vrSave(){const b=bulSave();if(!b.vr)b.vr={selam:0,teropong:0,payung:0};return b.vr;}
function vrDir(y,p,d){const c=Math.cos(p);return new THREE.Vector3(Math.sin(y)*c*d,Math.sin(p)*d,-Math.cos(y)*c*d);}
function vrMat(c,em){const k=c+'_'+(em||0);return VR.mats[k]||(VR.mats[k]=new THREE.MeshLambertMaterial({color:c,emissive:em||0}));}
function vrFlat(c){const k='f'+c;return VR.mats[k]||(VR.mats[k]=new THREE.MeshBasicMaterial({color:c,fog:false}));}
function vrMesh(geo,c,x,y,z,sx,sy,sz,par,em){const m=new THREE.Mesh(geo,vrMat(c,em));m.position.set(x,y,z);m.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);(par||VR.scene).add(m);return m;}
function vrMsg(t,s){const e=$('rkMsg');e.textContent=t;e.classList.add('on');VR.mT=s||3;}
function vrBig(t,s){const e=$('rkBig');e.classList.toggle('txt',String(t).length>3);e.textContent=t;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');e.style.display='block';VR.bT=s||1.5;}
function vrUi(){const V=VR,m=VRM[V.k];if(!m)return;$('rkDest').textContent=m.e+' '+m.st[V.s]+' '+(V.s+1)+'/3';$('rkCnt').textContent=m.ce+' '+Math.min(V.got,V.need)+'/'+V.need;
  const k=Math.min(1,V.got/V.need);$('rkFill').style.width=(k*100).toFixed(0)+'%';$('rkShip').style.left=(k*100).toFixed(0)+'%';
  const o=bulSave().o;$('rkV').classList.toggle('off',!o.g);$('rkS').classList.toggle('off',!o.s);$('rkM').classList.toggle('off',!o.m);}
function vrFx(p,c){for(let i=0;i<10;i++){const m=vrMesh(SPH,c||0xffe27a,p.x,p.y,p.z,.22,.22,.22,null,c||0xffe27a);VR.fxs.push({m,l:.7,vx:rand(-5,5),vy:rand(-3,6),vz:rand(-5,5)});}}
// ---- arah HP: ke mana punggung HP menghadap, dihitung dari alpha, beta, gamma (derajat). Dipakai roket dan misi VR.
function tiltDir(a,b,g){const r=Math.PI/180,A=a*r,B=b*r,G=g*r,x=-Math.sin(G),y=Math.cos(G)*Math.sin(B),z=-Math.cos(G)*Math.cos(B),wx=x*Math.cos(A)-y*Math.sin(A),wy=x*Math.sin(A)+y*Math.cos(A);
  return{yaw:Math.atan2(wx,wy),pit:Math.asin(clamp(z,-1,1))};}
// ---- tawaran mode miring, sekali saja, hanya di HP
function vrAsk(cb){VR.askCb=cb;state='vrask';show('vrAsk');}
function vrAskDone(on){const o=bulSave().o;o.m=on?1:0;o.ma=1;persist();GY.o=null;if(on){try{const D=window.DeviceOrientationEvent;if(D&&D.requestPermission)D.requestPermission().catch(()=>{});}catch(e){}}
  state='play';show(null);const cb=VR.askCb;VR.askCb=null;if(cb)cb();}
// ---- babak
function vrFish(c,k){const g=new THREE.Group(),W=0xffffff,D=0x111122;vrMesh(SPH,c,0,0,0,.9*k,.55*k,.32*k,g);vrMesh(SPH,W,.08*k,-.16*k,0,.7*k,.36*k,.27*k,g);
  for(const q of[[.22,.075,.5,.335],[-.28,.06,.43,.31]])vrMesh(SPH,W,q[0]*k,.02*k,0,q[1]*k,q[2]*k,q[3]*k,g);
  const tg=new THREE.Group();tg.position.set(-.78*k,0,0);g.add(tg);for(const s of[-1,1]){const t=vrMesh(CONE,c,-.3*k,s*.2*k,0,.26*k,.75*k,.09*k,tg);t.rotation.z=-Math.PI/2+s*.55;}g.userData.tail=tg;
  const df=vrMesh(CONE,c,.05*k,.58*k,0,.34*k,.42*k,.07*k,g);df.rotation.z=-.5;
  for(const s of[-1,1]){const pf=vrMesh(CONE,c,.2*k,-.2*k,s*.3*k,.16*k,.42*k,.05*k,g);pf.rotation.set(s,0,-2.2);vrMesh(SPH,W,.55*k,.14*k,s*.26*k,.13*k,.13*k,.06*k,g);vrMesh(SPH,D,.6*k,.14*k,s*.3*k,.06*k,.06*k,.04*k,g);vrMesh(SPH,W,.62*k,.17*k,s*.325*k,.022*k,.022*k,.015*k,g);vrMesh(SPH,0xff9f8a,.42*k,-.04*k,s*.29*k,.07*k,.05*k,.03*k,g);}
  const mo=vrMesh(TOR,D,.84*k,-.06*k,0,.07*k,.05*k,.06*k,g);mo.rotation.y=Math.PI/2;VR.scene.add(g);return g;}
// karang bercabang, karang gundukan, spons tabung, dan anemon yang melambai
function vrCoral(i,x,z){const V=VR,C=[0xff7f8a,0xffb347,0xc77dff,0x5ad1c8,0xf06292][i%5],L=[0xffc2c8,0xffe0a8,0xe6c8ff,0xb8f0ea,0xffb8d0][i%5],g=new THREE.Group(),k=.8+rand(0,.9),t=i%4;g.position.set(x,-9,z);
  if(t===0){for(let j=0;j<6;j++){const a=j*1.047+rand(0,.4),l=1.4+rand(0,1.6),b=new THREE.Group();b.rotation.set(Math.cos(a)*.55,0,Math.sin(a)*.55);g.add(b);vrMesh(CYL,C,0,l/2,0,.16,l,.16,b);vrMesh(SPH,L,0,l,0,.24,.24,.24,b);const b2=new THREE.Group();b2.position.y=l*.55;b2.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7);b.add(b2);vrMesh(CYL,C,0,l*.25,0,.11,l*.5,.11,b2);vrMesh(SPH,L,0,l*.5,0,.17,.17,.17,b2);}}
  else if(t===1){vrMesh(SPH,C,0,.35,0,1.35,.95,1.35,g);for(let j=0;j<10;j++){const a=j*.628,q=j%2?.95:.55;vrMesh(SPH,L,Math.cos(a)*q,.75+(j%2?0:.35),Math.sin(a)*q,.36,.3,.36,g);}vrMesh(SPH,L,0,1.25,0,.4,.3,.4,g);}
  else if(t===2){for(let j=0;j<4;j++){const a=j*1.7,h=1+rand(0,1.9),px=Math.cos(a)*.5,pz=Math.sin(a)*.5;vrMesh(CYL,C,px,h/2,pz,.32,h,.32,g);const rm=vrMesh(TOR,L,px,h,pz,.3,.3,.3,g);rm.rotation.x=Math.PI/2;vrMesh(CYL,0x2a1b3a,px,h+.01,pz,.24,.03,.24,g);}}
  else{vrMesh(CYL,C,0,.3,0,.6,.6,.6,g);vrMesh(SPH,C,0,.6,0,.62,.25,.62,g);for(let j=0;j<11;j++){const a=j*.571,b=new THREE.Group();b.position.set(Math.cos(a)*.38,.7,Math.sin(a)*.38);b.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);g.add(b);V.sway.push(vrMesh(CONE,L,0,.55,0,.09,1.1,.09,b));}}
  g.scale.setScalar(k);V.scene.add(g);return g;}
// kapal selam teman yang lewat, lengkap dengan jendela bundar, periskop, dan baling-baling
function vrSub(){const g=new THREE.Group(),Y=0xff9a2e,Dk=0x2a4a6a,St=0x8e9bb0;vrMesh(SPH,Y,0,0,0,2.6,1.15,1.15,g);vrMesh(SPH,0xfff1d6,.2,-.35,0,2.3,.8,1.05,g);vrMesh(CYL,Y,.2,1.2,0,.6,.9,.5,g);vrMesh(CYL,Dk,.2,1.7,0,.64,.12,.54,g);vrMesh(CYL,St,.45,2.2,0,.07,1,.07,g);const pe=vrMesh(CYL,St,.62,2.66,0,.07,.4,.07,g);pe.rotation.z=Math.PI/2;
  for(let j=-1;j<=1;j++)for(const s of[-1,1]){vrMesh(TOR,Dk,j*.95+.2,.15,s*1.06,.3,.3,.4,g);const w=vrMesh(CYL,0xbfeaff,j*.95+.2,.15,s*1.03,.26,.06,.26,g,0x6fb8e0);w.rotation.x=Math.PI/2;}
  const tc=vrMesh(CONE,Y,-2.75,0,0,.75,1.3,.75,g);tc.rotation.z=Math.PI/2;vrMesh(BOX,Dk,-2.9,0,0,.7,1.9,.08,g);vrMesh(BOX,Dk,-2.9,0,0,.7,.08,1.9,g);
  const pr=new THREE.Group();pr.position.set(-3.45,0,0);g.add(pr);vrMesh(SPH,St,0,0,0,.16,.16,.16,pr);for(let j=0;j<3;j++){const bl=new THREE.Group();bl.rotation.x=j*2.094;pr.add(bl);vrMesh(SPH,St,0,.42,0,.05,.4,.16,bl);}
  vrMesh(SPH,0xfff6c0,2.5,-.15,0,.22,.22,.22,g,0xffe27a);try{const gl=glow(0xfff0b0,5,g,0,.5);if(gl)gl.position.set(2.9,-.15,0);}catch(e){}g.userData.pr=pr;VR.scene.add(g);return g;}
function vrSwim(g,r,y,w,ph){return(t)=>{const a=ph+t*w;if(g.userData.tail)g.userData.tail.rotation.y=Math.sin(t*7+ph)*.5;g.position.set(Math.sin(a)*r,y+Math.sin(t*.9+ph)*.8,-Math.cos(a)*r);g.rotation.y=-a+(w>0?0:Math.PI);};}
function vrSelam(s){const V=VR,S=V.scene,col=[0x1c86c9,0x0d4f8a,0x082a4a][s];S.background=new THREE.Color(col);S.fog=new THREE.Fog(col,6,[70,55,44][s]);
  S.add(new THREE.HemisphereLight(0xbfe9ff,0x1a4060,[.95,.75,.6][s]));const d=new THREE.DirectionalLight(0xffffff,.5);d.position.set(.3,1,.2);S.add(d);
  vrMesh(CYL,[0xe6d6a0,0x8e9a8a,0x5a5670][s],0,-9.5,0,70,1,70);
  for(let i=0;i<36;i++){const a=i/36*6.283+rand(0,.15),r=9+rand(0,24),x=Math.sin(a)*r,z=-Math.cos(a)*r;
    if(i%3===0){const h=3+rand(0,3.5);V.sway.push(vrMesh(CONE,[0x3fbf7a,0x2f9f8a,0x6a5fb0][s],x,-9+h/2,z,.4,h,.4));}
    else if(s<2)vrCoral(i,x,z);else vrMesh(i%2?SPH:DOD,[0xff7f8a,0xffb347,0xc77dff,0x5ad1c8,0xf06292][i%5],x,-8.6,z,.8+rand(0,1.6),.7+rand(0,1.3),.8+rand(0,1.4));}
  // dasar laut: pasir beralur, batu berlumut, bintang laut, dan kerang
  try{const st=canvasTex(256,(x,S2)=>{x.fillStyle='#ffffff';x.fillRect(0,0,S2,S2);x.strokeStyle='rgba(120,100,60,.28)';x.lineWidth=5;for(let j=0;j<9;j++){x.beginPath();for(let q=0;q<=S2;q+=8){const yy=j*30+Math.sin(q*.05+j)*7;q?x.lineTo(q,yy):x.moveTo(q,yy);}x.stroke();}},12);if(st){const fl=vrMesh(CYL,0xffffff,0,-8.99,0,70,.02,70);fl.material=new THREE.MeshLambertMaterial({map:st,color:[0xe6d6a0,0x8e9a8a,0x5a5670][s]});}}catch(e){}
  for(let i=0;i<10;i++){const a=rand(0,6.283),r=7+rand(0,22),x=Math.sin(a)*r,z=-Math.cos(a)*r,k=.7+rand(0,1.2);vrMesh(DOD,[0x8a8f9a,0x6f7a86,0x4a4f66][s],x,-8.7,z,k,k*.7,k).rotation.set(i,i*2,0);vrMesh(SPH,[0x5fbf7a,0x3f9f8a,0x6a5fb0][s],x+.1,-8.7+k*.5,z,k*.7,k*.22,k*.7);}
  for(let i=0;i<7;i++){const a=rand(0,6.283),r=6+rand(0,18),g=new THREE.Group();g.position.set(Math.sin(a)*r,-8.92,-Math.cos(a)*r);g.rotation.y=rand(0,6);for(let j=0;j<5;j++){const arm=vrMesh(CONE,i%2?0xff8a5a:0xffc24a,Math.cos(j*1.2566)*.42,0,Math.sin(j*1.2566)*.42,.17,.8,.09,g);arm.rotation.set(Math.PI/2,0,-j*1.2566+Math.PI/2);arm.rotation.order='YXZ';arm.rotation.set(Math.PI/2,-j*1.2566+Math.PI/2,0);}vrMesh(SPH,i%2?0xff8a5a:0xffc24a,0,0,0,.24,.1,.24,g);S.add(g);
    const sh=vrMesh(SPH,0xfff1e0,Math.sin(a+1)*r*.8,-8.9,-Math.cos(a+1)*r*.8,.32,.2,.28);sh.rotation.y=i;vrMesh(SPH,0xffc9d6,sh.position.x,-8.84,sh.position.z,.2,.14,.18);}
  V.deco=[];if(s<2){const sub=vrSub();sub.scale.setScalar(.8);V.deco.push(t=>{const a=2.2+t*.06;sub.position.set(Math.sin(a)*19,3+Math.sin(t*.4)*1.2,-Math.cos(a)*19);sub.rotation.y=-a;sub.userData.pr.rotation.x=t*9;});}
  {const n=110,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rand(-22,22);a[i*3+1]=rand(-9,12);a[i*3+2]=rand(-22,22);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));V.bub=new THREE.Points(g,new THREE.PointsMaterial({color:0xdff6ff,size:.5,map:softTex,transparent:true,opacity:.8,depthWrite:false}));S.add(V.bub);}
  if(s===0){const cs=[0xff8a3c,0xffd23c,0xff5f8f,0x4cc9f0,0x9b6bff,0x5ee08a,0xff6b4a,0xf6f6f6];V.need=6;
    for(let i=0;i<8;i++){const g=vrFish(cs[i],.9+((i*3)%4)*.22),u=vrSwim(g,8+((i*5)%7),-3+((i*7)%8)*.9,(i%2?1:-1)*(.16+((i*3)%5)*.03),i*.8);V.objs.push({g,got:false,kind:'ikan',upd:u,r:1.3});}
    vrMsg('Selamat datang di terumbu karang! Arahkan lingkaran ke ikan, lalu tekan POTRET.',6);}
  else if(s===1){V.need=6;for(let i=0;i<7;i++){const g=new THREE.Group(),c=[0xff9ad5,0x9ad5ff,0xc7a0ff,0xa0ffd0][i%4];vrMesh(SPH,c,0,0,0,.9,.65,.9,g,c);vrMesh(SPH,0xffffff,0,-.02,0,.6,.42,.6,g,c);{const sk=vrMesh(TOR,c,0,-.28,0,.8,.8,.45,g,c);sk.rotation.x=Math.PI/2;}for(const e of[-1,1]){vrMesh(SPH,0x2a2440,e*.28,.05,.78,.09,.11,.05,g);vrMesh(SPH,0xffffff,e*.3,.09,.82,.03,.03,.02,g);}for(let j=0;j<4;j++)vrMesh(CYL,c,Math.cos(j*1.57)*.45,-1,Math.sin(j*1.57)*.45,.07,1.4,.07,g,c);for(let j=0;j<4;j++)vrMesh(CYL,0xffffff,Math.cos(j*1.57+.785)*.3,-1.3,Math.sin(j*1.57+.785)*.3,.04,2,.04,g,c);S.add(g);
      const a=-1.2+i*.4,r=9+((i*5)%6),y0=-2+((i*3)%5);V.objs.push({g,got:false,kind:'ubur-ubur',r:1.4,upd:t=>{const aa=a+Math.sin(t*.2+i)*.25;g.position.set(Math.sin(aa)*r,y0+Math.sin(t*.8+i)*1.6,-Math.cos(aa)*r);g.scale.y=1+Math.sin(t*2.4+i)*.12;}});}
    {const g=new THREE.Group();vrMesh(SPH,0x3b6fb5,0,0,0,5,2,2.1,g);vrMesh(SPH,0xdfeaf6,.6,-.7,0,4,1.2,1.7,g);const t=vrMesh(CONE,0x3b6fb5,-5.6,.2,0,1.6,2.4,.5,g);t.rotation.z=-Math.PI/2;vrMesh(SPH,0x111122,3.9,.5,1.5,.2,.2,.1,g);vrMesh(SPH,0x111122,3.9,.5,-1.5,.2,.2,.1,g);for(const e of[-1,1]){vrMesh(SPH,0xffffff,3.98,.58,e*1.58,.06,.06,.04,g);const fp=vrMesh(SPH,0x3b6fb5,1.4,-1.3,e*1.9,1.4,.2,.65,g);fp.rotation.set(e*.5,e*.4,0);const fk=vrMesh(SPH,0x3b6fb5,-6.9,.25,e*.95,1,.16,1.15,g);fk.rotation.y=e*.5;}{const sm=vrMesh(TOR,0x1d3f6e,4.3,-.5,0,.55,.3,.35,g);sm.rotation.y=Math.PI/2;sm.scale.z=.3;}S.add(g);
      V.objs.push({g,got:false,kind:'paus',bonus:true,r:4.5,upd:t=>{const a=-1.9+t*.055;g.position.set(Math.sin(a)*30,5+Math.sin(t*.3)*1.5,-Math.cos(a)*30);g.rotation.y=-a;}});}
    vrMsg('Laut dalam! Potret ubur-ubur yang menyala. Ada tamu besar yang lewat juga, lho.',6);}
  else{V.need=4;for(let i=0;i<16;i++){const a=i/16*6.283,r=13+rand(0,3);vrMesh(DOD,0x3a3f5c,Math.sin(a)*r,rand(-6,7),-Math.cos(a)*r,3+rand(0,3),4+rand(0,5),3+rand(0,3));}
    const ky=[[-1.15,.2],[1.05,-.15],[.35,.42]];for(let i=0;i<3;i++){const g=new THREE.Group();const r=vrMesh(TOR,0xffd23c,0,.5,0,.42,.42,.42,g,0xb88a00);vrMesh(BOX,0xffd23c,0,-.35,0,.16,1,.16,g,0xb88a00);vrMesh(BOX,0xffd23c,.22,-.7,0,.3,.14,.14,g,0xb88a00);S.add(g);
      const p=vrDir(ky[i][0],ky[i][1],9);g.position.copy(p);V.objs.push({g,got:false,kind:'kunci',r:1.1,upd:t=>{g.rotation.y=t*1.6+i;g.position.y=p.y+Math.sin(t*1.4+i)*.3;}});}
    const c=new THREE.Group();vrMesh(BOX,0x8a5a2b,0,0,0,2.4,1.3,1.5,c);vrMesh(BOX,0xffd23c,0,0,.76,.4,.5,.06,c,0x8a6a00);const lid=new THREE.Group();lid.position.set(0,.65,-.75);vrMesh(BOX,0xa06a30,0,.25,.75,2.5,.5,1.6,lid);c.add(lid);c.position.set(0,-4.2,-8);c.rotation.x=.25;S.add(c);
    V.objs.push({g:c,got:false,kind:'peti',lock:true,r:1.9,lid,upd:t=>{if(V.objs[3].got)lid.rotation.x=Math.max(-1.9,lid.rotation.x-.03);}});
    vrMsg('Gua harta! Cari 3 kunci emas di sekelilingmu, lalu buka petinya.',6);}}
const VRSH=[{o:0,p:[[0,.85],[-.28,.6],[.28,.6],[0,.3],[.12,.1]],e:[[0,1],[1,3],[3,2],[2,0],[3,4]]},
  {o:-.45,p:[[-.5,.55],[-.2,.75],[.15,.72],[.4,.55],[.15,.38],[-.2,.35],[.62,.72],[.62,.38]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[3,6],[6,7],[7,3]]},
  {o:.4,p:[[-.38,.95],[.38,.95],[-.5,.6],[.5,.6],[0,.32],[0,.6],[-.18,.72],[.18,.72]],e:[[0,2],[2,4],[4,3],[3,1],[1,0],[6,5],[5,7]]}];
function vrTeropong(s){const V=VR,S=V.scene,col=[0x070b24,0x0a0a2a,0x0d0820][s];S.background=new THREE.Color(col);S.fog=null;S.add(new THREE.AmbientLight(0xffffff,1));
  {const n=520,a=new Float32Array(n*3);for(let i=0;i<n;i++){const v=vrDir(rand(-3.14,3.14),rand(-.05,1.5),90);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));S.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.55,sizeAttenuation:true,transparent:true,opacity:.85})));}
  for(let i=0;i<20;i++){const a=i/20*6.283;vrMesh(CONE8,0x10162e,Math.sin(a)*42,-7+((i*7)%5),-Math.cos(a)*42,10+((i*3)%7),14+((i*5)%9),10);}
  vrMesh(CYL,0x0c1226,0,-9,0,60,1,60);
  // langit lebih kaya: jalur Bima Sakti, bintang berwarna, bintang jatuh; di bawah: pinus, tenda, api unggun, dan teropong di kaki tiga
  {const n=700,a=new Float32Array(n*3);for(let i=0;i<n;i++){const u=rand(-3.14,3.14),v=vrDir(u,.75+Math.sin(u*1.1+.6)*.42+rand(-.13,.13),88);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));S.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xbfd0ff,size:.3,sizeAttenuation:true,transparent:true,opacity:.55})));}
  [0xffd0a0,0xa0c8ff,0xffb0c0,0xfff0a0,0xb0ffd8].forEach((c,j)=>{const n=16,a=new Float32Array(n*3);for(let i=0;i<n;i++){const v=vrDir(rand(-3.14,3.14),rand(.05,1.45),86);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));S.add(new THREE.Points(g,new THREE.PointsMaterial({color:c,size:1,sizeAttenuation:true,map:softTex,transparent:true,depthWrite:false})));});
  for(let i=0;i<26;i++){const a=i/26*6.283+rand(0,.2),r=24+rand(0,9),x=Math.sin(a)*r,z=-Math.cos(a)*r,h=5+rand(0,5);vrMesh(CYL,0x0a1022,x,-8.5+h*.15,z,.3,h*.3,.3);for(let j=0;j<3;j++)vrMesh(CONE8,[0x12283a,0x163246,0x1a3c52][j],x,-8.5+h*(.35+j*.24),z,h*(.3-j*.07),h*.42,h*(.3-j*.07));}
  {const c=new THREE.Group();c.position.set(-5.5,-8.5,-9);c.rotation.y=.5;const te=vrMesh(PYR,0xff8a3a,0,1.5,0,2.4,3,2.4,c,0x6a3410);te.rotation.y=Math.PI/4;vrMesh(BOX,0x3a2410,0,.9,1.72,.9,1.8,.05,c).rotation.x=-.52;S.add(c);
    const f=new THREE.Group();f.position.set(-1.5,-8.5,-8.5);for(let j=0;j<7;j++)vrMesh(DOD,0x4a4f66,Math.cos(j*.9)*.7,.12,Math.sin(j*.9)*.7,.22,.18,.22,f);for(let j=0;j<3;j++){const lg=vrMesh(CYL,0x5a3a1c,0,.2,0,.09,1.1,.09,f);lg.rotation.set(Math.PI/2,0,j*1.05);lg.rotation.order='YXZ';lg.rotation.set(Math.PI/2,j*1.05,0);}const fl=[vrMesh(SPH,0xff6a1c,0,.55,0,.3,.6,.3,f,0xff6a1c),vrMesh(SPH,0xffc93c,.03,.45,.02,.19,.4,.19,f,0xffc93c)];try{const gl=glow(0xff9a3c,7,f,0,.6);if(gl)gl.position.y=.8;}catch(e){}S.add(f);
    const tp=new THREE.Group();tp.position.set(3.6,-8.5,-7.5);for(let j=0;j<3;j++){const lg=new THREE.Group();lg.position.y=2.2;lg.rotation.set(0,j*2.094,0);tp.add(lg);const l2=vrMesh(CYL,0x8e9bb0,0,-1.1,.45,.05,2.4,.05,lg);l2.rotation.x=-.4;}const tb=new THREE.Group();tb.position.y=2.3;tb.rotation.set(-.75,.5,0);tp.add(tb);vrMesh(CYL,0xe9eef6,0,0,0,.2,1.9,.2,tb,0x55606e);vrMesh(CYL,0x3a4a6a,0,.95,0,.25,.3,.25,tb);vrMesh(CYL,0x3a4a6a,0,-1.05,0,.11,.3,.11,tb);vrMesh(SPH,0x8fd8ff,0,1.1,0,.2,.05,.2,tb,0x4a90c0);S.add(tp);
    const ss=vrMesh(SPH,0xffffff,0,0,0,.16,.16,1.6,null,0xffffff);ss.visible=false;V.deco=[t=>{fl[0].scale.y=.6+Math.sin(t*9)*.08;fl[1].scale.y=.4+Math.sin(t*11+1)*.07;const u=(t%7)/1.1;ss.visible=u<1;if(u<1){const k=Math.floor(t/7),y0=.6+((k*37)%10)*.25,p=vrDir(y0+u*.5-2,.95-u*.3,70);ss.position.copy(p);ss.lookAt(vrDir(y0+u*.5-1.9,.95-u*.3-.06,70));}}];}
  try{if(s===2){const m=new THREE.Mesh(new THREE.CircleGeometry(5,32),new THREE.MeshBasicMaterial({map:plTex('bulan'),transparent:true}));m.position.copy(vrDir(-.75,.5,70));m.lookAt(0,0,0);S.add(m);}}catch(e){}
  const sh=VRSH[s];V.need=sh.p.length;V.shape=sh;V.line=null;
  sh.p.forEach((q,i)=>{const g=new THREE.Group(),p=vrDir(q[0]+sh.o,q[1],60);vrMesh(SPH,0xffffff,0,0,0,.75,.75,.75,g,0xffffff);const gl=glow(0xbfd8ff,6,g,0,.8);g.position.copy(p);S.add(g);
    V.objs.push({g,got:false,kind:'bintang',r:2.2,gl,upd:t=>{if(!g.userData.ok)g.scale.setScalar(1+Math.sin(t*3+i)*.18);}});});
  vrMsg(touchUI?'Cari bintang besar yang berkedip. Arahkan lingkaran dan tahan sebentar buat menandainya.':'Cari bintang besar yang berkedip. Arahkan lingkaran ke sana, lalu klik atau tahan sebentar.',6.5);}
function vrPayung(s){const V=VR,S=V.scene;S.background=new THREE.Color(0x8fd0ff);S.fog=new THREE.Fog(0xcfeaff,60,300);S.add(new THREE.HemisphereLight(0xffffff,0x9fd0a0,1));const d=new THREE.DirectionalLight(0xfff4d8,.5);d.position.set(.4,1,.3);S.add(d);
  const gr=new THREE.Group();vrMesh(CYL,0x2f8fd8,0,-80,-120,520,1,520,gr);for(let i=0;i<9;i++){const ix=rand(-150,150),iz=-60-i*42,rx=22+rand(0,30),rz=18+rand(0,26),sand=i%3===2;vrMesh(CYL,0x9fe0f5,ix,-79.75,iz,rx+9,1,rz+9,gr);vrMesh(CYL,0xf0e2b0,ix,-79.6,iz,rx+4,1,rz+4,gr);vrMesh(CYL,[0x6fcf6a,0x8ad86a,0xe8d9a0][i%3],ix,-79.4,iz,rx,1,rz,gr);if(!sand){vrMesh(SPH,0x57b85a,ix-rx*.2,-79,iz,rx*.45,5+rand(0,4),rz*.45,gr);vrMesh(SPH,0x6ac763,ix+rx*.35,-79,iz+rz*.2,rx*.3,3+rand(0,3),rz*.3,gr);for(let k=0;k<5;k++){const a=rand(0,6.283),q=rand(.3,.8);vrMesh(CONE,0x2f8f4a,ix+Math.cos(a)*rx*q,-76.6,iz+Math.sin(a)*rz*q,2.2,5,2.2,gr);}}else for(let k=0;k<3;k++)vrMesh(SPH,0xd9c98c,ix+rand(-.5,.5)*rx,-79.1,iz+rand(-.5,.5)*rz,rx*.25,1.6,rz*.25,gr);}S.add(gr);V.ground=gr;
  // balon udara warna-warni di kejauhan
  for(let i=0;i<6;i++){const b=new THREE.Group(),c=[0xff5f6d,0xffc24a,0x5cc46a,0x4aa3ff,0xb07ae0,0xff8a3a][i];vrMesh(SPH,c,0,0,0,7,8.5,7,b);for(let j=0;j<4;j++){const st=vrMesh(SPH,0xffffff,0,0,0,7.05,8.55,1.2,b);st.rotation.y=j*.785;}vrMesh(CONE,c,0,-8.5,0,3,4,3,b).rotation.x=Math.PI;vrMesh(BOX,0x9a6234,0,-12.5,0,2.2,1.8,2.2,b);b.position.set((i%2?1:-1)*(45+i*14),-30-i*5,-90-i*45);gr.add(b);}
  V.clouds=[];for(let i=0;i<18;i++){const g=new THREE.Group();for(let j=0;j<4;j++)vrMesh(SPH,0xffffff,rand(-3,3),rand(-1,1),rand(-2,2),3+rand(0,2.5),2+rand(0,1.5),3+rand(0,2),g,0x8fa6bd);g.position.set(rand(-60,60),rand(-28,22),-rand(10,300));if(Math.abs(g.position.x)<12&&Math.abs(g.position.y)<9)g.position.x+=24;S.add(g);V.clouds.push(g);}
  V.need=[6,8,6][s];V.px=V.py=0;V.spT=1.6;V.n=0;V.land=0;V.lastX=0;V.lastY=0;
  vrMsg(s===0?(touchUI?'Kamu melayang! Geser layar atau miringkan HP buat mengarah, lalu lewati cincin awan.':'Kamu melayang! Gerakkan mouse buat mengarah, lalu lewati cincin awan.'):s===1?'Sekarang kumpulkan balon warna-warni yang terbang.':'Lewati 5 cincin, lalu mendarat di sasaran bundar.',6);}
function vrStage(){const V=VR,m=VRM[V.k];V.scene=new THREE.Scene();if(!V.cam)V.cam=new THREE.PerspectiveCamera(70,1,.1,600);V.objs.length=0;V.sway.length=0;V.fxs.length=0;V.deco=null;V.mats={};V.bub=null;V.clouds=null;V.ground=null;V.line=null;V.star=null;
  V.miss=0;V.film=-1;V.got=0;V.t=0;V.ph=0;V.pt=0;V.cd=0;V.aim=null;V.aimT=0;V.lx=V.tx=0;V.ly=V.ty=m.lim[3];V.sh=0;V.done=false;V.hot=false;GY.o=null;
  if(V.k==='selam')vrSelam(V.s);else if(V.k==='teropong')vrTeropong(V.s);else vrPayung(V.s);
  $('rkAim').classList.remove('hot');{const f=$('rkFire'),ky=V.k==='selam'&&V.s===2;f.innerHTML=(ky?'\u{1F511}':m.be)+'<i>'+(ky?'AMBIL':m.btn)+'</i>';}
  vrBig('Babak '+(V.s+1)+': '+m.st[V.s],2.2);vrUi();}
function vrStart(k){if(state!=='play'||!VRM[k])return;if(touchUI&&!bulSave().o.ma){vrAsk(()=>vrStart(k));return;}
  kidOff(true);if(racing)endRace(false);const V=VR,m=VRM[k],p=vrSave()[k]||0;V.k=k;V.s=p>=3?0:p;for(const q in keys)keys[q]=false;
  state='vr';show(null);const c=document.body.classList;c.add('roket','vrm','vr-'+k);$('rkGoo').style.opacity=0;$('rkShip').textContent=m.e;
  const f=$('rkFire');f.innerHTML=m.be+'<i>'+m.btn+'</i>';f.setAttribute('aria-label',m.btn);vrStage();try{noise(1.6,.06,'lowpass',k==='payung'?900:220);}catch(e){}}
function vrLeave(){const c=document.body.classList;c.remove('roket','vrm','vr-selam','vr-teropong','vr-payung');state='play';for(const q in keys)keys[q]=false;$('rkShip').textContent='\u{1F680}';
  const f=$('rkFire');f.innerHTML='\u{1FAE7}<i>TEMBAK</i>';f.setAttribute('aria-label','Tembak gelembung');$('rkBig').style.display='none';$('rkMsg').classList.remove('on');$('rkAim').classList.remove('hot');
  try{if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(0);}catch(e){}VR.scene=null;hud();}
function vrExit(){if(state!=='vr')return;const m=VRM[VR.k],p=vrSave()[VR.k]||0;vrLeave();toast(p>0&&p<3?m.n+': babak '+p+' sudah tersimpan. Lanjutkan kapan saja lewat tombol peta.':'Kamu keluar dari '+m.n+'. Coba lagi kapan saja lewat tombol peta ya!',3.5);}
function vrWin(){const V=VR,sv=vrSave(),first=(sv[V.k]||0)<=V.s,c=first?6:2;if(first)sv[V.k]=V.s+1;sv['n'+V.k]=(sv['n'+V.k]||0)+1;save.coins+=c;persist();V.ph=2;V.pt=0;try{sfx.win();}catch(e){}buzz([60,50,60,50,160]);
  vrBig(V.s>=2?'Misi tamat! +'+c+' koin':'Babak selesai! +'+c+' koin',2.6);vrUi();}
function vrMark(o){const V=VR;if(o.got||o.lock)return false;o.got=true;
  if(V.k==='selam'){if(o.kind==='kunci'){o.g.visible=false;vrFx(o.g.position);V.got++;buzz(50);try{sfx.star();}catch(e){}vrMsg(V.got>=3?'Tiga kunci lengkap! Sekarang buka petinya.':'Kunci '+V.got+' dari 3 ketemu!',2.5);if(V.got>=3)V.objs[3].lock=false;}
    else if(o.kind==='peti'){V.got++;vrFx(o.g.position,0xffd23c);vrFx(o.g.position,0xfff2a0);buzz([40,40,40,40,200]);V.sh=.8;vrMsg('Petinya terbuka! Isinya koin emas buat Popo.',3);}
    else{vrBig('\u{1F4F8}',.5);try{tone(1250,.05,'square',.05);tone(900,.06,'square',.04,0,.06);}catch(e){}buzz(30);vrFx(o.g.position,0xffffff);
      if(o.bonus){save.coins+=5;persist();vrMsg('Wow, kamu memotret paus! Bonus 5 koin.',3.5);}else{V.got++;vrMsg('Cekrek! Foto '+o.kind+' ke-'+V.got+' masuk album.',1.8);}}}
  else if(V.k==='teropong'){o.g.userData.ok=1;o.g.scale.setScalar(1.5);o.g.children[0].material=vrMat(0xffd23c,0xffd23c);if(o.gl)o.gl.material.color.setHex(0xffd23c);V.got++;buzz(40);try{tone(660+V.got*90,.22,'sine',.07);}catch(e){}
    if(V.got>=V.need){V.done=true;try{const sh=V.shape,pts=[];for(const e of sh.e){pts.push(V.objs[e[0]].g.position.clone(),V.objs[e[1]].g.position.clone());}const g=new THREE.BufferGeometry().setFromPoints(pts);V.line=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffe27a}));V.scene.add(V.line);
        V.star=vrMesh(SPH,0xffffff,0,0,0,.5,.5,2.4,null,0xffffff);V.starT=0;}catch(e){}vrMsg('Semua bintang tersambung jadi '+VRM.teropong.st[V.s]+'. Lihat, ada bintang jatuh!',3.5);}
    else vrMsg('Bintang '+V.got+' dari '+V.need+' sudah ditandai.',1.6);}
  vrUi();return true;}
function vrAimed(){const V=VR,dir=new THREE.Vector3(0,0,-1).applyEuler(V.cam.rotation);let best=null,bd=9;for(const o of V.objs){if(o.got||!o.g.visible)continue;const v=o.g.position,dist=v.length()||1,an=Math.acos(clamp((v.x*dir.x+v.y*dir.y+v.z*dir.z)/dist,-1,1)),lim=.07+o.r/dist;if(an<lim&&an/lim<bd){bd=an/lim;best=o;}}return best;}
function vrFire(){const V=VR;if(state!=='vr'||V.ph!==1||V.cd>0||V.k==='payung')return;V.cd=.35;const o=vrAimed();
  if(o&&o.lock){vrMsg('Petinya masih terkunci. Cari 3 kunci emas dulu ya.',2.2);return;}
  if(o)vrMark(o);else{try{tone(300,.06,'sine',.03);}catch(e){}const df=srDf();if(V.k==='selam'&&df>0){if(V.film<0)V.film=df===2?4:8;V.film--;if(V.film<=0){vrStage();vrMsg((V.rf=(V.rf||0)+1)>=3?'Babak diulang. Tunggu lingkaran menyala baru tekan. Tingkat Santai ada di menu jeda.':'Jepretan kosongnya habis, babak ini diulang dari awal. Bidik dulu baru tekan!',4);return;}vrMsg('Jepretan kosong! Sisa '+V.film+' kali meleset.',1.8);return;}if(V.k==='selam')vrMsg(V.s===2?'Arahkan lingkaran ke kunci emas dulu ya.':V.s===1?'Arahkan lingkaran ke ubur-ubur dulu ya.':'Arahkan lingkaran ke ikan dulu ya.',1.6);}}
function vrStep(dt){const V=VR,C=V.cam,m=VRM[V.k],o=bulSave().o,L=m.lim;if(!V.scene)return;V.t+=dt;if(V.cd>0)V.cd-=dt;
  const kx=(keys.right?1:0)-(keys.left?1:0),ky=(keys.up?1:0)-(keys.down?1:0);if(kx||ky){V.tx=clamp(V.tx+kx*1.3*dt,-L[0],L[0]);V.ty=clamp(V.ty+ky*1.1*dt,L[1],L[2]);}
  const gx=o.m?V.gx:0,gy=o.m?V.gy:0;V.lx=lerp(V.lx,clamp(V.tx+gx,-L[0],L[0]),Math.min(1,dt*9));V.ly=lerp(V.ly,clamp(V.ty+gy,L[1],L[2]),Math.min(1,dt*9));
  if(keys.jump&&!V.kj)vrFire();V.kj=keys.jump;
  let sh=V.sh;if(V.sh>0)V.sh=Math.max(0,V.sh-dt*1.5);if(V.k==='payung')sh=Math.max(sh,.14);sh=o.s?sh:0;
  C.aspect=(window.innerWidth||800)/(window.innerHeight||600);C.updateProjectionMatrix();
  C.rotation.set(V.ly+(V.k==='payung'?-.1:0)+rand(-1,1)*sh*.012,-V.lx+rand(-1,1)*sh*.012,rand(-1,1)*sh*.006,'YXZ');C.position.set(rand(-1,1)*sh*.05,rand(-1,1)*sh*.05,0);
  const fr=$('rkFrame');if(fr&&fr.style)fr.style.transform=V.k==='payung'?'':'translate('+(V.lx*-14+rand(-1,1)*sh*2).toFixed(1)+'px,'+(V.ly*14+rand(-1,1)*sh*2).toFixed(1)+'px)';
  if(V.mT>0){V.mT-=dt;if(V.mT<=0)$('rkMsg').classList.remove('on');}if(RK.mT>0){RK.mT-=dt;if(RK.mT<=0)$('rkMsg').classList.remove('on');}
  if(V.bT>0){V.bT-=dt;if(V.bT<=0)$('rkBig').style.display='none';}
  for(const f of V.fxs){if(f.l<=0)continue;f.l-=dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.m.scale.setScalar(.05+f.l*.3);if(f.l<=0)f.m.visible=false;}
  if(V.ph===0){if(V.t>2.2)V.ph=1;}
  else if(V.ph===2){V.pt+=dt;if(V.pt>2.9){if(V.s<2){V.s++;vrStage();}else{const n=m.n;vrLeave();toast(n+' tamat! Semua babak selesai. Kamu bisa main lagi kapan saja.',4.5);stkCheck();}return;}}
  // dunia tiap misi
  if(V.deco)for(const f of V.deco)f(V.t);
  if(V.k==='selam'){for(const q of V.objs)q.upd(V.t);for(let i=0;i<V.sway.length;i++)V.sway[i].rotation.z=Math.sin(V.t*1.2+i)*.14;
    if(V.bub){const a=V.bub.geometry.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]+=dt*1.6;if(a[i]>12)a[i]=-9;}V.bub.geometry.attributes.position.needsUpdate=true;}}
  else if(V.k==='teropong'){for(const q of V.objs)q.upd(V.t);if(V.star){V.starT+=dt;const k=V.starT/1.6;V.star.position.copy(vrDir(-.9+k*1.8+V.shape.o,1-k*.5,55));V.star.lookAt(vrDir(-.9+(k+.05)*1.8+V.shape.o,1-(k+.05)*.5,55));if(k>1){V.star.visible=false;V.star=null;}}
    if(V.done&&V.ph===1&&!V.star)vrWin();}
  else{const df=srDf(),sp=(24+V.s*3)*[1,1.15,1.32][df];V.px=clamp(V.px+V.lx*12*dt,-8,8);V.py=clamp(V.py+V.ly*9*dt,-5,5);
    for(const c of V.clouds){c.position.z+=sp*dt*.8;if(c.position.z>14){c.position.z=-300;c.position.x=rand(-60,60);c.position.y=rand(-28,22);if(Math.abs(c.position.x)<12&&Math.abs(c.position.y)<9)c.position.x+=24;}}
    if(V.ground)V.ground.position.set(-V.px*1.5,-V.py*1.5+(V.land?V.land*62:0),0);
    if(V.ph===1){V.spT-=dt;const ringsDone=V.s===2&&V.got>=5;
      if(V.spT<=0&&!V.objs.some(q=>q.kind==='darat')&&V.got<V.need){V.spT=2.1;const x=clamp(V.lastX+rand(-5,5),-7,7),y=clamp(V.lastY+rand(-3,3),-4,4);V.lastX=x;V.lastY=y;const g=new THREE.Group();let kind='cincin',r=2.9;
        if(ringsDone){kind='darat';r=99;vrMesh(CYL,0xffffff,0,0,0,6,.2,6,g).material=vrFlat(0xffffff);vrMesh(CYL,0xe2382f,0,.06,0,4.4,.2,4.4,g).material=vrFlat(0xe2382f);vrMesh(CYL,0xffffff,0,.12,0,2.8,.2,2.8,g).material=vrFlat(0xffffff);vrMesh(CYL,0xe2382f,0,.18,0,1.3,.2,1.3,g).material=vrFlat(0xe2382f);{const rm=vrMesh(TOR,0xffd84a,0,.1,0,6.1,6.1,1,g);rm.rotation.x=Math.PI/2;rm.material=vrFlat(0xffd84a);for(let j=0;j<8;j++){const a=j*.785,px=Math.cos(a)*6.3,pz=Math.sin(a)*6.3;vrMesh(CYL,0xffffff,px,1.2,pz,.07,2.4,.07,g).material=vrFlat(0xffffff);const fg=vrMesh(CONE,[0xe2382f,0x4aa3ff,0xffd84a,0x5cc46a][j%4],px+.4,2.05,pz,.3,.8,.04,g);fg.rotation.z=-Math.PI/2;fg.material=vrFlat([0xe2382f,0x4aa3ff,0xffd84a,0x5cc46a][j%4]);}vrMesh(CYL,0xf0e2b0,0,-.1,0,9,.2,9,g).material=vrFlat(0xf0e2b0);vrMesh(CYL,0x6fcf6a,0,-.2,0,12,.2,12,g).material=vrFlat(0x6fcf6a);}g.rotation.x=.5;vrMsg('Itu sasarannya! Arahkan ke tengah lingkaran merah.',4);}
        else if(V.s===1){kind='balon';r=2.5;const c=[0xff5f6d,0xffc23c,0x4cc9f0,0x9b6bff,0x5ee08a][V.n%5];vrMesh(SPH,c,0,0,0,1.5,1.8,1.5,g,c).material=vrFlat(c);vrMesh(SPH,0xffffff,-.5,.6,1.1,.3,.45,.2,g).material=vrFlat(0xffffff);vrMesh(CYL,0xffffff,0,-2.4,0,.04,2.6,.04,g);}
        else{const c=[0xffd23c,0xff8ad0,0x7ad0ff,0x7be36a][V.n%4];const t=vrMesh(TOR,c,0,0,0,2.6,2.6,2.6,g,c);t.material=vrFlat(c);}
        V.scene.add(g);V.objs.push({g,got:false,kind,r,x,y:kind==='darat'?-4:y,z:kind==='darat'?-150:-135,ph:rand(0,6)});V.n++;}
      for(let i=V.objs.length-1;i>=0;i--){const q=V.objs[i];q.z+=sp*dt*(q.kind==='darat'?.75:1);const bx=q.x+(q.kind==='balon'?Math.sin(V.t*1.3+q.ph)*1.2:0);q.g.position.set(bx-V.px,q.y-V.py,q.z);if(q.kind==='cincin')q.g.rotation.z+=dt*.8;
        if(q.kind==='darat'){V.land=clamp((q.z+150)/146,0,1);if(q.z>-4){const d=Math.hypot(bx-V.px,0);V.got=V.need;V.sh=1;buzz([120,60,260]);try{noise(.5,.12,'lowpass',300);}catch(e){}vrMsg(d<1.6?'Tepat di tengah! Pendaratan juara.':d<4.5?'Mendarat mulus di sasaran!':'Mendarat dengan selamat. Popo tertawa geli!',3);V.scene.remove(q.g);V.objs.splice(i,1);vrUi();vrWin();break;}}
        else if(q.z>-1){const hit=Math.hypot(bx-V.px,q.y-V.py)<q.r*[1,.86,.74][df];if(!hit&&df>0){V.miss++;if(V.miss>=3){vrStage();vrMsg((V.rf=(V.rf||0)+1)>=3?'Babak diulang. Kalau terlalu sulit, tingkat Santai ada di menu jeda.':'Tiga kali luput, babak ini diulang dari awal. Ayo coba lagi!',4);return;}}if(hit){V.got++;buzz(45);try{tone(700+V.got*60,.16,'triangle',.08);}catch(e){}vrFx(new THREE.Vector3(0,0,-3),q.kind==='balon'?0xff8ad0:0xffe27a);vrMsg(q.kind==='balon'?'Pop! Balon ke-'+V.got+'.':'Masuk! Cincin ke-'+V.got+'.',1.4);}else vrMsg(df>0?'Luput! Kesempatan '+(3-V.miss)+' lagi.':'Hampir! Yang berikutnya pasti kena.',1.4);
          V.scene.remove(q.g);V.objs.splice(i,1);vrUi();if(V.got>=V.need&&V.s!==2){vrWin();break;}}}
      }}
  // bidikan
  if(V.k!=='payung'&&V.ph===1){const a=vrAimed(),hot=!!a&&!a.lock;if(hot!==V.hot){V.hot=hot;$('rkAim').classList.toggle('hot',hot);}
    if(V.k==='teropong'){if(a&&a===V.aim){V.aimT+=dt;if(V.aimT>[.7,1.1,1.5][srDf()]){vrMark(a);V.aimT=0;}}else{V.aim=a;V.aimT=0;}}
    if(V.k==='selam'&&V.got>=V.need&&V.ph===1)vrWin();}
  if(((V.uiN=(V.uiN||0)+1)%12)===0)vrUi();}
(()=>{const r=$('rk');if(!r||!r.addEventListener)return;
  r.addEventListener('pointerdown',e=>{if(state!=='vr')return;audioInit();if(e.pointerType==='touch'&&!touchUI)setTouch(true);if(e.target&&e.target.closest&&e.target.closest('button'))return;e.preventDefault();VR.drag={id:e.pointerId,x:e.clientX,y:e.clientY};if(e.pointerType==='mouse')vrFire();});
  r.addEventListener('pointermove',e=>{if(state!=='vr'||!VRM[VR.k])return;const V=VR,L=VRM[V.k].lim;if(e.pointerType==='mouse'){const W=window.innerWidth||800,H=window.innerHeight||600;V.tx=clamp((e.clientX/W-.5)*2.2*L[0],-L[0],L[0]);V.ty=clamp((L[1]+L[2])/2-(e.clientY/H-.5)*1.15*(L[2]-L[1]),L[1],L[2]);}
    else if(V.drag&&e.pointerId===V.drag.id){V.tx=clamp(V.tx+(e.clientX-V.drag.x)*.0055,-L[0],L[0]);V.ty=clamp(V.ty-(e.clientY-V.drag.y)*.0055,L[1],L[2]);V.drag.x=e.clientX;V.drag.y=e.clientY;}});
  const up=e=>{if(VR.drag&&e.pointerId===VR.drag.id)VR.drag=null;};r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
  window.addEventListener('keydown',e=>{if(state==='vr'&&e.key==='Escape')vrExit();else if(state==='vrask'&&e.key==='Escape')vrAskDone(false);});
  const y=$('vrAskY'),n=$('vrAskN');if(y)y.onclick=()=>{sfx.tap();vrAskDone(true);};if(n)n.onclick=()=>{sfx.tap();vrAskDone(false);};
  try{STK.push({id:'vrselam',e:'\u{1F93F}',n:'Penyelam Cilik',h:'Tamatkan 3 babak Kapal Selam',p:()=>[Math.min(3,(((save.bul||{}).vr||{}).selam)||0),3]},{id:'vrteropong',e:'\u{1F52D}',n:'Pengamat Bintang',h:'Tamatkan 3 babak Teropong Bintang',p:()=>[Math.min(3,(((save.bul||{}).vr||{}).teropong)||0),3]},{id:'vrpayung',e:'\u{1FA82}',n:'Penerjun Berani',h:'Tamatkan 3 babak Terjun Payung',p:()=>[Math.min(3,(((save.bul||{}).vr||{}).payung)||0),3]});}catch(e){}
})();
