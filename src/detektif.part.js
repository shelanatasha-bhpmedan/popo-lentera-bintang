// ================= Detektif Popo: kasus misteri di Pulau Embun. Pemain mencari 3 jejak, lalu mencocokkannya dengan ciri para tersangka.
// Tiap kasus diacak dari satu angka (seed): pelaku, ciri, dan jejaknya berganti. Tiga jejak bersama-sama selalu menunjuk tepat satu tersangka.
const DT={built:false,c:null,pad:null,spots:[],cs:null,was:false,cd:0,go:0,acc:false,told:0};
const DTS=[{e:'\u{1F435}',n:'Momo'},{e:'\u{1F422}',n:'Tutu'},{e:'\u{1F430}',n:'Lala'},{e:'\u{1F989}',n:'Bubu'},{e:'\u{1F431}',n:'Cici'},{e:'\u{1F986}',n:'Dodo'},{e:'\u{1F98A}',n:'Riri'},{e:'\u{1F438}',n:'Koko'}];
const DTA=[{e:'\u{1F9E3}',n:'syal',v:['merah','biru','kuning','hijau'],pos:v=>'Ada benang syal '+v+' tersangkut.',neg:v=>'Syal pelaku bukan '+v+'.',rel:x=>'Benangnya sewarna dengan syal '+x+'.',me:v=>'Syalku '+v+'.'},
  {e:'\u{1F43E}',n:'jejak',v:['besar','kecil','bercakar'],pos:v=>'Ada jejak kaki '+v+' di tanah.',neg:v=>'Jejak di sini bukan jejak '+v+'.',rel:x=>'Jejaknya sama dengan jejak '+x+'.',me:v=>'Jejakku '+v+'.'},
  {e:'\u{1F36A}',n:'camilan',v:['madu','apel','ikan','kacang'],pos:v=>'Ada remah '+v+' berceceran.',neg:v=>'Remah di sini bukan '+v+'.',rel:x=>'Remahnya sama dengan camilan '+x+'.',me:v=>'Camilanku '+v+'.'}];
