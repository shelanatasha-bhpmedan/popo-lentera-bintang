'use strict';
(()=>{
const $=id=>document.getElementById(id);
const THREE=window.THREE;
function fatal(){try{$('menu').classList.remove('show');$('err').classList.add('show');$('fade').style.opacity=0;}catch(e){}}
if(!THREE){fatal();return;}
let booted=false;window.addEventListener('error',()=>{if(!booted)fatal();});
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a);
let seed=12345;const srand=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const sr=(a,b)=>a+srand()*(b-a);
let seed2=777;const r2=()=>{seed2|=0;seed2=seed2+0x6D2B79F5|0;let t=Math.imul(seed2^seed2>>>15,1|seed2);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rr=(a,b)=>a+r2()*(b-a);
const STEP=1/60,GRAV=26,JUMP=9.4,JUMP2=8.2,RUN=6.6,PH=1.4,PR=.42;
let skJ=1,skR=1,skN=2,skM=1,skB=false;
let touchUI=false;
try{touchUI=('ontouchstart' in window)||(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)||/[?&]touch=1/.test(location.search);}catch(e){}
let mqP=null;try{mqP=window.matchMedia('(orientation:portrait) and (max-width:820px)');}catch(e){}
// layar penuh dan kunci mendatar, kalau browser mengizinkan
let fsAsked=false,anyRot=false;
function rotSkip(){anyRot=true;document.body.classList.add('anyrot');resize();}
function goLandscape(){if(!touchUI||fsAsked)return;fsAsked=true;try{const el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;const lock=()=>{try{const o=screen.orientation;if(o&&o.lock){const q=o.lock('landscape');if(q&&q.catch)q.catch(()=>{});}}catch(e){}};if(f&&!document.fullscreenElement){const q=f.call(el,{navigationUI:'hide'});if(q&&q.then)q.then(lock).catch(lock);else lock();}else lock();}catch(e){}}
function setTouch(v){touchUI=v;document.body.classList.toggle('touch',v);}

// ================= simpanan
const KEY='popo_lentera_3d_v1';
function freshSave(){return{stars:{},q:{mush:0,slime:0,race:0},mush:[],kills:0,need:0,coins:0,intro:false,muted:false,shells:[],crys:[],leaves:[],cg:null,own:['syal'],wear:{scarf:'syal',hat:'',acc:'',cape:''},best:0,daily:null,kr:0,kc:0,ka:0,kk:0,ks:[],lm:{},pt:[],ch:{},st:{},kd:[],kh:[],kx:[],kp:[],ko:[],kb:0,kn:0,kf:0};}
let save=freshSave();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object'&&s.stars&&s.q){save=Object.assign(freshSave(),s);}}catch(e){}
save.q=Object.assign({mush:0,slime:0,race:0,shell:0,crys:0,leaf:0},save.q);save.wear=Object.assign({scarf:'syal',hat:'',acc:'',cape:''},save.wear);
const dnum=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),today=dnum(new Date()),yest=dnum(new Date(Date.now()-864e5));
const DAILY=[{t:'Kumpulkan koin',n:30,k:'coin'},{t:'Usir Gumpil',n:8,k:'kill'},{t:'Lewati cincin balapan',n:16,k:'ring'},{t:'Lompat ganda',n:25,k:'dj'}];
if(!save.daily||save.daily.d!==today){const y=save.daily;save.daily={d:today,i:today%DAILY.length,p:0,done:false,streak:y&&y.done&&y.d===yest?y.streak:0};}
if(!save.cg||save.cg.d!==today)save.cg={d:today,ids:[]};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}}
const starCount=()=>Object.keys(save.stars).length;

/*AUDIO*/
function setMuted(m){
  save.muted=m;persist();if(master)master.gain.value=m?0:.7;
  const d=m?'M4 9v6h4l5 4V5L8 9H4zm11.6.2-1.4 1.4L15.6 12l-1.4 1.4 1.4 1.4L17 13.4l1.4 1.4 1.4-1.4L18.4 12l1.4-1.4-1.4-1.4L17 10.6z':'M4 9v6h4l5 4V5L8 9H4zm12 3a4 4 0 0 0-2-3.5v7A4 4 0 0 0 16 12z';
  for(const id of['icoSound','icoSound2']){const p=$(id).firstElementChild;if(p)p.setAttribute('d',d);}
}

// ================= medan
const MT={x:0,z:-34},ISL={x:70,z:52},S2={x:0,z:172},S3={x:-170,z:40};
const sstep=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
function terrainH(x,z){
  if(x<-112){const d3=Math.hypot(x-S3.x,z-S3.z);return 1.7+Math.sin(x*.12)*Math.cos(z*.1)*.2-9.5*sstep(30,42,d3);}
  if(z>118){const d2=Math.hypot(x-S2.x,z-S2.z);return 1.7+Math.sin(x*.13)*Math.cos(z*.11)*.3+Math.sin(x*.06+2)*Math.sin(z*.08+1)*.3+4*sstep(10.6,9.6,d2)-9.5*sstep(33,46,d2);}
  const d=Math.hypot(x,z),dm=Math.hypot(x-MT.x,z-MT.z);
  let h=1.6+Math.sin(x*.11)*Math.cos(z*.13)*.3+Math.sin(x*.05+1.3)*Math.sin(z*.07+.5)*.35;
  h+=5*sstep(26.8,26,dm)+5*sstep(17.8,17,dm)+5*sstep(9.8,9,dm);
  h-=9.5*sstep(62,76,d);
  const di=Math.hypot(x-ISL.x,z-ISL.z);h+=10.2*Math.exp(-(di*di)/100);
  return h;
}
function slopeAt(x,z){return Math.hypot(terrainH(x+.8,z)-terrainH(x-.8,z),terrainH(x,z+.8)-terrainH(x,z-.8))/1.6;}
function pathW(x,z){
  let w=0;if(z>-7&&z<37){const d=Math.abs(x-Math.sin(z*.18)*1.6);w=(1-sstep(1,2.1,d))*sstep(-7,-3,z)*(1-sstep(34,37,z));}
  return Math.max(w,(1-sstep(5.5,8,Math.hypot(x,z-27)))*.9);
}
const _c1=new THREE.Color(),_c2=new THREE.Color();
function groundCol(x,z,c){
  const h=terrainH(x,z),sl=slopeAt(x,z),dm=Math.hypot(x-MT.x,z-MT.z);
  const n=Math.sin(x*.31+z*.17)*.5+Math.sin(x*.07-z*.11+2)*.5;
  if(x<-112){const d3=Math.hypot(x-S3.x,z-S3.z);c.setHex(0x63c04a);_c1.setHex(0x8fd65c);c.lerp(_c1,n*.5+.5);_c1.setHex(0xe3c58e);c.lerp(_c1,sstep(15,13,d3)*.85);if(h<1.15){_c1.setHex(0xf7e6ae);c.lerp(_c1,sstep(1.15,.7,h));_c1.setHex(0xdcc88e);c.lerp(_c1,sstep(.35,-.4,h));}return h;}
  if(z>118){const d2=Math.hypot(x-S2.x,z-S2.z);c.setHex(0xe89a3a);_c1.setHex(0xf3c552);c.lerp(_c1,n*.5+.5);_c1.setHex(0xf8dc92);c.lerp(_c1,sstep(10.6,9.2,d2));
    if(h<1.15){_c1.setHex(0xf7e6ae);c.lerp(_c1,sstep(1.15,.7,h));_c1.setHex(0xdcc88e);c.lerp(_c1,sstep(.35,-.4,h));}
    if(sl>.75&&h>.5){_c1.setHex(0xb08968);_c2.setHex(0x8a6a50);_c1.lerp(_c2,(Math.sin(h*2.4+x*.2)*.5+.5)*.6);c.lerp(_c1,sstep(.75,1.4,sl));}return h;}
  c.setHex(0x6cc24a);_c1.setHex(0x93d95e);c.lerp(_c1,n*.5+.5);
  const wf=sstep(-10,-16,x)*sstep(-62,-56,x)*sstep(-12,-8,z)*sstep(30,26,z);
  _c1.setHex(0x4a9a40);c.lerp(_c1,wf*.8);
  if(dm<27.2){_c1.setHex(0x86bb62);c.lerp(_c1,sstep(27.2,26,dm));_c1.setHex(0xa9c88c);c.lerp(_c1,sstep(17.6,16.6,dm));_c1.setHex(0xf3f7fc);c.lerp(_c1,sstep(9.6,8.8,dm));}
  else{const pw=pathW(x,z);if(pw>0){_c1.setHex(0xdcbc86);c.lerp(_c1,pw*.9);}}
  if(h<1.15){_c1.setHex(0xf7e6ae);c.lerp(_c1,sstep(1.15,.7,h));_c1.setHex(0xdcc88e);c.lerp(_c1,sstep(.35,-.4,h));}
  if(sl>.75&&h>.5){_c1.setHex(dm<10.5?0xc9d2e2:0x9c958b);_c2.setHex(0x7f786f);_c1.lerp(_c2,(Math.sin(h*2.4+x*.2)*.5+.5)*.6);c.lerp(_c1,sstep(.75,1.4,sl));}
  return h;
}

// ================= three dasar
const cvs=$('c');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});}catch(e){fatal();return;}
// HP yang kuat dapat gambar setajam PC; kualitas otomatis menurunkannya sendiri kalau ternyata berat
let lite=touchUI;try{const n=navigator;if(touchUI&&(n.deviceMemory||4)>=4&&(n.hardwareConcurrency||4)>=6)lite=false;if(/[?&]lite=1/.test(location.search))lite=true;}catch(e){}
const Q={pr:Math.min(window.devicePixelRatio||1,lite?1.5:2),level:lite?1:0};
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const FOGC=0xc6e8fa;
const scene=new THREE.Scene();scene.background=new THREE.Color(FOGC);scene.fog=new THREE.Fog(FOGC,55,235);
const camera=new THREE.PerspectiveCamera(60,1,.2,1400);
const hemi=new THREE.HemisphereLight(0xe2f2ff,0x9c8c6c,.6);scene.add(hemi);
const SUN=new THREE.Vector3(40,70,30).normalize();
const sun=new THREE.DirectionalLight(0xfff0d0,.58);sun.castShadow=true;
(()=>{const s=lite?1024:2048,r=touchUI?28:38,c=sun.shadow.camera;sun.shadow.mapSize.set(s,s);c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=220;sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;})();
scene.add(sun,sun.target);
function sunFollow(x,y,z){const sx=Math.round(x/2)*2,sz=Math.round(z/2)*2,sy=Math.round(y/2)*2;sun.target.position.set(sx,sy,sz);sun.position.set(sx+SUN.x*100,sy+SUN.y*100,sz+SUN.z*100);}
function resize(){
  const W=window.innerWidth||800,H=window.innerHeight||600;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,Q.pr));renderer.setSize(W,H,false);
  camera.aspect=W/H;camera.fov=W<H?72:60;camera.updateProjectionMatrix();if(typeof RK!=='undefined'&&RK.cam){RK.cam.aspect=W/H;RK.cam.updateProjectionMatrix();}
}
window.addEventListener('resize',resize);
{const later=()=>{resize();setTimeout(resize,250);setTimeout(resize,800);};window.addEventListener('orientationchange',later);document.addEventListener('fullscreenchange',later);try{if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);}catch(e){}}
const windU={value:0};const mats={};
// butiran halus di semua permukaan polos, supaya balok dan lantai tidak tampak seperti plastik rata
let detTex=null;
function detail(m,pat,ps){if(!detTex)return m;
  m.onBeforeCompile=sh=>{sh.uniforms.tDet={value:detTex};sh.uniforms.tPat={value:pat||detTex};sh.uniforms.uPK={value:pat?1:0};sh.uniforms.uPS={value:ps||1};
    sh.vertexShader='varying vec3 vDP;varying vec3 vOP;varying vec3 vON;varying float vLY;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLY=position.y;vON=normal;vOP=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));\n#ifdef USE_INSTANCING\nvDP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvDP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
    sh.fragmentShader='uniform sampler2D tDet,tPat;uniform float uPK,uPS;varying vec3 vDP;varying vec3 vOP;varying vec3 vON;varying float vLY;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat dN=texture2D(tDet,vDP.xz*.19+vDP.y*.13).r*.6+texture2D(tDet,vDP.xy*.047+vDP.z*.031).r*.4;diffuseColor.rgb*=(.85+dN*.3)*(.9+.1*smoothstep(-.5,.5,vLY));vec3 aN=abs(vON);vec2 pU=aN.y>.5?vOP.xz:(aN.x>.5?vOP.zy:vOP.xy);diffuseColor.rgb*=mix(1.,texture2D(tPat,pU*uPS).r*2.,uPK);');};
  return m;}
const PAT={};
const pmat=(c,z,k)=>{const key='p'+c+'_'+z+'_'+k;return mats[key]||(mats[key]=detail(lite?new THREE.MeshLambertMaterial({color:c}):new THREE.MeshPhongMaterial({color:c,specular:0x222222,shininess:z===5?40:16}),PAT[z][k],PAT[z][k+2]));};
const mat=c=>mats[c]||(mats[c]=detail(lite?new THREE.MeshLambertMaterial({color:c}):new THREE.MeshPhongMaterial({color:c,specular:0x161616,shininess:14})));
const shiny=(c,e)=>new THREE.MeshPhongMaterial({color:c,emissive:e||0,specular:0xffffff,shininess:70});
const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
const SPH=new THREE.SphereGeometry(1,20,14),BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,14),CONE=new THREE.ConeGeometry(1,1,12),ICO=new THREE.IcosahedronGeometry(1,1),
  DOD=new THREE.DodecahedronGeometry(1,0),TRUNK=new THREE.CylinderGeometry(.55,1,1,8),PYR=new THREE.ConeGeometry(1,1,4),TOR=new THREE.TorusGeometry(1,.26,8,20),CONE8=new THREE.ConeGeometry(1,1,8);
function part(geo,c,x,y,z,sx,sy,sz,parent){const m=new THREE.Mesh(geo,typeof c==='number'?mat(c):c);m.position.set(x,y,z);m.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);m.castShadow=!m.material.isMeshBasicMaterial&&!m.material.transparent;if(parent)parent.add(m);return m;}
const olMat=basic(0x2b160d,{side:THREE.BackSide});olMat.visible=false; // tampilan lebih nyata: tanpa garis tepi kartun
function op(geo,c,x,y,z,sx,sy,sz,parent){const m=part(geo,c,x,y,z,sx,sy,sz,parent),t=.028;sy=sy===undefined?sx:sy;sz=sz===undefined?sx:sz;const o=new THREE.Mesh(geo,olMat);o.scale.set(1+t/sx,1+t/sy,1+t/sz);m.add(o);return m;}
const _d=new THREE.Object3D(),_col=new THREE.Color();
function canvasTex(S,draw,rep){try{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');if(!x)return null;draw(x,S);const t=new THREE.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;}return t;}catch(e){return null;}}
const softTex=canvasTex(64,(x,S)=>{const g=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,S,S);});
const grassTex=canvasTex(256,(x,S)=>{x.fillStyle='#e6e6e6';x.fillRect(0,0,S,S);
  for(let i=0;i<70;i++){const px=r2()*S,py=r2()*S,r=10+r2()*22;x.fillStyle=r2()<.5?'rgba(110,110,110,.07)':'rgba(255,255,255,.1)';for(const ox of[-S,0,S])for(const oy of[-S,0,S]){x.beginPath();x.arc(px+ox,py+oy,r,0,6.283);x.fill();}}
  for(let i=0;i<3200;i++){const v=195+Math.floor(r2()*60);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(r2()*S,r2()*S,1+r2()*1.5,2+r2()*5);}},64);
/*TEX*/
function dataTex(uri,rep){if(!softTex||typeof Image==='undefined')return null;try{const t=canvasTex(4,(x,S)=>{x.fillStyle='#808080';x.fillRect(0,0,S,S);},rep||1);if(!t)return null;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;};im.src=uri;return t;}catch(e){return null;}}
detTex=canvasTex(128,(x,S)=>{x.fillStyle='#808080';x.fillRect(0,0,S,S);
  for(let i=0;i<110;i++){const px=Math.random()*S,py=Math.random()*S,r=5+Math.random()*20;x.fillStyle=Math.random()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.07)';for(const ox of[-S,0,S])for(const oy of[-S,0,S]){x.beginPath();x.arc(px+ox,py+oy,r,0,6.283);x.fill();}}
  for(let i=0;i<2600;i++){const v=Math.random()<.5?70:190;x.fillStyle='rgba('+v+','+v+','+v+',.16)';x.fillRect(Math.random()*S,Math.random()*S,1+Math.random()*1.6,1+Math.random()*1.6);}},1);
if(detTex){detTex.wrapS=detTex.wrapT=THREE.RepeatWrapping;}
// pola lantai dan dinding untuk pulau yang dibangun dari balok: 3 Awan, 4 Kopdes, 5 Stumble Popo
(()=>{if(!detTex)return;const mk=f=>{const t=canvasTex(128,(x,S)=>{x.fillStyle='#808080';x.fillRect(0,0,S,S);f(x,S);},1);if(t)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;},g=v=>'rgb('+v+','+v+','+v+')';
  const awT=mk((x,S)=>{x.fillStyle=g(138);x.fillRect(0,0,S,S);for(let i=0;i<26;i++){x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.arc(Math.random()*S,Math.random()*S,8+Math.random()*26,0,6.283);x.fill();}x.strokeStyle=g(92);x.lineWidth=5;x.strokeRect(0,0,S,S);x.strokeStyle=g(158);x.lineWidth=2;x.strokeRect(6,6,S-12,S-12);}),
    awS=mk((x,S)=>{for(let i=0;i<4;i++){x.fillStyle=g(i%2?120:136);x.fillRect(0,i*32,S,32);x.fillStyle=g(98);x.fillRect(0,i*32,S,3);}}),
    kpT=mk((x,S)=>{for(let i=0;i<4;i++){x.fillStyle=g(118+((i*37)%22));x.fillRect(i*32,0,32,S);x.fillStyle=g(78);x.fillRect(i*32,0,3,S);for(let j=0;j<9;j++){x.fillStyle='rgba(60,60,60,.16)';x.fillRect(i*32+5+Math.random()*24,Math.random()*S,1.5,10+Math.random()*30);}x.fillStyle=g(70);x.fillRect(i*32+8,((i*53)%100)+6,4,4);x.fillRect(i*32+22,((i*53)%100)+6,4,4);}x.fillStyle=g(84);x.fillRect(0,0,S,3);}),
    kpS=mk((x,S)=>{for(let r=0;r<4;r++)for(let c=-1;c<3;c++){const X=c*64+(r%2?32:0),Y=r*32;x.fillStyle=g(120+((r*3+c*5)%4)*7);x.fillRect(X+2,Y+2,60,28);x.fillStyle=g(86);x.fillRect(X,Y,64,2);x.fillRect(X,Y,2,32);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(X+4,Y+4,56,5);}}),
    stT=mk((x,S)=>{for(let r=0;r<2;r++)for(let c=0;c<2;c++){x.fillStyle=g((r+c)%2?108:148);x.fillRect(c*64,r*64,64,64);x.fillStyle='rgba(255,255,255,.14)';x.beginPath();x.arc(c*64+32,r*64+32,17,0,6.283);x.fill();}}),
    stS=mk((x,S)=>{x.fillStyle=g(140);x.fillRect(0,0,S,S);x.strokeStyle=g(104);x.lineWidth=23;for(let i=-2;i<5;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+S,S);x.stroke();}});
  if(awT&&stS){PAT[3]=[awS,awT,1/3,1/2.5];PAT[4]=[kpS,kpT,1/2,1/3];PAT[5]=[stS,stT,1/3,1/4];}})();
const TX=typeof TEXD==='undefined'?{}:{grass:dataTex(TEXD.grass,64),rock:dataTex(TEXD.rock,1),sand:dataTex(TEXD.sand,1),bark:dataTex(TEXD.bark,1),leaf:dataTex(TEXD.leaf,1),nrm:dataTex(TEXD.nrm,48)};
if(TX.bark)TX.bark.repeat.set(2,1);if(TX.leaf)TX.leaf.repeat.set(2,2);
// tekstur tetap tajam saat dilihat miring dari jauh
try{const an=Math.min(4,renderer.capabilities.getMaxAnisotropy());if(an>1)for(const t of[TX.grass,TX.rock,TX.sand,TX.bark,TX.leaf,TX.nrm,grassTex,detTex].concat(...Object.values(PAT).map(a=>a.slice(0,2))))if(t){t.anisotropy=an;t.needsUpdate=true;}}catch(e){}
// tanah: cahaya per piksel, detail rumput, batu di lereng, pasir di pantai
function groundMat(){
  if(!TX.grass||!TX.rock||!TX.sand)return new THREE.MeshLambertMaterial({vertexColors:true,map:grassTex});
  const m=new THREE.MeshPhongMaterial({vertexColors:true,map:TX.grass,specular:0x0a0a0a,shininess:6});
  if(TX.nrm&&!lite){m.normalMap=TX.nrm;m.normalScale=new THREE.Vector2(.55,.55);}
  m.onBeforeCompile=sh=>{sh.uniforms.tRock={value:TX.rock};sh.uniforms.tSand={value:TX.sand};
    sh.vertexShader='varying vec3 vWN;varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWN=normal;vWP=position;');
    sh.fragmentShader='uniform sampler2D tRock,tSand;varying vec3 vWN;varying vec3 vWP;\n'+sh.fragmentShader.replace('#include <map_fragment>',
      ['float gA=texture2D(map,vUv).r,gB=texture2D(map,vUv*.21+.37).r,gD=mix(gA,gB,.5);',
       'vec3 tw=abs(vWN);tw*=tw;tw/=(tw.x+tw.y+tw.z);float rS=texture2D(tRock,vWP.zy*vec2(.05,.09)).r*tw.x+texture2D(tRock,vWP.xy*vec2(.05,.09)).r*tw.z,rW=tw.x+tw.z;',
       'float rK=(texture2D(tRock,vWP.xz*.16).r*.6+texture2D(tRock,vWP.xz*.045+.3).r*.4)*tw.y+(.36*rW+.42*rS)*(.9+.16*smoothstep(-.3,.3,sin(vWP.y*2.9+rS*5.))),sD=texture2D(tSand,vWP.xz*.42).r;',
       'float sl=1.-clamp(vWN.y,0.,1.),kR=smoothstep(.16,.36,sl),kS=(1.-smoothstep(.95,1.4,vWP.y))*(1.-kR);',
       'diffuseColor.rgb*=.5+mix(mix(gD,sD,kS),rK,kR);'].join('\n')).replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*(1.-kR);'));};
  return m;}
const HT=(()=>{const R=Math.random,mk=(S,f,rx,ry)=>{const t=canvasTex(S,f,1);if(t)t.repeat.set(rx,ry);return t;};
  const sh=mk(128,(x,S)=>{x.fillStyle='#9a9a9a';x.fillRect(0,0,S,S);const w=S/4,h=S/4;for(let r=3;r>=-1;r--)for(let c=-1;c<5;c++){const ox=(((r%2)+2)%2)*w/2+c*w,oy=r*h,v=200+((R()*40)|0),g=x.createLinearGradient(0,oy,0,oy+h*1.15);g.addColorStop(0,'rgb('+(v-70)+','+(v-70)+','+(v-70)+')');g.addColorStop(.3,'rgb('+v+','+v+','+v+')');g.addColorStop(1,'rgb('+(v-25)+','+(v-25)+','+(v-25)+')');x.fillStyle=g;x.beginPath();x.moveTo(ox+1,oy);x.lineTo(ox+w-1,oy);x.lineTo(ox+w-1,oy+h*.62);x.quadraticCurveTo(ox+w/2,oy+h*1.2,ox+1,oy+h*.62);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=1.5;x.stroke();}},5,3);
  const pl=mk(128,(x,S)=>{x.fillStyle='#f3f3f3';x.fillRect(0,0,S,S);for(let i=0;i<60;i++){x.fillStyle=R()<.5?'rgba(0,0,0,.035)':'rgba(255,255,255,.5)';x.beginPath();x.ellipse(R()*S,R()*S,4+R()*16,3+R()*9,R()*3,0,6.3);x.fill();}
    const br=(bx,by)=>{x.fillStyle='rgba(196,128,104,.75)';x.fillRect(bx,by,20,8);x.strokeStyle='rgba(90,60,50,.5)';x.lineWidth=1;x.strokeRect(bx+.5,by+.5,20,8);};
    [[4,116],[27,116],[-6,106],[17,106],[6,96],[98,116],[110,106],[87,106],[104,96],[60,116]].forEach(q=>br(q[0],q[1]));x.fillStyle='rgba(0,0,0,.10)';x.fillRect(0,S-5,S,5);},1,1);
  const st=mk(128,(x,S)=>{x.fillStyle='#6f6f6f';x.fillRect(0,0,S,S);for(let r=0;r<3;r++)for(let c=-1;c<4;c++){const w=S/3,h=S/3,ox=(r%2)*w/2+c*w+2,oy=r*h+2,v=170+((R()*70)|0);x.fillStyle='rgb('+v+','+v+','+v+')';x.beginPath();const q=7;x.moveTo(ox+q,oy);x.lineTo(ox+w-4-q,oy);x.quadraticCurveTo(ox+w-4,oy,ox+w-4,oy+q);x.lineTo(ox+w-4,oy+h-4-q);x.quadraticCurveTo(ox+w-4,oy+h-4,ox+w-4-q,oy+h-4);x.lineTo(ox+q,oy+h-4);x.quadraticCurveTo(ox,oy+h-4,ox,oy+h-4-q);x.lineTo(ox,oy+q);x.quadraticCurveTo(ox,oy,ox+q,oy);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.fillRect(ox+5,oy+3,w-16,3);}},5,1);
  const pk=mk(64,(x,S)=>{for(let i=0;i<4;i++){const v=205+((R()*40)|0);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(i*S/4,0,S/4,S);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*S/4,0,1.5,S);}x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,S*.3,S,2);x.fillRect(0,S*.72,S,2);},1,1);
  const dr=mk(128,(x,S)=>{x.fillStyle='#d9d9d9';x.fillRect(0,0,S,S);for(let i=0;i<260;i++){const v=150+((R()*100)|0);x.fillStyle='rgba('+v+','+v+','+v+',.5)';x.beginPath();x.ellipse(R()*S,R()*S,1+R()*5,1+R()*3,R()*3,0,6.3);x.fill();}for(let i=0;i<14;i++){x.fillStyle='rgba(90,90,90,.55)';x.beginPath();x.ellipse(R()*S,R()*S,2+R()*3,1.5+R()*2,R()*3,0,6.3);x.fill();}x.strokeStyle='rgba(0,0,0,.07)';x.lineWidth=5;for(const yy of[40,52]){x.beginPath();x.moveTo(0,yy);x.bezierCurveTo(40,yy+8,90,yy-8,S,yy);x.stroke();}},1,1);
  const goo=mk(128,(x,S)=>{x.fillStyle='#c4c4c4';x.fillRect(0,0,S,S);for(let i=0;i<26;i++){const cx=R()*S,cy=R()*S,r=5+R()*13;const g=x.createRadialGradient(cx-r*.3,cy-r*.3,1,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(215,215,215,.6)');g.addColorStop(1,'rgba(120,120,120,.0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,6.3);x.fill();}},1,1);
  let bk=null;if(st){bk=st.clone();bk.repeat.set(1.5,4);bk.needsUpdate=true;}return{sh,pl,st,pk,bk,dr,goo};})();
// model 3D siap pakai (CC0, daftar di MODELS.md): dimuat per pulau saat didatangi, dan game tetap jalan dengan bentuk lama kalau gagal
const MDL={};
function mdlLoad(name,cb){const P=MDL[name]||(MDL[name]={st:0,geo:{},mat:null,cbs:[]});if(P.st===2){cb(P);return;}if(typeof fetch==='undefined'||typeof atob==='undefined'||typeof Image==='undefined')return;P.cbs.push(cb);if(P.st===1)return;P.st=1;
  const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};
  fetch('models/'+name+'.json').then(r=>{if(!r.ok)throw 0;return r.json();}).then(d=>{const t=new THREE.TextureLoader().load('models/'+name+'.png');t.flipY=false;
    P.mat=lite?new THREE.MeshLambertMaterial({map:t}):new THREE.MeshPhongMaterial({map:t,specular:0x111111,shininess:8});
    for(const k in d.m){const m=d.m[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(m.p,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(dec(m.n,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(dec(m.u,Float32Array),2));g.setIndex(new THREE.BufferAttribute(dec(m.i,Uint16Array),1));P.geo[k]=g;}
    P.st=2;const c=P.cbs.splice(0);for(const f of c)try{f(P);}catch(e){try{console.warn(e);}catch(_){}}}).catch(()=>{P.st=0;P.cbs.length=0;});}
function mdl(P,k,x,y,z,s,ry,par){const m=new THREE.Mesh(P.geo[k],P.mat);m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.y=ry||0;m.castShadow=m.receiveShadow=true;m.userData.nolod=1;(par||scene).add(m);return m;}
function mdlInst(P,k,L,cast){if(!L.length||!P.geo[k])return null;const im=new THREE.InstancedMesh(P.geo[k],P.mat,L.length);L.forEach((q,i)=>{_d.position.set(q[0],q[1],q[2]);_d.rotation.set(0,q[4]||0,0);_d.scale.setScalar(q[3]);_d.updateMatrix();im.setMatrixAt(i,_d.matrix);});im.frustumCulled=false;im.castShadow=cast!==false;im.receiveShadow=true;im.userData.nolod=1;scene.add(im);return im;}
const tclone=(t,rx,ry)=>{if(!t)return null;const c=t.clone();c.repeat.set(rx,ry);c.needsUpdate=true;return c;};
const tmat=(c,t)=>{const k='t'+c+'_'+(t?t.uuid:0);return mats[k]||(mats[k]=detail(lite?new THREE.MeshLambertMaterial({color:c,map:t||null}):new THREE.MeshPhongMaterial({color:c,map:t||null,specular:0x161616,shininess:10})));};
const PRISM=(()=>{const g=new THREE.BufferGeometry(),a=[-.5,0,-.5],b=[-.5,0,.5],c=[-.5,1,0],d=[.5,0,-.5],e=[.5,0,.5],f=[.5,1,0],v=[].concat(a,b,c,e,d,f,b,e,f,b,f,c,d,a,c,d,c,f);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(36).fill(0),2));g.computeVertexNormals();return g;})();
const FRU=(()=>{const g=new THREE.CylinderGeometry(.7071,.3,1,4,1).toNonIndexed();g.rotateY(Math.PI/4);g.computeVertexNormals();return g;})();
function sway(im,amp,tex){const m=im.material;if(tex){m.map=tex;m.color.multiplyScalar(1.7);}
  m.onBeforeCompile=sh=>{sh.uniforms.uT=windU;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.21+instanceMatrix[3][2]*.17,wv=(position.y+1.)*'+amp.toFixed(3)+';transformed.x+=(sin(uT*1.15+ph)+.4*sin(uT*2.7+ph*2.3))*wv;transformed.z+=cos(uT*.9+ph*1.3)*wv*.7;\n#endif');};return im;}
function glow(color,size,parent,y,op_){if(!softTex)return null;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op_||.7}));s.scale.set(size,size,1);s.position.y=y||0;if(parent)parent.add(s);return s;}

function surfAt(){if(P.on)return'wood';const h=terrainH(P.x,P.z);if(h<.3)return'wet';if(h<1.15)return'sand';if(slopeAt(P.x,P.z)>.75)return'rock';if(P.z<118&&pathW(P.x,P.z)>.3)return'dirt';return'grass';}
function footStep(){const k=surfAt();sfx.foot(k);if(k==='wet')burst(P.x,P.y+.1,P.z,3,0xcfeeff,2,.08);}
// ================= langit dan laut
const skyU={top:{value:new THREE.Color(0x2f8ff0)},mid:{value:new THREE.Color(0x8fd0fb)},hor:{value:new THREE.Color(FOGC)},sunDir:{value:SUN},sunCol:{value:new THREE.Color(1,.93,.7)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,14),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,mid,hor,sunDir,sunCol;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=mix(hor,mid,smoothstep(0.,.22,h));c=mix(c,top,smoothstep(.15,.85,h));c=mix(c,hor,1.-smoothstep(-.3,0.,h));float s=max(dot(d,sunDir),0.);c+=sunCol*(smoothstep(.9992,.9996,s)+pow(s,160.)*.55+pow(s,10.)*.16);gl_FragColor=vec4(c,1.);}'}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const waterU={uB:{value:1},uT:{value:0},fogColor:{value:new THREE.Color(FOGC)},fogNear:{value:55},fogFar:{value:235},uTop:{value:skyU.top.value},uMid:{value:skyU.mid.value},uHor:{value:skyU.hor.value},uSun:{value:SUN},uSunC:{value:skyU.sunCol.value}};
const water=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),new THREE.ShaderMaterial({uniforms:waterU,transparent:true,depthWrite:false,
  vertexShader:'varying vec3 vW;varying float vZ;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:['uniform float uT,fogNear,fogFar,uB;uniform vec3 fogColor,uTop,uMid,uHor,uSun,uSunC;varying vec3 vW;varying float vZ;',
  'float sst(float a,float b,float v){v=clamp((v-a)/(b-a),0.,1.);return v*v*(3.-2.*v);}',
  'float th(vec2 p){if(p.x<-112.){float d3=length(p-vec2(-170.,40.));return 1.7-9.5*sst(30.,42.,d3);}if(p.y>118.){float d2=length(p-vec2(0.,172.));return 1.7+sin(p.x*.13)*cos(p.y*.11)*.3+sin(p.x*.06+2.)*sin(p.y*.08+1.)*.3-9.5*sst(33.,46.,d2);}float h=1.6+sin(p.x*.11)*cos(p.y*.13)*.3+sin(p.x*.05+1.3)*sin(p.y*.07+.5)*.35;h-=9.5*sst(62.,76.,length(p));float di=length(p-vec2(70.,52.));h+=10.2*exp(-(di*di)/100.);return h;}',
  'vec2 wg(vec2 p,vec2 d,float f,float s,float a){return d*(f*a*cos(dot(p,d)*f+uT*s));}',
  'void main(){vec2 p=vW.xz;float depth=clamp(-th(p),0.,8.);',
  'float w1=sin(p.x*.35+uT*1.1)+sin(p.y*.42-uT*.9)+sin((p.x+p.y)*.23+uT*.7);',
  'float w2=sin(p.x*1.7-uT*1.6+sin(p.y*.9))*sin(p.y*1.9+uT*1.3+sin(p.x*.7));',
  'vec2 g=wg(p,vec2(.96,.28),.35,1.1,.11)+wg(p,vec2(-.37,.93),.42,.9,.1)+wg(p,vec2(.7,.71),.93,1.6,.04)+wg(p,vec2(-.85,.53),1.7,2.1,.02)+wg(p,vec2(.2,-.98),2.9,2.7,.011)+wg(p,vec2(.6,.8),5.1,3.4,.005);',
  'g*=1./(1.+vZ*.012);vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 v=normalize(cameraPosition-vW);',
  'float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);fr=min(fr,.82);',
  'vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 sk=mix(uHor,uMid,smoothstep(0.,.22,r.y));sk=mix(sk,uTop,smoothstep(.15,.85,r.y));',
  'float sd=max(dot(r,uSun),0.);vec3 gl=uSunC*(pow(sd,260.)*1.6+pow(sd,28.)*.1);',
  'vec3 c=mix(vec3(.36,.86,.80),vec3(.07,.40,.74),smoothstep(0.,3.4,depth));',
  'c+=.025*w1+.05*smoothstep(.72,1.,w2);c*=uB;c=mix(c,sk,fr)+gl;',
  'float foam=1.-smoothstep(0.,.45,depth+.14*sin(uT*1.4+p.x*.8+p.y*.6));',
  'float band=(1.-smoothstep(0.,.14,abs(depth-1.0-.3*sin(uT*.8+w1))))*.45;',
  'foam=clamp(max(foam,band),0.,1.);c=mix(c,vec3(1.)*uB,foam*.9);',
  'float a=max(max(mix(.5,.94,smoothstep(0.,1.8,depth)),foam),fr);',
  'c=mix(c,fogColor,smoothstep(fogNear,fogFar,vZ));gl_FragColor=vec4(c,a);}'].join('\n')}));
