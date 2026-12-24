// ================= hiasan dekat pemain di Pulau Embun, Senja, dan Pesta: kebun bunga, labu, tumpukan daun, balon, umbul-umbul, kupu-kupu, dan kelopak yang melayang
const HIAS={pts:null,col:null,il:-1,bf:[],n:0};
(()=>{if(!softTex)return;const _o=new THREE.Object3D(),_k=new THREE.Color();
  const sample=(C,n,ph,sp,il)=>{const out=[];for(let k=0;k<n*30&&out.length<n;k++){const a=ph+k*2.39996,r=C.a+Math.sqrt(((k*53+7)%211)/211)*(C.b-C.a),x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;
      if(il===0&&(z>112||Math.hypot(x-MT.x,z-MT.z)<15))continue;if(il===1&&z<124)continue;if(il===2&&x>-118)continue;if(!cerOnLand(x,z,il)||(typeof pathW==='function'&&il===0&&pathW(x,z)>.45))continue;
      if(sp&&out.some(o=>Math.hypot(o.x-x,o.z-z)<sp))continue;out.push({x,z,y:terrainH(x,z)});}return out;};
  const inst=(geo,n,c)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:c}),Math.max(1,n));m.count=n;m.castShadow=false;m.frustumCulled=false;m.userData.nolod=true;scene.add(m);return m;};
  const put=(m,i,x,y,z,sx,sy,sz,ry)=>{_o.position.set(x,y,z);_o.scale.set(sx,sy,sz);_o.rotation.set(0,ry||0,0);_o.updateMatrix();m.setMatrixAt(i,_o.matrix);};
  // kebun bunga: gerombol kecil, banyak, dekat desa dan jalan
  const flowers=(il,C,nc,cols,ph)=>{const cs=sample(C,nc,ph,2.2,il),per=7,N=cs.length*per,st=inst(CYL,N,0x4fae5a),hd=inst(SPH,N,0xffffff),ct=inst(SPH,N,0xffd84a);let i=0;
    for(const c of cs){const col=cols[(i/per|0)%cols.length];for(let j=0;j<per;j++){const a=j*2.4+c.x,r=.25+((j*37)%10)*.11,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,y=terrainH(x,z),h=.32+((j*13)%7)*.05;
        put(st,i,x,y+h/2,z,.025,h,.025);put(hd,i,x,y+h,z,.15,.07,.15,a);hd.setColorAt(i,_k.setHex(col));put(ct,i,x,y+h+.03,z,.06,.06,.06);i++;}}
    st.instanceMatrix.needsUpdate=hd.instanceMatrix.needsUpdate=ct.instanceMatrix.needsUpdate=true;if(hd.instanceColor)hd.instanceColor.needsUpdate=true;};
  flowers(0,{x:0,z:30,a:3,b:42},64,[0xff7fb0,0xffffff,0xffd84a,0xb57bff,0xff5f5f,0x7ad0ff],.4);
  flowers(2,{x:S3.x,z:S3.z,a:6,b:30},40,[0xff5f8f,0xffd23c,0xffffff,0xff8a3c,0x9b6bff],1.3);
  // Pulau Senja: labu dan tumpukan daun gugur
  {const ps=sample({x:S2.x,z:S2.z,a:5,b:31},46,.9,2.6,1),lb=inst(SPH,ps.length,0xf08a2c),tg=inst(CYL,ps.length,0x5a7a2c);ps.forEach((p,i)=>{const k=.24+((i*7)%5)*.05;put(lb,i,p.x,p.y+k*.7,p.z,k,k*.75,k,i);put(tg,i,p.x,p.y+k*1.5,p.z,.05,.18,.05);});lb.instanceMatrix.needsUpdate=tg.instanceMatrix.needsUpdate=true;
    const ls=sample({x:S2.x,z:S2.z,a:4,b:32},150,2.2,1.1,1),lv=inst(SPH,ls.length,0xffffff);ls.forEach((p,i)=>{put(lv,i,p.x,p.y+.04,p.z,.26+((i*3)%5)*.07,.04,.2+((i*7)%4)*.07,i*1.3);lv.setColorAt(i,_k.setHex([0xe8a13a,0xd9622b,0xc23b22,0xf2c14e][i%4]));});lv.instanceMatrix.needsUpdate=true;if(lv.instanceColor)lv.instanceColor.needsUpdate=true;}
  // Pulau Pesta: gerombol balon terikat
  {const ps=sample({x:S3.x,z:S3.z,a:8,b:28},16,2.6,7,2),N=ps.length*3,bl=inst(SPH,N,0xffffff),tl=inst(CYL,N,0xf4f0ff);let i=0;for(const p of ps)for(let j=0;j<3;j++){const x=p.x+(j-1)*.42,h=2.6+j*.35+((i*5)%3)*.2;put(bl,i,x,p.y+h,p.z+(j%2)*.2,.34,.42,.34);bl.setColorAt(i,_k.setHex([0xff5f6d,0xffd23c,0x4cc9f0,0x9b6bff,0x5ee08a,0xff8ad0][i%6]));put(tl,i,x*.3+p.x*.7,p.y+h/2,p.z,.012,h,.012);i++;}
    bl.instanceMatrix.needsUpdate=tl.instanceMatrix.needsUpdate=true;if(bl.instanceColor)bl.instanceColor.needsUpdate=true;}
  // desa Embun: umbul-umbul di antara rumah
  {const strings=[[-10,30,10,31],[10,31,15,42],[-10,30,-2,44],[15,42,-2,44]],per=13,N=strings.length*per,fl=inst(CONE,N,0xffffff);let i=0;
    for(const s of strings)for(let j=0;j<per;j++){const u=(j+.5)/per,x=lerp(s[0],s[2],u),z=lerp(s[1],s[3],u),y=Math.max(terrainH(s[0],s[1]),terrainH(s[2],s[3]))+5.2-Math.sin(u*Math.PI)*.9;_o.position.set(x,y,z);_o.scale.set(.2,.42,.04);_o.rotation.set(Math.PI,Math.atan2(s[2]-s[0],s[3]-s[1])+Math.PI/2,0);_o.updateMatrix();fl.setMatrixAt(i,_o.matrix);fl.setColorAt(i,_k.setHex([0xff5f6d,0xffd23c,0x4cc9f0,0x7be36a,0xb57bff][i%5]));i++;}
    fl.instanceMatrix.needsUpdate=true;if(fl.instanceColor)fl.instanceColor.needsUpdate=true;}
  // kelopak, daun, atau konfeti yang melayang di sekitar kamera
  {const n=HIAS.n=90,a=new Float32Array(n*3),c=new Float32Array(n*3),g=new THREE.BufferGeometry();for(let i=0;i<n;i++){a[i*3]=rand(-18,18);a[i*3+1]=rand(0,14);a[i*3+2]=rand(-18,18);}
    g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));HIAS.pts=new THREE.Points(g,new THREE.PointsMaterial({size:.34,map:softTex,vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));HIAS.pts.frustumCulled=false;HIAS.pts.userData.nolod=true;scene.add(HIAS.pts);HIAS.col=c;}
  // kupu-kupu
  for(let i=0;i<9;i++){const g=new THREE.Group(),c=[0xffd23c,0xff8ad0,0x7ad0ff,0xffffff,0xff8a3c][i%5],m=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}),w1=new THREE.Mesh(new THREE.CircleGeometry(.17,7),m),w2=new THREE.Mesh(new THREE.CircleGeometry(.17,7),m);
    w1.position.x=-.15;w2.position.x=.15;w1.rotation.x=w2.rotation.x=-Math.PI/2;const p1=new THREE.Group(),p2=new THREE.Group();p1.add(w1);p2.add(w2);g.add(p1,p2);g.userData.nolod=true;scene.add(g);HIAS.bf.push({g,p1,p2,ox:rand(-11,11),oz:rand(-11,11),ph:rand(0,6),cx:0,cz:0});}
})();
function updHias(dt){const H=HIAS;if(!H.pts)return;const il=isleNow(),on=il<3&&state==='play';H.pts.visible=on&&rain<.3;const day=nightK<.5;for(const b of H.bf)b.g.visible=on&&day&&il!==1&&rain<.3;if(!on)return;
  if(il!==H.il){H.il=il;const cs=[[0xffc0d8,0xffffff,0xffe0ee],[0xe8a13a,0xd9622b,0xf2c14e],[0xff5f6d,0xffd23c,0x4cc9f0,0x9b6bff,0x5ee08a]][il],k=new THREE.Color();for(let i=0;i<H.n;i++){k.setHex(cs[i%cs.length]);H.col[i*3]=k.r;H.col[i*3+1]=k.g;H.col[i*3+2]=k.b;}H.pts.geometry.attributes.color.needsUpdate=true;H.pts.material.size=il===1?.42:.3;}
  const a=H.pts.geometry.attributes.position.array,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,v=[.7,1.5,1.9][il],w=(q,c)=>((q-c)%36+36)%36-18+c;
  for(let i=0;i<H.n;i++){const o=i*3;a[o+1]-=dt*v*(.7+(i%5)*.15);a[o]+=Math.sin(T0*.9+i)*dt*.8;a[o+2]+=Math.cos(T0*.7+i*1.3)*dt*.6;a[o]=w(a[o],cx);a[o+2]=w(a[o+2],cz);if(a[o+1]<cy-5)a[o+1]+=15;if(a[o+1]>cy+10)a[o+1]-=15;}
  H.pts.geometry.attributes.position.needsUpdate=true;
  if(day&&il!==1)for(const b of H.bf){if(Math.hypot(b.cx-P.x,b.cz-P.z)>26){b.cx=P.x+b.ox;b.cz=P.z+b.oz;}const t=T0*.5+b.ph,x=b.cx+Math.sin(t)*3.2+Math.sin(t*2.3)*1.1,z=b.cz+Math.cos(t*.8)*3.2,y=Math.max(terrainH(x,z),.3)+1+Math.sin(t*3.1)*.5;
      b.g.rotation.y=Math.atan2(x-b.g.position.x,z-b.g.position.z);b.g.position.set(x,y,z);const f=Math.sin(T0*16+b.ph)*.9;b.p1.rotation.z=f;b.p2.rotation.z=-f;}}