const DTC=['kue apel Bu Wiwi','lonceng desa','layangan Kiki','topi Kakek Tempu','keranjang jamur','bola merah'];
function dtRng(s){let a=(s>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function dtGen(seed,lv){const r=dtRng(seed*7919+lv*131+3),ri=n=>Math.floor(r()*n),sh=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;};
  const n=lv<=1?4:lv<=3?5:6,who=sh(DTS.slice()).slice(0,n),cul=DTA.map(A=>ri(A.v.length)),typ=['pos','pos','pos'];
  if(lv>=2){const o=sh([0,1,2]);typ[o[0]]='neg';if(lv>=3)typ[o[1]]='rel';}
  // nilai yang disebut jejak: pos dan rel memakai ciri pelaku, neg menyebut ciri lain yang BUKAN ciri pelaku
  const cv=cul.map((c,i)=>{if(typ[i]!=='neg')return c;let w=ri(DTA[i].v.length-1);if(w>=c)w++;return w;});
  // tersangka 1..3 masing-masing gagal di tepat satu jejak yang berbeda, jadi ketiga jejak semuanya perlu
  const fail=[[],[0],[1],[2]];for(let j=4;j<n;j++){const f=sh([0,1,2]).slice(0,1+ri(2));fail.push(f);}
  const sus=who.map((w,j)=>({e:w.e,n:w.n,a:cul.map((c,i)=>{const L=DTA[i].v.length,bad=fail[j].indexOf(i)>=0;
    if(typ[i]==='neg'){if(bad)return cv[i];if(j===0)return c;let v=ri(L-1);if(v>=cv[i])v++;return v;}
    if(!bad)return c;let v=ri(L-1);if(v>=c)v++;return v;})}));
  const ord=sh(sus.map((s,i)=>i)),out=ord.map(i=>sus[i]),ci=ord.indexOf(0);
  const clues=[0,1,2].map(i=>{const cl={i,t:typ[i],v:cv[i],x:-1};if(typ[i]==='rel'){const xs=[1,2,3].filter(j=>fail[j].indexOf(i)<0);cl.x=ord.indexOf(xs[ri(xs.length)]);cl.txt=DTA[i].rel(out[cl.x].n);}else cl.txt=DTA[i][typ[i]](DTA[i].v[cv[i]]);return cl;});
  return{seed,lv,item:DTC[ri(DTC.length)],sus:out,cul:ci,clues:sh(clues)};}
function dtMatch(cs,j,cl){const v=cs.sus[j].a[cl.i];return cl.t==='neg'?v!==cl.v:cl.t==='rel'?v===cs.sus[cl.x].a[cl.i]:v===cl.v;}
function dtSolve(cs,which){return cs.sus.map((s,j)=>j).filter(j=>which.every(k=>dtMatch(cs,j,cs.clues[k])));}
function dtSave(){if(!save.dt)save.dt={n:0,ok:0,on:0,seed:0,lv:1,f:[0,0,0],x:[],w:0,hint:0};return save.dt;}
function dtLv(){const d=dtSave();return Math.max(1,Math.min(6,1+Math.floor(d.n/2)+(srDf()-1)));}
function dtNew(){const d=dtSave();let s=1;try{s=(Date.now()%1000003)+Math.floor(Math.random()*997)+d.n*13+1;}catch(e){}d.on=1;d.seed=s;d.lv=dtLv();d.f=[0,0,0];d.x=[];d.w=0;d.hint=0;persist();dtLoad();}
function dtLoad(){const d=dtSave();dtClearSpots();DT.cs=d.on?dtGen(d.seed,d.lv):null;if(DT.cs&&DT.built)dtSpots();}
function dtClearSpots(){for(const s of DT.spots)scene.remove(s.g);DT.spots=[];}
function dtSpots(){const d=dtSave(),ph=(d.seed%89)/9+.7;let pts=cerSpots(0,7,ph).filter(p=>Math.hypot(p.x-DT.c.x,p.z-DT.c.z)>9&&!(TM.c&&Math.hypot(p.x-TM.c.x,p.z-TM.c.z)<7));pts=pts.slice(0,3);
  pts.forEach((p,k)=>{const g=new THREE.Group();g.userData.nolod=true;g.position.set(p.x,p.y,p.z);const ring=part(TOR,basic(0xffd23c),0,.08,0,.7,.7,.25,g);ring.rotation.x=Math.PI/2;const q=part(SPH,basic(0xffe27a),0,1.1,0,.28,.28,.28,g);glow(0xffd23c,2.6,g,1.1,.7);g.userData.q=q;g.visible=!d.f[k];scene.add(g);DT.spots.push({g,x:p.x,y:p.y,z:p.z,k});});
  while(DT.spots.length<3){const k=DT.spots.length;DT.spots.push({g:new THREE.Group(),x:DT.c.x+4+k*2,y:DT.c.y,z:DT.c.z+5,k});}}
function dtBuild(){if(DT.built)return;DT.built=true;const pt=cerSpots(0,1,7.7)[0];let c=null,bd=1e9;for(const p of cerSpots(0,14,2.2)){if(TM.c&&Math.hypot(p.x-TM.c.x,p.z-TM.c.z)<10)continue;if(pt&&Math.hypot(p.x-pt.x,p.z-pt.z)<6)continue;try{if(npcs.some(q=>Math.hypot((q.x!==undefined?q.x:q.g.position.x)-p.x,(q.z!==undefined?q.z:q.g.position.z)-p.z)<6))continue;}catch(e){}const d=Math.hypot(p.x,p.z-14);if(d<bd){bd=d;c=p;}}
  if(!c)c={x:8,z:22,y:srY(8,22)};DT.c=c;const g=new THREE.Group();g.userData.nolod=true;g.position.set(c.x,c.y,c.z);
  for(const s of[-1,1])part(CYL,0x8a5a3a,s*.75,.8,0,.08,1.6,.08,g);part(BOX,0xf2d9a0,0,1.35,0,1.9,1.1,.1,g);part(BOX,0x7a4a2a,0,1.95,0,2,.12,.14,g);
  const l=part(TOR,0x2a1b4a,-.2,1.42,.08,.3,.3,.22,g);part(SPH,basic(0xbfe9ff),-.2,1.42,.07,.26,.26,.03,g);const h=part(BOX,0x2a1b4a,.28,1.08,.08,.1,.42,.08,g);h.rotation.z=.8;[0xff5f6d,0x4aa3ff,0x5cc46a].forEach((col,i)=>part(SPH,basic(col),.55,1.65-i*.25,.08,.07,.07,.03,g));
  glow(0xffe27a,3.2,g,2.4,.5);scene.add(g);
  const pad=new THREE.Group();pad.userData.nolod=true;const px=c.x,pz=c.z+1.6;pad.position.set(px,srY(px,pz),pz);const rr=part(TOR,basic(0xffd23c),0,.07,0,.85,.85,.3,pad);rr.rotation.x=Math.PI/2;part(CYL,basic(0xfff3c4,{transparent:true,opacity:.55}),0,.04,0,.8,.04,.8,pad).castShadow=false;scene.add(pad);DT.pad={x:px,y:pad.position.y,z:pz};dtLoad();}
function dtGo(){DT.go=1;if(isleNow()!==0)goMap(0);else{state='play';show(null);}}
function dtFound(){const d=dtSave();return d.f[0]+d.f[1]+d.f[2];}
function dtRender(){const d=dtSave(),cs=DT.cs,G=$('dtGrid'),nf=dtFound();
  if(!cs){$('dtInfo').textContent='Ada kasus baru di Desa Embun! Cari 3 jejak, cocokkan dengan ciri tersangka, lalu tunjuk pelakunya.';$('dtClues').innerHTML='';G.innerHTML='';G.style.display='none';$('dtHint').style.display='none';$('dtAcc').textContent='Mulai kasus';$('dtAcc').disabled=false;$('dtStat').textContent='Kasus terpecahkan: '+d.n+(d.ok?' \u00b7 tanpa salah tuduh: '+d.ok:'');return;}
  G.style.display='';$('dtInfo').textContent=DT.acc?'Siapa pelakunya? Ketuk satu tersangka.':'Kasus: '+cs.item+' hilang. Siapa yang meminjam tanpa bilang?';
  let h='';cs.clues.forEach((cl,k)=>{h+='<div class="'+(d.f[k]?'':'dtQ')+'">'+(d.f[k]?DTA[cl.i].e+' '+cl.txt:'\u2753 Jejak '+(k+1)+' belum ketemu')+'</div>';});$('dtClues').innerHTML=h;
  h='';cs.sus.forEach((s,j)=>{h+='<button class="dtS'+(d.x.indexOf(j)>=0?' out':'')+'" data-j="'+j+'"><span>'+s.e+'</span><b>'+s.n+'</b>'+s.a.map((v,i)=>'<i>'+DTA[i].e+' '+DTA[i].v[v]+'</i>').join('')+'</button>';});G.innerHTML=h;G.style.gridTemplateColumns='repeat('+cs.sus.length+',minmax(0,1fr))';
  $('dtHint').style.display=nf>=3&&!d.hint&&!DT.acc?'':'none';$('dtAcc').textContent=DT.acc?'Batal tuduh':'Tuduh pelaku';$('dtAcc').disabled=nf<3;
  $('dtStat').textContent=DT.acc?'':nf<3?'Jejak '+nf+'/3. Cari lingkaran kuning di sekitar desa.':'Ketuk kartu untuk mencoret yang tidak cocok.';}
function dtOpen(){state='detektif';DT.acc=false;for(const q in keys)keys[q]=false;dtRender();show('detektif');}
function dtClose(){DT.cd=1;DT.acc=false;state='play';show(null);hud();}
function dtCard(j){const d=dtSave(),cs=DT.cs;if(!cs)return;if(!DT.acc){const i=d.x.indexOf(j);if(i>=0)d.x.splice(i,1);else d.x.push(j);persist();sfx.tap();dtRender();return;}dtAccuse(j);}
function dtAccuse(j){const d=dtSave(),cs=DT.cs,s=cs.sus[j];DT.acc=false;
  if(j===cs.cul){const coin=8+cs.lv*2;save.coins+=coin;d.n++;if(!d.w)d.ok++;d.on=0;persist();DT.cs=null;dtClearSpots();dtClose();sfx.win();CER.fw=6;CER.fwT=0;toast(s.e+' '+s.n+': "Maaf, aku pinjam '+cs.item+' tanpa bilang." Kasus terpecahkan! +'+coin+' koin',6);try{stkCheck();}catch(e){}hud();return;}
  const bad=cs.clues.find(cl=>!dtMatch(cs,j,cl)),why=bad?DTA[bad.i].me(DTA[bad.i].v[s.a[bad.i]]):'';d.w++;try{tone(200,.18,'triangle',.08);}catch(e){}
  const df=srDf();if(df===0||(df===1&&d.w<2)){if(d.x.indexOf(j)<0)d.x.push(j);persist();dtRender();$('dtStat').textContent=s.n+': "Bukan aku. '+why+'" Coba cocokkan lagi jejaknya.';return;}
  dtClose();dtNew();toast(s.n+': "Bukan aku. '+why+'" Jejaknya keburu hilang, jadi ada kasus baru. Cari jejaknya lagi ya.',6);}
function dtHint(){const d=dtSave(),cs=DT.cs;if(!cs||d.hint||dtFound()<3)return;d.hint=1;const k=Math.max(0,cs.clues.findIndex(cl=>cl.t==='pos')),cl=cs.clues[k];cs.sus.forEach((s,j)=>{if(!dtMatch(cs,j,cl)&&d.x.indexOf(j)<0)d.x.push(j);});persist();sfx.tap();dtRender();$('dtStat').textContent='Petunjuk: yang tidak cocok dengan jejak '+DTA[cl.i].n+' sudah dicoret. Sisanya kamu yang pikir.';}
function dtGoal(){const cs=DT.cs;if(!cs||!DT.built)return null;const d=dtSave(),nf=dtFound();if(nf>=3)return{e:'\u{1F50D}',s:'\u{1F50D} 3/3',t:'Detektif \u00b7 jejak 3/3 \u00b7 balik ke papan detektif',x:DT.pad.x,z:DT.pad.z};
  let b=null,bd=1e9;for(const s of DT.spots){if(d.f[s.k])continue;const q=Math.hypot(P.x-s.x,P.z-s.z);if(q<bd){bd=q;b=s;}}return{e:'\u{1F50D}',s:'\u{1F50D} '+nf+'/3',t:'Detektif \u00b7 jejak '+nf+'/3 \u00b7 cari lingkaran kuning',x:b?b.x:DT.pad.x,z:b?b.z:DT.pad.z};}
function updDetektif(dt){if(state!=='play')return;if(isleNow()!==0){return;}if(!DT.built){if(T0<1.2||!TM.built)return;dtBuild();}
  if(DT.go&&!kid.ride){DT.go=0;P.x=DT.pad.x+1.6;P.z=DT.pad.z+1.8;P.y=srY(P.x,P.z)+.1;P.vx=P.vy=P.vz=0;toast('\u{1F50D} Injak lingkaran kuning di depan papan detektif.',3.5);}
  if(!DT.told&&!save.new69&&T0>9&&!(toastT>0)){DT.told=1;save.new69=1;persist();toast('Baru! \u{1F50D} Detektif Popo dan \u26A1 Arena Tangkas ada di tombol Map.',6);}
  const d=dtSave();if(DT.cs)for(const s of DT.spots){if(d.f[s.k])continue;if(s.g.userData.q)s.g.userData.q.position.y=1.1+Math.sin(T0*3+s.k)*.15;
    if(Math.hypot(P.x-s.x,P.z-s.z)<1.3&&Math.abs(P.y-s.y)<2){d.f[s.k]=1;persist();s.g.visible=false;sfx.star();burst(s.x,s.y+1,s.z,16,0xffd23c,4,.13);const cl=DT.cs.clues[s.k];toast('\u{1F50D} Jejak '+dtFound()+'/3: '+cl.txt+(dtFound()>=3?' Balik ke papan detektif!':''),5);hud();}}
  const p=DT.pad,near=Math.hypot(P.x-p.x,P.z-p.z)<.9&&Math.abs(P.y-p.y)<1.3;if(DT.cd>0)DT.cd-=dt;
  if(near&&!DT.was&&!(DT.cd>0)&&!kid.ride&&!racing&&!kid.carry&&!SR.run){DT.was=true;sfx.tap();dtOpen();return;}if(!near)DT.was=false;}
try{STK.push({id:'dt1',e:'\u{1F50D}',n:'Detektif Cilik',h:'Pecahkan 1 kasus Detektif Popo',p:()=>[Math.min(1,(save.dt||{}).n||0),1]},{id:'dt5',e:'\u{1F575}\uFE0F',n:'Detektif Hebat',h:'Pecahkan 5 kasus',p:()=>[Math.min(5,(save.dt||{}).n||0),5]},{id:'dt3',e:'\u{1F9E0}',n:'Tanpa Salah Tuduh',h:'Pecahkan 3 kasus tanpa salah tuduh',p:()=>[Math.min(3,(save.dt||{}).ok||0),3]});}catch(e){}