water.rotation.x=-Math.PI/2;water.renderOrder=2;scene.add(water);

// ================= dunia
const boxes=[],circles=[],springs=[],coins=[],pickStars=[],hearts=[],mush=[],slimes=[],npcs=[],rings=[],clouds=[],lanterns=[];
(function buildTerrain(){
  const N=180,S=210,g=new THREE.PlaneGeometry(S,S,N,N);g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,col=new Float32Array(pos.count*3),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=groundCol(x,z,c);pos.setY(i,h);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,groundMat());m.receiveShadow=true;scene.add(m);
})();
const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x8fa6bd,emissiveIntensity:.6});
for(let i=0;i<9;i++){const g=new THREE.Group();for(let k=0;k<5;k++)part(SPH,cloudMat,sr(-5,5),sr(-1,1),sr(-2,2),sr(2.5,4.5),sr(1.8,2.6),sr(2.5,3.5),g).castShadow=false;g.position.set(sr(-150,150),sr(34,52),sr(-150,150));g.scale.setScalar(1.4);scene.add(g);clouds.push(g);}
for(let i=0;i<10;i++){const g=new THREE.Group();for(let k=0;k<6;k++)part(SPH,cloudMat,rr(-9,9),rr(-1,1.5),rr(-3,3),rr(3,6),rr(2,3.4),rr(3,5),g).castShadow=false;const a=rr(0,6.28),d=rr(190,330);g.position.set(Math.cos(a)*d,rr(40,90),Math.sin(a)*d);g.scale.setScalar(rr(1.6,3));scene.add(g);clouds.push(g);}

function addBox(x,z,w,d,y0,y1,color,cap){
  const h=y1-y0,g=new THREE.Group();g.position.set(x,(y0+y1)/2,z);
  const cc=cap===undefined?_col.setHex(color).offsetHSL(0,0,.07).getHex():cap,pz=x>120?(z<-230?5:z<-90?4:3):0,pp=pz&&PAT[pz];
  part(BOX,pp?pmat(color,pz,0):color,0,-.01,0,w,h-.02,d,g).receiveShadow=true;
  part(BOX,pp?pmat(cc,pz,1):cc,0,h/2-.1,0,w+.16,.2,d+.16,g).receiveShadow=true;
  if(pz===3&&h<=1.3&&w<=9&&d<=9)part(FRU,_col.setHex(color).offsetHSL(0,-.08,-.1).getHex(),0,-h/2-.5,0,w*.97,1,d*.97,g).castShadow=false;
  scene.add(g);
  const b={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1,m:g,dx:0,dy:0,dz:0,mv:null};boxes.push(b);return b;
}
function plat(x,z,w,d,top,color){return addBox(x,z,w,d,top-.5,top,color||0xd9a55c,0x7fcf58);}
function addSpring(x,z,power,big){
  const y=groundAt(x,z,99).y,g=new THREE.Group(),k=big?1.7:1;
  part(CYL,0xfff1d6,0,.25*k,0,.28*k,.5*k,.28*k,g);part(SPH,0xff5d6c,0,.5*k,0,.75*k,.42*k,.75*k,g);part(SPH,0xd9485a,0,.47*k,0,.77*k,.16*k,.77*k,g);
  for(let i=0;i<5;i++){const a=i*1.256;part(SPH,0xffffff,Math.cos(a)*.42*k,.76*k,Math.sin(a)*.42*k,.12*k,.07*k,.12*k,g);}part(SPH,0xffffff,0,.9*k,0,.14*k,.06*k,.14*k,g);
  g.position.set(x,y,z);scene.add(g);const s={x,z,y,power,g,a:0,r:.95*k,on:true};springs.push(s);return s;
}
function addCoin(x,z,y){coins.push({x,z,y:y===undefined?terrainH(x,z)+.9:y,got:false});}
const starGeo=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?.5:1;if(i)s.lineTo(Math.cos(a)*q,Math.sin(a)*q);else s.moveTo(Math.cos(a)*q,Math.sin(a)*q);}const g=new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:2});g.translate(0,0,-.11);return g;})();
const starMat=shiny(0xffd84a,0xb87400);
function makeStar(){const g=new THREE.Group();part(starGeo,starMat,0,0,0,.58,.58,.58,g);glow(0xffe27a,3.4,g,0,.75);return g;}
function addStar(id,x,y,z){const g=makeStar();g.position.set(x,y,z);scene.add(g);const s={id,g,x,y,z};g.visible=!save.stars[id];pickStars.push(s);return s;}
const heartMat=shiny(0xff4f6d,0x7a1024);
function addHeart(x,z,y){const g=new THREE.Group();part(SPH,heartMat,-.17,.1,0,.24,.24,.16,g);part(SPH,heartMat,.17,.1,0,.24,.24,.16,g);const c=part(CONE,heartMat,0,-.2,0,.36,.5,.16,g);c.rotation.z=Math.PI;glow(0xff8fa3,1.6,g,0,.5);g.position.set(x,y===undefined?terrainH(x,z)+1:y,z);scene.add(g);hearts.push({g,x,z,y:g.position.y,got:false});}
function groundAt(x,z,ref){
  let y=terrainH(x,z),on=null;const m=.36;
  for(const b of boxes){if(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m&&b.y1<=ref+.6&&b.y1>y){y=b.y1;on=b;}}
  return{y,on};
}
function blocked(x,z,y,dx,dz){
  const l=Math.hypot(dx,dz)||1;
  if(terrainH(x+dx/l*.45,z+dz/l*.45)-y>.9)return 1;
  for(const b of boxes)if(x+PR>b.x0&&x-PR<b.x1&&z+PR>b.z0&&z-PR<b.z1&&y+.5<b.y1&&y+PH>b.y0)return 2;
  return 0;
}

// --- desa
const glassMat=shiny(0x9fdcff,0x2a5f86),winGlow=basic(0xffe9a8),HS=[];
function house(x,z,rot,wall,roof,warm){
  const g=new THREE.Group(),W=0x8a5a2b,gl=warm?winGlow:glassMat,TH=.605,trim=0xfff6e6,rd=_col.setHex(roof).offsetHSL(0,-.05,-.13).getHex(),PI=Math.PI;
  // pondasi batu, dinding plester, rangka kayu
  part(BOX,tmat(0xcfc6b6,HT.st),0,.3,0,4.95,.6,4.95,g).receiveShadow=true;part(BOX,tmat(wall,HT.pl),0,1.8,0,4.6,2.5,4.6,g).receiveShadow=true;
  part(BOX,W,0,3.08,0,4.8,.16,4.8,g);part(BOX,W,0,.68,0,4.74,.14,4.74,g);
  for(const s of[-1,1])for(const t of[-1,1])part(BOX,W,s*2.3,1.8,t*2.3,.22,2.5,.22,g);
  for(const s of[-1,1]){const b=part(BOX,W,s*1.15,1.87,-2.31,.14,2.85,.08,g);b.rotation.z=s*.74;b.castShadow=false;}part(BOX,W,0,1.87,-2.31,.16,2.3,.08,g).castShadow=false;
  // atap pelana bersirap dengan lisplang putih
  part(PRISM,wall,0,3.05,0,4.5,1.59,4.6,g);
  for(const s of[1,-1]){const q=new THREE.Group();q.rotation.y=s>0?0:PI;g.add(q);const sl=part(BOX,tmat(roof,HT.sh),0,3.69,1.375,5.5,.14,3.34,q);sl.rotation.x=TH;
    for(const e of[-1,1]){const bb=part(BOX,trim,e*2.76,3.64,1.375,.1,.24,3.38,q);bb.rotation.x=TH;bb.castShadow=false;}part(BOX,rd,0,2.74,2.77,5.5,.12,.14,q).castShadow=false;}
  part(BOX,rd,0,4.71,0,5.58,.16,.36,g);
  for(const s of[-1,1]){const o=part(CYL,trim,s*2.27,3.6,0,.44,.08,.44,g);o.rotation.z=PI/2;o.castShadow=false;const o2=part(CYL,gl,s*2.3,3.6,0,.31,.08,.31,g);o2.rotation.z=PI/2;part(BOX,trim,s*2.33,3.6,0,.04,.6,.05,g).castShadow=false;part(BOX,trim,s*2.33,3.6,0,.04,.05,.6,g).castShadow=false;}
  // cerobong bata
  part(BOX,tmat(0xd98a6c,HT.bk),1.25,4.45,-1.2,.62,1.7,.62,g);part(BOX,0x8d8577,1.25,5.36,-1.2,.82,.16,.82,g);part(CYL,0x6f675c,1.25,5.56,-1.2,.2,.26,.2,g);
  // pintu papan dengan jendela bundar, lampu, dan pot bunga
  part(BOX,trim,0,1.32,2.31,1.5,2.14,.1,g);part(BOX,tmat(0x9a5f34,HT.pk),0,1.27,2.35,1.15,1.9,.1,g);part(BOX,trim,0,2.47,2.33,1.76,.16,.16,g);
  {const o=part(CYL,trim,0,1.72,2.4,.25,.05,.25,g);o.rotation.x=PI/2;o.castShadow=false;const o2=part(CYL,gl,0,1.72,2.42,.18,.05,.18,g);o2.rotation.x=PI/2;o2.castShadow=false;}
  part(SPH,shiny(0xffd84a),.38,1.2,2.43,.07,.07,.07,g);part(BOX,tmat(0xcfc6b6,HT.st),0,.42,2.75,1.7,.25,.8,g).receiveShadow=true;part(BOX,0xb5563f,0,.56,2.78,1.1,.03,.5,g).castShadow=false;
  part(BOX,0x3c3530,.98,2.2,2.4,.06,.06,.22,g).castShadow=false;part(BOX,0x3c3530,.98,2.02,2.5,.2,.05,.2,g).castShadow=false;part(BOX,basic(0xffe08a),.98,1.9,2.5,.15,.2,.15,g);{const o=part(PYR,0x3c3530,.98,1.74,2.5,.15,.12,.15,g);o.rotation.x=PI;o.castShadow=false;}
  for(const s of[-1,1]){part(CYL,0xc8693c,s*1.12,.4,2.62,.2,.32,.2,g);part(SPH,0x4fae52,s*1.12,.74,2.62,.27,.24,.27,g);for(let i=0;i<3;i++)part(SPH,[0xff7a9c,0xffd84a,0xffffff][(i+(s>0?1:0))%3],s*1.12+Math.cos(i*2.1)*.15,.92,2.62+Math.sin(i*2.1)*.15,.09,.09,.09,g).castShadow=false;}
  // jendela berdaun warna atap, kotak bunga
  for(const s of[-1,1]){part(BOX,trim,s*1.5,2.1,2.31,1.04,1.04,.1,g);part(BOX,gl,s*1.5,2.1,2.34,.8,.8,.1,g);part(BOX,trim,s*1.5,2.1,2.37,.06,.8,.08,g).castShadow=false;part(BOX,trim,s*1.5,2.1,2.37,.8,.06,.08,g).castShadow=false;part(BOX,trim,s*1.5,2.68,2.34,1.2,.1,.14,g).castShadow=false;
    for(const e of[-1,1]){part(BOX,rd,s*1.5+e*.68,2.1,2.35,.3,1.02,.07,g).castShadow=false;part(BOX,roof,s*1.5+e*.68,2.1,2.37,.2,.82,.06,g).castShadow=false;}
    part(BOX,W,s*1.5,1.5,2.45,1.05,.22,.3,g);for(let i=-1;i<=1;i++){part(SPH,[0xff7a9c,0xffd84a,0xffffff][i+1],s*1.5+i*.3,1.7,2.47,.12,.12,.12,g).castShadow=false;part(SPH,0x4fae52,s*1.5+i*.3+.15,1.62,2.5,.13,.08,.1,g).castShadow=false;}
    part(BOX,trim,s*2.31,2.1,0,.1,1.04,1.04,g);part(BOX,gl,s*2.34,2.1,0,.1,.8,.8,g);part(BOX,trim,s*2.37,2.1,0,.08,.8,.06,g).castShadow=false;part(BOX,trim,s*2.37,2.1,0,.08,.06,.8,g).castShadow=false;
    for(const e of[-1,1])part(BOX,rd,s*2.35,2.1,e*.68,.07,1.02,.3,g).castShadow=false;}
  // sulur daun di sudut depan dan tong kayu di samping
  for(let i=0;i<8;i++)part(SPH,i%2?0x4fae52:0x3f9a48,-2.36+Math.sin(i*1.7)*.14,.85+i*.3,2.4+Math.cos(i*2.3)*.06,.2-(i%3)*.03,.15,.12,g).castShadow=false;
  for(let i=0;i<4;i++)part(SPH,0x4fae52,-2.05+i*.3,3.0-Math.abs(i-1)*.07,2.42,.17,.12,.1,g).castShadow=false;
  part(CYL,0x9a6a3a,2.82,.62,1.7,.36,.86,.36,g);for(const yy of[.36,.88])part(CYL,0x4a4038,2.82,yy,1.7,.375,.06,.375,g).castShadow=false;part(CYL,0x7a5230,2.82,1.06,1.7,.33,.03,.33,g).castShadow=false;
  const y=terrainH(x,z)-.2;g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);HS.push(g);
  boxes.push({x0:x-2.3,x1:x+2.3,z0:z-2.3,z1:z+2.3,y0:y,y1:y+3,dx:0,dy:0,dz:0,mv:null});if(!rot)circles.push({x:x+2.82,z:z+1.7,r:.38,top:y+1.1});
}
house(-10,30,0,0xfff1d6,0xe2574c,true);house(10,31,0,0xffe9c2,0x4a9be0,false);house(15,42,0,0xfff1d6,0xf2a03d,true);
// rumah desa diganti model 3D siap pakai (CC0, lihat MODELS.md) begitu termuat; rumah lama tetap dipakai kalau gagal
mdlLoad('desa',P=>{const K=['building_home_A_red','building_home_B_blue','building_tavern_yellow'],SC=[5.6,4.9,3.9];
  HS.forEach((g,i)=>{for(const c of g.children)c.visible=false;mdl(P,K[i],0,.2,0,SC[i],0,g);mdl(P,'barrel',2.82,.2,1.7,3.8,0,g);mdl(P,'crate_A_big',-2.95,.2,1.2,4.4,.3,g);if(i!==1)mdl(P,'sack',-2.9,.2,-.4,7,1.2,g);if(i)mdl(P,'bucket_water',2.9,.2,-.6,6,0,g);});});
// api unggun
const fire={f:[],l:null,g:null};
(()=>{const y=terrainH(0,27);for(let i=0;i<8;i++){const a=i*.785;part(DOD,i%2?0x9b948a:0xb4ada2,Math.cos(a)*.95,y+.14,27+Math.sin(a)*.95,.3,.24,.3,scene);}
  for(let i=0;i<3;i++){const l=part(CYL,0x6b4226,0,y+.2,27,.11,1.3,.11,scene);l.rotation.order='YXZ';l.rotation.set(Math.PI/2,i*1.05,0);}
  fire.f.push(part(SPH,basic(0xff6a1c),0,y+.62,27,.3,.62,.3,scene),part(SPH,basic(0xffb52e),.04,y+.52,27.03,.21,.44,.21,scene),part(SPH,basic(0xfff1b0),0,y+.42,27,.12,.26,.12,scene));
  fire.g=glow(0xff9a3c,5,scene,0,.55);if(fire.g)fire.g.position.set(0,y+.9,27);
  circles.push({x:0,z:27,r:.95,top:y+1.3},{x:-2.6,z:27.2,r:.75,top:y+.7},{x:2.6,z:27.2,r:.75,top:y+.7});
  fire.l=new THREE.PointLight(0xff9a4a,.9,15,1.6);fire.l.position.set(0,y+1.4,27);scene.add(fire.l);
  for(const s of[-1,1]){const l=part(CYL,0x8a5a2b,s*2.6,y+.28,27.2,.3,2.2,.3,scene);l.rotation.z=Math.PI/2;l.rotation.y=s*.5;l.receiveShadow=true;}
})();
// lentera desa: menyala satu tiap lentera bintang
const lampOff=mat(0x9aa7bd),lampOn=basic(0xffe27a);
[50,130,205,335,250,290].forEach(deg=>{const a=deg*Math.PI/180,x=Math.cos(a)*10.5,z=27+Math.sin(a)*10.5,y=terrainH(x,z);
  part(CYL,0x5d4030,x,y+1.2,z,.09,2.4,.09,scene);part(CYL,0x5d4030,x,y+.12,z,.2,.24,.2,scene);
  const b=part(BOX,lampOff,x,y+2.62,z,.36,.44,.36,scene);const c=part(PYR,0x3d2b55,x,y+2.98,z,.36,.3,.36,scene);c.rotation.y=Math.PI/4;part(BOX,0x3d2b55,x,y+2.38,z,.42,.06,.42,scene);
  const gl=glow(0xffd66b,3,scene,0,.8);if(gl)gl.position.set(x,y+2.62,z);
  lanterns.push({b,gl});circles.push({x,z,r:.16,top:y+3});});
const MUSH=[[-22,3],[-34,15],[-47,5],[-41,-5],[-27,22]];
// --- pohon, batu, semak, rumput, bunga
let grassGeo,grassMat;
function imesh(geo,n,c){const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:c||0xffffff}),Math.max(1,n));m.count=n;m.castShadow=true;m.frustumCulled=false;scene.add(m);return m;}
(()=>{
  const spots=[];
  const ok=(x,z,r)=>{if(Math.hypot(x,z)>58||terrainH(x,z)<1)return false;if(Math.hypot(x-MT.x,z-MT.z)<29)return false;if(Math.abs(x)<16&&z>18&&z<44)return false;if(Math.hypot(x+36,z-34)<9)return false;for(const m of MUSH)if(Math.hypot(x-m[0],z-m[1])<2.6)return false;for(const s of spots)if(Math.hypot(x-s[0],z-s[1])<r)return false;return true;};
  for(let i=0;i<70;i++){const x=sr(-57,-13),z=sr(-9,27);if(ok(x,z,3.2))spots.push([x,z,sr(.85,1.4)]);}
  const nForest=spots.length;
  for(let i=0;i<60;i++){const x=sr(-55,55),z=sr(-50,56);if(x>14&&x<52&&z>-2&&z<36)continue;if(ok(x,z,7))spots.push([x,z,sr(.8,1.3)]);}
  const round=[],pine=[];spots.forEach((s,i)=>{if(Math.hypot(s[0]+46,s[1]+27)<11)return;(i<nForest&&i%3!==0?pine:round).push(s);circles.push({x:s[0],z:s[1],r:.4*s[2],top:terrainH(s[0],s[1])+6,f:1.8*s[2],fy:terrainH(s[0],s[1])+3.2*s[2]});});
  const im=(geo,n,c)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:c||0xffffff}),Math.max(1,n));m.count=n;m.castShadow=true;m.frustumCulled=false;scene.add(m);return m;};
  const d=_d,col=_col,tr=im(TRUNK,spots.length,0x8a5a2b),fa=sway(im(ICO,round.length*3),.045,TX.leaf),pa=sway(im(CONE8,pine.length*3),.03,TX.leaf);if(TX.bark){tr.material.map=TX.bark;tr.material.color.multiplyScalar(1.7);}let ti=0;
  round.forEach((s,i)=>{const y=terrainH(s[0],s[1]),k=s[2],hue=rr(-.035,.03),L=rr(-.04,.04);
    d.rotation.set(0,0,0);d.position.set(s[0],y+1.2*k,s[1]);d.scale.set(.42*k,2.6*k,.42*k);d.updateMatrix();tr.setMatrixAt(ti++,d.matrix);
    [[0,3.1,0,1.95,1.6],[.8,3.95,-.35,1.25,1.1],[-.75,3.7,.4,1.15,1]].forEach((b,j)=>{d.position.set(s[0]+b[0]*k,y+b[1]*k,s[1]+b[2]*k);d.scale.set(b[3]*k,b[4]*k,b[3]*k);d.rotation.set(rr(0,3),rr(0,3),0);d.updateMatrix();fa.setMatrixAt(i*3+j,d.matrix);col.setHex(j?0x62c466:0x45a653).offsetHSL(hue,0,L);fa.setColorAt(i*3+j,col);});});
  pine.forEach((s,i)=>{const y=terrainH(s[0],s[1]),k=s[2],L=rr(-.04,.04);
    d.rotation.set(0,0,0);d.position.set(s[0],y+.9*k,s[1]);d.scale.set(.3*k,1.9*k,.3*k);d.updateMatrix();tr.setMatrixAt(ti++,d.matrix);
    [[1,1.6,2.3,0x2c8a55],[2.25,1.25,2,0x389d62],[3.4,.9,1.8,0x48b371]].forEach((b,j)=>{d.position.set(s[0],y+(b[0]+b[2]/2)*k,s[1]);d.scale.set(b[1]*k,b[2]*k,b[1]*k);d.rotation.set(0,rr(0,3),0);d.updateMatrix();pa.setMatrixAt(i*3+j,d.matrix);col.setHex(b[3]).offsetHSL(0,0,L);pa.setColorAt(i*3+j,col);});});
  tr.count=ti;
  const rocks=[];for(let i=0;i<40;i++){const x=sr(-58,58),z=sr(-58,58);if(Math.hypot(x,z)<60&&terrainH(x,z)>.8&&!(Math.abs(x)<14&&z>20&&z<42))rocks.push([x,z,sr(.3,.8)]);}
  const rk=im(DOD,rocks.length),bs=sway(im(ICO,rocks.length*2),.03,TX.leaf);if(TX.rock){rk.material.map=TX.rock;rk.material.color.multiplyScalar(1.8);}
  rocks.forEach((s,i)=>{d.rotation.set(i,i*2,0);d.position.set(s[0],terrainH(s[0],s[1])+s[2]*.3,s[1]);d.scale.set(s[2],s[2]*.7,s[2]);d.updateMatrix();rk.setMatrixAt(i,d.matrix);if(s[2]>.5&&!(s[0]>10&&s[0]<52&&s[1]>-2&&s[1]<38))circles.push({x:s[0],z:s[1],r:s[2]*.8,top:terrainH(s[0],s[1])+s[2]*.9});col.setHex(0xa9a297).offsetHSL(0,0,rr(-.06,.06));rk.setColorAt(i,col);
    const bx=s[1]*.9,bz=s[0]*.9,by=terrainH(bx,bz),v=by>.9&&slopeAt(bx,bz)<.6?1:0.0001;d.rotation.set(0,i,0);d.position.set(bx,by+.3,bz);d.scale.set(.85*v,.6*v,.85*v);d.updateMatrix();bs.setMatrixAt(i*2,d.matrix);col.setHex(0x4fae52).offsetHSL(0,0,rr(-.04,.04));bs.setColorAt(i*2,col);
    d.position.set(bx+.6,by+.22,bz+.3);d.scale.set(.55*v,.42*v,.55*v);d.updateMatrix();bs.setMatrixAt(i*2+1,d.matrix);col.setHex(0x66c468);bs.setColorAt(i*2+1,col);});
  // rumput bergoyang
  const NB=7,gp=new Float32Array(NB*18),gc=new Float32Array(NB*18),gn=new Float32Array(NB*18);
  for(let b=0;b<NB;b++){const a=b*.8976+.3,q=b%2?.12:.05,ox=Math.cos(a)*q,oz=Math.sin(a)*q,px=-Math.sin(a)*.035,pz=Math.cos(a)*.035,hh=.26+(b%3)*.08,o=b*18,tx=ox+Math.cos(a)*.09,tz=oz+Math.sin(a)*.09;
    gp.set([ox-px,0,oz-pz,ox+px,0,oz+pz,tx,hh,tz, ox+px,0,oz+pz,ox-px,0,oz-pz,tx,hh,tz],o);for(let k=0;k<2;k++){gc.set([.8,.8,.8,.8,.8,.8,1.16,1.16,1.16],o+k*9);gn.set([0,1,0,0,1,0,0,1,0],o+k*9);}}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(gp,3));gg.setAttribute('color',new THREE.BufferAttribute(gc,3));gg.setAttribute('normal',new THREE.BufferAttribute(gn,3));
  const gm=new THREE.MeshLambertMaterial({vertexColors:true});
  gm.onBeforeCompile=sh=>{sh.uniforms.uT=windU;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.35+instanceMatrix[3][2]*.27;transformed.x+=sin(uT*1.8+ph)*.24*position.y;transformed.z+=cos(uT*1.3+ph)*.15*position.y;\n#endif');};
  grassGeo=gg;grassMat=gm;
  const tufts=[],flowers=[];
  for(let i=0;i<9000&&tufts.length<(lite?2200:4200);i++){const a=rr(0,6.283),q=Math.sqrt(r2())*63,x=Math.cos(a)*q,z=Math.sin(a)*q,h=terrainH(x,z);
    if(h<1.1||slopeAt(x,z)>.45||Math.hypot(x-MT.x,z-MT.z)<10||pathW(x,z)>.25)continue;tufts.push([x,h,z]);if(flowers.length<170&&r2()<.09)flowers.push([x,h,z]);}
  const gi=new THREE.InstancedMesh(gg,gm,Math.max(1,tufts.length));gi.count=tufts.length;gi.frustumCulled=false;gi.receiveShadow=true;
  tufts.forEach((t,i)=>{const k=rr(.8,1.35);d.position.set(t[0],t[1]-.02,t[2]);d.rotation.set(0,rr(0,6.28),0);d.scale.set(k,k*rr(.8,1.3),k);d.updateMatrix();gi.setMatrixAt(i,d.matrix);groundCol(t[0],t[2],col);col.offsetHSL(0,.03,.0);gi.setColorAt(i,col);});scene.add(gi);
  const FC=[0xffffff,0xffb7d5,0xffe27a,0xcdb8ff,0xff8f8f],fl=im(ICO,flowers.length*3),fc=im(SPH,flowers.length*3,0xffc93c);fl.castShadow=fc.castShadow=false;
  flowers.forEach((t,i)=>{const c=FC[Math.floor(r2()*FC.length)];for(let j=0;j<3;j++){const x=t[0]+rr(-.45,.45),z=t[2]+rr(-.45,.45),y=terrainH(x,z)+rr(.2,.34);d.rotation.set(rr(-.3,.3),rr(0,3),0);d.position.set(x,y,z);d.scale.set(.1,.05,.1);d.updateMatrix();fl.setMatrixAt(i*3+j,d.matrix);col.setHex(c);fl.setColorAt(i*3+j,col);d.position.y+=.03;d.scale.set(.04,.04,.04);d.updateMatrix();fc.setMatrixAt(i*3+j,d.matrix);}});
})();
// --- gunung: tangga batu, jamur, puncak
const mtBase=terrainH(0,MT.z+28);
[-3.6,-1.2,1.2].forEach((x,i)=>addBox(x,MT.z+27.9,2.3,2.3,mtBase-2,mtBase+1.25*(i+1),0xa9a297));
for(let i=0;i<3;i++)addCoin([-3.6,-1.2,1.2][i],MT.z+27.9,mtBase+1.25*(i+1)+.9);
addSpring(7,MT.z+19.6,18.6);
const topY=terrainH(MT.x,MT.z);
const bigSpring=addSpring(0,MT.z+11.4,19,true);
addHeart(-9,MT.z+12);
for(let i=0;i<14;i++){const a=i*.449+.2,q=8.3+rr(-.3,.2),k=rr(.35,.7);const m=part(DOD,i%3?0xdfe6f2:0xb9c2d6,MT.x+Math.cos(a)*q,topY+k*.3,MT.z+Math.sin(a)*q,k,k*.8,k,scene);m.rotation.set(i,i*2,0);}
// --- menara lompat
const TW={x:-36,z:34},twBase=terrainH(-36,34);
for(let i=0;i<9;i++){const a=i*.82,x=TW.x+Math.cos(a)*5,z=TW.z+Math.sin(a)*5,top=twBase+1.2*(i+1);plat(x,z,2.7,2.7,top,i%2?0xd9a55c:0xe9bd74);if(i<8)addCoin(x,z,top+.9);}
part(CYL,0xa59d92,TW.x,twBase+5,TW.z,.9,12,.9,scene).receiveShadow=true;circles.push({x:TW.x,z:TW.z,r:.9,top:twBase+11});
for(let i=0;i<4;i++)part(CYL,0x8d867b,TW.x,twBase+1+i*3.2,TW.z,1.02,.3,1.02,scene);
part(CONE,0xe2574c,TW.x,twBase+11.9,TW.z,1.35,1.9,1.35,scene);part(SPH,shiny(0xffd84a),TW.x,twBase+13,TW.z,.22,.22,.22,scene);
addStar('tower',TW.x+Math.cos(8*.82)*5,twBase+1.2*9+1.3,TW.z+Math.sin(8*.82)*5);
// --- batu loncatan ke pulau kecil
(()=>{const ux=ISL.x/Math.hypot(ISL.x,ISL.z),uz=ISL.z/Math.hypot(ISL.x,ISL.z);
  for(let i=0;i<5;i++){const d=68.6+i*3.3,b=addBox(ux*d,uz*d,2,2,-3,.7,0xb9b2a6);if(i===2)b.mv={ax:'y',base:.7,range:.9,spd:1.6,t:0};addCoin(ux*d,uz*d,1.7+(i===2?.6:0));}
})();
addStar('islet',ISL.x,terrainH(ISL.x,ISL.z)+1.4,ISL.z);
(()=>{const x=ISL.x+2,z=ISL.z-1,y=terrainH(x,z),t=part(CYL,0xa8743c,x,y+1.5,z,.16,3.2,.16,scene);t.rotation.z=-.12;
  for(let i=0;i<6;i++){const a=i*1.047,l=part(SPH,i%2?0x3fae5a:0x56c46c,x+.2+Math.cos(a)*.95,y+3,z+Math.sin(a)*.95,1.05,.12,.34,scene);l.rotation.y=-a;l.rotation.z=-.35;l.rotation.order='YZX';}
  part(SPH,0x7a4a2a,x+.2,y+2.95,z+.15,.17,.17,.17,scene);})();
// --- gua kristal
const CV={x:-46,z:-27},cvY=terrainH(-46,-27),crys=[],shells=[];
const OCT=new THREE.OctahedronGeometry(1,0),crysMat=shiny(0x66e0ff,0x1a7a9a);
(()=>{const a0=Math.atan2(27-CV.z,-CV.x);
  for(let k=0;k<11;k++){const a=k*.5712;let da=a-a0;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;if(Math.abs(da)<.62)continue;
    const x=CV.x+Math.cos(a)*6.4,z=CV.z+Math.sin(a)*6.4,y=terrainH(x,z),m=part(DOD,k%2?0x6f6a7c:0x7d7889,x,y+2.2,z,2.5,3.6,2.5,scene);m.rotation.set(k,k*1.7,0);m.receiveShadow=true;circles.push({x,z,r:2.1,top:y+9});}
  for(let k=0;k<6;k++){const a=k*1.2566,q=k===5?0:4.2,m=part(DOD,0x625d70,CV.x+Math.cos(a)*q,cvY+6.6+(k===5?.6:0),CV.z+Math.sin(a)*q,4.7,1.5,4.7,scene);m.rotation.y=k;}
  const l=new THREE.PointLight(0x66e0ff,1.3,16,1.5);l.position.set(CV.x,cvY+2.6,CV.z);scene.add(l);
  for(let i=0;i<5;i++){const a=i*1.2566+.4,x=CV.x+Math.cos(a)*3.1,z=CV.z+Math.sin(a)*3.1,g=new THREE.Group();part(OCT,crysMat,0,.6,0,.26,.55,.26,g);part(OCT,crysMat,.22,.38,.1,.14,.3,.14,g);glow(0x7fe8ff,2.2,g,.6,.7);g.position.set(x,terrainH(x,z),z);scene.add(g);const got=save.crys.indexOf(i)>=0;g.visible=!got;crys.push({i,g,x,z,got});}
  for(let i=0;i<8;i++){const a=a0+1+i*.55,x=CV.x+Math.cos(a)*4.6,z=CV.z+Math.sin(a)*4.6,m=part(OCT,basic(i%2?0x9af0ff:0xc9a8ff),x,terrainH(x,z)+.5,z,.3,rr(.8,1.6),.3,scene);m.rotation.z=rr(-.3,.3);}
})();
// --- pantai rahasia di utara
function shoreR(a,h0){let r=58;while(r<76&&terrainH(Math.cos(a)*r,Math.sin(a)*r)>h0)r+=.25;return r;}
function palm(x,z){const y=terrainH(x,z);palmAt(x,y,z,1);circles.push({x,z,r:.25,top:y+4});}
function palmAt(x,y,z,sc,simple){const g=new THREE.Group(),yaw=(Math.abs(x*7.3+z*3.1))%6.283,nT=simple?3:5,sl=3.6/nT;g.position.set(x,y,z);g.rotation.y=yaw;g.scale.setScalar(sc||1);let px=0,py=-.1;
  for(let i=0;i<nT;i++){const ln=.04+i*(.2/(nT-1)),r=.21-i*(.072/(nT-1)),sg=part(TRUNK,i%2?0x9a6836:0xb07c44,px+Math.sin(ln)*sl/2,py+Math.cos(ln)*sl/2,0,r,sl+.04,r,g);sg.rotation.z=-ln;px+=Math.sin(ln)*sl;py+=Math.cos(ln)*sl;}
  // versi ringan: daun satu potong dan hanya batang yang berbayang, untuk pulau yang ramai
  if(simple){for(let i=0;i<7;i++){const c=i%2?0x3fae5a:0x56c46c,a=i*.898+.3,dn=i%2?.2:.42,l=part(SPH,c,px+Math.cos(a)*1.05,py+.05-dn*.55,Math.sin(a)*1.05,1.2,.06,.3,g);l.rotation.order='YZX';l.rotation.y=-a;l.rotation.z=-dn;l.castShadow=i%2===0;}
    part(SPH,0x7a4a2a,px,py-.14,0,.24,.18,.24,g).castShadow=false;scene.add(g);return g;}
  for(let i=0;i<8;i++){const q=new THREE.Group();q.position.set(px,py+.05,0);q.rotation.y=i*.785+.3;g.add(q);const c=i%2?0x3fae5a:0x56c46c,up=i%2?.32:.12;
    const a1=part(SPH,c,.62,up*.6,0,.72,.06,.26,q);a1.rotation.z=up;a1.castShadow=false;const a2=part(SPH,c,1.55,up*.6-.32,0,.62,.05,.21,q);a2.rotation.z=-.62;}
  for(let i=0;i<3;i++)part(SPH,0x7a4a2a,px+Math.cos(i*2.1)*.16,py-.12,Math.sin(i*2.1)*.16,.15,.17,.15,g).castShadow=false;
  scene.add(g);return g;}
