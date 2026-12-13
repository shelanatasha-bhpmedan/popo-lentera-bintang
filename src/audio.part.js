// ================= suara
let rainBuf=null,rainL=null,rainDT=0,rainTh=20,AC=null,master=null,musicG=null,noiseBuf=null,song=-1,mNext=0,mStep=0,ambW=null;
const SONGS=[
 {bpm:126,root:261.63,sc:[0,2,4,7,9,12,14,16,19],wave:'triangle',mel:[0,2,4,5,4,-1,2,-1,0,2,4,5,7,-1,5,-1,4,5,7,5,4,-1,2,0,2,4,2,0,-1,-1,0,-1],bass:[0,0,-3,-3,-7,-7,-5,-5]},
 {bpm:104,root:220,sc:[0,3,5,7,10,12,15,17],wave:'sine',mel:[0,-1,3,-1,4,-1,3,-1,2,-1,3,-1,0,-1,-1,-1,0,-1,3,-1,5,-1,4,-1,3,-1,2,-1,3,-1,-1,-1],bass:[0,0,-4,-4,-7,-7,-2,-2]},
 {bpm:118,root:349.23,sc:[0,2,4,7,9,12,14],wave:'triangle',mel:[4,-1,3,2,3,-1,1,-1,2,-1,1,0,1,-1,-1,-1,4,-1,5,4,3,-1,2,-1,1,2,3,1,0,-1,-1,-1],bass:[0,0,-5,-5,-3,-3,-7,-7]},
 {bpm:112,root:293.66,sc:[0,2,3,5,7,9,10,12,14],wave:'sine',mel:[0,-1,4,-1,7,-1,4,-1,6,-1,4,-1,3,-1,-1,-1,0,-1,4,-1,7,-1,8,-1,7,-1,5,-1,4,-1,-1,-1],bass:[0,0,-2,-2,-5,-5,-7,-7]},
 {bpm:150,root:164.81,sc:[0,2,3,5,7,8,10,12,14,15],wave:'square',mel:[0,0,7,0,5,0,3,0,0,0,7,0,8,7,5,3,0,0,7,0,5,0,3,0,2,3,5,3,2,-1,0,-1],bass:[0,0,0,0,-4,-4,-2,-2]},
 {bpm:132,root:293.66,sc:[0,2,5,7,9,12,14,17,19],wave:'triangle',mel:[0,2,3,4,3,2,3,-1,4,5,6,5,4,-1,3,-1,2,3,4,3,2,0,2,-1,0,2,3,2,0,-1,0,-1],bass:[0,0,-5,-5,-3,-3,-5,-5]},
 {bpm:120,root:261.63,sc:[0,2,4,5,7,9,11,12,14,16],wave:'triangle',mel:[0,0,2,2,4,4,7,-1,5,5,4,2,4,-1,-1,-1,5,5,4,4,3,3,2,-1,1,2,3,1,2,-1,-1,-1,0,0,2,2,4,4,7,-1,8,7,5,4,5,-1,-1,-1,7,-1,7,5,4,-1,2,-1,4,4,1,1,0,-1,0,-1],bass:[0,0,-5,-5,0,0,-5,-5,-7,-7,-5,-5,0,0,-5,-5]}
];
function audioInit(){
  if(AC){if(AC.state==='suspended'){try{AC.resume();}catch(e){}}return;}
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    AC=new C();master=AC.createGain();master.gain.value=save.muted?0:.7;master.connect(AC.destination);
    musicG=AC.createGain();musicG.gain.value=.5;musicG.connect(master);
    noiseBuf=AC.createBuffer(1,Math.floor(AC.sampleRate*.8),AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const mk=(type,f)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;fl.type=type;fl.frequency.value=f;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start();return g;};
    ambW=mk('lowpass',420);
    // hujan berlapis: derau merah muda yang panjang supaya tidak terdengar berulang
    rainBuf=AC.createBuffer(1,Math.floor(AC.sampleRate*4),AC.sampleRate);{const o=rainBuf.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<o.length;i++){const w=Math.random()*2-1;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;o[i]=(b0+b1+b2+w*.1848)*.22;}
      const n=Math.floor(AC.sampleRate*.25);for(let i=0;i<n;i++){const k=i/n;o[i]=o[i]*k+o[o.length-n+i]*(1-k);}}
    const lay=(type,f,q)=>{const sr=AC.createBufferSource(),fl=AC.createBiquadFilter(),gn=AC.createGain();sr.buffer=rainBuf;sr.loop=true;sr.loopEnd=3.75;sr.playbackRate.value=.9+Math.random()*.2;fl.type=type;fl.frequency.value=f;fl.Q.value=q;gn.gain.value=0;sr.connect(fl);fl.connect(gn);gn.connect(master);sr.start(0,Math.random()*3);return{g:gn,f:fl};};
    rainL=[lay('bandpass',700,.5),lay('bandpass',2600,.7),lay('highpass',6000,.3)];
    setInterval(musicTick,50);
  }catch(e){AC=null;}
}
function tone(f,dur,type,vol,slide,when,dest){
  if(!AC)return;
  try{const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.1,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+dur+.05);}catch(e){}
}
function noise(dur,vol,ftype,freq,when){
  if(!AC)return;
  try{const t=AC.currentTime+(when||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
    s.buffer=noiseBuf;f.type=ftype;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.02);}catch(e){}
}
function rainAudio(r,dt,roof,shore){
  if(!AC||!rainL)return;const t=AC.currentTime,sm=(p,v)=>{try{p.setTargetAtTime(v,t,.35);}catch(e){p.value=v;}};
  sm(rainL[0].g.gain,r*(roof?.2:.15));sm(rainL[1].g.gain,r*(roof?.035:.09));sm(rainL[2].g.gain,r*(roof?.01:.035));sm(rainL[0].f.frequency,roof?420:700);
  if(r<.08)return;
  rainDT-=dt;if(rainDT<=0){rainDT=(.03+Math.random()*.09)/Math.max(.3,r);
    try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),d=.012+Math.random()*.03,v=(.012+Math.random()*.03)*r;s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=roof?700+Math.random()*900:1800+Math.random()*4500;f.Q.value=roof?5:9;g.gain.setValueAtTime(v*(roof?1.8:1),t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*.6);s.stop(t+d+.02);}catch(e){}
    if(shore&&Math.random()<.3)tone(900+Math.random()*700,.07,'sine',.012*r,-420);
    else if(roof&&Math.random()<.12)tone(480+Math.random()*260,.09,'sine',.014*r,-160);}
  rainTh-=dt;if(rainTh<=0&&r>.6){rainTh=26+Math.random()*30;
    try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=rainBuf;f.type='lowpass';f.frequency.value=110;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.5);g.gain.linearRampToValueAtTime(.07,t+1.4);g.gain.exponentialRampToValueAtTime(.0005,t+3.6);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+3.7);}catch(e){}}
}
function musicPlay(i){if(song===i)return;song=i;mStep=0;if(AC)mNext=AC.currentTime+.08;if(musicG)musicG.gain.value=i===6?1.25:.5;}
function musicTick(){
  if(!AC||song<0)return;if(AC.state!=='running'){try{AC.resume();}catch(e){}return;}
  const s=SONGS[song],st=60/s.bpm/2;
  if(mNext<AC.currentTime)mNext=AC.currentTime+.05;
  while(mNext<AC.currentTime+.25){
    const i=mStep%s.mel.length,m=s.mel[i],w=mNext-AC.currentTime;
    if(m>=0)tone(s.root*Math.pow(2,s.sc[m]/12),st*1.7,s.wave,s.wave==='square'?.03:.07,0,w,musicG);
    if(i%4===0){const b=s.bass[(i/4)%s.bass.length];tone(s.root/2*Math.pow(2,b/12),st*3.4,'sine',.12,0,w,musicG);}
    if(song===6){if(m>=0){tone(s.root*2*Math.pow(2,s.sc[m]/12),st*1.3,'square',.07,0,w,musicG);tone(s.root*4*Math.pow(2,s.sc[m]/12),st*1.1,'triangle',.08,0,w,musicG);}noise(i%4===2?.09:.04,i%4===2?.09:i%2?.035:.05,'highpass',i%4===2?1800:5000,w);if(i%8===0)tone(98,.16,'sine',.2,-50,w,musicG);}
    if(song!==1){if(i%4===0)tone(118,.12,'sine',.15,-66,w,musicG);if(i%2===1&&song!==3)noise(.03,.03,'highpass',6500,w);}
    if(m>=0&&i%8===4)tone(s.root*Math.pow(2,s.sc[Math.min(m+2,s.sc.length-1)]/12),st*1.7,'sine',.035,0,w,musicG);
    mNext+=st;mStep++;
  }
}
const sfx={
  jump(){tone(330,.16,'square',.06,330);},
  jump2(){tone(520,.2,'square',.06,460);},
  coin(){tone(988,.08,'square',.05);tone(1319,.24,'square',.05,0,.07);},
  star(){[784,988,1175,1568].forEach((f,i)=>tone(f,.28,'triangle',.16,0,i*.08));},
  stomp(){tone(240,.14,'square',.1,-150);noise(.1,.25,'lowpass',900);},
  hurt(){tone(320,.32,'sawtooth',.1,-220);},
  spring(){tone(170,.32,'sine',.28,660);},
  heart(){tone(660,.12,'triangle',.16);tone(880,.28,'triangle',.16,0,.1);},
  check(){[523,659,784].forEach((f,i)=>tone(f,.2,'triangle',.15,0,i*.07));},
  win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.32,'triangle',.17,0,i*.13));},
  over(){[392,330,262,196].forEach((f,i)=>tone(f,.38,'triangle',.15,0,i*.18));},
  land(){noise(.06,.1,'lowpass',500);},
  thunder(){noise(.7,.5,'lowpass',260);tone(70,.6,'sawtooth',.12,-30);},
  bossHit(){tone(200,.36,'square',.14,-130);noise(.25,.4,'lowpass',1200);},
  drop(){tone(900,.16,'sine',.05,-600);},
  splash(){noise(.25,.3,'bandpass',1200);},
  foot(k){const r=.85+Math.random()*.3;if(k==='wood'){tone(150*r,.06,'sine',.06,-40);noise(.03,.035,'bandpass',1400*r);}else if(k==='rock')noise(.035,.06,'bandpass',2200*r);else if(k==='sand')noise(.09,.04,'highpass',2600*r);else if(k==='dirt')noise(.06,.06,'lowpass',520*r);else if(k==='wet')noise(.13,.07,'bandpass',1500*r);else noise(.07,.045,'lowpass',950*r);},
  tap(){tone(700,.06,'sine',.1);}
};
