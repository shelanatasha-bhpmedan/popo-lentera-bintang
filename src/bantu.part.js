// ================= Bantuan lompat: penanda tempat mendarat tepat di bawah Popo selama di udara.
const JA={m:null};
function updJumpAid(dt){if(!JA.m){const g=new THREE.Group();g.userData.nolod=true;const d=part(CYL,basic(0x1a1030,{transparent:true,opacity:.32,depthWrite:false}),0,0,0,.42,.02,.42,g);d.castShadow=false;const r=part(TOR,basic(0xffffff,{transparent:true,opacity:.8,depthWrite:false}),0,.02,0,.5,.5,.12,g);r.rotation.x=Math.PI/2;r.castShadow=false;g.visible=false;scene.add(g);JA.m=g;}
  const m=JA.m;if(state!=='play'||P.ground||kid.ride||P.z<-700){m.visible=false;return;}const gy=groundAt(P.x,P.z,P.y+.2).y,h=P.y-gy;if(h<.5||h>40||gy<-.6){m.visible=false;return;}
  m.visible=true;m.position.set(P.x,gy+.06,P.z);const s=Math.max(.6,1.25-h*.06);m.scale.set(s,1,s);}