const shellMat=shiny(0xffd9e6,0x6a2a44);
(()=>{for(let i=0;i<6;i++){const a=-1.5708+(i-2.5)*.17,r=shoreR(a,.8),x=Math.cos(a)*r,z=Math.sin(a)*r,g=new THREE.Group();
    part(SPH,shellMat,0,.12,0,.27,.13,.23,g);for(let k=-1;k<=1;k++)part(SPH,0xff9fc0,k*.1,.15,0,.035,.12,.2,g);glow(0xffc2d8,1.7,g,.2,.55);
    g.position.set(x,terrainH(x,z),z);g.rotation.y=i;scene.add(g);const got=save.shells.indexOf(i)>=0;g.visible=!got;shells.push({i,g,x,z,got});}
  [-.5,-.2,.24,.52].forEach(o=>{const a=-1.5708+o,r=shoreR(a,1.2)-.4;palm(Math.cos(a)*r,Math.sin(a)*r);});
  const a=-1.5708-.09,r=shoreR(a,.3),g=new THREE.Group();part(BOX,0xb9773a,0,.28,0,1.2,.5,3,g);part(BOX,0x8a5a2b,0,.56,0,1.4,.1,3.2,g);part(BOX,0xe9c98f,0,.5,.3,1.1,.08,.4,g);const pd=part(CYL,0xe9c98f,.5,.75,-.4,.04,2,.04,g);pd.rotation.x=1.2;
  g.position.set(Math.cos(a)*r,terrainH(Math.cos(a)*r,Math.sin(a)*r)+.02,Math.sin(a)*r);g.rotation.set(0,.6,.1);scene.add(g);
})();
// --- lapak kostum
(()=>{const x=3.5,z=41.2,y=terrainH(x,z),g=new THREE.Group();part(BOX,0xb9773a,0,.55,0,3,1.1,1.1,g).receiveShadow=true;part(BOX,0xe9c98f,0,1.14,0,3.2,.1,1.3,g);
  for(const s of[-1,1]){part(CYL,0x8a5a2b,s*1.45,1.6,-.5,.07,3.2,.07,g);part(CYL,0x8a5a2b,s*1.45,1.45,.5,.07,2.9,.07,g);}
  for(let i=0;i<5;i++){const m=part(BOX,i%2?0xffffff:0xff7a9c,-1.28+i*.64,3.08,0,.64,.08,1.7,g);m.rotation.x=.2;}
  part(CYL,0xe8c877,-.9,1.24,0,.3,.04,.3,g);part(SPH,0xe8c877,-.9,1.3,0,.17,.13,.17,g);part(CYL,shiny(0xffd84a),0,1.28,0,.16,.16,.16,g);const tq=part(TOR,0x8a6be0,.9,1.26,0,.17,.17,.3,g);tq.rotation.x=Math.PI/2;
  g.position.set(x,y,z);g.rotation.y=Math.PI;scene.add(g);boxes.push({x0:x-1.5,x1:x+1.5,z0:z-.55,z1:z+.55,y0:y,y1:y+1.15,dx:0,dy:0,dz:0,mv:null});})();
// --- pulau senja
const leaves=[],rings2=[],LH={x:-14,z:S2.z+19};let lhGlow=null;
(()=>{
  const g=new THREE.PlaneGeometry(104,104,96,96);g.rotateX(-Math.PI/2);g.translate(S2.x,0,S2.z);
  const pos=g.attributes.position,col=new Float32Array(pos.count*3),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){const h=groundCol(pos.getX(i),pos.getZ(i),c);pos.setY(i,h);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,groundMat());m.receiveShadow=true;scene.add(m);
  const sp=[];for(let i=0;i<140&&sp.length<34;i++){const a=rr(0,6.283),q=rr(13,31),x=S2.x+Math.cos(a)*q,z=S2.z+Math.sin(a)*q;if(Math.abs(x)<6&&z<S2.z-12)continue;if(Math.hypot(x-LH.x,z-LH.z)<9)continue;if(x>4&&z>S2.z-4&&z<S2.z+24&&Math.abs((z-S2.z)-(x*.49))<6)continue;if(sp.some(s=>Math.hypot(x-s[0],z-s[1])<5))continue;sp.push([x,z,rr(.85,1.3)]);}
  const d=_d,cl=_col,tr=imesh(TRUNK,sp.length,0x7a4a2a),fa=sway(imesh(ICO,sp.length*3),.045,TX.leaf),AC_=[0xe2574c,0xf08a3c,0xf2c14e,0xd9485a];
  sp.forEach((s,i)=>{const y=terrainH(s[0],s[1]),k=s[2],c0=AC_[i%4];d.rotation.set(0,0,0);d.position.set(s[0],y+1.2*k,s[1]);d.scale.set(.42*k,2.6*k,.42*k);d.updateMatrix();tr.setMatrixAt(i,d.matrix);
    [[0,3.1,0,1.95,1.6],[.8,3.95,-.35,1.25,1.1],[-.75,3.7,.4,1.15,1]].forEach((b,j)=>{d.position.set(s[0]+b[0]*k,y+b[1]*k,s[1]+b[2]*k);d.scale.set(b[3]*k,b[4]*k,b[3]*k);d.rotation.set(rr(0,3),rr(0,3),0);d.updateMatrix();fa.setMatrixAt(i*3+j,d.matrix);cl.setHex(c0).offsetHSL(rr(-.02,.02),0,j?.06:rr(-.04,.02));fa.setColorAt(i*3+j,cl);});
    circles.push({x:s[0],z:s[1],r:.4*k,top:y+6,f:1.8*k,fy:y+3.2*k});});
  const tf=[];for(let i=0;i<4000&&tf.length<(lite?600:1100);i++){const a=rr(0,6.283),q=Math.sqrt(r2())*34,x=S2.x+Math.cos(a)*q,z=S2.z+Math.sin(a)*q,h=terrainH(x,z);if(h<1.1||slopeAt(x,z)>.45)continue;tf.push([x,h,z]);}
  const gi=new THREE.InstancedMesh(grassGeo,grassMat,Math.max(1,tf.length));gi.count=tf.length;gi.frustumCulled=false;gi.receiveShadow=true;
  tf.forEach((p,i)=>{const k=rr(.8,1.35);d.position.set(p[0],p[1]-.02,p[2]);d.rotation.set(0,rr(0,6.28),0);d.scale.set(k,k*rr(.8,1.3),k);d.updateMatrix();gi.setMatrixAt(i,d.matrix);groundCol(p[0],p[2],cl);gi.setColorAt(i,cl);});scene.add(gi);
  // dermaga dua pulau
  for(const q of[[-4,67.2],[-3,S2.z-38.6]]){addBox(q[0],q[1],2.2,6.4,-2,1,0xb9773a,0xd9a55c);const b=new THREE.Group();part(BOX,0x4a9be0,0,.3,0,1.3,.55,3.2,b);part(BOX,0xffffff,0,.62,0,1.5,.1,3.4,b);part(CYL,0x8a5a2b,0,1.6,.2,.05,2.2,.05,b);const sl=part(CONE,0xfff1d6,.02,1.75,-.25,.9,1.7,.06,b);sl.rotation.y=.2;b.position.set(q[0]+2.1,-.1,q[1]+(q[1]<100?1.5:-1.5));b.rotation.y=.15;scene.add(b);}
  // bukit, pegas, cincin meluncur
  addSpring(S2.x,S2.z-12.4,16);addSpring(S2.x,S2.z,27,true);
  const dx=.9,dz=.436;[[8,18.4],[15,15.7],[22,13],[29,10.3],[36,7.6]].forEach(q=>{const x=S2.x+dx*q[0],z=S2.z+dz*q[0],m=new THREE.Mesh(new THREE.TorusGeometry(2.7,.2,10,36),basic(0xffffff,{transparent:true,opacity:.4}));m.position.set(x,q[1],z);m.rotation.y=Math.atan2(dx,dz);scene.add(m);rings2.push({m,x,y:q[1],z});});
  // mercusuar
  const ly=terrainH(LH.x,LH.z);for(let i=0;i<5;i++)part(CYL,i%2?0xe2574c:0xffffff,LH.x,ly+1.6+i*3.2,LH.z,2.1-i*.12,3.2,2.1-i*.12,scene).receiveShadow=true;
  part(CYL,0x3d2b55,LH.x,ly+16.2,LH.z,2.3,.3,2.3,scene);part(CYL,basic(0xfff3a0),LH.x,ly+17.1,LH.z,1.1,1.5,1.1,scene);part(CONE,0xe2574c,LH.x,ly+18.6,LH.z,1.7,1.6,1.7,scene);lhGlow=glow(0xfff3a0,9,scene,0,.7);if(lhGlow)lhGlow.position.set(LH.x,ly+17.1,LH.z);
  circles.push({x:LH.x,z:LH.z,r:2.15,top:ly+16});
  for(let i=0;i<12;i++){const a=i*.62+1,x=LH.x+Math.cos(a)*4.6,z=LH.z+Math.sin(a)*4.6,top=ly+1.2*(i+1),b=plat(x,z,2.5,2.5,top,i%2?0xd9a55c:0xe9bd74);if(i===4||i===8)b.mv={ax:'y',base:top,range:1.1,spd:1.5,t:i};if(i<11)addCoin(x,z,top+.9+(b.mv?.6:0));}
  addStar('light',LH.x+Math.cos(11*.62+1)*4.6,ly+1.2*12+1.4,LH.z+Math.sin(11*.62+1)*4.6);
  // daun emas
  const leafMat=shiny(0xffc21a,0x8a5200);
  [[14,-22],[-18,-14],[-26,6],[22,-6],[6,30],[26,20],[-5,3],[-8,-27]].forEach((q,i)=>{const x=S2.x+q[0],z=S2.z+q[1],g2=new THREE.Group();const l=part(SPH,leafMat,0,0,0,.3,.05,.18,g2);l.rotation.z=.5;part(CYL,0x8a5a2b,-.28,-.14,0,.02,.16,.02,g2);glow(0xffd66b,1.8,g2,0,.6);g2.position.set(x,terrainH(x,z)+.9,z);scene.add(g2);const got=save.leaves.indexOf(i)>=0;g2.visible=!got;leaves.push({i,g:g2,x,z,y:terrainH(x,z)+.9,got});});
  for(let i=0;i<10;i++){const a=i*.628;addCoin(S2.x+Math.cos(a)*14.5,S2.z+Math.sin(a)*14.5);}
  for(let i=0;i<5;i++){const a=i*1.2566;addCoin(S2.x+Math.cos(a)*5,S2.z+Math.sin(a)*5);}
  for(let i=0;i<6;i++)addCoin(S2.x-1,S2.z-30+i*2.6);
  addHeart(S2.x+20,S2.z+20);
})();
// --- koin
for(let i=0;i<10;i++){const a=i*.628;addCoin(Math.cos(a)*6,27+Math.sin(a)*6);}
for(let i=0;i<7;i++)addCoin(0,16-i*3.2);
for(let i=0;i<8;i++)addCoin(-13-i*3.5,22-i*1.5);
for(let i=0;i<8;i++)addCoin(15+i*3.2,22-i*1.6);
for(let i=0;i<6;i++){const a=i*1.047;addCoin(MT.x+Math.cos(a)*21.5,MT.z+Math.sin(a)*21.5);}
for(let i=0;i<5;i++){const a=i*1.256;addCoin(MT.x+Math.cos(a)*13,MT.z+Math.sin(a)*13);}
for(let i=0;i<6;i++)addCoin(30+i*4,44-i*1.2);
const coinIM=new THREE.InstancedMesh((()=>{const P2=(x,y)=>new THREE.Vector2(x,y),g=new THREE.LatheGeometry([P2(0,.04),P2(.25,.04),P2(.28,.075),P2(.36,.075),P2(.385,.045),P2(.385,-.045),P2(.36,-.075),P2(.28,-.075),P2(.25,-.04),P2(0,-.04)],26);g.rotateX(Math.PI/2);g.computeVertexNormals();return g;})(),new THREE.MeshPhongMaterial({color:0xffc21a,emissive:0x6b4200,specular:0xfff6c8,shininess:90}),coins.length);coinIM.frustumCulled=false;coinIM.castShadow=true;scene.add(coinIM);
function coinSet(i,y,rot,hide){const c=coins[i];_d.position.set(c.x,y,c.z);_d.rotation.set(0,rot,0);_d.scale.setScalar(hide?.0001:1);_d.updateMatrix();coinIM.setMatrixAt(i,_d.matrix);}
coins.forEach((c,i)=>{c.got=save.cg.ids.indexOf(i)>=0;coinSet(i,c.y,c.x,c.got);});
addHeart(-48,10);addHeart(46,-8);
// --- jamur biru (misi)
const mushCap=shiny(0x4d8dff,0x123a8a);
MUSH.forEach((p,i)=>{const g=new THREE.Group();part(CYL,0xeaf6ff,0,.25,0,.14,.5,.14,g);part(SPH,mushCap,0,.52,0,.44,.28,.44,g);for(let k=0;k<4;k++)part(SPH,0xd6ebff,Math.cos(k*1.57+.4)*.24,.68,Math.sin(k*1.57+.4)*.24,.08,.05,.08,g);part(SPH,0xd6ebff,0,.79,0,.09,.04,.09,g);glow(0x7fb8ff,2.4,g,.5,.65);g.position.set(p[0],terrainH(p[0],p[1]),p[1]);scene.add(g);const got=save.mush.indexOf(i)>=0;g.visible=!got;mush.push({i,g,x:p[0],z:p[1],got});});
// --- cincin balapan
const RING=[[20,11],[30,5],[40,9],[45,20],[37,30],[26,33],[17,27],[13,19]];
const ringMatA=basic(0xffd84a),ringMatB=basic(0xffffff,{transparent:true,opacity:.4});
RING.forEach((p,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1.7,.17,10,32),ringMatB);m.position.set(p[0],terrainH(p[0],p[1])+1.7,p[1]);const q=RING[(i+1)%RING.length];m.rotation.y=Math.atan2(q[0]-p[0],q[1]-p[1]);m.visible=false;scene.add(m);rings.push({m,x:p[0],z:p[1]});});

// ================= tokoh
const eyeHi=basic(0xffffff);
const scarfMat=new THREE.MeshLambertMaterial({color:0x2ec4b6});
function makePopo(){
  const g=new THREE.Group(),O=0xe5632a,O2=0xb5421a,D=0x3f2015,Wc=0xfff4e2,B=0x21110a,T=scarfMat;
  const body=new THREE.Group();g.add(body);
  op(SPH,O,0,.57,0,.37,.4,.33,body);part(SPH,D,0,.5,.1,.29,.31,.26,body);
  const sc=part(TOR,T,0,.84,.02,.25,.25,.34,body);sc.rotation.x=Math.PI/2;part(SPH,T,.2,.8,.25,.09,.08,.07,body);const st=part(BOX,T,.26,.63,.27,.12,.3,.05,body);st.rotation.z=.25;
  const head=new THREE.Group();head.position.set(0,1.07,.03);body.add(head);
  op(SPH,O,0,0,0,.48,.42,.43,head);
  const eyes=[],ears=[];
  for(const s of[-1,1]){
    const e=new THREE.Group();e.position.set(s*.32,.33,-.02);e.rotation.z=-s*.35;op(SPH,O,0,0,0,.17,.18,.09,e);part(SPH,Wc,0,0,.035,.14,.15,.07,e);part(SPH,D,0,-.01,.07,.085,.095,.045,e);head.add(e);ears.push(e);
    part(SPH,Wc,s*.27,-.1,.22,.21,.17,.17,head);part(SPH,Wc,s*.42,-.12,.08,.12,.1,.1,head);
    const ey=part(SPH,B,s*.17,.07,.37,.078,.095,.05,head);part(SPH,eyeHi,.25*s+.1,.3,.6,.3,.3,.3,ey);eyes.push(ey);
    part(SPH,Wc,s*.17,.22,.34,.065,.045,.04,head);part(SPH,0xff9f8a,s*.31,-.05,.3,.06,.04,.03,head);
  }
  part(SPH,Wc,0,-.1,.33,.19,.14,.15,head);part(SPH,B,0,-.045,.47,.06,.045,.04,head);part(BOX,B,0,-.13,.465,.015,.07,.02,head);
  const arms=[],legs=[];
  for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.37,.8,.02);op(SPH,D,0,-.18,0,.105,.22,.105,a);body.add(a);arms.push(a);
    const l=new THREE.Group();l.position.set(s*.17,.36,0);op(SPH,D,0,-.18,.02,.135,.2,.15,l);part(SPH,D,0,-.31,.09,.13,.08,.19,l);g.add(l);legs.push(l);}
  const tail=new THREE.Group();tail.position.set(0,.42,-.28);body.add(tail);
  const segs=[];let p=tail;
  for(let i=0;i<6;i++){const sg=new THREE.Group();sg.position.set(0,0,i?-.15:0);p.add(sg);op(SPH,i===5?D:(i%2?O2:O),0,0,-.08,.19-i*.012,.19-i*.012,.17,sg);segs.push(sg);p=sg;}
  const sw=new THREE.Mesh(new THREE.RingGeometry(.85,1.35,28),basic(0xfff0a8,{transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));sw.rotation.x=-Math.PI/2;sw.position.y=.45;g.add(sw);
  const hats={topi:new THREE.Group(),mahkota:new THREE.Group(),kacamata:new THREE.Group()},gold=shiny(0xffd84a,0x6b4200);
  part(CYL,0xe8c877,0,.37,0,.52,.04,.52,hats.topi);part(SPH,0xe8c877,0,.43,0,.31,.2,.31,hats.topi);part(CYL,0xd9534f,0,.41,0,.315,.07,.315,hats.topi);
  part(CYL,gold,0,.44,0,.25,.12,.25,hats.mahkota);for(let i=0;i<5;i++){const a=i*1.2566;part(CONE,gold,Math.cos(a)*.21,.56,Math.sin(a)*.21,.06,.16,.06,hats.mahkota);}part(SPH,shiny(0xff4f6d,0x7a1024),0,.45,.25,.05,.05,.03,hats.mahkota);
  for(const s of[-1,1]){part(SPH,shiny(0x1a1030),s*.17,.07,.4,.11,.1,.04,hats.kacamata);}part(BOX,0x1a1030,0,.09,.41,.14,.03,.03,hats.kacamata);
  for(const k in hats){head.add(hats[k]);hats[k].visible=false;}
  const cape=part(SPH,shiny(0x66e0ff,0x1a6a8a),0,.52,-.3,.38,.44,.07,body);cape.rotation.x=.25;cape.visible=false;
  // ransel kecil dan lentera bintang di punggung, bulu pipi, sarung tangan gelap
  part(SPH,0x9a6234,0,.6,-.31,.25,.27,.15,body);part(SPH,0xc98f4e,0,.71,-.38,.2,.11,.09,body);part(SPH,0xffd84a,0,.66,-.46,.035,.035,.03,body);for(const s of[-1,1]){const st2=part(BOX,0x6b4423,s*.2,.68,-.12,.05,.34,.3,body);st2.rotation.z=s*.12;}
  const lan=new THREE.Group();lan.position.set(.24,.74,-.36);body.add(lan);part(CYL,0x6b4423,0,-.1,0,.012,.2,.012,lan);const lg=new THREE.Group();lg.position.y=-.27;lan.add(lg);part(CYL,0x6b4423,0,.085,0,.06,.025,.06,lg);part(CYL,0x6b4423,0,-.085,0,.06,.025,.06,lg);
  part(SPH,new THREE.MeshLambertMaterial({color:0xfff2b0,emissive:0xffc93c,emissiveIntensity:1}),0,0,0,.075,.085,.075,lg);const ls=part(starGeo,new THREE.MeshLambertMaterial({color:0xffe27a,emissive:0xffb000,emissiveIntensity:.9}),0,0,-.09,.05,.05,.05,lg);
  for(const s of[-1,1]){for(let i=0;i<2;i++){const tf=part(CONE,Wc,s*(.47+i*.02),-.1-i*.1,.1,.07,.17,.06,head);tf.rotation.z=-s*(1.25+i*.35);}part(SPH,B,0,-.37,.02,.1,.07,.11,arms[s<0?0:1]);}
  // sambungan bahu dan pinggul, jari tangan dengan bantalan, jari kaki, senyum, dan kumis halus
  for(const s of[-1,1]){part(SPH,D,s*.33,.83,.02,.125,.13,.125,body);part(SPH,D,s*.17,.4,0,.15,.13,.15,body);
    const a=arms[s<0?0:1];for(let k=-1;k<=1;k++)part(SPH,B,k*.05,-.44,.04+(k?0:.02),.04,.045,.045,a);part(SPH,0xff9f8a,0,-.4,.085,.045,.04,.02,a).castShadow=false;
    const l=legs[s<0?0:1];for(let k=-1;k<=1;k++)part(SPH,D,k*.075,-.325,.26-(k?.02:0),.05,.055,.06,l);
    const sm=part(BOX,B,s*.04,-.168,.462,.075,.014,.02,head);sm.rotation.z=s*.5;sm.castShadow=false;
    for(let i=0;i<2;i++){const w=part(BOX,Wc,s*.36,-.06-i*.05,.3,.2,.008,.008,head);w.rotation.z=s*(.08-i*.2);w.rotation.y=-s*.35;w.castShadow=false;}}
  return{g,body,head,arms,legs,tail,segs,eyes,ears,sw,hats,cape,lan};
}
const popo=makePopo();scene.add(popo.g);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.5,20),basic(0x10203a,{transparent:true,opacity:.2,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
const markMat=basic(0xffc93c);
function eyePair(g,x,y,z,r){for(const s of[-1,1]){const e=part(SPH,0x21110a,s*x,y,z,r,r*1.2,r*.6,g);part(SPH,eyeHi,.25*s+.1,.3,.6,.32,.32,.32,e);e.userData.sy=r*1.2;(g.userData.eyes||(g.userData.eyes=[])).push(e);}}
function makeNPC(kind){
  const g=new THREE.Group();
  if(kind==='turtle'){const S=0xcfe6a0;
    op(SPH,0x3f8f5a,0,.56,-.05,.62,.48,.62,g);part(SPH,0x2f7448,0,.36,-.05,.67,.2,.67,g);part(SPH,0x6cc27a,0,.86,-.05,.3,.2,.3,g);for(let i=0;i<5;i++){const a=i*1.256;part(SPH,0x6cc27a,Math.cos(a)*.38,.74,-.05+Math.sin(a)*.38,.18,.13,.18,g);}
    part(SPH,0xf0e6b0,0,.42,.32,.36,.3,.25,g);op(SPH,S,0,.94,.5,.3,.29,.29,g);eyePair(g,.12,.99,.76,.045);
    for(const s of[-1,1]){const b=part(SPH,0xffffff,s*.13,1.09,.73,.1,.035,.04,g);b.rotation.z=s*.3;part(SPH,0xffffff,s*.1,.85,.77,.12,.06,.05,g);op(SPH,S,s*.5,.16,.3,.17,.16,.2,g);op(SPH,S,s*.5,.16,-.36,.17,.16,.2,g);}
    part(CYL,0xe8c877,0,1.2,.5,.44,.04,.44,g);part(SPH,0xe8c877,0,1.24,.5,.25,.17,.25,g);part(CYL,0xd9534f,0,1.23,.5,.255,.06,.255,g);
    part(CYL,0x8a5a2b,.74,.5,.36,.035,1,.035,g);part(SPH,0x8a5a2b,.74,1.02,.36,.07,.07,.07,g);}
  else if(kind==='duck'){const Y=0xffd84a,Or=0xff8a3a;
    op(SPH,Y,0,.55,0,.43,.45,.48,g);part(SPH,0xfff0a8,0,.48,.2,.3,.3,.3,g);op(SPH,Y,0,1.15,.1,.31,.3,.3,g);
    part(SPH,Or,0,1.1,.4,.17,.05,.2,g);part(SPH,0xe86f1f,0,1.06,.38,.14,.04,.16,g);eyePair(g,.13,1.22,.35,.045);
    for(const s of[-1,1]){part(SPH,0xff9f8a,s*.22,1.1,.3,.055,.04,.03,g);op(SPH,0xf2c230,s*.43,.6,-.02,.1,.26,.3,g);part(SPH,Or,s*.16,.06,.1,.14,.06,.21,g);}
    op(SPH,Y,0,.72,-.45,.14,.14,.2,g);
    part(SPH,0xff8fb1,0,1.33,.02,.32,.2,.3,g);part(CYL,0xffffff,0,1.27,.04,.33,.05,.33,g);
    for(const s of[-1,1])part(SPH,0xff5d7a,s*.1,.92,.33,.1,.07,.05,g);part(SPH,0xd9485a,0,.92,.35,.05,.05,.05,g);}
  else if(kind==='rabbit'){const W=0xffffff,Pk=0xffb3c7,Bl=0x3aa8ff;
    op(SPH,W,0,.5,0,.36,.42,.34,g);op(SPH,W,0,1.05,.04,.32,.3,.3,g);
    for(const s of[-1,1]){const e=op(SPH,W,s*.14,1.58,0,.085,.34,.06,g);e.rotation.z=-s*.14;const ei=part(SPH,Pk,s*.14,1.58,.035,.045,.26,.03,g);ei.rotation.z=-s*.14;part(SPH,0xff9f8a,s*.2,.98,.27,.055,.04,.03,g);op(SPH,W,s*.17,.1,.1,.13,.1,.22,g);part(SPH,Bl,s*.17,.08,.1,.135,.07,.225,g);op(SPH,W,s*.36,.62,.05,.09,.2,.1,g);}
    eyePair(g,.12,1.1,.29,.048);part(SPH,Pk,0,1.02,.33,.045,.035,.03,g);part(SPH,W,0,.45,-.34,.14,.14,.14,g);
    const hb=part(TOR,Bl,0,1.22,.03,.29,.29,.3,g);hb.rotation.x=Math.PI/2-.25;const nk=part(TOR,Bl,0,.82,.01,.22,.22,.3,g);nk.rotation.x=Math.PI/2;part(SPH,shiny(0xffd84a),0,.76,.3,.07,.07,.04,g);}
  else if(kind==='gull'){const Wt=0xffffff,Or=0xffa23a;op(SPH,Wt,0,.55,0,.42,.45,.48,g);op(SPH,Wt,0,1.15,.1,.3,.3,.3,g);part(SPH,Or,0,1.08,.44,.13,.06,.26,g);eyePair(g,.13,1.22,.35,.045);
    for(const s of[-1,1]){op(SPH,0xaab4c4,s*.43,.6,-.04,.1,.26,.32,g);part(SPH,Or,s*.16,.06,.1,.14,.06,.21,g);}part(CYL,0x2a4a8a,0,1.42,.08,.26,.14,.26,g);part(CYL,0x2a4a8a,0,1.36,.2,.3,.03,.3,g);part(SPH,shiny(0xffd84a),0,1.42,.33,.05,.05,.03,g);}
  else if(kind==='hedge'){const Hb=0xd9b48a,Sp=0x7a5a3c;op(SPH,Sp,0,.55,-.08,.5,.5,.46,g);for(let i=0;i<12;i++){const a=i*.9,c=part(CONE,0x5d4030,Math.cos(a)*.3,.78+(i%3)*.12,-.2+Math.sin(a)*.25,.07,.3,.07,g);c.rotation.x=-.7;c.rotation.z=-Math.cos(a)*.5;}
    op(SPH,Hb,0,.62,.25,.34,.36,.3,g);part(SPH,0x21110a,0,.6,.56,.06,.05,.04,g);eyePair(g,.13,.74,.5,.04);for(const s of[-1,1]){part(SPH,0xff9f8a,s*.2,.6,.46,.055,.04,.03,g);part(SPH,Hb,s*.2,.08,.15,.12,.07,.17,g);part(SPH,Hb,s*.36,.5,.25,.08,.12,.08,g);}part(SPH,0xff7a9c,0,1.0,.2,.2,.07,.2,g);}
  else if(kind==='mole'){const M=0x7a6a78,Pk=0xf3d6c8;
    op(SPH,M,0,.55,0,.46,.52,.42,g);part(SPH,0xf3e3d3,0,.45,.22,.3,.34,.24,g);op(SPH,M,0,1.08,.06,.34,.3,.32,g);part(SPH,Pk,0,1.02,.3,.2,.15,.16,g);part(SPH,0xff8fa3,0,1.05,.46,.07,.055,.05,g);eyePair(g,.14,1.16,.32,.035);
    for(const s of[-1,1]){op(SPH,Pk,s*.44,.6,.12,.11,.16,.13,g);part(SPH,Pk,s*.17,.06,.1,.14,.07,.2,g);part(TOR,0x2a1b4a,s*.14,1.16,.35,.08,.08,.1,g);}
    part(BOX,0xff7a9c,0,.5,.4,.42,.46,.06,g);part(SPH,0x8a6be0,0,1.4,.02,.22,.1,.22,g);part(SPH,0xffd84a,0,1.48,.02,.06,.06,.06,g);}
  else if(kind==='frog'){const F=0x5cc46a;
    op(SPH,F,0,.48,0,.46,.42,.42,g);part(SPH,0xe8f5b8,0,.4,.2,.32,.3,.26,g);op(SPH,F,0,.98,.06,.38,.27,.33,g);part(BOX,0x2f7a3c,0,.9,.38,.3,.025,.03,g);
    for(const s of[-1,1]){op(SPH,F,s*.2,1.24,.08,.13,.13,.13,g);part(SPH,0xffffff,s*.2,1.25,.17,.09,.09,.06,g);const e=part(SPH,0x21110a,s*.2,1.25,.22,.05,.06,.03,g);part(SPH,eyeHi,.3*s,.3,.6,.3,.3,.3,e);part(SPH,0xff9f8a,s*.3,.95,.3,.06,.04,.03,g);op(SPH,F,s*.42,.2,.18,.2,.12,.26,g);op(SPH,F,s*.44,.6,.1,.09,.2,.1,g);}
    const rd=part(CYL,0x8a5a2b,.62,1,.2,.025,1.9,.025,g);rd.rotation.z=-.4;}
  else{const Br=0x8a6a4a,Cr=0xe6d2ae;
    op(SPH,Br,0,.62,0,.46,.6,.43,g);part(SPH,Cr,0,.5,.2,.31,.37,.27,g);for(let i=0;i<5;i++)part(SPH,0xb89a72,(i%3-1)*.14,.36+Math.floor(i/3)*.17+(i%2)*.04,.44,.05,.03,.03,g);
    for(const s of[-1,1]){part(SPH,0xffffff,s*.17,.97,.33,.16,.16,.07,g);part(SPH,0xffb347,s*.17,.97,.375,.1,.1,.04,g);const e=part(SPH,0x21110a,s*.17,.97,.4,.065,.065,.03,g);part(SPH,eyeHi,.3*s,.3,.6,.3,.3,.3,e);
      const t=part(CONE,0x6e5238,s*.27,1.26,0,.1,.26,.08,g);t.rotation.z=-s*.3;op(SPH,0x6e5238,s*.45,.6,0,.1,.38,.27,g);part(SPH,0xffb347,s*.15,.05,.12,.1,.05,.15,g);}
    const b=part(CONE,0xffb347,0,.86,.43,.06,.14,.06,g);b.rotation.x=Math.PI/2;
    part(CYL,0x2a1b4a,0,1.25,0,.22,.12,.22,g);part(BOX,0x2a1b4a,0,1.33,0,.64,.05,.64,g);part(SPH,shiny(0xffd84a),.3,1.2,.3,.05,.05,.05,g);part(BOX,0xffd84a,.3,1.28,.3,.025,.14,.025,g);}
  const mark=new THREE.Group();mark.position.y=2.25;op(CYL,markMat,0,.14,0,.085,.36,.085,mark);op(SPH,markMat,0,-.16,0,.095,.095,.095,mark);glow(0xffc93c,1.5,mark,0,.6);g.add(mark);
  return{g,mark};
}
function addNPC(id,kind,name,x,z){const m=makeNPC(kind),y=terrainH(x,z);m.g.position.set(x,y,z);scene.add(m.g);const c={x,z,r:.72,top:y+1.6},n={id,name,x,z,y,g:m.g,mark:m.mark,hx:x,hz:z,tx:x,tz:z,wt:2,walk:0,c,wan:id==='tempu'||id==='wiwi'||id==='kiki'};npcs.push(n);circles.push(c);return n;}
addNPC('tempu','turtle','Kakek Tempu',-5,24);addNPC('wiwi','duck','Bu Wiwi',6,23.5);addNPC('kiki','rabbit','Kiki',12,17);addNPC('oti','owl','Pak Oti',-4,MT.z+13.5);addNPC('moli','mole','Bu Moli',3.5,39.4);addNPC('lalo','gull','Pak Lalo',-4,62.8);addNPC('lalo2','gull','Pak Lalo ',-3,S2.z-34.4);addNPC('sasa','hedge','Nek Sasa',5,S2.z-28);(()=>{const a=-1.5708+.03,r=shoreR(a,1.3)-.2;addNPC('bubu','frog','Kak Bubu',Math.cos(a)*r,Math.sin(a)*r);})();
const slimeA=mat(0x5a6792),slimeB=mat(0x8090bd),slimeC=mat(0x444f73);
const slimeD=mat(0x9a5578),slimeD2=mat(0xc27a9c),slimeF=mat(0x86b4e6),slimeF2=mat(0xb9d8f7);
function makeSlime(kind){const g=new THREE.Group(),A=kind===1?slimeD:kind===2?slimeF:slimeA,B=kind===1?slimeD2:kind===2?slimeF2:slimeB;part(SPH,kind?A:slimeC,0,.3,0,.56,.3,.56,g);part(SPH,A,0,.44,0,.55,.42,.55,g);part(SPH,A,-.3,.62,0,.3,.26,.3,g);part(SPH,A,.3,.6,.05,.28,.25,.28,g);part(SPH,B,0,.8,-.05,.3,.26,.3,g);part(SPH,B,-.2,.76,.1,.18,.15,.18,g);
  for(const s of[-1,1]){const w=part(SPH,0xffffff,s*.19,.5,.47,.13,.14,.07,g);w.castShadow=false;const e=part(SPH,0x1b2030,s*.19,.49,.53,.06,.07,.03,g);part(SPH,eyeHi,.3*s,.35,.6,.3,.3,.3,e);const b=part(BOX,0x1b2030,s*.19,.68,.5,.22,.05,.04,g);b.rotation.z=-s*.45;}
  if(kind===1){for(let i=0;i<7;i++){const a=i*.898,c=part(CONE,0xfff1d6,Math.cos(a)*.44,.72,Math.sin(a)*.44-.05,.09,.36,.09,g);c.rotation.z=-Math.cos(a)*.95;c.rotation.x=Math.sin(a)*.95;}part(CONE,0xfff1d6,0,1.12,-.05,.1,.38,.1,g);}
  else if(kind===2){g.userData.w=[];for(const s of[-1,1]){const w=part(SPH,0xffffff,s*.75,.62,-.05,.42,.06,.24,g);g.userData.w.push(w);}}
  else{const z=part(CONE,basic(0xffe27a),.05,1.12,-.05,.07,.26,.07,g);z.rotation.z=.3;}return g;}
function addSlime(x,z,kind){const g=makeSlime(kind||0);scene.add(g);slimes.push({g,x,z,hx:x,hz:z,y:terrainH(x,z),t:sr(0,6),tx:x,tz:z,wt:0,alive:true,dead:0,kind:kind||0,rs:0});}
[[30,8],[36,14],[42,6],[34,22],[44,16],[28,18],[39,26]].forEach(p=>addSlime(p[0],p[1]));
[[-30,8],[-44,14],[-20,-8]].forEach(p=>addSlime(p[0],p[1]));
[[-14,MT.z+16.5],[15,MT.z+15],[-8,MT.z-20],[2,MT.z-13]].forEach(p=>addSlime(p[0],p[1]));
[[-30,-10],[-34,-38],[40,-30]].forEach(p=>addSlime(p[0],p[1],1));[[-12,-60],[14,-59],[-30,44],[50,34]].forEach(p=>addSlime(p[0],p[1],2));
[[9,S2.z-19],[-13,S2.z-9],[17,S2.z+7]].forEach(p=>addSlime(p[0],p[1]));[[-21,S2.z+2],[9,S2.z+23]].forEach(p=>addSlime(p[0],p[1],1));[[21,S2.z-15],[-5,S2.z+29],[25,S2.z+15]].forEach(p=>addSlime(p[0],p[1],2));

const flies=[];for(let i=0;i<16;i++){const g=new THREE.Group(),mt=basic([0xffd84a,0xff8fb1,0x9af0ff,0xffffff][i%4],{side:THREE.DoubleSide}),w=[];for(const s of[-1,1]){const p=new THREE.Group();part(SPH,mt,s*.1,0,0,.1,.008,.075,p);g.add(p);w.push(p);}
  let x,z;do{const a=rr(0,6.283),q=rr(4,48);x=Math.cos(a)*q;z=(i>11?S2.z:0)+Math.sin(a)*q*(i>11?.6:1);}while(terrainH(x,z)<1.2);scene.add(g);flies.push({g,w,x,z,p:rr(0,6.28)});}
// ================= misi anak
const popoL=new THREE.PointLight(0xffe2a8,0,13,1.4);scene.add(popoL);const popoG=glow(0xffe9b0,5,scene,0,0);
function spot(x,z){for(let r=0;r<16;r+=1.5)for(let a=0;a<6.28;a+=.8){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(terrainH(X,Z)>1.3&&slopeAt(X,Z)<.45)return[X,Z];}return[x,z];}
const kid={ducks:[],hide:[],xs:[],plots:[],orbs:[],zones:[],fishT:3,bite:0,inZone:null,carry:false,atkPrev:false,ck:0,hintT:0,pet:null,box:null,mail:null,bob:null};
const PKT=['tempu','lalo','oti','bubu','sasa','wiwi'],FISH=['mas','biru','belang','bulan'];
const STK=[
{id:'bebek',e:'\u{1F425}',n:'Penyelamat Bebek',h:'Cari 5 anak bebek, ajak pulang ke Bu Wiwi',p:()=>[save.kd.length,5]},
{id:'umpet',e:'\u{1F430}',n:'Jago Petak Umpet',h:'Temukan 7 kelinci kecil yang sembunyi',p:()=>[save.kh.length,7]},
{id:'harta',e:'\u{1F48E}',n:'Pemburu Harta',h:'Putar ekor di atas 5 tanda silang merah',p:()=>[save.kx.length,5]},
{id:'kebun',e:'\u{1F33B}',n:'Tukang Kebun',h:'Tanam bunga di 6 petak kebun desa',p:()=>[save.kp.length,6]},
{id:'kupu1',e:'\u{1F98B}',n:'Teman Kupu-kupu',h:'Sentuh 5 kupu-kupu',p:()=>[save.kb,5]},
{id:'kupu2',e:'\u{1F308}',n:'Raja Kupu-kupu',h:'Sentuh 15 kupu-kupu',p:()=>[save.kb,15]},
{id:'paket1',e:'\u{1F4E6}',n:'Kurir Cilik',h:'Ambil paket di kotak pos desa, antar 3 kali',p:()=>[save.kn,3]},
{id:'paket2',e:'\u{1F680}',n:'Kurir Kilat',h:'Antar 6 paket',p:()=>[save.kn,6]},
{id:'ikan1',e:'\u{1F41F}',n:'Pemancing Cilik',h:'Mancing 3 ikan di ujung dermaga',p:()=>[save.kf,3]},
{id:'ikan2',e:'\u{1F420}',n:'Jago Mancing',h:'Mancing 10 ikan',p:()=>[save.kf,10]},
{id:'malam',e:'✨',n:'Penjelajah Malam',h:'Ambil 6 bintang kecil yang muncul waktu malam',p:()=>[save.ko.length,6]},
{id:'sepeda',e:'\u{1F6B2}',n:'Pesepeda Cilik',h:'Naik sepeda keliling pulau sejauh 250 langkah',p:()=>[Math.min(250,Math.floor(save.kr)),250]},
{id:'kapten',e:'\u26F5',n:'Kapten Cilik',h:'Dayung perahu sendiri sampai ke pulau seberang',p:()=>[save.kc,1]},
{id:'ayun',e:'\u{1F3A0}',n:'Ayunan Tertinggi',h:'Main ayunan di taman sampai tinggi sekali',p:()=>[save.ka,1]},
{id:'layang',e:'\u{1FA81}',n:'Pilot Layang-layang',h:'Terbangkan layang-layang tinggi selama 20 detik',p:()=>[Math.min(20,Math.floor(save.kk)),20]},
{id:'balon',e:'\u{1F388}',n:'Pilot Balon',h:'Naik balon udara di desa, lalu ambil 8 bintang awan',p:()=>[save.ks.length,8]},
{id:'lent3',e:'⭐',n:'Pencari Lentera',h:'Kumpulkan 3 lentera bintang',p:()=>[starCount(),3]},
{id:'lent9',e:'\u{1F31F}',n:'Pahlawan Lentera',h:'Kumpulkan 9 lentera bintang',p:()=>[starCount(),9]},
{id:'gaya',e:'\u{1F451}',n:'Si Paling Gaya',h:'Punya 4 kostum',p:()=>[save.own.length,4]},
{id:'balap',e:'\u{1F3C1}',n:'Pelari Hebat',h:'Menang balapan Kiki',p:()=>[save.stars.race?1:0,1]},
{id:'suit',e:'✊',n:'Jago Suit',h:'Menang lomba suit di Pulau Pesta',p:()=>[(save.lm||{}).suit?1:0,1]},
{id:'tambang',e:'\u{1FAA2}',n:'Si Kuat',h:'Menang tarik tambang di Pulau Pesta',p:()=>[(save.lm||{}).tambang?1:0,1]},
{id:'karung',e:'\u{1F3C3}',n:'Pelompat Karung',h:'Menang balap karung di Pulau Pesta',p:()=>[(save.lm||{}).karung?1:0,1]},
{id:'kerupuk',e:'\u{1F358}',n:'Pemakan Kerupuk',h:'Menang makan kerupuk di Pulau Pesta',p:()=>[(save.lm||{}).kerupuk?1:0,1]},
{id:'sepeda',e:'\u{1F6B2}',n:'Pembalap Sepeda',h:'Menang balap sepeda di Pulau Pesta',p:()=>[(save.lm||{}).sepeda?1:0,1]},
{id:'dayung',e:'\u{1F6F6}',n:'Pendayung Kompak',h:'Selesaikan Dayung Kompak di Pulau Pesta',p:()=>[(save.lm||{}).dayung?1:0,1]},
{id:'skin',e:'\u{1F455}',n:'Kolektor Skin',h:'Punya 3 skin Popo',p:()=>[Math.min(3,(save.skins||['asli']).length),3]},
{id:'stumble',e:'\u{1F3C1}',n:'Juara Stumble Popo',h:'Jadi juara 1 di salah satu babak Stumble Popo',p:()=>[(save.stb||{}).w?1:0,1]},
{id:'stumble6',e:'\u{1F92A}',n:'Coba Semua Babak',h:'Mainkan ketujuh babak Stumble Popo',p:()=>[Object.keys((save.stb||{}).p||{}).length,7]},
{id:'kopdes',e:'\u{1FA96}',n:'Manager Kopdes',h:'Tuntaskan latihan di Pulau Kopdes',p:()=>[(save.kop||{}).done?1:0,1]},
{id:'awan',e:'\u{2601}\u{FE0F}',n:'Penakluk Awan',h:'Sampai di Puncak Awan',p:()=>[(save.sk||{}).done?1:0,1]},
{id:'roda1',e:'\u{1F3AA}',n:'Jago Roda Satu',h:'Seberangi jembatan gantung pakai sepeda roda satu',p:()=>[(save.sk||{}).uni?1:0,1]},
{id:'sobat',e:'\u{1F43E}',n:'Sobat Sejati',h:'Buka tiga peti dan ambil 10 bintang kembar bareng temanmu',p:()=>[(save.sb||[]).filter(Boolean).length+Math.min(10,(save.sb2||[]).length),13]},
{id:'kompak',e:'\u{1F91D}',n:'Tim Kompak',h:'Selesaikan tiga lomba kerja sama di Pulau Pesta',p:()=>[['dayung','bakiak','pinang'].filter(k=>(save.lm||{})[k]).length,3]},
{id:'sentuh',e:'\u{1F3AA}',n:'Si Penasaran',h:'Sentuh 12 benda seru di Pulau Pesta',p:()=>[(save.pt||[]).length,12]},
{id:'gumpal',e:'☁️',n:'Sahabat Gumpal',h:'Bikin Gumpal ceria lagi di puncak gunung',p:()=>[save.stars.boss?1:0,1]}];
(()=>{
  // anak bebek
  [[-20,41],[25,45],[31,-9],[-31,-13],[46,24]].forEach((q,i)=>{const s=spot(q[0],q[1]),m=makeNPC('duck');m.mark.visible=false;m.g.scale.setScalar(.42);const home=save.kd.indexOf(i)>=0,w=npcs[1];const x=home?w.hx+1.2+i*.5:s[0],z=home?w.hz+1.6:s[1];m.g.position.set(x,terrainH(x,z),z);scene.add(m.g);kid.ducks.push({i,g:m.g,x,z,st:home?2:0});});
  {const m=makeNPC('duck');m.mark.visible=false;m.g.scale.setScalar(.36);part(BOX,0x2ec4b6,0,.78,.0,.5,.12,.5,m.g);m.g.visible=false;scene.add(m.g);kid.pet={g:m.g,x:0,z:36};}
  // kelinci sembunyi
  [[-10,26.6],[15,38.4],[-36,29.6],[-43,-23],[11,S2.z+15],[-21,S2.z-7],[7,S2.z-41]].forEach((q,i)=>{const s=i<2?q:spot(q[0],q[1]),m=makeNPC('rabbit');m.mark.visible=false;m.g.scale.setScalar(.45);m.g.position.set(s[0],terrainH(s[0],s[1]),s[1]);scene.add(m.g);kid.hide.push({i,g:m.g,x:s[0],z:s[1],y:terrainH(s[0],s[1]),got:save.kh.indexOf(i)>=0,ht:0});});
  // tanda silang harta
  const xm=basic(0xe2574c);[[-26,49],[34,-22],[52,4],[15,S2.z-19],[-23,S2.z+5]].forEach((q,i)=>{const s=spot(q[0],q[1]),y=terrainH(s[0],s[1]),g=new THREE.Group();for(const r of[.785,-.785]){const b=part(BOX,xm,0,.2,0,1.7,.16,.36,g);b.rotation.y=r;}
    const c=new THREE.Group();part(BOX,0x8a5a2b,0,.3,0,.9,.6,.6,c);part(BOX,0xffd84a,0,.62,0,.96,.12,.66,c);part(BOX,0xffd84a,0,.3,.31,.16,.2,.04,c);c.visible=false;g.add(c);g.position.set(s[0],y,s[1]);scene.add(g);const got=save.kx.indexOf(i)>=0;if(got){c.visible=true;g.children[0].visible=g.children[1].visible=false;}kid.xs.push({i,g,c,x:s[0],z:s[1],got});});
  // kebun
  const pm=mat(0x8a5a2b);for(let i=0;i<6;i++){const x=-19+(i%3)*2.2,z=40.6+Math.floor(i/3)*2.2,y=terrainH(x,z);part(SPH,pm,x,y+.02,z,.7,.14,.7,scene);const f=new THREE.Group();part(CYL,0x4faa4f,0,.4,0,.05,.8,.05,f);const col=[0xff7a9c,0xffd84a,0xffffff,0xb48cff,0xff9a3c,0x7fd4ff][i];for(let k=0;k<6;k++){const a=k*1.047;part(SPH,col,Math.cos(a)*.2,.85,Math.sin(a)*.2,.15,.08,.15,f);}part(SPH,0xffc93c,0,.87,0,.13,.1,.13,f);part(SPH,0x4faa4f,.14,.3,0,.14,.04,.08,f);
    f.position.set(x,y+.05,z);const got=save.kp.indexOf(i)>=0;f.scale.setScalar(got?1:.0001);scene.add(f);const hole=new THREE.Group();part(SPH,0x5d3a1c,0,.1,0,.34,.1,.34,hole);part(SPH,0xffe9a8,0,.2,0,.09,.07,.09,hole);hole.position.set(x,y,z);hole.visible=false;scene.add(hole);kid.plots.push({i,f,x,z,hole,st:got?2:0,gr:got?1:0});}
  {const y=terrainH(-16.8,39.2);part(CYL,0x8a5a2b,-16.8,y+.5,39.2,.06,1,.06,scene);part(BOX,0xfff1d6,-16.8,y+1.05,39.2,1.1,.5,.08,scene);part(SPH,0xff7a9c,-16.8,y+1.05,39.26,.14,.14,.04,scene);}
  // bintang malam
  [[0,46],[-28,21],[28,41],[-9,-9],[5,S2.z-22],[-11,S2.z+9]].forEach((q,i)=>{const s=spot(q[0],q[1]),y=terrainH(s[0],s[1])+1.2,g=new THREE.Group();part(starGeo,basic(0xfff3a8),0,0,0,.3,.3,.3,g);glow(0xfff0a0,2.6,g,0,.9);g.position.set(s[0],y,s[1]);g.visible=false;scene.add(g);kid.orbs.push({i,g,x:s[0],y,z:s[1],got:save.ko.indexOf(i)>=0});});
  // kotak pos
  {const x=5.5,z=35.5,y=terrainH(x,z),g=new THREE.Group();part(CYL,0x5d4030,0,.6,0,.09,1.2,.09,g);part(BOX,0xe2574c,0,1.4,0,.7,.55,.5,g);part(BOX,0xffffff,0,1.45,.26,.4,.08,.02,g);part(BOX,0xffd84a,.38,1.55,0,.05,.3,.2,g);g.position.set(x,y,z);scene.add(g);circles.push({x,z,r:.3,top:y+1.8});kid.mail={x,z,g};
    kid.box=new THREE.Group();part(BOX,0xd9a55c,0,0,0,.5,.4,.5,kid.box);part(BOX,0xe2574c,0,0,0,.52,.08,.52,kid.box);part(BOX,0xe2574c,0,0,0,.08,.42,.52,kid.box);kid.box.position.set(0,1.95,0);kid.box.visible=false;popo.g.add(kid.box);}
  // mancing
  [[-4,69.7,1],[-3,S2.z-41.1,-1]].forEach(q=>{const b=new THREE.Group();part(SPH,0xe2574c,0,.08,0,.16,.16,.16,b);part(SPH,0xffffff,0,-.02,0,.17,.1,.17,b);b.position.set(q[0],.05,q[1]+q[2]*2.6);scene.add(b);
    const y=1,x=q[0]+.8,z=q[1];part(CYL,0x8a5a2b,x,y+.5,z,.05,1,.05,scene);part(BOX,0x7fd4ff,x,y+1.05,z,.08,.44,.8,scene);part(SPH,0xff8a3a,x+.05,y+1.05,z,.03,.12,.2,scene);b.visible=false;kid.zones.push({x:q[0],z:q[1],b,by:.05,hx:b.position.x,hz:b.position.z});});
})();
function stkCheck(){for(const s of STK){if(save.st[s.id])continue;const p=s.p();if(p[0]>=p[1]){save.st[s.id]=1;save.coins+=10;persist();sfx.win();starT=Math.max(starT,1.5);burst(P.x,P.y+1.6,P.z,26,0xffe27a,6,.16);toast('Stiker baru: '+s.e+' '+s.n+'! Hadiah 10 koin.',4.5);const b=$('btnAlbum');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');hud();return;}}}
function renderAlbum(){const n=Object.keys(save.st).length;$('albumN').textContent=n+' dari '+STK.length+' stiker';let h='';for(const s of STK){const on=!!save.st[s.id],p=s.p();h+='<div class="stk'+(on?' on':'')+'"><i>'+s.e+'</i><b>'+s.n+'</b><span>'+(on?'Sudah dapat! Hebat!':s.h+' ('+Math.min(p[0],p[1])+'/'+p[1]+')')+'</span></div>';}$('albumGrid').innerHTML=h;}
function openKeys(){if(state!=='play')return;for(const q in keys)keys[q]=false;state='keys';show('keys');}
function closeKeys(){if(state!=='keys')return;try{localStorage.setItem('popo_pc_keys','1');}catch(e){}state='play';show(null);hud();}
function openAlbum(){if(state!=='play'&&state!=='pause')return;state='album';renderAlbum();show('album');}
function hopTo(o,x,z,dt,sp){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d>.05){const m=Math.min(d,sp*dt);o.x+=dx/d*m;o.z+=dz/d*m;o.g.rotation.y=Math.atan2(dx,dz);}o.g.position.set(o.x,terrainH(o.x,o.z)+(d>.3?Math.abs(Math.sin(T0*12+o.x))*.18:Math.abs(Math.sin(T0*3+o.x))*.03),o.z);}
function updKid(dt){
  const atk=P.atk>0,hit=atk&&!kid.atkPrev;kid.atkPrev=atk;const w=npcs[1];
  // bebek
  let ch=0,px=P.x-Math.sin(P.rot)*1.1,pz=P.z-Math.cos(P.rot)*1.1;
  for(const d of kid.ducks){
    if(d.st===0){d.g.position.y=terrainH(d.x,d.z)+Math.abs(Math.sin(T0*4+d.i))*.08;d.g.rotation.y=T0*.8+d.i;if(Math.hypot(d.x-P.x,d.z-P.z)<1.6){d.st=1;sfx.chirp();burst(d.x,P.y+.6,d.z,8,0xffe27a,3);toast('Kwek! Anak bebek ikut kamu. Ajak pulang ke Bu Wiwi di desa ya.',3.2);}}
    else if(d.st===1){if(Math.hypot(d.x-P.x,d.z-P.z)>30||Math.abs(P.z-d.z)>60){d.x=px;d.z=pz;}hopTo(d,px,pz,dt,7.5);px=d.x-Math.sin(d.g.rotation.y)*.8;pz=d.z-Math.cos(d.g.rotation.y)*.8;ch++;
      if(Math.hypot(d.x-w.x,d.z-w.z)<4.5){d.st=2;save.kd.push(d.i);save.coins+=4;persist();sfx.heart();burst(d.x,terrainH(d.x,d.z)+.6,d.z,12,0xffe27a,4);toast(save.kd.length>=5?'Semua anak bebek sudah pulang! Bu Wiwi senang sekali.':'Anak bebek pulang! '+save.kd.length+' dari 5.',3);hud();}}
    else{hopTo(d,w.x+Math.cos(d.i*1.3+T0*.15)*1.5,w.z+Math.sin(d.i*1.3+T0*.15)*1.5,dt,1.6);}}
  // teman kecil
  const pt=kid.pet;pt.g.visible=!!save.st.bebek;if(pt.g.visible){if(Math.hypot(pt.x-P.x,pt.z-P.z)>18){pt.x=px;pt.z=pz;}if(Math.hypot(pt.x-px,pt.z-pz)>.9)hopTo(pt,px,pz,dt,8);else hopTo(pt,pt.x,pt.z,dt,0);if(terrainH(pt.x,pt.z)<.2)pt.g.position.y=.05+Math.sin(T0*3)*.04;}
  // kelinci
  kid.hintT-=dt;
  for(const r of kid.hide){const d=Math.hypot(r.x-P.x,r.z-P.z);
    if(r.got){r.g.position.y=r.y+Math.abs(Math.sin(T0*5+r.i))*.12;if(d<7)r.g.rotation.y=Math.atan2(P.x-r.x,P.z-r.z);continue;}
    r.g.rotation.y=Math.sin(T0*2+r.i)*.5;
    if(d<1.7&&Math.abs(r.y-P.y)<2.5){r.got=true;save.kh.push(r.i);save.coins+=3;persist();sfx.heart();burst(r.x,r.y+.7,r.z,14,0xffb3c7,4);toast('Ketemu! Kelinci kecil '+save.kh.length+' dari 7.',2.8);hud();}
    else if(d<10&&kid.hintT<=0){kid.hintT=14;toast('Hihihi... ada yang sembunyi di dekat sini!',2.4);}}
  // harta
  for(const q of kid.xs){if(q.got){q.c.rotation.y=Math.sin(T0*2)*.1;continue;}q.g.children[0].scale.x=q.g.children[1].scale.x=1.7*(1+Math.sin(T0*4)*.06);
    const d=Math.hypot(q.x-P.x,q.z-P.z);if(d<1.9&&hit){q.got=true;q.c.visible=true;q.g.children[0].visible=q.g.children[1].visible=false;save.kx.push(q.i);save.coins+=10;persist();sfx.star();burst(q.x,P.y+.8,q.z,22,0xffd84a,6,.15);toast('Peti harta! Isinya 10 koin. Harta '+save.kx.length+' dari 5.',3);hud();}
    else if(d<2.2&&kid.hintT<=0){kid.hintT=8;toast('Ada tanda silang! Putar ekor di sini.',2.2);}}
  // kebun
  for(const p of kid.plots){const d=Math.hypot(p.x-P.x,p.z-P.z);
    if(p.st===2){p.hole.visible=false;if(p.gr<1){p.gr=Math.min(1,p.gr+dt*.28);p.f.scale.setScalar(p.gr);if(Math.random()<.2)burst(p.x,terrainH(p.x,p.z)+p.gr,p.z,1,0x8fe07a,1.2,.08);}p.f.rotation.z=Math.sin(T0*1.6+p.i)*.06;continue;}
    if(d<1.6&&hit){if(p.st===0){p.st=1;p.hole.visible=true;sfx.land();burst(p.x,P.y+.2,p.z,12,0x8a5a2b,3.5,.13);toast('Lubang digali, benih masuk! Putar ekor lagi buat menyiram.',3.2);}
      else{p.st=2;p.gr=.1;save.kp.push(p.i);save.coins+=2;persist();sfx.splash();burst(p.x,P.y+1,p.z,18,0x7fd4ff,3.5,.11);toast(save.kp.length>=6?'Kebunmu penuh bunga! Cantik sekali.':'Disiram! Lihat, bunganya tumbuh. Bunga '+save.kp.length+' dari 6.',3);hud();}}
    else if(d<1.6&&kid.hintT<=0){kid.hintT=7;toast(p.st?'Benihnya haus. Putar ekor buat menyiram!':'Petak kebun! Putar ekor buat menggali.',2.4);}}
  // bintang malam
  for(const o of kid.orbs){const on=!o.got&&nightK>.45;o.g.visible=on;if(!on)continue;o.g.rotation.y=T0*2;o.g.position.y=o.y+Math.sin(T0*2+o.i)*.2;if(Math.hypot(o.x-P.x,o.z-P.z)<1.4&&Math.abs(o.y-(P.y+.7))<2.2){o.got=true;o.g.visible=false;save.ko.push(o.i);save.coins+=3;persist();sfx.star();burst(o.x,o.y,o.z,16,0xfff0a0,5);toast('Bintang malam '+save.ko.length+' dari 6!',2.6);hud();}}
  // kupu-kupu
  if(nightK<.5&&rain<.3)for(const f of flies){const fp=f.g.position;if(Math.hypot(fp.x-P.x,fp.z-P.z)<1.15&&Math.abs(fp.y-(P.y+.8))<1.8){save.kb++;save.coins++;persist();sfx.coin();burst(fp.x,fp.y,fp.z,10,0xffffff,3);const far=P.z>118,s=spot((far?S2.x:0)+rand(-30,30),(far?S2.z:10)+rand(-22,30));f.x=s[0];f.z=s[1];toast('Kupu-kupu hinggap di hidung Popo! Sudah '+save.kb+' kali.',2.2);hud();break;}}
  // paket
  const m=kid.mail;m.g.rotation.z=kid.carry?0:Math.sin(T0*5)*.05;
  if(!kid.carry){if(Math.hypot(m.x-P.x,m.z-P.z)<1.7){const t=npcs.find(n=>n.id===PKT[save.kn%6]);kid.carry=true;kid.box.visible=true;sfx.check();toast('Ada paket untuk '+t.name.trim()+'! Tolong antar ya.',3.4);}}
  else{const t=npcs.find(n=>n.id===PKT[save.kn%6]);kid.box.rotation.z=Math.sin(T0*9)*.06;if(Math.hypot(t.x-P.x,t.z-P.z)<3){kid.carry=false;kid.box.visible=false;save.kn++;save.coins+=8;persist();sfx.win();burst(t.x,t.y+1.4,t.z,16,0xff9a3c,4);toast('Paket sampai! '+t.name.trim()+' senang sekali. Hadiah 8 koin.',3.2);hud();}}
  // mancing
  let zn=null;for(const z of kid.zones){if(!kid.ride&&Math.hypot(z.x-P.x,z.z-P.z)<1.7&&P.ground&&P.y>.6)zn=z;}
  if(zn!==kid.inZone){if(kid.inZone)kid.inZone.b.visible=false;kid.inZone=zn;kid.fs=0;if(zn)toast('Tempat mancing! Tekan tombol '+(touchUI?'hijau':'E')+' buat melempar pancing.',3.4);}
  kid.line.visible=!!zn&&kid.fs>0;
  if(zn){const b=zn.b,hx=zn.hx,hz=zn.hz;b.visible=kid.fs>0;
    if(kid.fs===1){kid.ft+=dt*1.3;const t=Math.min(1,kid.ft);b.position.set(lerp(P.x,hx,t),lerp(P.y+1.4,.05,t)+Math.sin(t*3.14)*2.4,lerp(P.z,hz,t));if(t>=1){kid.fs=2;kid.ft=rand(1.8,3.6);sfx.splash();burst(hx,.2,hz,10,0xbfe6ff,3,.1);}}
    else if(kid.fs===2){b.position.set(hx,.05+Math.sin(T0*2)*.03,hz);kid.ft-=dt;if(kid.ft<=0){kid.fs=3;kid.ft=3.4;kid.fr=0;sfx.check();toast('Ikan menarik! Tekan tombol putar ekor berkali-kali!',3.2);}}
    else if(kid.fs===3){kid.ft-=dt;const k=kid.fr/4*.75;b.position.set(lerp(hx,P.x,k)+Math.sin(T0*25)*.08,-.06+Math.sin(T0*30)*.06,lerp(hz,P.z,k));if(Math.random()<.3)burst(b.position.x,.1,b.position.z,1,0xffffff,2,.1);
      if(hit){kid.fr++;sfx.tap();burst(b.position.x,.2,b.position.z,5,0xbfe6ff,3,.1);
        if(kid.fr>=4){kid.fs=0;save.kf++;save.coins+=3;persist();sfx.splash();sfx.win();const c=[0xffb347,0x4aa3ff,0xff7a9c,0xfff3a0][save.kf%4];kid.fish.children[0].material=mat(c);kid.fish.children[1].material=mat(c);kid.fj=1;kid.fx=b.position.x;kid.fz=b.position.z;burst(b.position.x,.5,b.position.z,18,0x9fdcff,5);toast('Dapat ikan '+FISH[save.kf%4]+'! Sudah '+save.kf+' ikan. Lempar lagi?',3);hud();}}
      else if(kid.ft<=0){kid.fs=0;toast('Ikannya lepas. Tidak apa-apa, coba lagi ya!',2.6);}}
    if(kid.line.visible){const a=kid.line.geometry.attributes.position;a.setXYZ(0,P.x+Math.sin(P.rot)*.4,P.y+1.5,P.z+Math.cos(P.rot)*.4);a.setXYZ(1,b.position.x,b.position.y+.1,b.position.z);a.needsUpdate=true;}}
  // tujuan
  kid.gt-=dt;if(kid.gt<=0){kid.gt=.4;kid.goal=goal();const q=kid.goal.e+' '+kid.goal.t;if(q!==kid.gq){kid.gq=q;hud();}const ar=areaOf();if(ar[0]!==kid.area){kid.area=ar[0];const e=$('area');$('areaN').textContent=ar[0];$('areaG').textContent=ar[1];e.classList.add('on');kid.areaT=3.4;}}
  if(kid.areaT>0){kid.areaT-=dt;if(kid.areaT<=0)$('area').classList.remove('on');}
  if(save.kr>=250||save.kk>0){kid.pt-=dt;if(kid.pt<=0){kid.pt=6;persist();}}
  kid.ck-=dt;if(kid.ck<=0){kid.ck=1;if(toastT<=0)stkCheck();}
}
// ================= kendaraan, mainan, petunjuk
const PG={x:-8,z:45.5},BL=(()=>{const s=spot(10,49);return{x:s[0],z:s[1]};})();
Object.assign(kid,{sky:[],bal:null,fvx:0,fvy:0,fvz:0,ride:null,rb:null,bh:0,bs:0,from2:false,acts:[],bikes:[],boats:[],fs:0,ft:0,fr:0,fj:0,fx:0,fz:0,gt:0,goal:null,gq:'',area:'',areaT:0,pt:5,kite:false,kh:0,kx:0,ky:0,kz:0,sa:.25,sp:0,lean:0,pr:0,wk:0,pulse:0,sw:null});
sfx.bell=()=>{tone(1760,.22,'sine',.07);tone(2217,.3,'sine',.06,0,.09);};
function wrapA(a){while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;return a;}
(()=>{
  // sepeda
  const mk=(x,z)=>{const g=new THREE.Group(),wh=[],tg=new THREE.TorusGeometry(.33,.07,8,18),tm=mat(0x2a1b4a),fm=mat(0xe2574c);
    for(const s of[-1,1]){const w=new THREE.Group(),t=new THREE.Mesh(tg,tm);t.rotation.y=Math.PI/2;t.castShadow=true;w.add(t);for(let i=0;i<3;i++){const sp=part(BOX,0xdfe6f0,0,0,0,.03,.6,.03,w);sp.rotation.x=i*1.047;}w.position.set(0,.4,s*.62);g.add(w);wh.push(w);}
    const f1=part(BOX,fm,0,.62,0,.07,.07,1.25,g);f1.rotation.x=.12;const f2=part(BOX,fm,0,.75,.5,.07,.75,.07,g);f2.rotation.x=-.25;part(BOX,fm,0,.72,-.3,.07,.55,.07,g);
    part(BOX,0x2a1b4a,0,1.0,-.32,.22,.07,.34,g);part(BOX,0x2a1b4a,0,1.12,.58,.7,.06,.06,g);part(SPH,0xffd84a,.22,1.2,.58,.07,.07,.07,g);
    const bk=new THREE.Group();part(BOX,0xd9a55c,0,1.0,.86,.36,.26,.26,bk);g.add(bk);
    const y=terrainH(x,z);g.position.set(x,y,z);g.rotation.y=.6;scene.add(g);const b={g,wh,x,z,hx:x,hz:z};kid.bikes.push(b);
    kid.acts.push({label:'Naik sepeda',r:1.9,o:b,ok:()=>!kid.ride,fn:()=>kidOn('bike',b)});};
  mk(-4.6,35.6);mk(2,S2.z-29.5);
  // perahu dayung
  const mb=(x,z,hd)=>{while(terrainH(x,z)>-.25&&Math.abs(x)<60)x-=.5;const g=new THREE.Group(),W=0xc98a4b;
    part(BOX,W,0,.12,0,1.15,.22,2.9,g);for(const s of[-1,1]){const sd=part(BOX,0xe3a765,s*.62,.36,0,.12,.5,2.9,g);sd.rotation.z=-s*.18;}
    const bw=part(BOX,0xe3a765,0,.36,1.55,.9,.5,.5,g);bw.rotation.x=-.5;part(BOX,0xe3a765,0,.36,-1.45,1.1,.5,.14,g);part(BOX,0xfff1d6,0,.34,-.35,1.1,.08,.36,g);for(const s of[-1,1])part(BOX,0xe2574c,s*.69,.62,0,.1,.07,2.95,g);
    const oars=[];for(const s of[-1,1]){const o=new THREE.Group();part(CYL,0x8a5a2b,s*.7,0,0,.04,1.7,.04,o).rotation.z=Math.PI/2;part(BOX,0xfff1d6,s*1.5,0,0,.5,.05,.22,o);o.position.set(s*.62,.62,0);g.add(o);oars.push(o);}
    g.position.set(x,.05,z);g.rotation.y=hd;scene.add(g);const b={g,oars,x,z,h:hd,hx:x,hz:z,hh:hd};kid.boats.push(b);
    kid.acts.push({label:'Naik perahu',r:3.2,o:b,ok:()=>!kid.ride,fn:()=>kidOn('boat',b)});};
  mb(-7.2,68.6,0);mb(-6.2,S2.z-40.2,Math.PI);
  // taman bermain: ayunan dan layang-layang
  {const x=PG.x,z=PG.z,y=terrainH(x,z),W=0x4a9be0;for(const s of[-1,1]){for(const t of[-1,1]){const p=part(CYL,W,x+s*1.5,y+1.7,z+t*.55,.08,3.5,.08,scene);p.rotation.x=-t*.3;}circles.push({x:x+s*1.5,z,r:.25,top:y+3});}
    const bar=part(CYL,0xffd84a,x,y+3.3,z,.09,3.2,.09,scene);bar.rotation.z=Math.PI/2;
    const pv=new THREE.Group();for(const s of[-1,1])part(CYL,0xfff1d6,s*.38,-1.25,0,.025,2.5,.025,pv);part(BOX,0xe2574c,0,-2.5,0,1,.1,.42,pv);pv.position.set(x,y+3.3,z);scene.add(pv);kid.sw={pv,x,z,y:y+3.3};
    kid.acts.push({label:'Main ayunan',r:2,o:{x,z},ok:()=>!kid.ride,fn:()=>kidOn('swing',null)});
    const kx=x-3.5,kz=z+3,ky=terrainH(kx,kz);part(CYL,0x8a5a2b,kx,ky+.5,kz,.07,1,.07,scene);part(BOX,0xd9a55c,kx,ky+1.05,kz,.5,.3,.5,scene);const km=part(OCT,0xff7a9c,kx,ky+1.5,kz,.3,.42,.04,scene);km.rotation.z=.3;
    kid.acts.push({label:'Main layang-layang',r:1.8,o:{x:kx,z:kz},ok:()=>!kid.ride&&!kid.kite,fn:()=>{kid.kite=true;kid.kh=0;kid.kx=P.x;kid.ky=P.y+2;kid.kz=P.z;sfx.check();toast('Lari yang kencang supaya layang-layangnya naik tinggi!',3.6);}},{label:'Simpan layang-layang',r:1.8,o:{x:kx,z:kz},ok:()=>!kid.ride&&kid.kite,fn:()=>{kid.kite=false;sfx.tap();}});
    const k=new THREE.Group();part(OCT,0xff7a9c,0,0,0,.55,.75,.03,k);part(OCT,0xffd84a,0,0,.02,.3,.42,.03,k);for(let i=1;i<=3;i++)part(OCT,[0x7fd4ff,0xffd84a,0x8fe07a][i-1],0,-.75-i*.34,0,.12,.1,.02,k);k.visible=false;scene.add(k);kid.kg=k;
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));kid.kl=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff}));kid.kl.frustumCulled=false;kid.kl.visible=false;scene.add(kid.kl);}
  // mancing: tombol lempar, tali, ikan
  for(const z of kid.zones)kid.acts.push({label:'Lempar pancing',r:1.7,o:z,ok:()=>kid.inZone===z&&kid.fs===0,fn:()=>{kid.fs=1;kid.ft=0;sfx.jump();}});
  {const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));kid.line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff}));kid.line.frustumCulled=false;kid.line.visible=false;scene.add(kid.line);
    const f=new THREE.Group();part(SPH,0xffb347,0,0,0,.3,.2,.12,f);part(CONE,0xffb347,-.36,0,0,.16,.22,.05,f).rotation.z=-Math.PI/2;part(SPH,0x21110a,.18,.05,.1,.035,.035,.035,f);f.visible=false;scene.add(f);kid.fish=f;}
  // balon udara dan bintang awan
  {const g=new THREE.Group(),cols=[0xe2574c,0xffd84a,0x4a9be0,0xfff1d6];
    for(let i=0;i<8;i++){const sl=new THREE.Mesh(new THREE.SphereGeometry(2.3,10,14,i*.7854,.7854),mat(cols[i%4]));sl.scale.set(1,1.18,1);sl.position.y=5.3;sl.castShadow=true;g.add(sl);}
    part(CYL,0x8a5a2b,0,2.75,0,.75,.3,.75,g);
    for(let i=0;i<4;i++){const a=i*1.5708+.785,r=part(CYL,0x5d4030,Math.cos(a)*.62,1.9,Math.sin(a)*.62,.025,1.9,.025,g);r.rotation.z=-Math.cos(a)*.12;r.rotation.x=Math.sin(a)*.12;}
    part(BOX,0xc98a4b,0,.5,0,1.5,.9,1.5,g);part(BOX,0x8a5a2b,0,.96,0,1.62,.1,1.62,g);part(BOX,0x8a5a2b,0,.08,0,1.56,.12,1.56,g);
    const fl=part(SPH,basic(0xffb52e),0,2.35,0,.22,.5,.22,g);fl.visible=false;
    const x=BL.x,z=BL.z;g.position.set(x,terrainH(x,z),z);scene.add(g);const b={g,fl,x,z,hx:x,hz:z};kid.bal=b;circles.push(b.c={x,z,r:1.1,top:terrainH(x,z)+1});
    kid.acts.push({label:'Naik balon udara',r:2.9,o:b,ok:()=>!kid.ride,fn:()=>kidOn('balloon',b)});
    const cm=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x9fb4d0,emissiveIntensity:.5});
    [[0,27,13],[-30,10,15],[30,18,14],[MT.x,MT.z,topY+9],[TW.x+5,TW.z,19],[0,-62,11],[ISL.x,ISL.z,15],[-12,60,12]].forEach((q,i)=>{const s=new THREE.Group();part(starGeo,starMat,0,0,0,.5,.5,.5,s);glow(0xffe27a,3,s,0,.7);for(const c of[[-.9,-.75,.7],[0,-.9,.9],[.9,-.75,.65]]){const p=part(SPH,cm,c[0],c[1],0,c[2],c[2]*.6,c[2]*.8,s);p.castShadow=false;}
      s.position.set(q[0],q[2],q[1]);const got=save.ks.indexOf(i)>=0;s.visible=!got;scene.add(s);kid.sky.push({i,g:s,x:q[0],y:q[2],z:q[1],got});});}
  kid.offAct={label:'Turun',fn:()=>kidOff(false)};
  // panah dan tiang cahaya tujuan
  const ar=new THREE.Group();const c1=part(CONE,basic(0xffc93c),0,0,.25,.34,.7,.34,ar);c1.rotation.x=Math.PI/2;c1.scale.z=.12;const c2=part(CONE,basic(0x2a1b4a),0,-.02,.25,.42,.82,.42,ar);c2.rotation.x=Math.PI/2;c2.scale.z=.1;c1.castShadow=c2.castShadow=false;ar.visible=false;scene.add(ar);kid.ar=ar;
  const bc=new THREE.Group(),bm=part(CYL,basic(0xffd84a,{transparent:true,opacity:.3,depthWrite:false}),0,13,0,.3,26,.3,bc);bm.castShadow=false;const rg=new THREE.Mesh(new THREE.TorusGeometry(1.1,.07,6,28),basic(0xffd84a));rg.rotation.x=Math.PI/2;rg.position.y=.25;bc.add(rg);bc.visible=false;scene.add(bc);kid.bc=bc;kid.brg=rg;
  // papan penunjuk
  const tex=(t,left)=>{try{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');if(!x)return null;x.fillStyle='#fff6e2';x.fillRect(0,0,512,128);x.lineWidth=12;x.strokeStyle='#8a5a2b';x.strokeRect(6,6,500,116);x.fillStyle='#2a1b4a';x.font='bold 58px Fredoka, "Baloo 2", "Trebuchet MS", sans-serif';x.textBaseline='middle';x.textAlign='center';x.fillText(t,left?286:226,68);x.fillStyle='#ff7a3d';x.beginPath();if(left){x.moveTo(24,64);x.lineTo(70,30);x.lineTo(70,98);}else{x.moveTo(488,64);x.lineTo(442,30);x.lineTo(442,98);}x.fill();return new THREE.CanvasTexture(c);}catch(e){return null;}};
  const pg=new THREE.PlaneGeometry(1.9,.48);
  const post=(x,z,list)=>{const y=terrainH(x,z);part(CYL,0x8a5a2b,x,y+1.5,z,.09,3,.09,scene);part(SPH,0xffd84a,x,y+3.05,z,.14,.14,.14,scene);circles.push({x,z,r:.18,top:y+3});
    list.forEach((q,i)=>{const b=new THREE.Group();part(BOX,0xfff6e2,.75,0,0,1.9,.48,.07,b);for(const s of[1,-1]){const t=tex(q[0],s<0);if(t){const m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:t}));m.position.set(.75,0,s*.045);if(s<0)m.rotation.y=Math.PI;b.add(m);}}
      b.position.set(x,y+2.7-i*.56,z);b.rotation.y=Math.atan2(q[1]-x,q[2]-z)-Math.PI/2;scene.add(b);});};
  post(-3.4,33.4,[['Hutan Jamur',-34,12],['Padang Rumput',30,18],['Gunung',0,-20],['Dermaga',-4,62]]);
  post(-6.5,38.6,[['Kebun',-17,41.7],['Taman Bermain',PG.x,PG.z+6],['Balon Udara',BL.x,BL.z]]);
  post(-1.6,59,[['Desa',0,34],['Mancing',-4,70]]);
  {const s=spot(-36,-17);post(s[0],s[1],[['Gua Kristal',CV.x,CV.z]]);}
  post(.6,S2.z-31.5,[['Mercusuar',LH.x,LH.z],['Bukit Pegas',S2.x,S2.z],['Nek Sasa',5,S2.z-28]]);
  // batu pijakan penanda jalan
  const segs=[[-.5,37,-3.6,60],[-6.5,25.5,-24,12],[7.5,24,19,17.5],[-3,37,-12.6,39.6],[-3,40,PG.x+2.5,PG.z],[-2.5,S2.z-33,0,S2.z-15],[-2,S2.z-22,-14,S2.z-9],[-14,S2.z-9,-18,S2.z+8],[-18,S2.z+8,LH.x+4,LH.z-6]],pts=[];
  for(const s of segs){const L=Math.hypot(s[2]-s[0],s[3]-s[1]),n=Math.floor(L/1.5);for(let i=0;i<=n;i++){const t=i/n,x=lerp(s[0],s[2],t)+Math.sin(i*2.1)*.22,z=lerp(s[1],s[3],t)+Math.cos(i*1.7)*.22;if(terrainH(x,z)>1.05&&slopeAt(x,z)<.7)pts.push([x,z,i]);}}
  const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1.1,1,9),new THREE.MeshLambertMaterial({color:0xe9e2d2}),Math.max(1,pts.length));im.receiveShadow=true;pts.forEach((p,i)=>{_d.position.set(p[0],terrainH(p[0],p[1])+.02,p[1]);_d.rotation.set(0,p[2],0);const r=.36+(p[2]%3)*.05;_d.scale.set(r,.09,r*.85);_d.updateMatrix();im.setMatrixAt(i,_d.matrix);});im.count=pts.length;scene.add(im);
})();
/*PESTA*/
/*AWAN*/
/*KOPDES*/
/*STUMBLE*/
/*BULAN*/
/*VR*/
/*CERITA*/
/*HIAS*/
function kidAct(){if(kid.ride)return kid.offAct;let b=null,bd=1e9;for(const a of kid.acts){if(!a.ok())continue;const d=Math.hypot(a.o.x-P.x,a.o.z-P.z);if(d<a.r&&d<bd){bd=d;b=a;}}return b;}
function kidOn(k,b){kid.ride=k;kid.rb=b;sfx.check();burst(P.x,P.y+.6,P.z,8,0xffffff,3,.1);
  if(k==='bike'){popo.g.add(b.g);b.g.position.set(0,0,0);b.g.rotation.set(0,0,0);kid.pr=P.rot;toast('Sepeda! Gerakkan arah buat mengayuh. Tombol putar ekor buat bel.',3.6);}
  else if(k==='boat'){popo.g.add(b.g);b.g.position.set(0,-.12,0);b.g.rotation.set(0,0,0);P.x=b.x;P.z=b.z;P.y=.18;kid.bh=b.h;kid.bs=0;kid.from2=P.z>118;P.vx=P.vy=P.vz=0;kid.carryKite=false;toast('Perahu! Arahkan buat mendayung. Dekati pantai atau dermaga buat turun.',4);}
  else if(k==='balloon'){popo.g.add(b.g);b.g.position.set(0,-.05,0);b.g.rotation.set(0,0,0);b.c.top=-99;P.x=b.x;P.z=b.z;P.y=terrainH(b.x,b.z)+.3;kid.fvx=kid.fvy=kid.fvz=0;kid.from2=P.z>118;P.vx=P.vy=P.vz=0;toast('Balon udara! Tahan lompat buat naik, lepas buat turun pelan-pelan.',4.5);}
  else{kid.sa=.3;kid.sp=0;toast('Tekan lompat waktu ayunan lewat bawah supaya makin tinggi!',4);}}
function kidOff(force){const k=kid.ride,b=kid.rb;if(!k)return;
  if(k==='uni'){skyUniOff(false);return;}
  if(k==='bike'){scene.add(b.g);b.x=P.x+Math.cos(P.rot)*1;b.z=P.z-Math.sin(P.rot)*1;b.g.position.set(b.x,terrainH(b.x,b.z),b.z);b.g.rotation.set(0,P.rot,0);kid.ride=null;popo.g.rotation.z=0;sfx.tap();return;}
  if(k==='swing'){kid.ride=null;kid.sw.pv.rotation.x=0;popo.g.rotation.x=0;const x=kid.sw.x,z=kid.sw.z+2;respawn(x,terrainH(x,z),z,.3);sfx.tap();return;}
  if(k==='balloon'){const h=terrainH(P.x,P.z);if(!force&&(h<.8||P.y-h>1.3||slopeAt(P.x,P.z)>.9)){toast(h<.8?'Bawa balon ke atas daratan dulu ya.':'Lepas tombol lompat supaya balon turun dulu.',2.8);return;}
    scene.add(b.g);b.x=P.x;b.z=P.z;const by=Math.max(h,0);b.g.position.set(b.x,by,b.z);b.g.rotation.set(0,0,0);b.fl.visible=false;b.c.x=b.x;b.c.z=b.z;b.c.top=by+1;kid.ride=null;popo.g.rotation.z=0;
    if(h>=.8){const a=P.rot,x=P.x+Math.sin(a)*1.9,z=P.z+Math.cos(a)*1.9;respawn(x,Math.max(terrainH(x,z),h),z,.4);safeA=safeB={x:P.x,y:P.y,z:P.z};}sfx.land();hud();return;}
  let L=null;for(const z of kid.zones)if(Math.hypot(z.x-P.x,z.z-P.z)<5.5)L=[z.x,1,z.z-(z.z>100?-1.2:1.2)];
  if(!L)for(let r=1.5;r<=6&&!L;r+=.75)for(let a=0;a<6.28;a+=.4){const x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r,hh=terrainH(x,z);if(hh>.75&&hh<3.5){L=[x,hh,z];break;}}
  if(!L&&!force){toast('Dekati pantai atau dermaga dulu ya.',2.4);return;}
  scene.add(b.g);b.x=P.x;b.z=P.z;b.h=kid.bh;b.g.position.set(b.x,.05,b.z);b.g.rotation.set(0,b.h,0);kid.ride=null;popo.g.rotation.z=0;
  if(L){respawn(L[0],L[1],L[2],.5);safeA=safeB={x:L[0],y:L[1],z:L[2]};sfx.splash();if((P.z>118)!==kid.from2){if(!save.kc){save.kc=1;persist();}toast(P.z>118?'Kamu mendayung sampai Pulau Senja! Hebat, Kapten!':'Kamu mendayung pulang ke Pulau Embun!',3.6);}hud();}}
function kidHome(){for(const b of kid.boats){b.x=b.hx;b.z=b.hz;b.h=b.hh;b.g.position.set(b.x,.05,b.z);b.g.rotation.set(0,b.h,0);}{const b=kid.bal;b.x=b.hx;b.z=b.hz;const y=terrainH(b.x,b.z);b.g.position.set(b.x,y,b.z);b.c.x=b.x;b.c.z=b.z;b.c.top=y+1;}for(const b of kid.bikes){b.x=b.hx;b.z=b.hz;b.g.position.set(b.x,terrainH(b.x,b.z),b.z);}}
function kidBell(){sfx.bell();burst(P.x,P.y+1.9,P.z,6,0xffe27a,2.5,.1);for(const n of npcs)if(Math.hypot(n.x-P.x,n.z-P.z)<9)n.hop=.6;}
function kidBoat(dt,wx,wz,l,ix){
  if(l>.15){const d=wrapA(Math.atan2(wx,wz)-kid.bh);kid.bh+=clamp(d,-2*dt,2*dt);cam.yaw-=ix*.5*dt;}
  kid.bs+=((l>.15?7.6*l:0)-kid.bs)*Math.min(1,dt*1.3);
  const nx=P.x+Math.sin(kid.bh)*kid.bs*dt,nz=P.z+Math.cos(kid.bh)*kid.bs*dt,lim=starCount()<3&&nz>96&&nz>P.z;
  if(terrainH(nx,nz)<.15&&Math.abs(nx)<125&&nz>-112&&nz<258&&!lim){P.x=nx;P.z=nz;}else{if(kid.bs>2.5){sfx.land();shake=.12;}kid.bs*=.2;if(lim&&kid.hintT<=0){kid.hintT=6;toast('Laut di sana masih gelap. Kumpulkan 3 lentera bintang dulu ya.',3.4);}}
  P.y=.18+Math.sin(T0*2.3)*.07;P.vx=P.vy=P.vz=0;P.rot=kid.bh;P.ground=true;P.on=null;P.jumps=0;P.glide=false;atkQ=false;jumpQ=false;P.atk=0;
  kid.wk-=dt;if(kid.bs>1.2&&kid.wk<=0){kid.wk=.07;const bx=P.x-Math.sin(kid.bh)*1.5,bz=P.z-Math.cos(kid.bh)*1.5;burst(bx+rand(-.4,.4),.12,bz+rand(-.4,.4),1,0xffffff,1,.16);}
  kid.sT=(kid.sT||0)-dt;if(l>.15&&kid.sT<=0){kid.sT=.85;sfx.splash();const sx=Math.cos(kid.bh),sz=-Math.sin(kid.bh);for(const s of[-1,1])burst(P.x+sx*s*1.5,.15,P.z+sz*s*1.5,4,0xbfe6ff,2.5,.1);}
}
function kidFly(dt,wx,wz,l,ix){
  const up=inp.jump,wind=Math.sin(T0*.23)*.5;if(l>.15)cam.yaw-=ix*.5*dt;
  kid.fvx+=((wx*6.2+wind)-kid.fvx)*Math.min(1,dt*.9);kid.fvz+=((wz*6.2+Math.cos(T0*.17)*.4)-kid.fvz)*Math.min(1,dt*.9);
  kid.fvy+=((up?5.2:-2.4)-kid.fvy)*Math.min(1,dt*1.6);
  let nx=P.x+kid.fvx*dt,nz=P.z+kid.fvz*dt;const lim=starCount()<3&&nz>96&&nz>P.z;
  if(Math.abs(nx)>125||nz<-112||nz>258||lim){nx=P.x;nz=P.z;kid.fvx*=-.3;kid.fvz*=-.3;if(kid.hintT<=0){kid.hintT=6;toast(lim?'Langit di sana masih gelap. Kumpulkan 3 lentera bintang dulu ya.':'Angin mendorong balon kembali ke pulau.',3.2);}}
  let fl=Math.max(terrainH(nx,nz),0)+.3;for(const b of boxes)if(nx>b.x0-.8&&nx<b.x1+.8&&nz>b.z0-.8&&nz<b.z1+.8)fl=Math.max(fl,b.y1+.3);
  if(fl>P.y+1.2&&fl>Math.max(terrainH(P.x,P.z),0)+1.6){nx=P.x;nz=P.z;kid.fvx*=-.2;kid.fvz*=-.2;fl=P.y;}
  P.x=nx;P.z=nz;P.y=clamp(P.y+kid.fvy*dt,fl,46);if(P.y<=fl&&kid.fvy<0)kid.fvy=0;if(P.y>=46&&kid.fvy>0)kid.fvy=0;
  P.vx=P.vy=P.vz=0;P.ground=true;P.on=null;P.jumps=0;P.glide=false;atkQ=false;jumpQ=false;P.atk=0;if(l>.15)P.rot+=wrapA(Math.atan2(wx,wz)-P.rot)*Math.min(1,dt*3);
  const b=kid.rb;b.fl.visible=up;if(up){b.fl.scale.y=.5+Math.random()*.25;kid.wk-=dt;if(kid.wk<=0){kid.wk=.28;sfx.step();}}
  for(const s of kid.sky){if(s.got)continue;if(Math.hypot(s.x-P.x,s.z-P.z)<2.8&&Math.abs(s.y-(P.y+2))<4.2){s.got=true;s.g.visible=false;save.ks.push(s.i);save.coins+=5;persist();sfx.star();burst(s.x,s.y,s.z,22,0xffe27a,6,.16);toast(save.ks.length>=8?'Semua bintang awan terkumpul! Kamu pilot hebat.':'Bintang awan '+save.ks.length+' dari 8!',3);hud();}}
}
function kidSwing(dt){const w=kid.sw;kid.sp+=dt*2.5;const sn=Math.sin(kid.sp);
  if(jumpQ){jumpQ=false;if(Math.abs(sn)<.5){kid.sa=Math.min(1.15,kid.sa+.17);sfx.jump();burst(P.x,P.y+.3,P.z,4,0xffffff,2,.1);}else kid.sa*=.92;}
  kid.sa=Math.max(.2,kid.sa-dt*.035);const a=sn*kid.sa;w.pv.rotation.x=-a;
  P.x=w.x;P.z=w.z+Math.sin(a)*2.5;P.y=w.y-Math.cos(a)*2.5+.05;P.vx=P.vy=P.vz=0;P.rot=0;P.ground=false;P.on=null;P.glide=false;atkQ=false;P.atk=0;
  if(Math.abs(sn)>.98&&kid.sa>.8&&!kid.wi){kid.wi=true;sfx.jump2();burst(P.x,P.y+1,P.z,6,0xffe27a,3,.1);}if(Math.abs(sn)<.3)kid.wi=false;
  if(kid.sa>=1.1&&!save.ka){save.ka=1;persist();toast('Wiii! Tinggi sekali! Kamu jago main ayunan.',3.2);}
}
function kidAnim(dt){const m=popo;
  if(kid.ride==='bike'){const b=kid.rb,sp=Math.hypot(P.vx,P.vz);m.body.position.y+=.34;for(const w of b.wh)w.rotation.x+=sp*dt/.36;const tr=wrapA(P.rot-kid.pr)/Math.max(dt,.001);kid.pr=P.rot;kid.lean+=(clamp(-tr*.09,-.3,.3)*Math.min(1,sp/6)-kid.lean)*Math.min(1,dt*6);m.g.rotation.z=kid.lean;m.arms[0].rotation.set(-1.2,0,-.25);m.arms[1].rotation.set(-1.2,0,.25);const c=Math.sin(P.anim*13);m.legs[0].rotation.x=sp>.5?c*.8:.3;m.legs[1].rotation.x=sp>.5?-c*.8:-.3;m.tail.rotation.x=1.1;}
  else if(kid.ride==='boat'){const b=kid.rb,r=Math.sin(T0*6)*Math.min(1,kid.bs/4);m.g.rotation.z=Math.sin(T0*1.7)*.05;m.body.position.y+=.22;b.oars[0].rotation.set(0,r*.7,-.25+Math.cos(T0*6)*.2*Math.min(1,kid.bs/4));b.oars[1].rotation.set(0,-r*.7,.25-Math.cos(T0*6)*.2*Math.min(1,kid.bs/4));m.arms[0].rotation.set(-1+r*.5,0,-.5);m.arms[1].rotation.set(-1+r*.5,0,.5);m.legs[0].rotation.x=m.legs[1].rotation.x=-1.3;}
  else if(kid.ride==='balloon'){m.g.rotation.z=Math.sin(T0*.9)*.04+clamp(-kid.fvx*.012,-.1,.1);m.g.rotation.x=clamp(kid.fvz*.012,-.1,.1);m.arms[0].rotation.set(-1.1,0,-.6);m.arms[1].rotation.set(-1.1,0,.6);m.legs[0].rotation.x=m.legs[1].rotation.x=0;}
  else if(kid.ride==='swing'){m.g.rotation.z=0;m.g.rotation.x=kid.sw.pv.rotation.x;m.arms[0].rotation.set(0,0,-2.6);m.arms[1].rotation.set(0,0,2.6);m.legs[0].rotation.x=m.legs[1].rotation.x=-1.2+kid.sw.pv.rotation.x;}
  else if(kid.ride==='uni'){const u=SKYR.u;m.g.rotation.x=0;m.g.rotation.z=u?-u.tilt*.55:0;m.body.position.y+=.5;const pd=Math.sin(T0*9)*.5;m.legs[0].rotation.x=pd;m.legs[1].rotation.x=-pd;m.legs[0].position.y=m.legs[1].position.y=.36+.42;m.arms[0].rotation.set(0,0,-1.3-(u?u.tilt*.5:0));m.arms[1].rotation.set(0,0,1.3-(u?u.tilt*.5:0));}
  else{m.g.rotation.z=0;m.g.rotation.x=0;if(m.legs[0].position.y!==.36)m.legs[0].position.y=m.legs[1].position.y=.36;}
  for(const b of kid.boats)if(kid.rb!==b||kid.ride!=='boat'){b.g.position.y=.05+Math.sin(T0*1.9+b.hx)*.05;b.g.rotation.z=Math.sin(T0*1.3+b.hx)*.04;}
  for(const s of kid.sky)if(!s.got){s.g.rotation.y=Math.sin(T0*.8+s.i)*.5;s.g.position.y=s.y+Math.sin(T0*1.2+s.i)*.3;}
  for(const n of npcs)if(n.hop>0){n.hop-=dt;n.g.position.y+=Math.abs(Math.sin(n.hop*10.5))*.45;}
  // layang-layang
  const k=kid.kg;k.visible=kid.kl.visible=kid.kite;if(kid.kite){const sp=Math.hypot(P.vx,P.vz)+(kid.ride==='boat'?kid.bs:0);kid.kh+=((sp>3?6.5:1.2)-kid.kh)*Math.min(1,dt*(sp>3?.9:.5));const tx=P.x-Math.sin(P.rot)*(1.5+kid.kh*.55)+Math.sin(T0*1.3)*.6,ty=P.y+1.6+kid.kh+Math.sin(T0*2.1)*.25,tz=P.z-Math.cos(P.rot)*(1.5+kid.kh*.55)+Math.cos(T0*1.1)*.6,q=Math.min(1,dt*3);kid.kx+=(tx-kid.kx)*q;kid.ky+=(ty-kid.ky)*q;kid.kz+=(tz-kid.kz)*q;k.position.set(kid.kx,kid.ky,kid.kz);k.rotation.set(-.5,Math.atan2(P.x-kid.kx,P.z-kid.kz),Math.sin(T0*2.4)*.25);
    const a=kid.kl.geometry.attributes.position;a.setXYZ(0,P.x,P.y+1.1,P.z);a.setXYZ(1,kid.kx,kid.ky-.3,kid.kz);a.needsUpdate=true;if(kid.kh>5&&state==='play'){const was=save.kk;save.kk+=dt;if(was<20&&save.kk>=20)persist();}}
  // ikan loncat
  if(kid.fj>0){kid.fj-=dt*1.3;const t=1-Math.max(0,kid.fj),f=kid.fish;f.visible=kid.fj>0;f.position.set(lerp(kid.fx,P.x,t),.3+Math.sin(t*3.14)*2.6+t*1.2,lerp(kid.fz,P.z,t));f.rotation.z=T0*9;}
  // panah tujuan
  const g=kid.goal,ar=kid.ar,bc=kid.bc;let on=false;if(g&&g.x!==undefined&&state==='play'&&kid.ride!=='swing'){const dx=g.x-P.x,dz=g.z-P.z,d=Math.hypot(dx,dz);bc.visible=d>3.5&&d<140;if(bc.visible){bc.position.set(g.x,Math.max(0,terrainH(g.x,g.z)),g.z);kid.brg.scale.setScalar(1+Math.sin(T0*4)*.15);}
    if(d>5){on=true;const a=Math.atan2(dx,dz),r=1.7+Math.sin(T0*5)*.18+(kid.pulse>0?Math.sin(T0*14)*.25:0);ar.position.set(P.x+Math.sin(a)*r,P.y+.35+(kid.ride==='boat'?.5:0),P.z+Math.cos(a)*r);ar.rotation.y=a;ar.scale.setScalar(kid.pulse>0?1.5:1.1);}}else bc.visible=false;
  ar.visible=on;if(kid.pulse>0)kid.pulse-=dt;
}
function nearestOf(list,f){let b=null,bd=1e9;for(const o of list){if(!f(o))continue;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;b=o;}}return b;}
function goal(){const g=goalBase(),il=isleNow();if(il>5||kid.ride||racing||kid.carry)return g;const sg=seruGoal();if(sg)return sg;if(il===0){const dg=dtGoal();if(dg&&(g.x===undefined||/^(Semua beres|Masih ada misi|Ada lomba seru)/.test(g.t)||dtFound()>0))return dg;}const c=cerGoal(il);if(!c)return g;return(g.x===undefined||/^(Semua beres|Masih ada misi|Ada lomba seru)/.test(g.t))?c:Object.assign({},g,{t:g.t+' \u00b7 '+c.s});}
function goalBase(){const s=save,sc=starCount(),N=id=>npcs.find(n=>n.id===id),T=(e,t,o)=>o?{e,t,x:o.x,z:o.z}:{e,t},on2=P.z>118,isl=o=>(o.z>118)===on2,ps=id=>pickStars.find(q=>q.id===id);
  if(P.z<-700)return bulGoal();
  if(P.x>120)return P.z<-230?stGoal():P.z<-90?kopGoal():skyGoal();
  if(!kid.ride&&P.x<-112)return pestaGoal();
  if(kid.ride==='swing')return T('\u{1F3A0}','Tekan lompat waktu lewat bawah. Tombol hijau buat turun');
  if(kid.ride==='balloon'){const q=nearestOf(kid.sky,o=>!o.got);return q?T('\u{1F388}','Ambil bintang awan '+s.ks.length+'/8. Tahan lompat buat naik',q):T('\u{1F388}','Terbang bebas! Turun di daratan pakai tombol hijau');}
  if(kid.carry){const t=N(PKT[s.kn%6]);return isl(t)?T('\u{1F4E6}','Antar paket ke '+t.name.trim(),t):T('⛵','Paket untuk '+t.name.trim()+' di pulau seberang. Naik perahu!',on2?N('lalo2'):N('lalo'));}
  if(kid.ducks.some(d=>d.st===1))return on2?T('⛵','Antar anak bebek pulang ke Pulau Embun',N('lalo2')):T('\u{1F425}','Antar anak bebek ke Bu Wiwi',N('wiwi'));
  if(racing)return T('\u{1F3C1}','Lewati cincin emas!',rings[raceI]);
  if(on2){
    if(!s.stars.leaves){if(!s.q.leaf)return T('\u{1F4AC}','Sapa Nek Sasa',N('sasa'));const l=nearestOf(leaves,o=>!o.got);return l?T('\u{1F342}','Ambil daun emas '+s.leaves.length+'/8',l):T('\u{1F4AC}','Bawa daun emas ke Nek Sasa',N('sasa'));}
    if(!s.stars.glide)return P.y>5&&Math.hypot(P.x-S2.x,P.z-S2.z)<11?T('\u{1FA82}','Lompat di pegas besar, lalu tahan lompat lewat cincin',S2):T('\u{1FA82}','Naik ke bukit lewat pegas merah',{x:S2.x,z:S2.z-12.4});
    if(!s.stars.light)return T('\u{1F5FC}','Panjat mercusuar sampai puncak',ps('light'));
  }else{
    if(s.q.mush===0)return T('\u{1F4AC}','Sapa Kakek Tempu',N('tempu'));
    if(s.q.mush===1){const m=nearestOf(mush,o=>!o.got);return m&&s.mush.length<5?T('\u{1F344}','Ambil jamur biru '+s.mush.length+'/5',m):T('\u{1F4AC}','Bawa jamur ke Kakek Tempu',N('tempu'));}
    if(s.q.slime===0)return T('\u{1F4AC}','Sapa Bu Wiwi',N('wiwi'));
    if(s.q.slime===1){const q=s.kills<s.need?nearestOf(slimes,o=>o.alive&&o.z<118):null;return q?T('\u{1F300}','Usir Gumpil pakai putar ekor, sisa '+(s.need-s.kills),q):T('\u{1F4AC}','Kembali ke Bu Wiwi',N('wiwi'));}
    if(!s.stars.race)return T('\u{1F3C1}','Ajak Kiki balapan',N('kiki'));
    if(!s.stars.boss)return boss.state!=='sleep'?T('☁️','Tunggu Gumpal turun, lalu putar ekor',MT):Math.hypot(P.x-MT.x,P.z-MT.z)<9&&P.y>topY-1?T('☁️','Dekati Gumpal di puncak',MT):T('⛰️','Lompat di jamur raksasa ke puncak gunung',{x:0,z:MT.z+11.4});
    if(!s.stars.tower)return T('\u{1F3F0}','Ambil lentera di puncak menara',ps('tower'));
    if(!s.stars.islet)return T('\u{1F3DD}️','Ambil lentera di pulau kecil',ps('islet'));
    if(sc<9)return T('⛵','Ke Pulau Senja: naik perahu Pak Lalo',N('lalo'));
  }
  if(!on2){const d=nearestOf(kid.ducks,o=>o.st===0);if(d)return T('\u{1F425}','Cari anak bebek '+s.kd.length+'/5',d);}
  const r=nearestOf(kid.hide,o=>!o.got&&isl(o));if(r)return T('\u{1F430}','Cari kelinci yang sembunyi '+s.kh.length+'/7',r);
  const x=nearestOf(kid.xs,o=>!o.got&&isl(o));if(x)return T('\u{1F48E}','Putar ekor di tanda silang merah '+s.kx.length+'/5',x);
  if(!on2){const p=nearestOf(kid.plots,o=>o.st<2);if(p)return T('\u{1F33B}','Tanam bunga di kebun '+s.kp.length+'/6',p);
    if(s.kn<6)return T('\u{1F4E6}','Ambil paket di kotak pos',kid.mail);if(!s.ka)return T('\u{1F3A0}','Main ayunan di taman',PG);}
  if(!on2&&s.ks.length<8&&kid.bal.z<118)return T('\u{1F388}','Naik balon udara, ambil bintang awan '+s.ks.length+'/8',kid.bal);
  if(s.kf<10)return T('\u{1F41F}','Mancing di ujung dermaga '+s.kf+'/10',kid.zones[on2?1:0]);
  if(!s.kc)return T('⛵','Dayung perahu sendiri ke pulau seberang',kid.boats[on2?1:0]);
  if(on2&&(s.kn<6||!s.ka||s.kp.length<6||s.kd.length<5||sc<9||s.kh.length<7||s.kx.length<5))return T('⛵','Masih ada misi di Pulau Embun. Naik perahu!',N('lalo2'));
  if(!on2&&(sc<9||s.kh.length<7||s.kx.length<5))return T('⛵','Masih ada misi di Pulau Senja. Naik perahu!',N('lalo'));
  if(!on2&&lombaWins()<4)return T('\u{1F3AA}','Ada lomba seru di Pulau Pesta. Naik kapal hias!',pesta.fer[0]);
  return T('\u{1F389}','Semua beres! Main bebas ya');}
function areaOf(){const x=P.x,z=P.z;
  if(z<-700)return['Bulan',BUL.wave>0?'Jaga Markas':'Kawah Tenang'];
  if(x>120&&P.z<-230)return['Stumble Popo',STB.r>=0?STB.rounds[STB.r].name:'Gerbang Babak'];
  if(x>120&&P.z<-90)return['Pulau Kopdes',KOP.names[Math.min(KOP.FIN,KOP.st)]];
  if(x>120)return['Pulau Awan',SKYR.names[Math.min(SKYR.FIN,SKYR.st)]];
  if(x<-112)return['Pulau Pesta','Ikut lomba dan sentuh semuanya'];
  if(z>118){if(Math.hypot(x-LH.x,z-LH.z)<9)return['Mercusuar','Panjat sampai puncak'];if(Math.hypot(x-S2.x,z-S2.z)<11&&P.y>5)return['Bukit Pegas','Lompat dan meluncur lewat cincin'];if(z<S2.z-25)return['Dermaga Senja','Sapa Nek Sasa'];return['Padang Senja','Cari daun emas'];}
  if(z>98||Math.hypot(x,z)>80)return['Laut Biru','Dayung perahumu'];
  if(Math.hypot(x-CV.x,z-CV.z)<7.5)return['Gua Kristal','Kumpulkan kristal'];
  if(z<-56)return['Pantai Rahasia','Kumpulkan kerang'];
  if(Math.hypot(x-MT.x,z-MT.z)<24)return['Gunung Gumpal','Naik ke puncak'];
  if(Math.hypot(x-TW.x,z-TW.z)<7)return['Menara Tua','Panjat sampai atas'];
  if(Math.hypot(x-PG.x,z-PG.z)<7)return['Taman Bermain','Coba ayunan dan layang-layang'];
  if(Math.hypot(x+16.8,z-41.7)<4.5)return['Kebun Desa','Gali, tanam, lalu siram'];
  if(z>55)return['Dermaga','Naik perahu atau mancing'];
  if(Math.hypot(x,z-27)<15)return['Desa Embun','Sapa warga bertanda seru'];
  if(x<-16)return['Hutan Jamur','Cari jamur biru'];
  if(x>12)return['Padang Rumput','Usir Gumpil dan balapan'];
  return['Pulau Embun','Jelajahi pulau'];}
function hint(){const g=kid.goal||goal();kid.pulse=4;let t=g.e+' '+g.t+'.';if(g.x!==undefined){const d=Math.hypot(g.x-P.x,g.z-P.z);t+=d>5?' Ikuti panah kuning ya!':' Sudah dekat sekali!';}toast(t,4.5);sfx.check();}
// ================= bos Gumpal
const bossMat=new THREE.MeshLambertMaterial({color:0x4b556e});
const boss={g:new THREE.Group(),x:MT.x,z:MT.z,y:topY+7,state:'sleep',hp:3,t:0,n:0,st:0,marks:[],face:null};
(()=>{const g=boss.g;part(SPH,bossMat,0,0,0,1.5,1.15,1.3,g);part(SPH,bossMat,-1.25,-.15,0,1,.85,1,g);part(SPH,bossMat,1.25,-.15,.1,1,.85,1,g);part(SPH,bossMat,-.6,.75,-.1,.95,.8,.9,g);part(SPH,bossMat,.65,.7,0,1,.8,.9,g);
  part(SPH,bossMat,0,.2,-.9,1.2,.9,.9,g);part(SPH,bossMat,-1.9,.1,-.3,.6,.5,.6,g);part(SPH,bossMat,1.95,.05,-.2,.62,.52,.6,g);part(SPH,bossMat,0,1.25,-.2,.7,.55,.65,g);
  for(let i=0;i<3;i++){const b=part(CONE,basic(0xffe27a),(i-1)*.95,-1.15,.2,.16,.6,.16,g);b.rotation.z=Math.PI+(i-1)*.25;}
  const f=new THREE.Group();g.add(f);boss.face=f;
  for(const s of[-1,1]){part(SPH,0xffffff,s*.5,.1,1.2,.32,.34,.14,f).castShadow=false;const e=part(SPH,0x1b2030,s*.5,.06,1.32,.15,.17,.06,f);part(SPH,eyeHi,.3*s,.35,.6,.3,.3,.3,e);const b=part(BOX,0x1b2030,s*.5,.54,1.25,.66,.13,.08,f);b.rotation.z=-s*.4;part(SPH,0xff8fa3,s*.95,-.2,1.05,.16,.1,.06,f);}
  part(BOX,0x1b2030,0,-.5,1.2,.55,.1,.08,f);
  g.position.set(boss.x,boss.y,boss.z);scene.add(g);
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.RingGeometry(1.2,1.6,28),basic(0xff4d5e,{transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
    const bolt=part(CYL,basic(0xfff3a0),0,0,0,.35,10,.35,scene);bolt.visible=false;boss.marks.push({ring,bolt,t:0,on:false,x:0,z:0,flash:0});}
})();

// ================= partikel
const parts=[];for(let i=0;i<80;i++){const m=softTex?new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:0xffffff,transparent:true,depthWrite:false})):new THREE.Mesh(ICO,basic(0xffffff));m.visible=false;scene.add(m);parts.push({m,life:0,vx:0,vy:0,vz:0,s:.1});}
let pi=0;const PK=softTex?3:1;
function burst(x,y,z,n,color,spd,size){for(let i=0;i<n;i++){const p=parts[pi=(pi+1)%parts.length],a=rand(0,6.28),v=rand(.3,1)*(spd||4);p.m.material.color.setHex(color);p.m.position.set(x,y,z);p.vx=Math.cos(a)*v;p.vz=Math.sin(a)*v;p.vy=rand(1,4);p.life=rand(.35,.7);p.s=(size||.13)*rand(.7,1.3)*PK;p.m.visible=true;}}
function updParts(dt){for(const p of parts){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue;}p.vy-=9*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;const k=p.s*clamp(p.life*3,0,1);p.m.scale.set(k,k,k);}}
const motes=(()=>{if(!softTex)return null;const n=70,a=new Float32Array(n*3),base=[];for(let i=0;i<n;i++)base.push([rr(0,36),rr(0,9),rr(0,36),rr(0,6.28)]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:softTex,size:.2,transparent:true,opacity:.8,depthWrite:false,color:0xfffbe0}));m.frustumCulled=false;scene.add(m);return{m,a,base,n};})();
function updMotes(){if(!motes)return;const a=motes.a;for(let i=0;i<motes.n;i++){const b=motes.base[i],w=v=>((v%36)+36)%36-18;
  a[i*3]=P.x+w(b[0]+T0*.35+Math.sin(T0*.5+b[3])*.8-P.x);a[i*3+2]=P.z+w(b[2]+Math.cos(T0*.4+b[3])*.8-P.z);a[i*3+1]=P.y+((b[1]+Math.sin(T0*.6+b[3])*.5-P.y)%9+9)%9-1.5;}
  motes.m.geometry.attributes.position.needsUpdate=true;}

// ================= keadaan
let state='menu',T0=0,shake=0,toastT=0,raceT=0,raceI=0,racing=false,safeT=0,starT=0,hitT=0,lastNear=null,blinkT=2,dustT=0,comboN=0,comboT=0,dashQ=false,nightK=0,r2i=0,ambT=3,songT=0,stepS=1;
const P={x:0,y:0,z:34,vx:0,vy:0,vz:0,rot:Math.PI,ground:false,on:null,jumps:0,coy:0,buf:0,inv:0,kb:0,atk:0,atkCd:0,hearts:3,anim:0,land:0,dash:0,dashCd:0,dvx:0,dvz:0,wall:0,wnx:0,wnz:0,wj:false,airDash:false,glide:false};
let safeA={x:0,y:0,z:34},safeB=safeA;
const cam={yaw:0,pitch:.38,dist:13,x:0,y:0,z:0,ly:0,cg:1};
const keys={},inp={x:0,y:0,jump:false};let jumpQ=false,atkQ=false,talkQ=false;
const joy={id:null,bx:0,by:0,x:0,y:0},drag={id:null,x:0,y:0};

function toast(t,secs){const e=$('toast');e.textContent=t;e.classList.add('on');toastT=secs||2.6;}
const HEART='<svg viewBox="0 0 24 24"><path d="M12 20.6C6.2 16.4 3 13 3 9.2 3 6.6 5 4.8 7.3 4.8c1.9 0 3.6 1 4.7 2.7 1.1-1.7 2.8-2.7 4.7-2.7C19 4.8 21 6.6 21 9.2c0 3.8-3.2 7.2-9 11.4z" fill="#ff4f6d" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const STARP='M12 1.8l3 6.3 6.9.9-5 4.8 1.3 6.9L12 17.4l-6.2 3.3 1.3-6.9-5-4.8 6.9-.9z';
let hudC=-1,hudS=-1,hudH='';
function bump(id){const e=$(id);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');}
function hud(){
  const n=Math.max(3,P.hearts),hk=P.hearts+'/'+n;
  if(hk!==hudH){hudH=hk;let h='';for(let i=0;i<n;i++)h+=i<P.hearts?HEART:HEART.replace('<svg','<svg class="off"');$('hearts').innerHTML=h;}
  if(save.coins!==hudC){if(hudC>=0)bump('chipC');hudC=save.coins;$('coins').textContent=hudC;}
  const sc=starCount();if(sc!==hudS){if(hudS>=0)bump('chipS');hudS=sc;$('stars').textContent=sc;}
  let q='';
  if(racing)q='Balapan: cincin '+raceI+'/8, sisa '+Math.ceil(raceT)+' detik';
  else if(boss.state!=='sleep'&&boss.state!=='happy')q='Gumpal: '+'●'.repeat(boss.hp)+'○'.repeat(3-boss.hp)+'. Tunggu dia turun, lalu putar ekor!';
  else if(P.z>118)q=save.q.leaf===1&&!save.stars.leaves?'Daun emas '+save.leaves.length+'/8 di Pulau Senja':'Pulau Senja punya 3 lentera: Nek Sasa, puncak mercusuar, dan cincin emas dari atas bukit';
  else if(save.q.mush===1)q='Jamur biru '+save.mush.length+'/5 di hutan barat';
  else if(save.q.slime===1)q='Usir Gumpil '+Math.min(5,5-(save.need-save.kills))+'/5 di padang timur';
  else if(sc>=9)q='Semua lentera bintang sudah pulang!';
  else if(save.stars.boss)q='Naik perahu Pak Lalo di pantai selatan ke Pulau Senja';
  else if(sc>=3&&!save.stars.boss)q='Naik ke puncak gunung dan hadapi Gumpal!';
  else if(save.q.shell===1)q='Kerang '+save.shells.length+'/6 di pantai utara, di balik gunung';
  else if(save.q.crys===1)q='Kristal '+save.crys.length+'/5 di gua barat laut';
  else q='Cari lentera bintang. Ngobrol dengan warga yang ada tanda seru kuning.';
  if(kid.goal&&!(boss.state!=='sleep'&&boss.state!=='happy'))q=kid.goal.e+' '+kid.goal.t;
  $('questT').textContent=q;hudDaily();
}
function hudDaily(){const d=save.daily,D=DAILY[d.i];$('dailyT').textContent=d.done?'Selesai! Hebat!':D.t+' '+Math.min(d.p,D.n)+'/'+D.n;$('dailyB').style.width=(d.done?100:Math.round(d.p/D.n*100))+'%';}
function dailyAdd(k,n){const d=save.daily,D=DAILY[d.i];if(d.done||D.k!==k)return;d.p+=n;if(d.p>=D.n){d.done=true;d.streak++;save.coins+=15;persist();sfx.win();toast('Tantangan hari ini selesai! Hadiah 15 koin.',4);hud();}else if(d.p%5===0)persist();hudDaily();dailyPop();}
let dailyT_=0;function dailyPop(){$('daily').classList.add('pop');dailyT_=5;}
function comboAdd(){comboN++;comboT=1.7;if(comboN>=3){const e=$('combo');let s='Combo x'+comboN;if(comboN%5===0){save.coins+=2;s+='  +2 koin';}e.textContent=s;e.classList.add('on');}}
function pct(){return Math.round((starCount()+save.shells.length+save.crys.length+save.leaves.length+(save.own.length-1)+Object.keys(save.st).length)/(35+STK.length)*100);}
function statText(){return 'Tamat '+pct()+'%'+(save.best?' · Rekor balap '+save.best+' detik':'')+' · Stiker '+Object.keys(save.st).length+' dari '+STK.length;}
const SC={syal:0x2ec4b6,merah:0xe2574c,ungu:0x8a6be0,emas:0xffc93c};
const ITEMS=[{id:'syal',slot:'scarf',n:'Syal toska',p:0,c:'#2ec4b6'},{id:'merah',slot:'scarf',n:'Syal merah',p:8,c:'#e2574c'},{id:'ungu',slot:'scarf',n:'Syal ungu',p:8,c:'#8a6be0'},{id:'emas',slot:'scarf',n:'Syal emas',p:15,c:'#ffc93c'},{id:'topi',slot:'hat',n:'Topi jerami',p:20,c:'#e8c877'},{id:'mahkota',slot:'hat',n:'Mahkota',p:40,c:'#ffd84a'},{id:'kacamata',slot:'acc',n:'Kacamata keren',p:25,c:'#2a1b4a'},{id:'jubah',slot:'cape',n:'Jubah kristal',p:-1,c:'#66e0ff'}];
function applyWear(){const w=save.wear;scarfMat.color.setHex(SC[w.scarf]||SC.syal);popo.hats.topi.visible=w.hat==='topi';popo.hats.mahkota.visible=w.hat==='mahkota';popo.hats.kacamata.visible=w.acc==='kacamata';popo.cape.visible=w.cape==='jubah';}
function renderShop(){$('shopCoins').textContent='Koinmu: '+save.coins;let h='';for(const it of ITEMS){const own=save.own.indexOf(it.id)>=0,on=save.wear[it.slot]===it.id;h+='<button class="it'+(own?' own':it.p<0?' lock':'')+(on?' on':'')+'" data-id="'+it.id+'"><i style="background:'+it.c+'">'+({scarf:'\u{1F9E3}',hat:it.id==='mahkota'?'\u{1F451}':'\u{1F452}',acc:'\u{1F576}\uFE0F',cape:'\u{1F48E}'}[it.slot]||'')+'</i><span>'+it.n+'<small>'+(on?'Dipakai':own?'Punya, ketuk buat pakai':it.p<0?'Hadiah 5 kristal gua':it.p+' koin')+'</small></span></button>';}$('shopGrid').innerHTML=h;}
function shopClick(id){const it=ITEMS.find(q=>q.id===id);if(!it)return;const own=save.own.indexOf(id)>=0;
  if(!own){if(it.p<0){toast('Jubah ini hadiah kalau kamu bawa 5 kristal gua.',2.6);return;}if(save.coins<it.p){toast('Koinmu belum cukup. Kurang '+(it.p-save.coins)+' koin.',2.6);sfx.hurt();return;}save.coins-=it.p;save.own.push(id);sfx.star();}else sfx.tap();
  save.wear[it.slot]=(own&&save.wear[it.slot]===id&&it.slot!=='scarf')?'':id;persist();applyWear();renderShop();hud();}
function openShop(){state='shop';renderShop();show('shop');}
/*SKIN*/
function fillEndStars(){let h='';const n=starCount();for(let i=0;i<9;i++)h+='<svg viewBox="0 0 24 24"><path d="'+STARP+'" fill="'+(i<n?'#ffd84a':'#d9d2c2')+'" stroke="'+(i<n?'#e39a12':'#bdb5a3')+'" stroke-width="1.2" stroke-linejoin="round"/></svg>';$('endStars').innerHTML=h;}
function giveStar(id,x,y,z){
  if(save.stars[id])return;save.stars[id]=1;persist();sfx.star();burst(x,y,z,24,0xffe27a,6,.18);
  const n=starCount();$('starBn').textContent=n+' dari 9';$('starB').classList.add('on');starT=2.3;if(n===3)toast('Jamur raksasa tumbuh di gunung!',4);
  hud();refreshWorld();
}
function refreshWorld(){
  bigSpring.on=starCount()>=3;bigSpring.g.visible=bigSpring.on;
  lanterns.forEach((l,i)=>{const on=starCount()>i;l.b.material=on?lampOn:lampOff;if(l.gl)l.gl.visible=on;});
  for(const s of pickStars)s.g.visible=!save.stars[s.id];
  for(const q of rings2)q.m.visible=!save.stars.glide;
  for(const n of npcs){let m=false;
    if(n.id==='tempu')m=save.q.mush<2;else if(n.id==='wiwi')m=save.q.slime<2;else if(n.id==='kiki')m=!save.stars.race;else if(n.id==='moli')m=save.q.crys<2;else if(n.id==='bubu')m=save.q.shell<2;else if(n.id==='lalo')m=starCount()>=3&&!(save.stars.leaves&&save.stars.light&&save.stars.glide);else if(n.id==='lalo2')m=false;else if(n.id.slice(0,3)==='ps_')m=!(save.lm&&save.lm[n.id.slice(3)]);else if(n.id==='sasa')m=!save.stars.leaves;else m=!save.stars.boss;
    n.mark.visible=m;}
  if(save.stars.boss){boss.state='happy';bossMat.color.setHex(0xffffff);}
}

// ================= dialog
let dlg=null;
function say(name,lines,done){dlg={name,lines,i:0,done,t:0};state='talk';lastNear=null;$('bAtk').classList.remove('talk');{const u=portraits[name]||portraits.Cerita;$('dlgAv').style.backgroundImage=u?'url('+u+')':'';}$('dlg').classList.add('on');$('prompt').classList.remove('on');showLine();}
function showLine(){$('dlgName').textContent=dlg.name;$('dlgText').textContent=dlg.lines[dlg.i];dlg.t=.25;sfx.tap();}
function nextLine(){if(!dlg||dlg.t>0)return;dlg.i++;if(dlg.i>=dlg.lines.length){const d=dlg.done;dlg=null;$('dlg').classList.remove('on');state='play';if(d)d();hud();}else showLine();}
function talk(n){
  if(n.id.slice(0,3)==='ps_'){pestaTalk(n);return;}
  const s=save,sc=starCount();
  if(n.id==='tempu'){
    if(s.q.mush===0)say(n.name,['Halo Popo! Aku Kakek Tempu.','Gumpal si awan badai mencuri lentera bintang kita.','Aku bisa bikin satu lentera baru. Tolong ambilkan 5 jamur biru di hutan sebelah barat ya!'],()=>{s.q.mush=1;persist();});
    else if(s.q.mush===1&&s.mush.length<5)say(n.name,['Jamur birunya baru '+s.mush.length+' dari 5. Cari lagi di hutan barat ya.']);
    else if(s.q.mush===1)say(n.name,['Wah, jamurnya lengkap!','Ini lentera bintang buat kamu.'],()=>{s.q.mush=2;giveStar('mush',n.x,n.y+2,n.z);});
    else say(n.name,['Terima kasih, Popo. Hati-hati di gunung ya!']);
  }else if(n.id==='wiwi'){
    if(s.q.slime===0)say(n.name,['Kwek! Aku Bu Wiwi.','Padang rumput di timur penuh Gumpil nakal, anak buah Gumpal.','Tolong usir 5 Gumpil ya. Putar ekormu di dekat mereka atau injak dari atas!'],()=>{s.q.slime=1;s.need=s.kills+5;persist();});
    else if(s.q.slime===1&&s.kills<s.need)say(n.name,['Masih ada '+(s.need-s.kills)+' Gumpil lagi. Semangat!']);
    else if(s.q.slime===1)say(n.name,['Kwek kwek! Padang rumput aman lagi.','Ini lentera bintang yang kutemukan kemarin.'],()=>{s.q.slime=2;giveStar('slime',n.x,n.y+2,n.z);});
    else say(n.name,['Terima kasih sudah mengusir Gumpil!']);
  }else if(n.id==='moli'){
    if(s.q.crys===1&&s.crys.length>=5)say(n.name,['Wah, kristalnya lengkap dan berkilau!','Ini jubah kristal buatanku. Langsung kupakaikan ya.'],()=>{s.q.crys=2;if(s.own.indexOf('jubah')<0)s.own.push('jubah');s.wear.cape='jubah';persist();applyWear();sfx.star();refreshWorld();openShop();});
    else if(s.q.crys===0)say(n.name,['Halo Popo! Aku Bu Moli, penjahit kostum.','Koinmu bisa ditukar syal, topi, dan mahkota di lapakku.','Bawakan 5 kristal dari gua di barat laut, nanti kubuatkan jubah kristal.'],()=>{s.q.crys=1;persist();refreshWorld();openShop();});
    else say(n.name,[s.q.crys===1?'Kristalnya baru '+s.crys.length+' dari 5. Guanya di barat laut, di balik hutan.':'Jubah kristalmu cocok banget! Mau lihat kostum lain?'],openShop);
  }else if(n.id==='bubu'){
    if(s.q.shell===0)say(n.name,['Krok! Aku Kak Bubu. Kamu menemukan pantai rahasiaku.','Ombak menyebar 6 kerang merah muda di pasir. Tolong kumpulkan ya, nanti kuberi 30 koin.'],()=>{s.q.shell=1;persist();refreshWorld();});
    else if(s.q.shell===1&&s.shells.length<6)say(n.name,['Kerangnya baru '+s.shells.length+' dari 6. Cari di sepanjang pasir.']);
    else if(s.q.shell===1)say(n.name,['Krok krok! Lengkap semua.','Ini 30 koin buatmu. Belanja kostum di Bu Moli ya!'],()=>{s.q.shell=2;s.coins+=30;persist();sfx.win();refreshWorld();});
    else say(n.name,['Pantai ini paling indah waktu senja. Krok!']);
  }else if(n.id==='lalo'||n.id==='lalo2'){
    if(n.id==='lalo'&&sc<3)say(n.name,['Kaak! Aku Pak Lalo, tukang perahu.','Perahuku baru berani menyeberang ke Pulau Senja kalau diterangi 3 lentera bintang. Punyamu baru '+sc+'.']);
    else say(n.name,[n.id==='lalo'?'Kaak! Lenteramu cukup terang. Ayo naik, kita ke Pulau Senja!':'Mau pulang ke Pulau Embun? Ayo naik!'],()=>sail(n.id==='lalo'));
  }else if(n.id==='sasa'){
    if(s.stars.leaves)say(n.name,['Terima kasih, Popo! Sudah coba terbang lewat cincin emas dan memanjat mercusuar?']);
    else if(!s.q.leaf)say(n.name,['Selamat datang di Pulau Senja. Aku Nek Sasa.','Angin menerbangkan 8 daun emas ke seluruh pulau. Kumpulkan ya, nanti kuberi lentera bintang.','Dua lentera lain ada di puncak mercusuar dan di ujung cincin emas. Cincinnya dilewati sambil meluncur dari pegas besar di atas bukit.'],()=>{s.q.leaf=1;persist();});
    else if(s.leaves.length<8)say(n.name,['Daun emasnya baru '+s.leaves.length+' dari 8. Ada yang di atas bukit juga lho.']);
    else say(n.name,['Wah, lengkap delapan!','Ini lentera bintang buatmu.'],()=>{s.q.leaf=2;giveStar('leaves',n.x,n.y+2,n.z);});
  }else if(n.id==='kiki'){
    if(s.stars.race)say(n.name,['Kamu cepat banget! Rekormu '+(s.best||42)+' detik.','Mau coba pecahkan rekor? Lari!'],startRace);
    else say(n.name,['Hai, aku Kiki, pelari tercepat di pulau!','Lewati 8 cincin emas sebelum waktu habis. Siap? Lari!'],startRace);
  }else{
    if(s.stars.boss)say(n.name,['Hu hu. Langit pulau terang lagi berkat kamu.']);
    else if(sc<3)say(n.name,['Hu hu. Di puncak sana ada Gumpal.','Jamur raksasa baru tumbuh kalau kamu punya 3 lentera bintang. Sekarang baru '+sc+'.']);
    else say(n.name,['Jamur raksasa sudah tumbuh. Lompat ke puncak!','Hindari petirnya. Tunggu Gumpal turun kecapekan, lalu putar ekormu!']);
  }
}
function sail(to2){kidOff(true);kidHome();$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},450);if(racing)endRace(false);bossSleep();const x=to2?-3:-4,z=to2?S2.z-32:60.5;respawn(x,terrainH(x,z),z,1);safeA=safeB={x,y:P.y,z};cam.yaw=to2?Math.PI:0;P.rot=to2?0:Math.PI;updCam(0,true);sfx.splash();toast(to2?'Selamat datang di Pulau Senja!':'Kembali ke Pulau Embun.',3);hud();}
function startRace(){racing=true;raceT=[55,42,35][srDf()];raceI=0;rings.forEach((r,i)=>{r.m.visible=true;r.m.material=i===0?ringMatA:ringMatB;});sfx.check();}
function endRace(win){racing=false;rings.forEach(r=>r.m.visible=false);const k=npcs[2];
  if(win){const tm=Math.round(([55,42,35][srDf()]-raceT)*10)/10,rec=!save.best||tm<save.best;if(rec)save.best=tm;persist();sfx.win();
    if(!save.stars.race){toast('Kiki: Hebat! Ini lentera bintang buatmu.',3);giveStar('race',P.x,P.y+2,P.z);}else toast(rec?'Rekor baru: '+tm+' detik!':'Selesai '+tm+' detik. Rekormu '+save.best+' detik.',3.5);}else{sfx.over();toast('Waktu habis. Ngobrol dengan Kiki buat coba lagi.',3);}hud();}

// ================= pemain
function respawn(x,y,z,inv){P.x=x;P.y=y;P.z=z;P.vx=P.vy=P.vz=0;P.on=null;P.inv=inv||0;P.kb=0;}
function hurt(sx,sz){
  if(save.ch&&save.ch.kebal){if(P.inv<=0){P.inv=.5;sfx.check();burst(P.x,P.y+.8,P.z,6,0x9fe8ff,3,.1);}return;}
  if(P.inv>0||state!=='play'||kid.ride==='boat'||kid.ride==='swing'||kid.ride==='balloon')return;$('hearts').classList.add('hit');hitT=.45;P.hearts--;P.inv=1.6;P.kb=.35;shake=.4;sfx.hurt();
  const dx=P.x-sx,dz=P.z-sz,l=Math.hypot(dx,dz)||1;P.vx=dx/l*7;P.vz=dz/l*7;P.vy=7;P.ground=false;P.on=null;burst(P.x,P.y+.8,P.z,8,0xff8fa3,4);
  if(P.hearts<=0){P.hearts=3;sfx.over();$('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0;},350);if(P.z>118){respawn(-3,terrainH(-3,S2.z-32),S2.z-32,2);cam.yaw=Math.PI;toast('Popo kecapekan! Istirahat dulu di dermaga.',3);}else{respawn(0,terrainH(0,34),34,2);cam.yaw=0;toast('Popo kecapekan! Istirahat dulu di desa.',3);}if(racing)endRace(false);bossSleep();}
  hud();
}
function updPlayer(dt){
  let ix=inp.x,iy=inp.y;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l;}
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  let wx=rx*ix+fx*iy,wz=rz*ix+fz*iy;
  if(kid.ride==='uni'){skyUni(dt,ix,iy);return;}if(kid.ride==='boat'){kidBoat(dt,wx,wz,Math.min(1,l),ix);return;}if(kid.ride==='swing'){kidSwing(dt);return;}if(kid.ride==='balloon'){kidFly(dt,wx,wz,Math.min(1,l),ix);return;}
  if(keys.td&&P.dashCd<=0&&P.dash<=0&&state==='play')dashQ=true;
  if((P.dashCd>0)!==P.dcd){P.dcd=P.dashCd>0;$('bDash').classList.toggle('cd',P.dcd);}
  if(dashQ){dashQ=false;if(P.dashCd<=0&&P.kb<=0&&(P.ground||!P.airDash)){let dx=wx,dz=wz;if(l<.15){dx=Math.sin(P.rot);dz=Math.cos(P.rot);}const dl=Math.hypot(dx,dz)||1;P.dvx=dx/dl*14;P.dvz=dz/dl*14;P.dash=.28;P.dashCd=.8;P.rot=Math.atan2(dx,dz);if(!P.ground)P.airDash=true;sfx.spin();burst(P.x,P.y+.4,P.z,8,0xbfe6ff,3,.12);}}
  if(P.dashCd>0)P.dashCd-=dt;if(P.wall>0)P.wall-=dt;
  if(P.dash>0){P.dash-=dt;P.vx=P.dvx;P.vz=P.dvz;if(P.vy<0)P.vy=0;}
  else if(P.kb>0){P.kb-=dt;}
  else{const bk_=kid.ride==='bike',RS=RUN*skR*(bk_?1.7:1),k=Math.min(1,dt*(P.ground?14:10)*(bk_?.3:1));P.vx+=(wx*RS-P.vx)*k;P.vz+=(wz*RS-P.vz)*k;if(bk_&&P.ground)save.kr+=Math.hypot(P.vx,P.vz)*dt;
    if(l>.15){let d=Math.atan2(wx,wz)-P.rot;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;P.rot+=d*Math.min(1,dt*14);cam.yaw-=ix*(P.ground?.9:.25)*dt;}}
  P.coy=P.ground?.2:Math.max(0,P.coy-dt);P.buf=Math.max(0,P.buf-dt);P.jt=(P.jt||0)+dt;if(P.ground)P.gy=P.y;
  if(jumpQ){P.buf=.22;jumpQ=false;}
  if(P.buf>0){
    if(P.coy>0){P.vy=JUMP*skJ;P.coy=0;P.buf=0;P.jumps=1;P.jt=0;P.ground=false;P.on=null;sfx.jump();burst(P.x,P.y+.1,P.z,5,0xffffff,2.5,.1);}
    else if(P.wall>0&&!P.wj){P.vy=JUMP;P.vx=P.wnx*7.5;P.vz=P.wnz*7.5;P.kb=.2;P.wj=true;P.jumps=1;P.buf=0;P.wall=0;P.rot=Math.atan2(P.wnx,P.wnz);sfx.jump2();burst(P.x,P.y+.6,P.z,6,0xffffff,3,.1);}
    else if(P.jumps<skN){P.vy=Math.max(P.vy,JUMP2);P.jumps=Math.max(2,P.jumps+1);P.jt=0;P.buf=0;dailyAdd('dj',1);sfx.jump2();burst(P.x,P.y+.1,P.z,7,0xfff3a0,3,.1);}
  }
  if(!inp.jump&&P.vy>0&&!P.boost&&P.jt>.1)P.vy-=(touchUI?7:20)*dt;
  P.vy=Math.max(P.vy-GRAV*(P.z<-700?.34:1)*(P.vy<-1.2?1.3:Math.abs(P.vy)<1.2&&inp.jump&&!P.ground?.7:1)*dt,-30);
  P.fly=!!(save.ch&&save.ch.terbang)&&!P.ground&&inp.jump&&P.jt>.22&&P.kb<=0;
  if(P.fly){const top=Math.max(terrainH(P.x,P.z),0)+26;P.vy=Math.min(P.vy+60*dt,P.y<top?6.5:0);P.jumps=2;P.boost=false;P.ft2=(P.ft2||0)-dt;if(P.ft2<=0){P.ft2=.09;burst(P.x,P.y+.2,P.z,1,0xfff3a0,1.5,.09);}}
  P.glide=!P.fly&&!P.ground&&inp.jump&&P.jumps>=2&&P.vy<-2.6&&P.kb<=0&&P.dash<=0;if(P.glide)P.vy=-2.6;
  if(atkQ){atkQ=false;if(P.z<-700&&!kid.ride)bulShoot();else if(kid.ride==='bike')kidBell();else if(P.atkCd<=0){P.atk=.36;P.atkCd=.55;sfx.spin();}}
  if(P.atk>0)P.atk-=dt;if(P.atkCd>0)P.atkCd-=dt;
  if(P.on&&P.on.mv){P.x+=P.on.dx;P.y+=P.on.dy;P.z+=P.on.dz;}
  const mx=P.vx*dt,mz=P.vz*dt;
  {const bk=mx?blocked(P.x+mx,P.z,P.y,mx,0):0;if(mx&&!bk)P.x+=mx;else{P.vx*=.5;if(bk===2&&!P.ground){P.wall=.22;P.wnx=-Math.sign(mx);P.wnz=0;}}}
  {const bk=mz?blocked(P.x,P.z+mz,P.y,0,mz):0;if(mz&&!bk)P.z+=mz;else{P.vz*=.5;if(bk===2&&!P.ground){P.wall=.22;P.wnx=0;P.wnz=-Math.sign(mz);}}}
  for(const c of circles){const ex=P.x-c.x,ez=P.z-c.z,d2=ex*ex+ez*ez,q=c.r+PR;if(d2<q*q&&P.y<c.top&&d2>1e-6){const d=Math.sqrt(d2);P.x=c.x+ex/d*q;P.z=c.z+ez/d*q;}}
  const prevY=P.y,was=P.ground,fall=P.vy;P.y+=P.vy*dt;
  if(P.vy>0){for(const b of boxes)if(P.x>b.x0&&P.x<b.x1&&P.z>b.z0&&P.z<b.z1&&prevY+PH<=b.y0+.05&&P.y+PH>b.y0){P.y=b.y0-PH;P.vy=0;}}
  const g=groundAt(P.x,P.z,Math.max(prevY,P.y));
  let steep=false;
  if(!g.on&&P.y<=g.y&&P.vy<=0){const gx=(terrainH(P.x+.3,P.z)-terrainH(P.x-.3,P.z))/.6,gz=(terrainH(P.x,P.z+.3)-terrainH(P.x,P.z-.3))/.6,gl=Math.hypot(gx,gz);
    if(gl>1.7){steep=true;P.x-=gx/gl*7*dt;P.z-=gz/gl*7*dt;P.y=Math.max(terrainH(P.x,P.z),P.y-9*dt);P.vy=-3;P.ground=false;P.jumps=2;P.coy=0;P.on=null;}}
  if(steep){}
  else if(P.y<=g.y&&P.vy<=0){P.y=g.y;P.vy=0;P.ground=true;P.on=g.on;P.jumps=0;P.boost=false;P.wj=false;P.airDash=false;if(!was&&fall<-9){sfx.land();burst(P.x,P.y+.1,P.z,7,0xffffff,2.8,.11);P.land=.18;}else if(!was&&fall<-3){sfx.foot(surfAt());burst(P.x,P.y+.1,P.z,3,0xffffff,1.8,.08);P.land=.1;}}
  else{P.ground=false;if(P.vy<=0&&P.y>g.y+.3)P.on=null;}
  if(P.ground&&Math.hypot(P.vx,P.vz)>.8)P.anim+=dt;
  if(P.inv>0)P.inv-=dt;if(P.land>0)P.land-=dt;
  // air
  if(P.y<-.35&&terrainH(P.x,P.z)<0){sfx.splash();burst(P.x,.2,P.z,14,0xbfe6ff,5,.16);const s=safeA;respawn(s.x,s.y,s.z,1.5);toast('Byur! Popo balik ke darat.',1.8);}
  if(P.ground&&(!P.on||!P.on.mv)&&P.y>.6){safeT+=dt;if(safeT>.5){safeT=0;safeA=safeB;safeB={x:P.x,y:P.y,z:P.z};}}
}
function updThings(dt){
  for(const b of boxes){if(!b.mv)continue;const m=b.mv;m.t+=dt;const top=m.base+(1-Math.cos(m.t*m.spd))/2*m.range,d=top-b.y1;b.dy=d;b.y1+=d;b.y0+=d;b.m.position.y+=d;}
  for(let i=0;i<coins.length;i++){const c=coins[i];if(c.got)continue;
    if(Math.abs(c.x-P.x)<skM&&Math.abs(c.z-P.z)<skM&&Math.abs(c.y-(P.y+.7))<.3+skM){c.got=true;coinSet(i,c.y,0,true);save.coins++;save.cg.ids.push(i);persist();sfx.coin();burst(c.x,c.y,c.z,5,0xffe27a,2.5,.09);comboAdd();dailyAdd('coin',1);hud();}
    else coinSet(i,c.y+Math.sin(T0*3+c.x)*.12,T0*3+c.x);}
  coinIM.instanceMatrix.needsUpdate=true;
  for(const s of pickStars){if(!s.g.visible)continue;s.g.rotation.y=T0*2;s.g.position.y=s.y+Math.sin(T0*2.5)*.2;s.g.rotation.z=Math.sin(T0*1.7)*.12;if(Math.hypot(s.x-P.x,s.z-P.z)<1.5&&Math.abs(s.y-(P.y+.7))<1.9)giveStar(s.id,s.x,s.y,s.z);}
  for(const h of hearts){if(h.got)continue;h.g.rotation.y=T0*2;if(Math.hypot(h.x-P.x,h.z-P.z)<1.1&&Math.abs(h.y-(P.y+.7))<1.5){h.got=true;h.g.visible=false;if(P.hearts<5)P.hearts++;sfx.heart();burst(h.x,h.y,h.z,10,0xff8fa3,3);hud();}}
  for(const m of mush){if(m.got)continue;if(Math.hypot(m.x-P.x,m.z-P.z)<1.2){m.got=true;m.g.visible=false;save.mush.push(m.i);persist();sfx.heart();burst(m.x,P.y+.5,m.z,10,0x8fc4ff,3);toast(save.q.mush?'Jamur biru '+save.mush.length+' dari 5':'Jamur biru! Mungkin ada warga yang butuh.',2);hud();}}
  for(const s of springs){s.a=Math.max(0,s.a-dt*3);s.g.scale.y=1-s.a*.4;if(!s.on)continue;
    if(P.vy<=0&&Math.hypot(s.x-P.x,s.z-P.z)<s.r&&P.y<s.y+1.1&&P.y>s.y-.3){P.vy=s.power;P.boost=true;P.jumps=1;P.ground=false;P.on=null;s.a=1;sfx.spring();burst(s.x,s.y+.8,s.z,8,0xffffff,3);}}
  if(racing){raceT-=dt;const r=rings[raceI];r.m.scale.setScalar(1+Math.sin(T0*8)*.08);
    if(Math.hypot(r.x-P.x,r.z-P.z)<2.1){r.m.visible=false;raceI++;dailyAdd('ring',1);sfx.check();burst(r.x,P.y+1,r.z,10,0xffe27a,4);if(raceI>=rings.length)endRace(true);else rings[raceI].m.material=ringMatA;}
    else if(raceT<=0)endRace(false);
    if(racing&&Math.floor(raceT)!==Math.floor(raceT+dt))hud();}
  for(const m of crys){if(m.got)continue;m.g.rotation.y=T0;if(Math.hypot(m.x-P.x,m.z-P.z)<1.2&&P.y<cvY+3){m.got=true;m.g.visible=false;save.crys.push(m.i);persist();sfx.heart();burst(m.x,P.y+.6,m.z,10,0x7fe8ff,3);toast(save.q.crys?'Kristal '+save.crys.length+' dari 5':'Kristal gua! Bu Moli di desa pasti suka.',2.4);hud();}}
  for(const m of shells){if(m.got)continue;if(Math.hypot(m.x-P.x,m.z-P.z)<1.2&&P.y<3){m.got=true;m.g.visible=false;save.shells.push(m.i);persist();sfx.heart();burst(m.x,P.y+.5,m.z,10,0xffc2d8,3);toast(save.q.shell?'Kerang '+save.shells.length+' dari 6':'Kerang cantik! Mungkin ada yang mencarinya.',2.4);hud();}}
  for(const m of leaves){if(m.got)continue;m.g.rotation.y=T0*1.5;m.g.position.y=m.y+Math.sin(T0*2+m.x)*.15;if(Math.hypot(m.x-P.x,m.z-P.z)<1.3&&Math.abs(m.y-(P.y+.7))<2){m.got=true;m.g.visible=false;save.leaves.push(m.i);persist();sfx.heart();burst(m.x,m.y,m.z,10,0xffd66b,3);toast(save.q.leaf?'Daun emas '+save.leaves.length+' dari 8':'Daun emas! Nek Sasa di dekat dermaga mencarinya.',2.4);hud();}}
  if(P.z>118&&!save.stars.glide){if(P.ground)r2i=0;rings2.forEach((q,i)=>{q.m.material=i===r2i?ringMatA:ringMatB;});const r=rings2[r2i];r.m.scale.setScalar(1+Math.sin(T0*6)*.05);
    if(!P.ground&&Math.hypot(r.x-P.x,r.y-(P.y+.7),r.z-P.z)<3.4){r2i++;sfx.check();burst(r.x,r.y,r.z,12,0xffe27a,5);if(r2i>=rings2.length){r2i=0;giveStar('glide',P.x,P.y+1,P.z);}}}
  // warga
  let near=null;
  for(const n of npcs){const d=Math.hypot(n.x-P.x,n.z-P.z);
    if(n.wan){if(d<5||racing){n.walk=0;}else{n.wt-=dt;if(n.wt<=0){n.wt=rand(3,7);const a=rand(0,6.28),q=rand(.5,2.2);n.tx=n.hx+Math.cos(a)*q;n.tz=n.hz+Math.sin(a)*q;}
      const wx=n.tx-n.x,wz=n.tz-n.z,wl=Math.hypot(wx,wz);if(wl>.15){n.x+=wx/wl*.9*dt;n.z+=wz/wl*.9*dt;n.y=terrainH(n.x,n.z);n.c.x=n.x;n.c.z=n.z;n.g.position.x=n.x;n.g.position.z=n.z;let a=Math.atan2(wx,wz)-n.g.rotation.y;while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;n.g.rotation.y+=a*Math.min(1,dt*5);n.walk=1;}else n.walk=0;}}
    n.g.position.y=n.y+Math.abs(Math.sin(T0*(n.walk?9:3)+n.hx))*(n.walk?.1:.06);n.g.rotation.z=n.walk?Math.sin(T0*9+n.hx)*.07:0;n.g.scale.y=dlg&&dlg.name===n.name?1+Math.sin(T0*14)*.035:1+Math.sin(T0*2+n.hx)*.015;n.mark.position.y=2.25+Math.sin(T0*4)*.1;n.mark.rotation.y=T0*2;if(n.g.userData.eyes){const bk=((T0*.31+n.hx*.37)%1+1)%1<.035?.12:1;for(const e of n.g.userData.eyes)e.scale.y=e.userData.sy*bk;}
    if(d<6){let a=Math.atan2(P.x-n.x,P.z-n.z)-n.g.rotation.y;while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;n.g.rotation.y+=a*Math.min(1,dt*6);}
    if(d<2.4&&Math.abs(n.y-P.y)<2&&!racing)near=n;}
  if(!near&&!racing)near=kidAct();
  if(near!==lastNear){lastNear=near;const pr=$('prompt');
    if(near){$('promptK').style.display=touchUI?'none':'';$('promptT').textContent=near.fn?(touchUI?'Tombol hijau: '+near.label:near.label):touchUI?'Ketuk tombol hijau buat ngobrol':'Ngobrol dengan '+near.name;pr.classList.add('on');}else pr.classList.remove('on');
    $('bAtk').classList.toggle('talk',!!near);}
  if(near&&talkQ){talkQ=false;if(near.fn)near.fn();else talk(near);}
  P.near=near;talkQ=false;
}
function killSlime(s){comboAdd();dailyAdd('kill',1);s.rs=45;s.alive=false;s.dead=.4;save.kills++;save.coins+=2;persist();sfx.stomp();burst(s.x,s.y+.5,s.z,12,0x9aa6c8,4.5,.16);burst(s.x,s.y+.8,s.z,4,0xffe27a,3,.1);shake=Math.max(shake,.15);hud();
  if(save.q.slime===1&&save.kills>=save.need)toast('Gumpil sudah terusir. Lapor ke Bu Wiwi!',3);}
function updSlimes(dt){
  for(const s of slimes){
    if(!s.alive){if(s.dead>0){s.dead-=dt;const k=Math.max(.01,s.dead/.4);s.g.scale.set(k*1.3,k*.4,k*1.3);if(s.dead<=0)s.g.visible=false;}else{s.rs-=dt;if(s.rs<=0&&Math.hypot(P.x-s.hx,P.z-s.hz)>28){s.alive=true;s.x=s.hx;s.z=s.hz;s.g.visible=true;s.g.scale.set(1,1,1);}}continue;}
    s.t+=dt;const dp=Math.hypot(P.x-s.x,P.z-s.z);s.g.visible=dp<75;let tx,tz,sp;
    if(dp<10&&Math.abs(P.y-s.y)<3&&Math.hypot(s.x-s.hx,s.z-s.hz)<14){tx=P.x;tz=P.z;sp=2.5;}
    else{s.wt-=dt;if(s.wt<=0){s.wt=rand(1.5,3.5);s.tx=s.hx+rand(-5,5);s.tz=s.hz+rand(-5,5);}tx=s.tx;tz=s.tz;sp=1.2;}
    const dx=tx-s.x,dz=tz-s.z,d=Math.hypot(dx,dz);
    if(d>.3){const nx=s.x+dx/d*sp*dt,nz=s.z+dz/d*sp*dt,h=terrainH(nx,nz);if(h>.7&&Math.abs(h-terrainH(s.x,s.z))<.25){s.x=nx;s.z=nz;}else s.wt=0;s.g.rotation.y=Math.atan2(dx,dz);}
    const fl=s.kind===2,hop=fl?.5+Math.sin(s.t*3)*.5:Math.abs(Math.sin(s.t*5));s.y=terrainH(s.x,s.z)+(fl?1.4:0);if(fl){s.g.userData.w[0].rotation.z=-.3+Math.sin(s.t*14)*.5;s.g.userData.w[1].rotation.z=.3-Math.sin(s.t*14)*.5;}s.g.position.set(s.x,s.y+hop*.45,s.z);s.g.scale.set(1+(1-hop)*.15,.85+hop*.25,1+(1-hop)*.15);
    if(state!=='play')continue;
    if((P.atk>0&&dp<2.1||P.dash>0&&dp<1.5)&&Math.abs(P.y-s.y)<1.9){killSlime(s);continue;}
    if(dp<1&&P.y<s.y+1.3&&P.y>s.y-1.4){
      if(P.vy<-1&&P.y>s.y+.3&&s.kind!==1){killSlime(s);P.vy=inp.jump?JUMP:7;P.boost=true;P.jumps=1;}
      else hurt(s.x,s.z);
    }
  }
}
function bossSleep(){if(boss.state==='happy'||boss.state==='sleep')return;boss.state='sleep';boss.t=0;for(const m of boss.marks){m.on=false;m.ring.visible=false;m.bolt.visible=false;}musicPlay(0);hud();}
function updBoss(dt){
  const b=boss;b.t+=dt;const lost=3-b.hp,inArena=Math.hypot(P.x-MT.x,P.z-MT.z)<9.2&&P.y>topY-1.5;
  for(const m of b.marks){if(m.flash>0){m.flash-=dt;if(m.flash<=0)m.bolt.visible=false;}
    if(!m.on)continue;m.t-=dt;const k=1-m.t/.95;m.ring.scale.setScalar(.4+k*.6);m.ring.material.opacity=.4+k*.5;
    if(m.t<=0){m.on=false;m.ring.visible=false;m.bolt.visible=true;m.bolt.position.set(m.x,topY+5,m.z);m.flash=.16;sfx.thunder();shake=Math.max(shake,.25);burst(m.x,topY+.2,m.z,8,0xfff3a0,5);
      if(Math.hypot(P.x-m.x,P.z-m.z)<1.7&&P.y<topY+3)hurt(m.x,m.z);}}
  if(b.state==='happy'){b.y=lerp(b.y,topY+6,dt*2);b.g.position.set(b.x,b.y+Math.sin(T0*2)*.3,b.z);b.g.rotation.y+=dt*.3;return;}
  if(b.state==='sleep'){b.y=lerp(b.y,topY+7.5,dt*2);if(inArena&&state==='play'){b.state='intro';b.t=0;sfx.thunder();musicPlay(4);toast('Gumpal: Siapa berani naik ke puncakku?!',2.6);hud();}}
  else if(!inArena&&P.y<topY-2.5){bossSleep();}
  else if(b.state==='intro'){b.y=lerp(b.y,topY+6,dt*3);if(b.t>1.8){b.state='hover';b.t=0;b.n=0;b.st=1;}}
  else if(b.state==='hover'){
    const dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz),sp=3+lost;if(d>.5){b.x+=dx/d*sp*dt;b.z+=dz/d*sp*dt;}
    b.y=lerp(b.y,topY+6+Math.sin(T0*2)*.3,dt*3);b.st-=dt;const N=3+lost;
    if(b.st<=0&&b.n<N){const m=b.marks.find(q=>!q.on);if(m){b.n++;b.st=1.35-lost*.2;m.on=true;m.t=.95;m.x=P.x+P.vx*.25;m.z=P.z+P.vz*.25;m.ring.position.set(m.x,topY+.12,m.z);m.ring.visible=true;sfx.drop();}}
    if(b.n>=N&&b.st<-1.2){b.state='down';b.t=0;}
  }
  else if(b.state==='down'){b.y-=9*dt;if(b.y<=topY+1.5){b.y=topY+1.5;b.state='tired';b.t=0;shake=.3;burst(b.x,topY+.3,b.z,14,0xffffff,5,.2);toast('Gumpal kecapekan! Putar ekormu sekarang!',2);}}
  else if(b.state==='tired'){
    const d=Math.hypot(P.x-b.x,P.z-b.z);
    if(state==='play'&&((P.atk>0&&d<3.3&&Math.abs(P.y-topY)<3.2)||(P.vy<-1&&d<2&&P.y>b.y+.2&&P.y<b.y+2.2))){
      b.hp--;b.state='hurt';b.t=0;sfx.bossHit();shake=.5;burst(b.x,b.y+1,b.z,22,0xfff3a0,7,.2);if(P.vy<0){P.vy=9;P.boost=true;P.jumps=1;}hud();}
    else if(b.t>4.6-lost*.4){b.state='up';b.t=0;}
  }
  else if(b.state==='hurt'){bossMat.color.setHex(Math.floor(b.t*16)%2?0xffffff:0x4b556e);if(b.t>.9){bossMat.color.setHex(0x4b556e);if(b.hp<=0){b.state='defeat';b.t=0;musicPlay(-1);sfx.win();}else{b.state='up';b.t=0;}}}
  else if(b.state==='up'){b.y+=6*dt;if(b.y>=topY+6){b.state='hover';b.t=0;b.n=0;b.st=.8;}}
  else if(b.state==='defeat'){bossMat.color.lerp(new THREE.Color(0xffffff),dt*2);b.g.rotation.y+=dt*6;if(Math.random()<.4)burst(b.x+rand(-1.5,1.5),b.y+rand(-1,1),b.z,1,0xfff3a0,3,.16);
    if(b.t>2.6){b.g.rotation.y=0;giveStar('boss',b.x,b.y,b.z);musicPlay(0);state='end';$('endText').textContent='Gumpal jadi awan baik lagi dan langit Pulau Embun kembali terang. Lentera bintangmu '+starCount()+' dari 9, koinmu '+save.coins+'.';fillEndStars();show('ending');}}
  const tired=b.state==='tired'||b.state==='hurt';
  b.g.position.set(b.x+(b.state==='hover'&&b.st<.25&&b.n<3+lost?rand(-.08,.08):0),b.y,b.z);
  b.g.scale.set(tired?1.08:1,tired?.88+Math.sin(T0*6)*.04:1,1);
  b.face.rotation.z=tired?Math.sin(T0*5)*.12:0;
  if(b.state!=='defeat')b.g.rotation.y=Math.atan2(P.x-b.x,P.z-b.z);
}
let dayT=.06,rain=0,rainT=rand(110,180),raining=false;
const SKY={day:[0x2f8ff0,0x8fd0fb,0xc6e8fa],dusk:[0x3a3f96,0xf08a5d,0xffc48a],night:[0x0d1b4d,0x243a82,0x3a5296]},_a=new THREE.Color(),_b=new THREE.Color();
function mix3(i,kd,kn,out){out.setHex(SKY.day[i]);_a.setHex(SKY.dusk[i]);out.lerp(_a,kd);_a.setHex(SKY.night[i]);out.lerp(_a,kn);}
const skyStars=(()=>{const n=280,a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=rr(0,6.283),y=rr(.06,1),q=Math.sqrt(1-y*y);a[i*3]=Math.cos(t)*q*850;a[i*3+1]=y*850;a[i*3+2]=Math.sin(t)*q*850;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));m.frustumCulled=false;sky.add(m);return m;})();
const rainN=340,rainA=new Float32Array(rainN*6),rainB=[];for(let i=0;i<rainN;i++)rainB.push([rr(0,26),rr(0,16),rr(0,26)]);
const rainM=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(rainA,3));const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xd6ecff,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
// rupa tiap pulau: [langit atas, tengah, kaki langit, matahari, jarak kabut, pantulan tanah, saringan warna]
const LOOK=[[0x1f7fe6,0x86d2ff,0xd8f4ff,0xfff2d2,1,0x8fae6c,'saturate(1.14) contrast(1.04)'],
  [0x5548b4,0xff9a66,0xffdca4,0xffb46e,.9,0xb98a5a,'saturate(1.12) contrast(1.06) sepia(.1)'],
  [0x0a74e6,0x4cc6ff,0xc4f6ff,0xfff6dc,1.1,0x7fc0a0,'saturate(1.26) contrast(1.05)'],
  [0x2f5fd6,0x9cc0ff,0xf4e8ff,0xfff0e6,1.25,0xc8c2e6,'saturate(1.1) brightness(1.04)'],
  [0x4a94cc,0xb8dcc2,0xf4e6bc,0xffe6b0,.85,0x9c8a5c,'saturate(1.06) contrast(1.08)'],
  [0x7658f0,0xff9cd4,0xffe8f6,0xfff0fa,1.1,0xd89ad8,'saturate(1.3) contrast(1.04)']];
const LK={top:new THREE.Color(LOOK[0][0]),mid:new THREE.Color(LOOK[0][1]),hor:new THREE.Color(LOOK[0][2]),sun:new THREE.Color(LOOK[0][3]),gnd:new THREE.Color(LOOK[0][5]),far:1,il:-1,f:''},_c=new THREE.Color();
// laut awan di bawah Pulau Awan dan gunung jauh di kaki langit
const cloudSea=(()=>{const t=canvasTex(256,(x,S)=>{x.fillStyle='#e9e6f6';x.fillRect(0,0,S,S);for(let i=0;i<60;i++){const px=Math.random()*S,py=Math.random()*S,r=14+Math.random()*34,gr=x.createRadialGradient(px,py-r*.3,r*.1,px,py,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.7,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(205,200,232,0)');x.fillStyle=gr;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){x.beginPath();x.arc(px+ox,py+oy,r,0,6.283);x.fill();}}},12);
  if(!t)return null;const t2=t.clone();t2.needsUpdate=true;t2.repeat.set(7,7);const g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),new THREE.MeshBasicMaterial({map:t})),b=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),new THREE.MeshBasicMaterial({map:t2,transparent:true,opacity:.5,depthWrite:false}));
  a.rotation.x=b.rotation.x=-Math.PI/2;a.position.y=.35;b.position.y=2.1;g.add(a,b);g.visible=false;g.userData.nolod=true;scene.add(g);return{g,a,b,t,t2};})();
const farHills=(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0x9fc0e0,fog:false,vertexColors:true}),mk=(f,snow)=>{const q=new THREE.ConeGeometry(1,1,9,4).toNonIndexed(),p=q.attributes.position,c=[];for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,v=(snow&&t>.7?1.5:.84+.2*t)*f;c.push(v,v,snow&&t>.7?v*1.04:v);}q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return q;},G1=mk(1,true),G2=mk(.8,false),G3=mk(1,false);
  for(let i=0;i<18;i++){const an=i/18*6.283+((i*7)%5)*.05,r=640+((i*13)%7)*22,h=50+((i*29)%9)*13,w=90+((i*17)%6)*28,c=new THREE.Mesh(h>95?G1:G3,m);c.position.set(Math.cos(an)*r,h/2-6,Math.sin(an)*r);c.scale.set(w,h,w);c.rotation.y=i;g.add(c);}
  for(let i=0;i<16;i++){const an=i/16*6.283+.2+((i*5)%4)*.06,r=540+((i*11)%5)*18,h=26+((i*23)%7)*7,w=110+((i*19)%5)*30,c=new THREE.Mesh(G2,m);c.position.set(Math.cos(an)*r,h/2-6,Math.sin(an)*r);c.scale.set(w,h,w*.8);c.rotation.y=i*1.3;g.add(c);}
  g.userData.nolod=true;scene.add(g);return{g,m};})();
function updLook(dt,kn,kd){const il=isleNow(),lk=LOOK[il]||LOOK[0],k=LK.il<0?1:Math.min(1,dt*1.3),dk=(1-kn)*(1-kd*.6);LK.il=il;
  LK.top.lerp(_c.setHex(lk[0]),k);LK.mid.lerp(_c.setHex(lk[1]),k);LK.hor.lerp(_c.setHex(lk[2]),k);LK.sun.lerp(_c.setHex(lk[3]),k);LK.gnd.lerp(_c.setHex(lk[5]),k);LK.far+=(lk[4]-LK.far)*k;
  skyU.top.value.lerp(LK.top,dk);skyU.mid.value.lerp(LK.mid,dk);skyU.hor.value.lerp(LK.hor,dk);
  const f=(!touchUI&&Q.level===0&&il<6)?lk[6]:'';if(f!==LK.f){LK.f=f;try{cvs.style.filter=f;}catch(e){}}
  if(cloudSea){const on=il===3;cloudSea.g.visible=on;if(il!==6)water.visible=!on;if(on){const cx=camera.position.x,cz=camera.position.z;cloudSea.g.position.set(cx,0,cz);cloudSea.t.offset.set(cx/125+T0*.004,-cz/125);cloudSea.t2.offset.set(cx/214-T0*.006,-cz/214+T0*.003);}}
  farHills.g.visible=il<3||il===4;if(farHills.g.visible)farHills.g.position.set(camera.position.x,0,camera.position.z);
  return dk;}
function updSky(dt){
  dayT=(dayT+dt/300)%1;const t=dayT;let kn=0,kd=0;
  if(t<.5){}else if(t<.6)kd=(t-.5)/.1;else if(t<.68){kd=1-(t-.6)/.08;kn=(t-.6)/.08;}else if(t<.9)kn=1;else if(t<.95){kn=1-(t-.9)/.05;kd=(t-.9)/.05;}else kd=1-(t-.95)/.05;
  rainT-=dt;if(rainT<=0){raining=!raining;rainT=raining?rand(35,60):rand(150,240);}
  rain=clamp(rain+(raining?dt:-dt)*.2,0,1);
  mix3(0,kd,kn,skyU.top.value);mix3(1,kd,kn,skyU.mid.value);mix3(2,kd,kn,skyU.hor.value);
  const dk=updLook(dt,kn,kd);
  _b.setHex(0x93a0ae).multiplyScalar(1-kn*.75);skyU.top.value.lerp(_b,rain*.75);skyU.mid.value.lerp(_b,rain*.75);skyU.hor.value.lerp(_b,rain*.65);
  scene.fog.color.copy(skyU.hor.value);scene.background.copy(skyU.hor.value);waterU.fogColor.value.copy(skyU.hor.value);
  scene.fog.far=(235-rain*95)*LK.far;waterU.fogFar.value=scene.fog.far;
  hemi.intensity=.6*(1-kn*.2-rain*.18)+.03;hemi.color.setHex(0xe2f2ff);_a.setHex(0xb4c4ff);hemi.color.lerp(_a,kn);
  sun.intensity=.58*(1-kn*.42)*(1-rain*.5)*(1-kd*.15);sun.color.setHex(0xfff0d0);_a.setHex(0xff9a5a);sun.color.lerp(_a,kd*.8);_a.setHex(0x9fb8ff);sun.color.lerp(_a,kn);sun.color.lerp(LK.sun,dk*.75);hemi.groundColor.copy(LK.gnd);if(cloudSea){cloudSea.a.material.color.copy(skyU.hor.value).lerp(_a.setHex(0xffffff),.55);cloudSea.b.material.color.copy(cloudSea.a.material.color);}farHills.m.color.copy(skyU.hor.value).lerp(skyU.top.value,.42);
  skyU.sunCol.value.setRGB(1,.93,.7);_a.setHex(0xdfe8ff);skyU.sunCol.value.lerp(_a,kn).multiplyScalar(1-rain*.85);
  nightK=kn;if(lhGlow)lhGlow.scale.setScalar(9+kn*10);
  waterU.uB.value=1-kn*.4-rain*.15;cloudMat.emissiveIntensity=.6*(1-kn*.5);popoL.intensity=kn*.85;popoL.position.set(P.x,P.y+2.2,P.z);if(popoG){popoG.material.opacity=kn*.3;popoG.position.set(P.x,P.y+.9,P.z);}glassMat.emissive.setHex(0x2a5f86);_a.setHex(0xffc24a);glassMat.emissive.lerp(_a,kn);skyStars.material.opacity=kn*(1-rain);
  if(motes){motes.m.material.size=.2+kn*.3;motes.m.material.color.setHex(kn>.5?0xd8ff8a:0xfffbe0);}
  for(const l of lanterns)if(l.gl){l.gl.scale.setScalar(3+kn*2.5);if(kn>.3)l.gl.visible=true;}
  rainM.visible=rain>.02;
  if(rainM.visible){rainM.material.opacity=rain*.5;const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,w=(v,c)=>((v-c)%26+26)%26-13+c;
    for(let i=0;i<rainN;i++){const b=rainB[i];b[1]-=dt*21;const x=w(b[0],cx),z=w(b[2],cz),y=((b[1]%16)+16)%16+cy-6,o=i*6;rainA[o]=x;rainA[o+1]=y;rainA[o+2]=z;rainA[o+3]=x+.04;rainA[o+4]=y-.6;rainA[o+5]=z;}
    rainM.geometry.attributes.position.needsUpdate=true;}
  if(P.z<-700)bulSky();
}
function animate(dt){
  const m=popo,sp=Math.hypot(P.vx,P.vz),run=P.ground&&sp>.8,c=Math.sin(P.anim*13);
  if(P.vsy===undefined||!P.ground||Math.abs(P.y-P.vsy)>.75||kid.ride)P.vsy=P.y;else P.vsy+=(P.y-P.vsy)*Math.min(1,dt*16);
  m.g.position.set(P.x,P.vsy,P.z);m.g.rotation.y=P.rot+(P.atk>0?(1-P.atk/.36)*12.566:0);
  m.g.visible=!(P.inv>0&&Math.floor(P.inv*14)%2&&!(save.ch&&save.ch.kebal));if(shield.visible)shield.scale.setScalar(1.15+Math.sin(T0*4)*.04);
  const sq=P.land>0?P.land/.18:0,st=!P.ground?clamp(Math.abs(P.vy)/20,0,.18):0;
  m.g.scale.set(1+sq*.2-st*.5,1-sq*.25+st,1+sq*.2-st*.5);
  // gerak halus: bobot lari naik turun pelan, badan condong sesuai laju dan miring saat berbelok
  const rwT=P.ground?clamp(sp/RUN,0,1.15):0;P.rw=(P.rw||0)+(rwT-(P.rw||0))*Math.min(1,dt*9);const rw=P.rw,iw=1-Math.min(1,rw);
  const tr=wrapA(P.rot-(P.pr2===undefined?P.rot:P.pr2))/Math.max(dt,.001);P.pr2=P.rot;P.bank=(P.bank||0)+(clamp(-tr*.045,-.28,.28)*Math.min(1,sp/4)-(P.bank||0))*Math.min(1,dt*7);
  const acc=(sp-(P.sp0||0))/Math.max(dt,.001);P.sp0=sp;P.lean=(P.lean||0)+(clamp(acc*.012,-.18,.22)-(P.lean||0))*Math.min(1,dt*6);
  m.body.position.y=Math.abs(c)*.075*rw+Math.sin(T0*3)*.018*iw;m.body.rotation.x=.17*rw+(P.ground?P.lean:0);m.body.rotation.z=c*.045*rw+P.bank;
  m.legs[0].rotation.x=P.ground?c*.95*rw:-.5;m.legs[1].rotation.x=P.ground?-c*.95*rw:.4;
  m.arms[0].rotation.x=P.ground?-c*.8*rw+Math.sin(T0*3)*.06*iw:-2.4;m.arms[1].rotation.x=P.ground?c*.8*rw-Math.sin(T0*3)*.06*iw:-2.4;
  m.arms[0].rotation.z=P.atk>0?-1.3:-.12;m.arms[1].rotation.z=P.atk>0?1.3:.12;
  m.tail.rotation.x=(P.atk>0?.05:.55)+(P.ground?0:clamp(-P.vy*.03,-.5,.5))+Math.sin(T0*4)*.05;m.tail.rotation.y=c*.2*rw+Math.sin(T0*2)*.12*iw-P.bank*1.2;
  for(let i=1;i<m.segs.length;i++){m.segs[i].rotation.x=(P.atk>0?.02:.2)+Math.sin(T0*3.2-i*.7)*.09;m.segs[i].rotation.y=run?c*.1:Math.sin(T0*1.7-i*.5)*.06;}
  m.head.rotation.x=!P.ground&&P.vy>0?-.15:(-.08*rw+Math.sin(T0*1.3)*.04*iw);m.head.rotation.z=Math.sin(T0*.9)*.05*iw-P.bank*.5;
  m.head.rotation.y=P.ground?Math.sin(T0*.6)*.28*iw+clamp(tr*.03,-.35,.35)*Math.min(1,rw*2):0;
  if(starT>0){m.arms[0].rotation.set(0,0,-2.7);m.arms[1].rotation.set(0,0,2.7);m.body.position.y+=Math.abs(Math.sin(T0*10))*.16;}
  if(run&&state==='play'){const sg=c>0?1:-1;if(sg!==stepS){stepS=sg;footStep();}}
  for(const f of flies){const on=nightK<.5&&rain<.3;f.g.visible=on;if(!on)continue;const x=f.x+Math.sin(T0*.7+f.p)*2.2,z=f.z+Math.cos(T0*.5+f.p*2)*2.2;f.g.position.set(x,terrainH(x,z)+1+Math.sin(T0*1.3+f.p)*.5,z);f.g.rotation.y=T0*.7+f.p;const a=Math.sin(T0*24+f.p)*.9;f.w[0].rotation.z=a;f.w[1].rotation.z=-a;}
  if(P.glide||P.fly){m.arms[0].rotation.set(0,0,-1.45);m.arms[1].rotation.set(0,0,1.45);m.body.rotation.x=.55;m.tail.rotation.z+=dt*24;}else m.tail.rotation.z=0;
  if(P.dash>0){m.body.rotation.x=.8;if(Math.random()<.6)burst(P.x,P.y+.5,P.z,1,0xbfe6ff,1,.12);}
  if(m.lan){m.lan.rotation.x=-.35*rw-(P.ground?0:clamp(P.vy*.04,-.5,.5))+Math.sin(T0*5.5)*.12*rw+Math.sin(T0*1.7)*.04;m.lan.rotation.z=P.bank*1.4+Math.sin(T0*4.3)*.06*rw;}
  m.cape.rotation.x=.25+Math.sin(T0*6)*.06+(run||P.dash>0?.35:0)+(P.glide?.9:0);
  if(P.ground&&P.wasG===false)P.sq=1;P.wasG=!!P.ground;P.sq=Math.max(0,(P.sq||0)-dt*4.5);{const q=Math.sin((P.sq||0)*3.1416)*.13,st=P.ground?0:clamp(Math.abs(P.vy)*.008,0,.09);m.body.scale.set(1+q-st*.5,1-q+st,1+q-st*.5);}
  blinkT-=dt;if(blinkT<-.12)blinkT=rand(2,4.5);const bk=blinkT<0?.12:1;m.eyes[0].scale.y=m.eyes[1].scale.y=.095*bk;
  m.ears[0].rotation.x=m.ears[1].rotation.x=Math.sin(T0*2.3)*.06-(run?.15:0);
  m.sw.material.opacity=P.atk>0?P.atk/.36*.7:0;m.sw.visible=P.atk>0;if(P.atk>0)m.sw.scale.setScalar(.7+(1-P.atk/.36)*.7);
  if(run&&state==='play'){dustT-=dt;if(dustT<=0){dustT=.14;const sk=surfAt();if(sk!=='wood'&&sk!=='rock')burst(P.x-Math.sin(P.rot)*.3,P.y+.08,P.z-Math.cos(P.rot)*.3,1,sk==='grass'?0xdff0c8:sk==='wet'?0xcfeeff:0xf0dcae,.9,.1);}}
  const g=groundAt(P.x,P.z,P.y+.1);shadow.position.set(P.x,g.y+.05,P.z);const k=clamp(1-(P.y-g.y)/8,.3,1);shadow.scale.setScalar(k);shadow.visible=P.y>=g.y-.2&&g.y>0&&(Q.level>=3||P.y-g.y>.4);
  water.position.y=Math.sin(T0*.8)*.06;waterU.uT.value=T0;windU.value=T0;
  sky.position.copy(camera.position);sunFollow(P.x,P.y,P.z);
  for(const cl of clouds){cl.position.x+=dt*.6;if(cl.position.x>340)cl.position.x=-340;}
  for(let i=0;i<3;i++){const f=fire.f[i],w=1+Math.sin(T0*(11+i*3)+i)*.12;f.scale.y=[.62,.44,.26][i]*w;f.position.x=Math.sin(T0*5+i*2)*.04;f.rotation.z=Math.sin(T0*7+i)*.06;}
  fire.l.intensity=.85+Math.sin(T0*13)*.12+Math.sin(T0*7.3)*.1;if(fire.g)fire.g.material.opacity=.45+Math.sin(T0*9)*.08;
  for(const mu of mush)if(!mu.got)mu.g.scale.setScalar(1+Math.sin(T0*2.5+mu.x)*.05);
  kidAnim(dt);updSky(dt);updMotes();
}
function camSolid(x,y,z){if(terrainH(x,z)+.25>y)return true;for(const b of boxes)if(x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3&&y>b.y0&&y<b.y1+(b.m?.3:2.4))return true;for(const c of circles){const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(c.r>=.9&&d2<(c.r+.3)*(c.r+.3)&&y<c.top)return true;if(c.f&&d2+(y-c.fy)*(y-c.fy)<c.f*c.f)return true;}return false;}
function updCam(dt,snap){
  if(keys.q)cam.yaw+=2.3*dt;if(keys.e2)cam.yaw-=2.3*dt;
  if(cam.rc>0){cam.rc-=dt;let d=P.rot+Math.PI-cam.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;cam.yaw+=d*Math.min(1,dt*9);if(keys.q||keys.e2||drag.id!==null)cam.rc=0;}
  cam.pitch=clamp(cam.pitch,.06,1.25);
  const td=state==='menu'?13:(kid.ride==='balloon'?12.5:7.4)*(cam.zm||1);cam.dist=snap?td:lerp(cam.dist,td,Math.min(1,dt*2.2));
  const hop=!P.ground&&!P.boost&&!kid.ride&&P.gy!==undefined&&P.y>P.gy&&P.y-P.gy<2.8,ty=hop?P.gy+1.25+(P.y-P.gy)*.4:P.y+1.25;cam.ly=snap?ty:lerp(cam.ly,ty,Math.min(1,dt*(hop?5:9)));const cp=Math.cos(cam.pitch);
  let x=P.x+Math.sin(cam.yaw)*cp*cam.dist,z=P.z+Math.cos(cam.yaw)*cp*cam.dist,y=cam.ly+Math.sin(cam.pitch)*cam.dist;
  if(state!=='menu'){let g=1;for(let i=1;i<=10;i++){const f=i/10;if(camSolid(P.x+(x-P.x)*f,cam.ly+(y-cam.ly)*f,P.z+(z-P.z)*f)){g=Math.max((i-1)/10,.08);break;}}
    cam.cg=snap?g:g<cam.cg?lerp(cam.cg,g,Math.min(1,dt*16)):lerp(cam.cg,g,Math.min(1,dt*2.2));const q=cam.cg;if(q<.995){x=P.x+(x-P.x)*q;y=cam.ly+(y-cam.ly)*q+Math.max(0,.45-q)*4.5;z=P.z+(z-P.z)*q;}}
  y=Math.max(y,terrainH(x,z)+.7,.6);
  const k=snap?1:Math.min(1,dt*10);cam.x=lerp(cam.x,x,k);cam.y=lerp(cam.y,y,k);cam.z=lerp(cam.z,z,k);
  const s=shake>0?shake*.5:0;camera.position.set(cam.x+rand(-s,s),cam.y+rand(-s,s),cam.z);camera.lookAt(P.x,cam.ly+(td-cam.dist>-.5?0:1.6*(cam.dist-7.4)/5.6),P.z);
}

// ================= input
function readInput(){
  let x=(keys.right?1:0)-(keys.left?1:0),y=(keys.up?1:0)-(keys.down?1:0);
  if(joy.id!==null){x=joy.x;y=joy.y;}
  inp.x=x;inp.y=y;inp.jump=!!(keys.jump||keys.tj);
}
const KM={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',q:'q',Q:'q',r:'e2',R:'e2',z:'q',Z:'q',c:'e2',C:'e2'};
window.addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;
  const k=e.key;audioInit();
  if(KM[k]){keys[KM[k]]=true;e.preventDefault();return;}
  if(k===' '){e.preventDefault();if(e.repeat)return;if(state==='talk')nextLine();else if(state==='play'){keys.jump=true;jumpQ=true;}else primary();return;}
  if(k==='Enter'||k==='e'||k==='E'){e.preventDefault();if(e.repeat)return;if(state==='talk')nextLine();else if(state==='play')talkQ=true;else if(k==='Enter')primary();return;}
  if(k==='j'||k==='J'||k==='x'||k==='X'||k==='f'||k==='F'||k==='k'||k==='K'){if(e.repeat)return;if(state==='talk')nextLine();else if(state==='play'){if(P.near)talkQ=true;else atkQ=true;}return;}
  if(k==='Shift'||k==='l'||k==='L'){if(!e.repeat&&state==='play')dashQ=true;return;}
  if((k==='v'||k==='V')&&state==='play'){cam.rc=.6;return;}
  if((k==='b'||k==='B')&&state==='play')openAlbum();
  if((k==='h'||k==='H')&&state==='play')hint();
  if((k==='?'||k==='/'||k==='F1')&&state==='play'){e.preventDefault();openKeys();return;}
  if(k==='p'||k==='P'||k==='Escape'){if(state==='keys'){closeKeys();return;}if(state==='play')pause();else if(state==='pause')resume();}
});
window.addEventListener('keyup',e=>{const k=e.key;if(KM[k])keys[KM[k]]=false;if(k===' ')keys.jump=false;});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joy.id=null;drag.id=null;joyUI();});
function primary(){if(state==='mini'&&(MG.run||(MG.endAt&&performance.now()-MG.endAt<1500)))return;for(const b of document.querySelectorAll('.ov.show .primary'))if(b.offsetParent!==null||b.offsetParent===undefined){b.click();return;}}
function joyUI(){const j=$('joy'),k=$('joyK');if(joy.id!==null){j.style.left=(joy.bx-64)+'px';j.style.top=(joy.by-64)+'px';j.style.bottom='auto';k.style.transform='translate('+(joy.x*46)+'px,'+(-joy.y*46)+'px)';}else{j.style.left='';j.style.top='';j.style.bottom='';k.style.transform='';}}
cvs.addEventListener('pointerdown',e=>{
  audioInit();if(e.pointerType==='touch'&&!touchUI)setTouch(true);
  if(state==='talk'){nextLine();return;}
  if(state!=='play')return;
  const W=window.innerWidth;
  if(e.pointerType!=='mouse'&&e.clientX<W*.45&&joy.id===null){joy.id=e.pointerId;joy.bx=e.clientX;joy.by=e.clientY;joy.x=joy.y=0;joyUI();}
  else if(drag.id===null){drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;}
  try{cvs.setPointerCapture(e.pointerId);}catch(_){}
});
cvs.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){let dx=(e.clientX-joy.bx)/46,dy=(e.clientY-joy.by)/46;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}joy.x=dx;joy.y=-dy;joyUI();}
  else if(e.pointerId===drag.id){cam.yaw-=(e.clientX-drag.x)*.0075;cam.pitch+=(e.clientY-drag.y)*.005;drag.x=e.clientX;drag.y=e.clientY;}
});
try{cvs.addEventListener('wheel',e=>{if(state!=='play')return;e.preventDefault();cam.zm=clamp((cam.zm||1)*(e.deltaY>0?1.12:.89),.6,1.9);},{passive:false});cvs.addEventListener('contextmenu',e=>e.preventDefault());}catch(e){}
function pEnd(e){if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;joyUI();}if(e.pointerId===drag.id)drag.id=null;}
cvs.addEventListener('pointerup',pEnd);cvs.addEventListener('pointercancel',pEnd);cvs.addEventListener('lostpointercapture',pEnd);
function hold(el,down,up){let id=null;el.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();id=e.pointerId;try{el.setPointerCapture(id);}catch(_){}el.classList.add('on');down();});
  const end=e=>{if(e.pointerId===id){id=null;el.classList.remove('on');if(up)up();}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);}
hold($('bJump'),()=>{if(state==='talk'){nextLine();return;}keys.tj=true;jumpQ=true;},()=>{keys.tj=false;});
hold($('bAtk'),()=>{if(state==='talk'){nextLine();return;}if(state!=='play')return;if(P.near)talkQ=true;else atkQ=true;});
hold($('bDash'),()=>{keys.td=true;if(state==='play'){dashQ=true;try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}}},()=>{keys.td=false;});
$('shopGrid').addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('.it'):null;if(b)shopClick(b.dataset.id);});
$('btnKeys').onclick=$('pcKeys').onclick=()=>{sfx.tap();openKeys();};$('btnKeysX').onclick=()=>{sfx.tap();closeKeys();};$('btnHint').onclick=()=>{if(state==='play')hint();};$('btnAlbum').onclick=()=>{sfx.tap();openAlbum();};$('btnAlbumX').onclick=()=>{sfx.tap();state='play';show(null);hud();};
$('dtX').onclick=()=>{sfx.tap();dtClose();};$('dtHint').onclick=dtHint;$('dtAcc').onclick=()=>{sfx.tap();if(!DT.cs){dtNew();dtClose();toast('\u{1F50D} Kasus dimulai! Cari 3 lingkaran kuning di sekitar desa.',4.5);return;}DT.acc=!DT.acc;dtRender();};$('dtGrid').onclick=e=>{const b=e.target&&e.target.closest?e.target.closest('button'):null;if(b)dtCard(+b.getAttribute('data-j'));};$('tkX').onclick=()=>{sfx.tap();tkClose();};$('tkBack').onclick=()=>{sfx.tap();TK.k=null;TK.over=true;tkUi();};$('tkAgain').onclick=()=>{sfx.tap();if(TK.k)tkPlay(TK.k);};$('tkMenu').onclick=e=>{const b=e.target&&e.target.closest?e.target.closest('button'):null;if(b){sfx.tap();tkPlay(b.getAttribute('data-k'));}};try{$('tkC').addEventListener('pointerdown',e=>{e.preventDefault();const r=$('tkC').getBoundingClientRect();tkTap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);});window.addEventListener('keydown',e=>{if(state!=='tangkas'||!TK.k||TK.over)return;if(e.key==='ArrowLeft'||e.key==='a')tkTap(.1,.5);else if(e.key==='ArrowRight'||e.key==='d')tkTap(.9,.5);else if(e.key===' '&&TK.k==='pas')tkTap(.5,.5);else return;e.preventDefault();});}catch(e){}$('tmX').onclick=()=>{sfx.tap();tmClose();};$('tmGrid').onclick=e=>{const b=e.target&&e.target.closest?e.target.closest('button'):null;if(b)tmPick(b.getAttribute('data-k'));};$('btnShopX').onclick=()=>{sfx.tap();state='play';show(null);hud();};
$('dlg').addEventListener('pointerdown',e=>{e.preventDefault();nextLine();});
document.addEventListener('contextmenu',e=>e.preventDefault());

// ================= alur
function show(id){const all=document.querySelectorAll('.ov');for(const o of all)o.classList.toggle('show',o.id===id);}
// tulisan dan panel selalu muat di layar HP: panel yang lebih tinggi atau lebar dari layar dikecilkan, dan huruf yang dibesarkan pengaturan HP dikembalikan
function fitUI(){try{const H=window.innerHeight,W=window.innerWidth;for(const o of document.querySelectorAll('.ov.show')){for(const p of o.querySelectorAll('.panel,.mgP')){p.style.zoom='';const h=p.offsetHeight,w=p.offsetWidth;if(!h||!w)continue;const k=Math.min(1,(H-14)/h,(W-14)/w);if(k<.995)p.style.zoom=Math.max(.55,k).toFixed(3);}}}catch(e){}}
function textZoom(){try{const s=document.createElement('span');s.textContent='M';s.style.cssText='position:absolute;left:-999px;top:0;font:100px/1 sans-serif;visibility:hidden';document.body.appendChild(s);const r=s.offsetHeight/100;s.remove();return r>1.08&&r<3?r:1;}catch(e){return 1;}}
if(typeof MutationObserver!=='undefined'&&typeof window!=='undefined'&&window.addEventListener){let fT=0;const later=()=>{clearTimeout(fT);fitUI();fT=setTimeout(fitUI,160);setTimeout(fitUI,520);};
  try{const mo=new MutationObserver(later);for(const o of document.querySelectorAll('.ov'))mo.observe(o,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});}catch(e){}
  window.addEventListener('resize',later);window.addEventListener('orientationchange',later);
  const tz=()=>{const r=textZoom();for(const id of['hud','quest','toast','area','prompt','dlg','rkTop','rkMsg','rkOpt','daily','lyr']){const e=$(id);if(e)e.style.zoom=r>1?(1/r).toFixed(3):'';}};setTimeout(tz,300);setTimeout(tz,2500);later();}
function fitBig(e){try{if(!e||!e.textContent)return;e.style.fontSize='';e.style.whiteSpace='';e.style.width='';e.style.maxWidth='';e.style.webkitTextStroke='';e.style.textAlign='';const W=window.innerWidth*.88,w=e.scrollWidth||e.offsetWidth;if(!w||w<=W)return;let fs=parseFloat(getComputedStyle(e).fontSize)||40;fs=fs*W/w*.97;if(fs<24){fs=24;e.style.whiteSpace='normal';e.style.width='max-content';e.style.maxWidth=Math.round(W)+'px';e.style.textAlign='center';}e.style.fontSize=fs.toFixed(1)+'px';if(e.id==='rkBig')e.style.webkitTextStroke=Math.max(3,fs*.08).toFixed(1)+'px var(--ink)';}catch(x){}}
try{const big=['rkBig','stCnt','stFx','combo','rkTop','rkMsg','mgTitle','stTitle','stSub'].map(id=>$(id)).filter(Boolean),fa=()=>big.forEach(fitBig);const mo2=new MutationObserver(l=>{const seen=[];for(const r of l){let t=r.target;while(t&&big.indexOf(t)<0)t=t.parentNode;if(t&&seen.indexOf(t)<0){seen.push(t);fitBig(t);}}});for(const e of big)mo2.observe(e,{childList:true,characterData:true,subtree:true});const ab=$('area');if(ab)new MutationObserver(()=>{const b=ab.querySelector('b');if(b)fitBig(b);}).observe(ab,{childList:true,characterData:true,subtree:true});window.addEventListener('resize',()=>setTimeout(fa,120));window.addEventListener('orientationchange',()=>setTimeout(fa,300));}catch(e){}
function startGame(){
  audioInit();state='play';show(null);document.body.classList.add('playing');musicPlay(0);hud();dailyPop();
  if(save.intro&&save.tip2&&!save.tip3){save.tip3=true;persist();toast('Ada banyak misi baru! Lihat Album Stiker di kanan atas.',5);}
  if(save.intro&&!save.tip2){save.tip2=true;persist();say('Cerita',['Popo punya gerakan baru!','Tahan tombol lompat di udara buat meluncur, dan pakai '+(touchUI?'tombol biru':'Shift')+' buat lari kencang.','Lompat ke arah dinding batu lalu lompat lagi buat memantul.','Ada gua kristal di barat laut, pantai rahasia di balik gunung, dan lapak kostum Bu Moli di desa.']);}
  if(!save.intro){save.intro=true;save.tip2=true;save.tip3=true;persist();
    say('Cerita',['Gumpal si awan badai mencuri lentera bintang Pulau Embun. Bantu Popo merebutnya lagi!',touchUI?'Geser sisi kiri buat jalan dan sisi kanan buat kamera. Tahan lompat di udara buat meluncur, tombol biru buat lari kencang.':'WASD buat jalan, spasi buat lompat, J putar ekor, Shift lari kencang. Tahan spasi di udara buat meluncur. Sekarang sapa warga di depanmu ya.']);}
}
function pause(){if(state!=='play')return;state='pause';$('stat').textContent=statText();$('btnDf').textContent='Tantangan: '+DFN[srDf()];show('pause');}
function resume(){if(state!=='pause')return;state='play';show(null);}
$('btnPlay').onclick=()=>{goLandscape();sfx.tap();startGame();};
// layar putar HP tidak boleh jadi jalan buntu: coba kunci mendatar, kalau tetap tegak izinkan main tegak
$('rotGo').onclick=()=>{audioInit();fsAsked=false;goLandscape();setTimeout(()=>{if(mqP&&mqP.matches)rotSkip();},1500);};$('rotSkip').onclick=()=>{audioInit();rotSkip();};
$('btnNew').onclick=()=>{const m=save.muted;save=freshSave();save.muted=m;persist();try{window.location.reload();}catch(e){}};
$('btnPause').onclick=()=>{sfx.tap();pause();};
$('btnResume').onclick=()=>{sfx.tap();resume();};
// pindah pulau dari satu tombol
function isleNow(){return P.z<-700?6:P.x>120?(P.z<-230?5:P.z<-90?4:3):P.x<-112?2:P.z>118?1:0;}
function openMaps(){if(state!=='play')return;if(kid.ride==='swing')kidOff(true);state='maps';const h=isleNow();document.querySelectorAll('.mapB').forEach(b=>b.classList.toggle('here',b.hasAttribute('data-m')&&+b.getAttribute('data-m')===h));show('maps');}
function goMap(m){state='play';show(null);if(m===isleNow()){toast('Kamu sudah di pulau ini.',2);return;}if(m===3){skyGo();return;}if(m===4){kopGo();return;}if(m===5){stGo();return;}if(m===6){bulGo();return;}if(m===2)sail3(true);else if(isleNow()===2&&m===0)sail3(false);else sail(m===1);}
$('btnMaps').onclick=()=>{sfx.tap();openMaps();};$('btnMapsX').onclick=()=>{sfx.tap();state='play';show(null);};
document.querySelectorAll('.mapB').forEach(b=>{b.onclick=()=>{sfx.tap();if(b.hasAttribute('data-g')){state='play';show(null);if(b.getAttribute('data-g')==='tangkas')tkOpen();else dtGo();}else if(b.hasAttribute('data-v')){state='play';show(null);vrStart(b.getAttribute('data-v'));}else goMap(+b.getAttribute('data-m'));};});
// kode rahasia: tambah kode baru cukup di daftar ini
const CODES={POPOKEBAL:{k:'kebal',on:'Popo kebal dari Gumpal dan Gumpil!',off:'Kebal dimatikan.'},POPOTERBANG:{k:'terbang',on:'Popo bisa terbang! Tahan tombol lompat di udara.',off:'Terbang dimatikan.'}};
const shield=part(SPH,new THREE.MeshBasicMaterial({color:0x8fe3ff,transparent:true,opacity:.22,depthWrite:false}),0,.8,0,1.15,1.25,1.15,popo.g);shield.castShadow=false;
function cheatUI(){if(!save.ch)save.ch={};shield.visible=!!save.ch.kebal;const a=$('codeOn');if(a)a.textContent=[save.ch.kebal?'Kebal menyala.':'',save.ch.terbang?'Terbang menyala.':''].filter(Boolean).join(' ')+(save.ch.kebal||save.ch.terbang?' Ketik kodenya lagi buat mematikan.':'');}
function cheatTry(){const el=$('codeIn'),v=(el.value||'').toUpperCase().replace(/[^A-Z0-9]/g,''),c=CODES[v];if(!save.ch)save.ch={};
  if(!c){$('codeMsg').textContent=v?'Kode belum cocok. Coba lagi ya.':'';sfx.tap();return;}
  save.ch[c.k]=!save.ch[c.k];persist();el.value='';$('codeMsg').textContent=save.ch[c.k]?c.on:c.off;sfx.win();cheatUI();}
$('btnDf').onclick=()=>{sfx.tap();srDfSet((srDf()+1)%3);toast(['Santai: tidak bisa gagal, cocok buat adik kecil.','Biasa: bisa gagal lalu coba lagi dari dekat.','Jagoan: lebih cepat, lebih banyak, dan lebih sulit.'][srDf()],3.5);};$('btnCode').onclick=()=>{sfx.tap();$('codeBox').style.display='flex';$('btnCode').style.display='none';try{$('codeIn').focus();}catch(e){}};
$('btnCodeOk').onclick=cheatTry;$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')cheatTry();e.stopPropagation();});
cheatUI();
$('btnHome').onclick=()=>{sfx.tap();if(racing)endRace(false);bossSleep();respawn(0,terrainH(0,34),34,1);cam.yaw=0;resume();};
$('btnEnd').onclick=()=>{sfx.tap();state='play';show(null);};
$('btnSound').onclick=$('sndMenu').onclick=()=>{audioInit();setMuted(!save.muted);sfx.tap();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='play')pause();if(AC){try{AC.suspend();}catch(e){}}}else if(AC){try{AC.resume();}catch(e){}}});

// ================= putaran
// --- hiasan pulau dari model 3D siap pakai (CC0, lihat MODELS.md): tempatnya dicari sendiri di tanah lapang yang jauh dari benda misi, lalu diberi tabrakan
// butir: [paket, model, skala, jari tabrakan, jumlah, jarak min, jarak maks, hadap pusat]
const DRESS={
  1:{c:()=>[S2.x,S2.z],packs:['senja','ramai'],items:[
    ['ramai','building_home_A_yellow',5.6,3.3,1,13,27,1],['ramai','building_home_B_red',4.9,3.3,1,13,27,1],['ramai','building_watermill_blue',4.4,3.4,1,15,28,1],
    ['senja','tree_pine_orange_large',1,.9,5,9,33],['senja','tree_pine_yellow_large',1,.9,4,9,33],['senja','tree_pine_orange_medium',1,.7,6,7,33],['senja','tree_pine_yellow_medium',1,.7,6,7,33],['senja','tree_pine_orange_small',1,.5,5,6,33],['senja','tree_pine_yellow_small',1,.5,5,6,33],
    ['senja','bench',1,1.05,4,6,26,1],['senja','post_lantern',1,.35,6,5,30,1],['senja','lantern_standing',1,.4,6,5,30],
    ['senja','pumpkin_orange',1,.6,7,5,31],['senja','pumpkin_yellow',1,.6,5,5,31],['senja','pumpkin_orange_small',1,.36,8,5,31],['senja','pumpkin_yellow_small',1,.36,6,5,31],
    ['ramai','resource_lumber',5,1.5,3,8,30],['ramai','barrel',4,.5,5,6,30],['ramai','crate_A_big',4.4,.6,4,6,30]]},
  2:{c:()=>[S3.x,S3.z],packs:['pesta','ramai'],items:[
    ['ramai','building_stage_C',5,3.3,1,12,30,1],['ramai','building_market_red',2.7,2.7,1,10,30,1],['ramai','building_market_yellow',2.7,2.7,1,10,30,1],['ramai','building_market_blue',2.7,2.7,1,10,30,1],['ramai','tent',6.5,2,2,12,31,1],
    ['pesta','kitchentable_A_large_decorated',.8,1.5,2,8,30,1],['pesta','table_round_A_decorated',.8,1.35,3,7,30],['pesta','table_round_A_small_decorated',.85,.75,4,6,30],['pesta','chair_stool',.9,.42,8,6,30],
    ['pesta','crate_tomatoes',.6,.75,2,6,30],['pesta','crate_carrots',.6,.75,2,6,30],['pesta','crate_cheese',.6,.75,2,6,30],['pesta','crate_buns',.6,.75,2,6,30],['pesta','crate_lettuce',.6,.75,1,6,30],['pesta','crate_potatoes',.6,.75,1,6,30],
    ['ramai','flag_red',6,.25,4,6,32],['ramai','flag_yellow',6,.25,4,6,32],['ramai','flag_blue',6,.25,4,6,32],['ramai','flag_green',6,.25,3,6,32],['ramai','barrel',4,.5,5,6,31]]}};
// Pulau Awan: gumpalan awan model di kiri kanan lintasan, di bawah garis pandang supaya tidak menutupi pijakan
DRESS[3]={packs:['ramai'],fn:PK=>{const L={cloud_big:[],cloud_small:[]};let sd=71;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  for(const c of SKYR.cps)for(const s of[-1,1]){if(r()<.25)continue;L.cloud_small.push([c.x+(r()-.5)*10,c.y-2.5-r()*7,c.z+s*(11+r()*13),2.6+r()*3.6,r()*6.283]);}
  for(const k in L){const im=mdlInst(PK.ramai,k,L[k],false);if(im)im.receiveShadow=false;}}};
// Stumble Popo: awan model mengelilingi arena pilih babak
DRESS[5]={packs:['ramai'],fn:PK=>{const L=[];let sd=53;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};for(let i=0;i<18;i++){const a=i/18*6.283+r()*.25,d=30+r()*26;L.push([P.x+Math.cos(a)*d,P.y-7+r()*9,P.z+Math.sin(a)*d,3+r()*4,r()*6.283]);}const im=mdlInst(PK.ramai,'cloud_small',L,false);if(im)im.receiveShadow=false;}};
const dressed={};let dressIl=-1;
function dress(il,PK){if(dressed[il])return 0;dressed[il]=1;const D=DRESS[il];if(!D)return 0;if(D.fn){if(PK)D.fn(PK);return 0;}const [cx,cz]=D.c(),keep=[],put=[];
  const add=(a,d)=>{for(const o of a||[]){if(!o)continue;if(typeof o.x==='number'&&typeof o.z==='number')keep.push([o.x,o.z,d]);else if(o.g&&o.g.position)keep.push([o.g.position.x,o.g.position.z,d]);else if(o.m&&o.m.position)keep.push([o.m.position.x,o.m.position.z,d]);}};
  const T=f=>{try{return f()||[];}catch(e){return[];}};
  add(npcs,3.2);add(coins,1.7);add(pickStars,2.6);add(springs,3.2);add(slimes,4);add([P],4);add(T(()=>mush),2.6);add(T(()=>rings),3.4);add(T(()=>rings2),3);add(T(()=>leaves),2.6);add(T(()=>kid.acts.map(a=>a.o)),3.8);
  for(const k of['ducks','hide','xs','plots','orbs','zones','bikes','boats','sky'])add(T(()=>kid[k]),3);add(T(()=>[kid.box,kid.mail,kid.bal]),3);
  for(const k of['th','npc','fer','hop','lamp'])add(T(()=>pesta[k]),3.6);add(T(()=>BUD.st),3);add(T(()=>[LH]),9);
  for(let si=0;si<3;si++)add(T(()=>cerPoints(il,si)),2.6);
  let sd=97+il*31;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const ok=(x,z,r)=>{const h=terrainH(x,z);if(h<1.35)return false;const q=Math.max(r,.6);for(const o of[[q,0],[-q,0],[0,q],[0,-q]]){const h2=terrainH(x+o[0],z+o[1]);if(h2<1.2||Math.abs(h2-h)>.22+q*.16)return false;}
    try{if(il===0&&pathW(x,z)>.2)return false;}catch(e){}
    for(const c of circles)if(Math.hypot(c.x-x,c.z-z)<c.r+r+1.5)return false;
    for(const b of boxes)if(x>b.x0-r-1.5&&x<b.x1+r+1.5&&z>b.z0-r-1.5&&z<b.z1+r+1.5&&b.y1>h-.5&&b.y0<h+6)return false;
    for(const k of keep)if(Math.hypot(k[0]-x,k[1]-z)<k[2]+r)return false;
    for(const p of put)if(Math.hypot(p[0]-x,p[1]-z)<p[2]+r+1.2)return false;return true;};
  const inst={};let n=0;
  for(const it of D.items){for(let c=0;c<it[4];c++){for(let t=0;t<260;t++){const a=rnd()*6.283,d=it[5]+rnd()*(it[6]-it[5]),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(!ok(x,z,it[3]))continue;
        const h=terrainH(x,z);put.push([x,z,it[3]]);circles.push({x,z,r:it[3],top:h+7});(inst[it[0]+'|'+it[1]]||(inst[it[0]+'|'+it[1]]=[])).push([x,h-.06,z,it[2],it[7]?Math.atan2(cx-x,cz-z):rnd()*6.283]);n++;break;}}}
  if(PK)for(const k in inst){const q=k.split('|');if(PK[q[0]])mdlInst(PK[q[0]],q[1],inst[k],!/pumpkin|lantern|chair|crate_|flag|barrel|bench/.test(q[1]));}
  return n;}
function dressGo(il){const D=DRESS[il];if(!D||dressed[il])return;const PK={};let n=0;for(const p of D.packs)mdlLoad(p,P=>{PK[p]=P;if(++n===D.packs.length&&state!=='menu')dress(il,PK);else if(n===D.packs.length)dressed[il]=0;});}
function step(dt){
  if(state==='play'&&isleNow()!==dressIl){dressIl=isleNow();dressGo(dressIl);}
  if(touchUI&&mqP&&mqP.matches&&!anyRot)return;
  T0+=dt;
  if(state==='play'){readInput();updPlayer(dt);updThings(dt);updKid(dt);updPesta(dt);updAwan(dt);updKop(dt);updStb(dt);updBul(dt);updJumpAid(dt);updCer(dt);updSeru(dt);updTaman(dt);updDetektif(dt);updHias(dt);updSlimes(dt);updBoss(dt);}else if(state==='roket')rkStep(dt);else if(state==='vr')vrStep(dt);else if(state==='mini')miniFrame(dt);else if(state==='spin')spinFrame(dt);
  else if(state==='talk'){if(dlg&&dlg.t>0)dlg.t-=dt;P.vx=P.vz=0;updSlimes(dt);}
  else if(state==='menu'){cam.yaw+=dt*.12;}
  else if(state==='end'){updBoss(dt);}
  if(state!=='pause'){animate(dt);updParts(dt);updCam(dt);}
  if(shake>0)shake=Math.max(0,shake-dt);
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on');}
  if(starT>0){starT-=dt;if(starT<=0)$('starB').classList.remove('on');}
  if(hitT>0){hitT-=dt;if(hitT<=0)$('hearts').classList.remove('hit');}
  if(dailyT_>0){dailyT_-=dt;if(dailyT_<=0)$('daily').classList.remove('pop');}
  ambT-=dt;if(ambT<=0&&state==='play'){ambT=rand(3,8);if(nightK>.6)sfx.cricket();else if(rain<.3)sfx.chirp();}
  if(ambW){const sh=P.z>118?sstep(22,35,Math.hypot(P.x-S2.x,P.z-S2.z)):sstep(48,64,Math.hypot(P.x,P.z));ambW.gain.value=(state==='menu'?.03:.012+sh*.1)*(1+.35*Math.sin(T0*.9));rainAudio(rain,dt,!!P.on||circles.some(c=>c.f&&Math.hypot(c.x-P.x,c.z-P.z)<c.f+.6),terrainH(P.x,P.z)<1.3);}
  songT-=dt;if(songT<=0){songT=1;if(song!==4&&song!==-1&&state!=='menu')musicPlay(P.z<-700?3:P.x>120&&P.z<-230?5:P.x>120&&P.z<-90?6:P.x<-112?5:P.z>118?2:Math.hypot(P.x-CV.x,P.z-CV.z)<7.5?1:nightK>.6?3:0);}
  if(comboT>0){comboT-=dt;if(comboT<=0){comboN=0;$('combo').classList.remove('on');}}
  jumpQ=false;dashQ=false;
}
let last=0,acc=0,fAcc=0,fN=0,mapN=0,fLast=0;
const Q0={pr:Q.pr,sm:lite?1024:2048,min:Q.level};Q.upT=-99;Q.floor=0;Q.good=0;
function setQ(l){l=clamp(l,Q0.min,5);if(l===Q.level)return;Q.level=l;
  // di HP ketajaman dipertahankan lebih lama: bayangan dikurangi dulu, baru ukuran gambar
  Q.pr=touchUI?Math.min(Q0.pr,[9,1.5,1.5,1.25,1,.8][l]):l>=5?.66:l>=4?.8:l>=2?Math.min(Q0.pr,1):l>=1?Math.min(Q0.pr,1.5):Q0.pr;
  const sm=l>=2?1024:Q0.sm;if(sun.shadow.mapSize.x!==sm){sun.shadow.mapSize.set(sm,sm);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  sun.castShadow=l<3;shadow.material.opacity=l<3?.2:.3;resize();}
// turun kalau berat; naik lagi pelan-pelan kalau sudah lama lancar, dan berhenti mencoba kalau naiknya bikin berat lagi
function lowerQ(){if(Q.level>=5)return;if(T0-Q.upT<25)Q.floor=Q.level+1;Q.good=0;setQ(Q.level+1);}
function raiseQ(){if(Q.level<=Math.max(Q0.min,Q.floor))return;Q.upT=T0;setQ(Q.level-1);}
const lod=[];let lodI=0;
function lodInit(){for(const o of scene.children){if(!o.isGroup&&!(o.isMesh&&o.children.length))continue;if(o===popo.g||o===sky||o.userData.nolod)continue;const ol=[],cs=[];o.traverse(m=>{if(!m.isMesh)return;if(m.material===olMat)ol.push(m);else if(m.castShadow)cs.push(m);});if(ol.length+cs.length>1)lod.push({o,ol,cs,a:true,b:true,c:false});}}
function lodTick(){const n=Math.min(lod.length,60);for(let i=0;i<n;i++){lodI=(lodI+1)%lod.length;const L=lod[lodI],p=L.o.position,d=Math.hypot(p.x-P.x,p.z-P.z),q=Q.level,a=d<[24,18,14,10,10,10][q],b=d<[32,26,20,0,0,0][q],far=L.o.parent===scene&&d>[150,125,100,85,72,62][q];
    if(a!==L.a){L.a=a;for(const m of L.ol)m.visible=a;}if(b!==L.b){L.b=b;for(const m of L.cs)m.castShadow=b;}
    if(far&&L.o.visible&&!L.c){L.o.visible=false;L.c=true;}else if(!far&&L.c){L.c=false;L.o.visible=true;}}}
// Gambar di antara dua langkah fisika supaya gerak tetap halus di layar 90 atau 120 Hz dan saat laju gambar naik turun.
const IPL=[];function ipAdd(o){try{if(o&&o.position&&o.position.clone&&IPL.indexOf(o)<0){o.userData.ip={p:o.position.clone(),c:o.position.clone()};IPL.push(o);}}catch(e){}}
let cullI=0;function cullTick(){const n=Math.min(boxes.length,90);for(let i=0;i<n;i++){cullI=(cullI+1)%boxes.length;const b=boxes[cullI];if(!b.m)continue;const far=Math.hypot((b.x0+b.x1)/2-P.x,(b.z0+b.z1)/2-P.z)>[250,250,180,140,115,95][Q.level]+Math.max(b.x1-b.x0,b.z1-b.z0)/2;if(far!==!!b.far){b.far=far;if(far){b.wv=b.m.visible;b.m.visible=false;}else if(b.wv&&b.y1>-20)b.m.visible=true;}}}
function frame(now){
  if(!last)last=now;const d=(now-last)/1000;acc+=Math.min(.1,d);last=now;
  let n=0;while(acc>=STEP&&n<5){for(const o of IPL)o.userData.ip.p.copy(o.position);step(STEP);acc-=STEP;n++;}if(n===5)acc=0;
  if(n)for(const o of IPL)o.userData.ip.c.copy(o.position);
  {const a=Math.min(1,acc/STEP);for(const o of IPL){const q=o.userData.ip;if(q.p.distanceToSquared(q.c)<6)o.position.lerpVectors(q.p,q.c,a);}}
  cullTick();
  if(state==='play'&&d<.5&&!(d>.1&&fLast<.05)){fAcc+=d;fN++;if(fN>=150||fAcc>=2.5){const a=fAcc/fN;fAcc=fN=0;if(a>1/50)lowerQ();else if(a<1/56){if(++Q.good>=4){Q.good=0;raiseQ();}}else Q.good=0;}}fLast=d;
  if(lod.length)lodTick();
  if(state==='roket'&&RK.scene)renderer.render(RK.scene,RK.cam);else if(state==='vr'&&VR.scene)renderer.render(VR.scene,VR.cam);else renderer.render(scene,camera);for(const o of IPL)o.position.copy(o.userData.ip.c);
  if(!booted){booted=true;lodInit();ipAdd(popo.g);ipAdd(camera);for(const b of STB.bots)ipAdd(b.g);if(BUD.a)ipAdd(BUD.a.g);ipAdd(KOP.wo);try{performance.mark('popo-ready');}catch(e){}try{$('load').style.display='none';}catch(e){}$('fade').style.opacity=0;}
  if((mapN=(mapN+1)%6)===0&&state!=='menu')drawMap();
  requestAnimationFrame(frame);
}
// ================= peta mini dan potret
const mctx=(()=>{try{return $('map').getContext('2d');}catch(e){return null;}})();
function mapMake(cx,cz,R){try{const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),im=x.createImageData(200,200),col=new THREE.Color();
  for(let py=0;py<200;py++)for(let px=0;px<200;px++){const wx=cx+(px-100)/100*R,wz=cz+(py-100)/100*R,h=groundCol(wx,wz,col),o=(py*200+px)*4;
    if(h<0){const k=clamp(-h/4,0,1);col.setRGB(lerp(.42,.16,k),lerp(.86,.55,k),lerp(.9,.88,k));}else col.offsetHSL(0,0,clamp((h-2)*.012,-.05,.12));
    im.data[o]=col.r*255;im.data[o+1]=col.g*255;im.data[o+2]=col.b*255;im.data[o+3]=255;}
  x.putImageData(im,0,0);return c;}catch(e){return null;}}
const mapBase=mctx?mapMake(0,0,84):null,mapL={};const mapOf=k=>mapL[k]||(mapL[k]=k===2?mapMake(S2.x,S2.z,52):mapMake(S3.x,S3.z,52));
function drawMap(){
  if(!mctx||!mapBase)return;if(P.z<-700){bulMap(mctx);return;}if(P.x>120){P.z<-230?stMap(mctx):P.z<-90?kopMap(mctx):skyMap(mctx);return;}const x=mctx,on3=P.x<-112,on2=!on3&&P.z>118,R=on2||on3?52:84,cz=on3?S3.z:on2?S2.z:0,cx3=on3?S3.x:0,Mx=v=>(v-cx3)/R*100+100,Mz=v=>(v-cz)/R*100+100,here=z=>!on3&&(z>118)===on2;
  x.save();x.clearRect(0,0,200,200);x.beginPath();x.arc(100,100,100,0,6.283);x.clip();x.drawImage(on3?mapOf(3):on2?mapOf(2):mapBase,0,0);if(on3){for(const n of pesta.npc)if(n.mark.visible){x.beginPath();x.arc(Mx(n.x),Mz(n.z),6,0,6.283);x.fillStyle='#ffc93c';x.fill();x.lineWidth=2.5;x.strokeStyle='#2a1b4a';x.stroke();}}
  const dot=(wx,wz,r,f)=>{if(!here(wz))return;x.beginPath();x.arc(Mx(wx),Mz(wz),r,0,6.283);x.fillStyle=f;x.fill();x.lineWidth=2.5;x.strokeStyle='#2a1b4a';x.stroke();};
  for(const s of pickStars)if(s.g.visible)dot(s.x,s.z,5,'#fff3a0');
  for(const n of npcs)if(n.mark.visible)dot(n.x,n.z,6,'#ffc93c');
  if(racing&&rings[raceI])dot(rings[raceI].x,rings[raceI].z,7,'#ff7a3d');
  if(on2&&!save.stars.glide)dot(rings2[4].x,rings2[4].z,5,'#fff3a0');
  if(starCount()>=3&&!save.stars.boss)dot(MT.x,MT.z,7,'#ff4f6d');
  if(kid.goal&&kid.goal.x!==undefined)dot(kid.goal.x,kid.goal.z,7+Math.sin(T0*6)*1.5,'#ff7a3d');
  x.translate(Mx(P.x),Mz(P.z));x.rotate(-P.rot);x.beginPath();x.moveTo(0,12);x.lineTo(8,-8);x.lineTo(0,-3);x.lineTo(-8,-8);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=3;x.strokeStyle='#2a1b4a';x.lineJoin='round';x.stroke();
  x.restore();
}
const portraits={};
function makePortraits(){try{
  if(!cvs.toDataURL)return;animate(0);const pc=new THREE.PerspectiveCamera(32,1,.1,45),cs0=sun.castShadow;sun.castShadow=false;renderer.setPixelRatio(1);renderer.setSize(144,144,false);
  const shot=(k,x,y,z,dz)=>{sunFollow(x,y,z);pc.position.set(x+dz*.3,y+1.2,z+dz);pc.lookAt(x,y+.92,z);sky.position.copy(pc.position);renderer.render(scene,pc);portraits[k]=cvs.toDataURL('image/jpeg',.88);};
  for(const n of npcs){n.mark.visible=false;shot(n.name,n.x,n.y,n.z,2.5);}
  shot('Cerita',P.x,P.y,P.z,-2.3);sun.castShadow=cs0;
}catch(e){}}
sfx.spin=()=>{tone(500,.25,'sawtooth',.05,500);};
sfx.step=()=>noise(.035,.045,'bandpass',380+Math.random()*120);sfx.chirp=()=>{const f=2300+Math.random()*900;tone(f,.07,'sine',.025,500);tone(f*1.12,.08,'sine',.025,300,.11);};sfx.cricket=()=>{for(let i=0;i<3;i++)tone(4300,.03,'square',.007,0,i*.07);};
P.y=terrainH(0,34);safeA=safeB={x:0,y:P.y,z:34};
setTouch(touchUI);setMuted(save.muted);applyWear();makePortraits();resize();refreshWorld();hud();updCam(0,true);animate(0);drawMap();
if(save.intro)$('btnPlay').textContent='Lanjut main',$('btnNew').style.display='',$('menuStat').textContent=statText();
requestAnimationFrame(frame);
// aplikasi web: hanya saat halaman dibuka langsung lewat https, bukan di dalam bingkai
try{if(window.top===window&&location.protocol==='https:'){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.appendChild(l);const i=document.createElement('link');i.rel='apple-touch-icon';i.href='icons/apple-touch-icon.png';document.head.appendChild(i);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(r=>{r.update();}).catch(()=>{});
  // HP yang membiarkan game terbuka lama: saat kembali setelah 5 menit lebih, cek versi; kalau ada yang baru, simpan lalu muat ulang
  {let v0=null,hid=0;const ver=()=>fetch('sw.js',{cache:'no-store'}).then(r=>r.ok?r.text():null).then(t=>{const m=t&&/popo-v\d+/.exec(t);return m?m[0]:null;}).catch(()=>null);ver().then(v=>{v0=v;});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return;}if(!hid||Date.now()-hid<3e5||!v0)return;ver().then(v=>{if(v&&v!==v0&&(state==='menu'||state==='play'||state==='pause')&&!racing&&!(typeof NET!=='undefined'&&NET.on)){persist();location.reload();}});});}
  let rl=false;if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!rl&&state==='menu'){rl=true;location.reload();}});}}catch(e){}
window.__popo={DT,dtGen,dtMatch,dtSolve,dtSave,dtNew,dtOpen,dtClose,dtCard,dtAccuse,dtHint,dtGo,dtFound,TK,tkStart,tkStep,tkTap,tkOpen,tkPlay,tkClose,tkBest,TM,tmSave,tmPick,tmOpen,tmClose,tmPlace,mgBf,srDf,srDfSet,cerOnLand,cerSpots,SR,srMake,srUpd,srRunStart,srSave,srClear,dress,DRESS,circles,blocked,cerPoints,spinClose(){if(state==='spin'){state='play';show(null);hud();}},goMap,SKYR,KOP,STB,S6,CER,CERD,cerSave,cerGoal,updCer,VR,VRM,vrExit,vrStart,vrStep,vrFire,vrSave,vrAskDone,tiltDir,GY,Q,setQ,LK,farHills,cloudSea,RK,BUL,rkCardClose,S7,rkStart,rkStep,rkFire,rkPick,bulLand,bulWave,bulShoot,updBul,step,P,cam,keys,joy,endRace,boss,npcs,slimes,coins,springs,boxes,rings,mush,pickStars,terrainH,groundAt,talk,scene,camera,MT,ISL,TW,topY,
  get save(){return save;},get state(){return state;},get dlg(){return dlg;},get racing(){return racing;},startGame,nextLine,jump(){jumpQ=true;},attack(){atkQ=true;},openMaps,goMap,isleNow,SPIN,SKINS,openSkins,skinClick,spinOpen,spinGo,spinFrame,applySkin,SKYR,S4,skyGo,updAwan,KOP,S5,kopGo,updKop,STB,S6,stGo,stStart,updStb,stNet,sail3,pesta,BUD,NET,updBud,MG,miniOpen,miniStart,miniTap,miniStep,miniEnd,lombaWins,S3,dash(){dashQ=true;},starCount,openShop,shopClick,crys,shells,CV,inp,popo,kid,STK,openAlbum,kidAct,kidOn,kidOff,goal,hint,areaOf,PG,stkCheck,flies,S2,LH,leaves,rings2,sail,circles,get dayT(){return dayT;},set dayT(v){dayT=v;},setRain(v){raining=v;rainT=60;rain=v?1:0;}};
})();
