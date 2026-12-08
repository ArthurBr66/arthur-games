/* ===================== SPLASH RUSH v3 — gameplay ===================== */
const KIND={rock:'obs',navbuoy:'obs',yacht:'obs',sail:'obs',container:'obs',buoys:'low',debris:'low',oncoming:'obs',jetski:'obs',ramp:'ramp',coin:'coin',pow:'pow',chest:'chest',key:'key',barge:'barge',bargeOn:'barge',bridge:'bridge',net:'net'};
const DIM={rock:[1.15,1.15,2.6],navbuoy:[.85,.9,2.8],yacht:[1.25,3.8,3],sail:[.95,2.2,5.4],container:[1.2,3,1.8],buoys:[1.55,.35,.55],debris:[1.45,.6,.55],oncoming:[.95,3.2,1.8],jetski:[.55,1.1,1.4],ramp:[1.3,2.3,1.25]};
const FAR=['cliff','lighthouse','island','bung','wreck','temple','galleon','mount'];
/* ---------- draw-call reduction: merge static meshes of an object by material ---------- */
const BAKE=new Set(['coin','coral','island','cliff','bung','yacht','oncoming','sail','farsail','container','barge','bargeOn','bridge','buoys','debris','jetski','navbuoy','wreck','temple','galleon','mount','lbuoy','balloon','chest']);
const VCM={};const bake=root=>{const keep=new Set();Object.entries(root.userData||{}).forEach(([kk,v])=>{if(kk==='sway')return;(Array.isArray(v)?v:[v]).forEach(x=>{if(x&&x.root&&x.root.isObject3D)x=x.root;if(x&&x.isObject3D)x.traverse(o=>keep.add(o))})});
 root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),dead=[];
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||keep.has(o)||o.morphTargetInfluences)return;const mats=Array.isArray(o.material)?null:o.material;if(!mats)return;
  let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.morphAttributes={};g.clearGroups();
  g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));const plain=mats.isMeshStandardMaterial&&!mats.isMeshPhysicalMaterial&&!mats.map&&!mats.normalMap&&!mats.transparent&&!mats.vertexColors&&mats.metalness<.5&&(!mats.emissive||mats.emissive.getHex()===0||mats.emissiveIntensity===0);
  if(plain){const n=g.attributes.position.count,ca=new Float32Array(n*3),c=mats.color;for(let i=0;i<n;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(ca,3))}
  const k=plain?'vc'+mats.side:mats.uuid;if(!groups.has(k))groups.set(k,{m:plain?(VCM[mats.side]||(VCM[mats.side]=MS('#ffffff',.6,.05,{vertexColors:true,side:mats.side}))):mats,list:[],cast:false,recv:false});const G=groups.get(k);G.list.push(g);G.cast=G.cast||o.castShadow;G.recv=G.recv||o.receiveShadow;dead.push(o)});
 if(dead.length<4)return;dead.forEach(o=>{o.parent&&o.parent.remove(o)});
 groups.forEach(G=>{const mg=ADD.BufferGeometryUtils.mergeGeometries(G.list,false);if(!mg)return;const m=new THREE.Mesh(mg,G.m);m.castShadow=G.cast;m.receiveShadow=G.recv;m.renderOrder=G.m.transparent?3:0;root.add(m)});
 const empty=[];root.traverse(o=>{if(o!==root&&o.type==='Group'&&o.children.length===0)empty.push(o)});empty.forEach(o=>o.parent&&o.parent.remove(o))};
const ENT=[],POOL={};
const spawn=(type,x,y,z,o)=>{const pl0=POOL[type]||(POOL[type]=[]);let e=pl0.pop();if(!e){e={type,obj:B[type]()};if(BAKE.has(type)){try{bake(e.obj)}catch(err){console.warn('bake',type,err)}}if(!KIND[type])e.obj.traverse(o=>{if(o.isMesh)o.castShadow=false});scene.add(e.obj)}
 Object.assign(e,{x,y,z,vx:0,vz:0,t:0,dead:false,hit:false,passed:false,mag:false,kind:KIND[type]||'deco',w:0,d:0,h:0,far:FAR.includes(type)?80:28,o:o||{},entered:false});
 const dm=DIM[type];if(dm){e.w=dm[0];e.d=dm[1];e.h=dm[2]}e.obj.visible=true;e.obj.position.set(x,y,z);e.obj.rotation.set(0,0,0);e.obj.scale.set(1,1,1);if(INIT[type])INIT[type](e);ENT.push(e);return e};
const INIT={
 rock:e=>{e.obj.userData.gull.visible=Math.random()<.3},
 sail:e=>{e.obj.rotation.y=rnd(-.1,.1)},container:e=>{e.obj.userData.m.color.copy(C(pick(['#c0392b','#1f5fa8','#2e8b57','#e67e22','#7d3c98','#d4a017'])));e.obj.rotation.z=rnd(-.05,.05)},
 yacht:e=>{e.obj.rotation.y=rnd(-.05,.05)},oncoming:e=>{e.vz=13},coin:e=>{e.obj.rotation.y=e.z*.3;if(e.o.vz)e.vz=e.o.vz},
 pow:e=>{e.obj.userData.sp.material.map=ICON[e.o.k];e.obj.userData.gl.material.color.copy(C(POW[e.o.k].col))},
 barge:e=>{e.vz=e.o.vz||0},bargeOn:e=>{e.vz=e.o.vz||8},
 jetski:e=>{e.vx=e.o.vx;e.obj.rotation.y=e.vx>0?-Math.PI/2:Math.PI/2},
 fish:e=>{e.obj.clear();const sch=school(pick(SPECIES[bioAt(D+170)]),Math.floor(rnd(18,40)));e.obj.add(sch);e.sch=sch;e.vz=-rnd(2,4)},
 manta:e=>{e.vz=-rnd(3,5);e.obj.rotation.y=rnd(-.3,.3)},turtle:e=>{e.vz=-2;e.obj.rotation.y=rnd(-.4,.4)},
 dolphins:e=>{e.vz=0},shark:e=>{e.vz=-rnd(4,6)},whale:e=>{e.vz=-6},diver:e=>{e.vz=-1.5;e.obj.rotation.y=Math.random()<.5?0:Math.PI},
 gulls:e=>{e.vz=0},pelicans:e=>{e.vz=0},flock:e=>{e.vz=0},balloon:e=>{e.vz=0},plane:e=>{e.vx=e.x<0?14:-14;e.obj.rotation.y=e.vx>0?0:Math.PI},
 jelly:e=>{e.vz=-.5},island:e=>{e.obj.rotation.y=Math.random()*6},cliff:e=>{e.obj.scale.x=e.x<0?-1:1},galleon:e=>{e.vz=0},mount:e=>{e.vz=0},
 star:e=>{e.vx=Math.random()<.5?-90:90;e.obj.rotation.z=e.vx>0?-.25:.25;e.t=0},coral:e=>{e.obj.rotation.y=Math.random()*6}
};
const ANIM={
 coin:(e,dt)=>{e.obj.rotation.y+=dt*4;e.obj.position.y=e.y+Math.sin(T*3+e.z*.2)*.08},
 key:(e,dt)=>{e.obj.position.y=e.y+Math.sin(T*3)*.15},
 chest:(e,dt)=>{e.obj.rotation.y+=dt*.8;e.obj.userData.gl.material.opacity=.6+.3*Math.sin(T*5)},
 pow:(e,dt)=>{e.obj.position.y=e.y+Math.sin(T*3)*.15;e.obj.rotation.y+=dt;e.obj.userData.gl.material.opacity=.5+.3*Math.sin(T*5)},
 rock:e=>{const u=e.obj.userData;u.bc.visible=cur.night>.4&&Math.sin(T*4+e.x)>0;if(u.gull.visible)flapGull(u.gull,T,e.x,true)},
 navbuoy:e=>{const l=e.obj.userData.lt;l.material.opacity=(Math.sin(T*3+e.x)>.3?1:.15)*(.4+cur.night*.6);e.obj.rotation.z=Math.sin(T*1.4+e.x)*.06},
 net:e=>{const n=e.obj.userData.n;n.rotation.x=Math.sin(T*2+e.x)*.08},
 jetski:(e,dt)=>{e.x+=e.vx*dt;if(Math.abs(e.x)>16)e.dead=true;if(Math.random()<.9)PT.emit(e.x-Math.sign(e.vx)*1.2,.05,e.z,-e.vx*.3,rnd(.5,1.5),rnd(-.5,.5),.8,.3,1.4,foamCol(),0,.7)},
 fish:e=>{if(e.sch)animSchool(e.sch,T)},manta:e=>{e.obj.position.y=e.y+Math.sin(T*1.6)*.15},
 turtle:e=>{e.obj.userData.fl.forEach((f,i)=>f.rotation.z=Math.sin(T*2+(i<2?0:1.2))*.5*(i%2?-1:1))},
 dolphins:(e,dt)=>{e.obj.children.forEach(d=>{const p=((e.t+d.userData.ph)%2.4)/2.4;let y=-1.6,pt=0;if(p<.42){const q=p/.42;y=-.5+3*Math.sin(Math.PI*q);pt=Math.cos(Math.PI*q)*.9}d.position.y=y;d.rotation.x=pt;
  if((d.userData.py<0)!==(y<0)){const wp=V3();d.getWorldPosition(wp);splash(wp.x,0,wp.z,12,1.4);if(st==='play')SFX.splashS()}d.userData.py=y});e.vz=-(curSpeed*.9)+(e.t>9?6:0)},
 shark:e=>{e.obj.rotation.y=Math.sin(T*1.2)*.15;e.obj.position.x=e.x+Math.sin(T*.8)*.6},
 whale:(e,dt)=>{if(e.o.breach){const t=e.t;e.vz=-curSpeed*.95;let y=-7,rx=0;if(t>1&&t<3.2){const q=(t-1)/2.2;y=-7+15*Math.sin(Math.PI*q);rx=1.3-q*2.2}if(t>1&&!e.s1){e.s1=1;splash(e.x,0,e.z,40,3)}if(t>2.7&&!e.s2&&y<1){e.s2=1;splash(e.x,0,e.z,90,4.5);if(st==='play')SFX.bigSplash()}e.obj.position.y=y;e.obj.rotation.x=rx;e.obj.rotation.z=Math.sin(t)*.4;if(t>6)e.dead=true}else{e.obj.position.y=e.y+Math.sin(T*.5)*.4;e.obj.rotation.z=Math.sin(T*.4)*.1}},
 diver:(e,dt)=>{const h=e.obj.userData.h;h.J['kn-1'].rotation.x=-.3+Math.sin(T*4)*.35;h.J.kn1.rotation.x=-.3-Math.sin(T*4)*.35;if(Math.random()<dt*5)PT.emit(e.x,e.y+.3,e.z-.8,rnd(-.1,.1),1.6,0,2,.12,.22,CBUB,2,.8)},
 gulls:(e,dt)=>{e.obj.children.forEach(b=>flapGull(b,T,b.userData.ph,false));e.vz=-curSpeed*.8},
 flock:(e,dt)=>{e.vz=-curSpeed*.82;e.obj.position.y=e.y+Math.sin(T*.7)*.6},
 pelicans:(e,dt)=>{e.obj.children.forEach(b=>flapGull(b,T*.5,b.userData.ph,false));e.vz=-curSpeed*.85},
 balloon:e=>{e.obj.position.y=e.y+Math.sin(T*.5+e.obj.userData.sway)*.8;e.obj.rotation.y+=.002},
 plane:(e,dt)=>{e.x+=e.vx*dt;e.obj.userData.pr.rotation.x+=dt*40;if(Math.abs(e.x)>90)e.dead=true},
 jelly:e=>{const s=1+Math.sin(T*2.5+e.x)*.12;e.obj.userData.bell.scale.set(s,1/s,s);e.obj.position.y=e.y+Math.sin(T*.8+e.x)*.4},
 lighthouse:e=>{const b=e.obj.userData.beam;b.rotation.y=T*.8;b.material.opacity=cur.night*.22},
 coral:e=>swayCluster(e.obj,T),wreck:e=>e.obj.children.forEach(c=>{if(c.userData&&c.userData.sway)swayCluster(c,T)}),
 star:(e,dt)=>{e.x+=e.vx*dt;e.t+=dt;e.obj.children[0].material.opacity=Math.max(0,.9-e.t*1.2)*cur.night;if(e.t>.8)e.dead=true},
 oncoming:(e,dt)=>{if(Math.random()<.8)PT.emit(e.x+rnd(-.6,.6),.05,e.z-3.4,rnd(-1.5,1.5),0,-8,1.2,.6,2.2,foamCol(),0,.6)},
 bargeOn:(e,dt)=>{if(Math.random()<.9)PT.emit(e.x+rnd(-1.2,1.2),.05,e.z+8.5,rnd(-2,2),rnd(0,1),3,1,.6,2.4,foamCol(),0,.6)}
};

/* ---------- player ---------- */
const boatRoot=new THREE.Group();scene.add(boatRoot);let boatObj=null;
const shieldM=M(new THREE.SphereGeometry(1,32,20),MS('#7fd8ff',.05,.2,{transparent:true,opacity:.22,emissive:C('#3fa9ff'),emissiveIntensity:.5,envMapIntensity:2}));shieldM.visible=false;scene.add(shieldM);
const setBoat=(t,p)=>{if(boatObj)boatRoot.remove(boatObj);boatObj=buildBoat(t,p);boatRoot.add(boatObj)};
const pl={lane:1,prev:1,x:0,vx:0,y:0,vy:0,air:false,stumble:0,inv:0,crash:false,ct:0,why:'',duck:0,ground:0,onBarge:false,laneT:0};
const PWR={mag:0,shield:0,turbo:0,fly:0,x2:0};
const dur=k=>POW[k].base+POW[k].per*S.up[k];
const chase={d:4,target:4,t:0,show:true};

/* ---------- audio ---------- */
const A=makeAudio();let eng=null,mNext=0,mStep=0,siren=null;
const initAudio=()=>{if(!A.init())return;setGains();A.loop(true,'lowpass',650,.5,'amb');
 const ac=A.ctx,o1=ac.createOscillator(),o2=ac.createOscillator(),ef=ac.createBiquadFilter(),eg=ac.createGain();o1.type='sawtooth';o2.type='square';o2.detune.value=-1200;ef.type='lowpass';ef.frequency.value=400;ef.Q.value=4;eg.gain.value=0;o1.connect(ef);o2.connect(ef);ef.connect(eg);eg.connect(A.bus.sfx);o1.start();o2.start();eng={o1,o2,ef,eg};
 const so=ac.createOscillator(),sg=ac.createGain();so.type='triangle';so.frequency.value=700;sg.gain.value=0;so.connect(sg);sg.connect(A.bus.sfx);so.start();siren={so,sg};
 mNext=ac.currentTime+.1;setInterval(sched,40)};
const setGains=()=>{if(!A.ctx)return;A.bus.sfx.gain.value=S.sfx?.55:0;A.bus.amb.gain.value=S.sfx?.28:0;A.bus.mus.gain.value=S.mus?.26:0};
let streak=0,lastCoinT=0;
const SFX={
 coin:()=>{if(!A.ctx)return;const now=A.ctx.currentTime;streak=now-lastCoinT<.45?Math.min(streak+1,14):0;lastCoinT=now;const f=1318*2**(streak/24);A.tone(f,.08,'square',.05);A.tone(f*1.5,.16,'sine',.09,0,0,A.t(.05))},
 swish:d=>A.nz(.22,.22,'bandpass',d>0?900:1400,d>0?2400:700),jump:()=>{A.nz(.3,.3,'bandpass',600,2200);A.tone(300,.2,'sine',.08,600)},duck:()=>{A.nz(.25,.25,'bandpass',1800,500);A.tone(400,.15,'sine',.07,180)},
 land:big=>A.nz(big?.6:.35,big?.6:.35,'lowpass',big?1800:1200,200),splashS:()=>A.nz(.3,.15,'lowpass',1600,300),bigSplash:()=>A.nz(1.2,.5,'lowpass',1200,120),
 crash:()=>{A.nz(.8,.8,'lowpass',2400,120);A.tone(120,.6,'sawtooth',.2,40)},stumble:()=>{A.nz(.25,.4,'lowpass',900,200);A.tone(200,.15,'square',.08,120)},
 pow:()=>[0,4,7,12,16].forEach((n,i)=>A.tone(523*2**(n/12),.25,'triangle',.12,0,0,A.t(i*.05))),shieldBreak:()=>{A.nz(.5,.5,'highpass',3000,800);A.tone(900,.3,'sine',.1,300)},
 smash:()=>{A.nz(.4,.5,'lowpass',2000,200);A.tone(180,.2,'square',.1,60)},near:()=>A.nz(.25,.25,'bandpass',2600,900),ramp:()=>{A.tone(220,.35,'triangle',.15,660);A.nz(.4,.3,'bandpass',500,2500)},
 metal:()=>{A.tone(140,.25,'square',.08,90);A.nz(.2,.25,'bandpass',3000,1200)},key:()=>[0,7,12,19,24].forEach((n,i)=>A.tone(784*2**(n/12),.25,'sine',.1,0,0,A.t(i*.04))),
 chest:()=>[0,3,7,10,12,15].forEach((n,i)=>A.tone(392*2**(n/12),.35,'triangle',.12,0,0,A.t(i*.06))),
 click:()=>A.tone(880,.04,'sine',.08),buy:()=>[0,7,12,19].forEach((n,i)=>A.tone(659*2**(n/12),.3,'sine',.15,0,0,A.t(i*.06))),
 mission:()=>[0,4,7,12].forEach((n,i)=>A.tone(659*2**(n/12),.3,'triangle',.13,0,0,A.t(i*.07))),
 biome:()=>[0,4,7,11,14].forEach((n,i)=>A.tone(392*2**(n/12),1.2,'sine',.12,0,0,A.t(i*.08),.04)),record:()=>[0,4,7,12,16,19,24].forEach((n,i)=>A.tone(523*2**(n/12),.4,'triangle',.11,0,0,A.t(i*.07))),
 heart:()=>{A.tone(60,.12,'sine',.5,40);A.tone(55,.12,'sine',.4,40,0,A.t(.16))}};
const CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],mf=n=>440*2**((n-69)/12);
const sched=()=>{const ac=A.ctx;if(!ac||ac.state!=='running')return;const bpm=112+Math.min(24,(curSpeed-17)*1.1),sp=60/bpm/4,mb=A.bus.mus;if(mNext<ac.currentTime)mNext=ac.currentTime+.05;
 const inten=st==='play'?clamp((D-200)/2500,0,1):0;
 while(mNext<ac.currentTime+.15){const s=mStep%16,ch=CH[Math.floor(mStep/32)%4],t=mNext,run=st==='play';
  if(run&&s%4===0)A.tone(140,.16,'sine',.7,45,mb,t);if(run&&(s===4||s===12))A.nz(.12,.18,'bandpass',1800,0,mb,t);if(s%2===0||inten>.5)A.nz(.04,run?.06+inten*.05:.04,'highpass',8000,0,mb,t);
  const ps=[0,3,6,10,12];if(ps.includes(s)){const n=ch[[0,1,2,1,0][ps.indexOf(s)]]+12;A.tone(mf(n),.22,'triangle',.07,0,mb,t);A.tone(mf(n+12),.12,'sine',.03,0,mb,t)}
  if(run&&inten>.3&&(s===2||s===6||s===10||s===14))A.tone(mf(ch[2]+24),.08,'square',.025,0,mb,t);
  if(s===0||s===7||s===8||s===11)A.tone(mf(ch[0]-12),.24,'triangle',.22,0,mb,t,.005);mNext+=sp;mStep++}};
const HAP={lane:[7],jump:[10],duck:[8],land:[18],coin:[4],pow:[12,30,20],crash:[60,40,120],stumble:[30,30,30],near:[8],ui:[6],buy:[10,30,25],shield:[40],key:[10,20,10,20,30],chest:[20,40,20,40,60],mission:[15,30,15,30,40]};
const buzz=k=>vibe(S.vib,HAP[k]||[8]);

/* ---------- state ---------- */
let st='load',T=0,D=0,curSpeed=8,score=0,runCoins=0,runKeys=0,runChests=0,shake=0,bioIdx=-1,revives=0,camMode='menu',gIdx=S.boat,gPaint=0,gTab='boats',clean=0,combo=0,comboT=0;
const RUN={jumps:0,ducks:0,near:0,ramps:0,pows:0};
const NX0={row:60,pow:300,buoy:0,side:0,under:0,coral:0,sky:60,dol:450,whale:400,shark:150,diver:120,deep:100,jelly:20,star:30,chest:900,key:1600,far:0};let nx={...NX0};
const camPos=V3(0,4,9),camLook=V3(0,1,-10);
const laneX=l=>(l-1)*LANE,speedAt=d=>19+33*(1-Math.exp(-d/2400));
const clearWorld=()=>{for(const e of ENT)e.dead=true};
const tallFor=bi=>Rp([['rock','navbuoy','rock','sail'],['yacht','sail','rock','navbuoy'],['sail','rock','navbuoy','sail'],['rock','container','navbuoy','rock'],['rock','navbuoy','yacht','rock']][bi]);
const lowFor=()=>R()<.55?'buoys':'debris';
const coinLine=(lane,z,n,yf,o)=>{for(let i=0;i<n;i++)spawn('coin',laneX(lane),yf?yf(i,n):.75,z-i*2.4,o)};
let safe=1,powPending=false,chestPending=false,keyPending=false;
const putBonus=(lane,z)=>{if(powPending){powPending=false;spawn('pow',laneX(lane),1,z,{k:Rp(PK)});return true}if(chestPending){chestPending=false;spawn('chest',laneX(lane),0,z);return true}if(keyPending){keyPending=false;spawn('key',laneX(lane),1.1,z);return true}return false};
const spawnRow=z=>{const dl=clamp(D/5000,0,1),bi=bioAt(D+170);
 const Wt=[['single',.26-.12*dl],['double',.12+.16*dl],['lowwall',D>350?.08+.06*dl:0],['mixed',.14],['ramp',D>250?.06:0],['barges',D>300?.13+.05*dl:0],['bridge',D>500?.07+.04*dl:0],['net',D>400?.07+.04*dl:0],['oncoming',D>700?.05+.06*dl:0],['jetski',D>900?.04+.05*dl:0],['bargeOn',D>1200?.04+.05*dl:0],['long',.08]];
 let tot=Wt.reduce((a,b)=>a+b[1],0),r=R()*tot,type='single';for(const w of Wt){if((r-=w[1])<0){type=w[0];break}}
 const ns=clamp(safe+Rp([-1,0,0,1]),0,2),others=[0,1,2].filter(l=>l!==ns);let extra=0;
 if(type==='single'){spawn(tallFor(bi),laneX(Rp(others)),0,z);if(!putBonus(ns,z-12))coinLine(ns,z+4,6)}
 else if(type==='double'){others.forEach(o=>spawn(tallFor(bi),laneX(o),0,z));if(!putBonus(ns,z-12))coinLine(ns,z+6,6)}
 else if(type==='lowwall'){[0,1,2].forEach(l=>spawn(lowFor(),laneX(l),0,z));coinLine(ns,z+5,5,(i,n)=>.75+1.6*Math.sin(Math.PI*i/(n-1)));extra=6}
 else if(type==='mixed'){const ab=others.slice().sort(()=>R()-.5);spawn(tallFor(bi),laneX(ab[0]),0,z);spawn(lowFor(),laneX(ab[1]),0,z);if(!putBonus(ns,z-12))coinLine(R()<.5?ns:ab[1],z+5,5,(i,n)=>.75+1.6*Math.sin(Math.PI*i/(n-1)))}
 else if(type==='ramp'){spawn('ramp',laneX(ns),0,z);others.forEach(o=>spawn(tallFor(bi),laneX(o),0,z-2));for(let i=0;i<10;i++){const q=i/9;spawn('coin',laneX(ns),1.2+2.4*Math.sin(Math.PI*q),z-4-i*2.6)}extra=10}
 else if(type==='barges'){const n=R()<.5?2:3,lanes=n===3?[0,1,2]:[ns,Rp(others)],vz=-Rr(2,5);lanes.forEach((l,i)=>{const bz=z-i*Rr(0,4);spawn('barge',laneX(l),0,bz,{vz});const u=BARGE;for(let k=0;k<6;k++)spawn('coin',laneX(l),u.D+.8,bz+u.R/2-u.L/2+2+k*2.2-u.R,{vz})});if(n===2){const fl=[0,1,2].find(l=>!lanes.includes(l));if(R()<.6)spawn(tallFor(bi),laneX(fl),0,z-6)}safe=lanes[0];extra=16;return extra}
 else if(type==='bridge'){spawn('bridge',0,0,z);coinLine(ns,z+7,5,()=>.6);extra=10}
 else if(type==='net'){spawn('net',laneX(ns),0,z);others.forEach(o=>spawn(R()<.5?tallFor(bi):'net',laneX(o),0,z));coinLine(ns,z+5,4,()=>.6);extra=4}
 else if(type==='oncoming'){spawn('oncoming',laneX(Rp(others)),0,z-50);if(!putBonus(ns,z-10))coinLine(ns,z+4,7)}
 else if(type==='jetski'){const sd=R()<.5?-1:1;spawn('jetski',sd*13,0,z-40,{vx:-sd*Rr(7,10)});coinLine(ns,z+4,5)}
 else if(type==='bargeOn'){spawn('bargeOn',laneX(Rp(others)),0,z-60,{vz:Rr(6,9)});if(!putBonus(ns,z-10))coinLine(ns,z+4,7);extra=8}
 else{const o=Rp(others);spawn('yacht',laneX(o),0,z);if(dl>.3)spawn('container',laneX(others.find(l=>l!==o)),0,z-9);if(!putBonus(ns,z-12))coinLine(ns,z+6,8);extra=6}
 safe=ns;return extra};
const skyCoins=()=>{let l=pl.lane,z=-14;const len=curSpeed*1.7*dur('fly')*.9;while(-z<len){spawn('coin',laneX(l),6.9,z);z-=2.6;if(Math.random()<.08)l=clamp(l+pick([-1,1]),0,2)}};
const spawnDecor=z=>{const bi=bioAt(D+170);
 if(D>=nx.buoy){nx.buoy=D+14;spawn('lbuoy',-5.3,0,z);spawn('lbuoy',5.3,0,z)}
 if(D>=nx.side){nx.side=D+rnd(40,70);const sd=Math.random()<.5?-1:1;const t=pick([['island','island','bung','farsail'],['cliff','cliff','lighthouse','farsail'],['island','farsail','farsail','cliff'],['island','cliff','farsail','island'],['lighthouse','island','cliff','island']][bi]);
  const x=t==='farsail'?sd*rnd(26,40):t==='bung'?sd*rnd(17,20):t==='island'?sd*rnd(18,30):t==='lighthouse'?sd*rnd(22,28):sd*rnd(24,30);spawn(t,x,0,z-20)}
 if(D>=nx.far){nx.far=D+rnd(110,200);if(GL.ship&&Math.random()<.5)spawn('galleon',(Math.random()<.5?-1:1)*rnd(34,48),0,z-40);else if(GL.mount)spawn('mount',(Math.random()<.5?-1:1)*rnd(70,100),0,z-60)}
 if(D>=nx.coral&&(bi===0||bi===3||bi===1)){nx.coral=D+(bi===1?rnd(30,50):rnd(14,24));spawn('coral',(Math.random()<.5?-1:1)*rnd(8,16),-6.5,z)}
 if(D>=nx.under){nx.under=D+rnd(18,34);const t=pick([['fish','fish','manta','turtle'],['fish','fish','turtle','fish'],['fish','turtle','fish','manta'],['fish','manta','fish','turtle'],['fish','fish','jelly','jelly']][bi]);
  const y=t==='fish'?rnd(-4.5,-2.2):t==='manta'?rnd(-4,-3):t==='turtle'?rnd(-3.5,-2.2):rnd(-3,-1.5);spawn(t,rnd(-10,10),y,z)}
 if(D>=nx.sky){nx.sky=D+rnd(90,180);const t=pick([['flock','plane','flock'],['flock','flock','pelicans'],['flock','balloon','balloon'],['flock','flock','gulls'],['flock']][bi]);
  if(t==='plane')spawn('plane',Math.random()<.5?-80:80,rnd(14,20),rnd(-110,-60));else if(t==='balloon')spawn('balloon',(Math.random()<.5?-1:1)*rnd(22,40),rnd(18,28),z);else spawn(t,rnd(-8,8),rnd(7,12),rnd(-60,-30))}
 if(D>=nx.dol&&bi!==4){nx.dol=D+rnd(550,800);spawn('dolphins',(Math.random()<.5?-1:1)*rnd(7,8.5),0,-36)}
 if(D>=nx.whale){nx.whale=D+(bi===2?rnd(260,380):rnd(900,1300));const w=spawn('whale',(Math.random()<.5?-1:1)*rnd(24,30),-7,-95,{breach:true});w.s1=0;w.s2=0}
 if(D>=nx.deep&&(bi===2||bi===1)){nx.deep=D+rnd(300,500);spawn('whale',rnd(-6,6),-5.2,z)}
 if(D>=nx.shark&&(bi===3||bi===1)){nx.shark=D+(bi===3?rnd(110,200):rnd(400,600));spawn('shark',(Math.random()<.5?-1:1)*rnd(5.5,8.5),-.85,z)}
 if(D>=nx.diver&&bi===3){nx.diver=D+rnd(120,200);spawn('diver',rnd(-9,9),rnd(-4.5,-3),z);if(Math.random()<.6)spawn(Math.random()<.5?'wreck':'temple',(Math.random()<.5?-1:1)*rnd(8,13),-6.5,z-10)}
 if(D>=nx.jelly&&bi===4){nx.jelly=D+rnd(14,26);spawn('jelly',rnd(-12,12),rnd(-3,-1.2),z)}
 if(D>=nx.star&&bi===4){nx.star=D+rnd(60,120);spawn('star',rnd(-40,40),rnd(50,80),rnd(-200,-150))}};
const prewarm=()=>{const s0=D;for(let i=0;i<70;i++){const dz=2.6;D+=dz;spawnDecor(SPAWN);for(const e of ENT){e.z+=dz;e.obj.position.z=e.z}}D=s0;for(const k in nx)nx[k]-=182};

/* ---------- ground (water or barge deck) ---------- */
const bargeAt=x=>{for(const e of ENT){if(e.kind!=='barge'||e.dead)continue;if(Math.abs(e.x-x)>1.4)continue;const u=e.obj.userData,lz=-e.z;if(lz>=u.z0&&lz<=u.z1+u.ramp)return {e,u,lz}}return null};
const groundAt=x=>{const w=waveH(x,0)*.55;const b=bargeAt(x);if(!b)return {h:w,b:null};const {u,lz}=b;let h;if(lz<=u.z1)h=u.deck;else if(u.ramp>0)h=u.deck*(u.z1+u.ramp-lz)/u.ramp;else return {h:w,b:null};if(pl.y<h-.75)return {h:w,b:null};return {h:Math.max(w,h),b}};

/* ---------- input ---------- */
let tStart=null;
cv.addEventListener('pointerdown',e=>{initAudio();tStart={x:e.clientX,y:e.clientY,done:false}});
cv.addEventListener('pointermove',e=>{if(!tStart||tStart.done)return;const dx=e.clientX-tStart.x,dy=e.clientY-tStart.y;if(Math.hypot(dx,dy)<16)return;tStart.done=true;if(Math.abs(dx)>Math.abs(dy))steer(dx>0?1:-1);else if(dy<0)jump();else duck()});
addEventListener('pointerup',()=>{tStart=null});
addEventListener('keydown',e=>{const k=e.code;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyW','KeyS'].includes(k))e.preventDefault();if(e.repeat)return;
 if(st==='play'){if(k==='ArrowLeft'||k==='KeyA')steer(-1);else if(k==='ArrowRight'||k==='KeyD')steer(1);else if(k==='ArrowUp'||k==='KeyW'||k==='Space')jump();else if(k==='ArrowDown'||k==='KeyS')duck();else if(k==='Escape'||k==='KeyP')pause()}
 else if(st==='pause'&&(k==='Escape'||k==='KeyP'))resume();else if((st==='menu'||st==='over')&&(k==='Space'||k==='Enter'))startRun()});
const blockedLane=nl=>{const x=laneX(nl);for(const e of ENT){if(e.dead)continue;
  if(e.kind==='bridge'&&Math.abs(e.z)<1.9)return 'bridge';
  if(e.kind==='barge'){const u=e.obj.userData,lz=-e.z;if(Math.abs(e.x-x)<1.4&&lz>=u.z0&&lz<=u.z1&&pl.y<u.deck-.5)return 'barge'}}return null};
const steer=d=>{if(st!=='play'||pl.crash)return;const nl=clamp(pl.lane+d,0,2);if(nl===pl.lane){pl.vx+=d*4;buzz('lane');return}
 const bl=blockedLane(nl);if(bl){stumble(bl==='bridge'?'Pile de pont !':'Coque de barge !');pl.vx=d*6;return}
 pl.prev=pl.lane;pl.lane=nl;pl.laneT=.35;SFX.swish(d);buzz('lane');hintStep(1)};
const jump=()=>{if(st!=='play'||pl.crash)return;if(!pl.air){pl.vy=PWR.fly>0?16:9.8;pl.air=true;pl.duck=0;SFX.jump();buzz('jump');splash(pl.x,pl.ground,0,14,1.2);RUN.jumps++;mEvent('jumps');hintStep(2)}};
const duck=()=>{if(st!=='play'||pl.crash)return;if(pl.air){pl.vy=-18;return}pl.duck=1;SFX.duck();buzz('duck');hintStep(3)};

/* ---------- missions ---------- */
const MT_={coins:['Ramasse {n} pièces en une course',120,1],jumps:['Saute {n} fois',14,0],ducks:['Baisse-toi {n} fois sous un obstacle',5,0],near:['Frôle {n} obstacles',8,0],ramps:['Monte sur {n} barges',4,0],pows:['Attrape {n} bonus',4,0],dist:['Parcours {n} m en une course',1200,1],score:['Fais {n} points en une course',6000,1],chests:['Trouve {n} coffre',1,0],clean:['Parcours {n} m sans accrochage',700,1],keys:['Trouve {n} clé',1,0]};
const mTarget=id=>{const b=MT_[id][1];const n=Math.round(b*(1+S.mlevel*.32));return n>50?Math.round(n/10)*10:n};
const newMissions=()=>{const ids=Object.keys(MT_).sort(()=>Math.random()-.5).slice(0,3);S.mset=ids.map(id=>({id,n:mTarget(id),p:0,done:false}));save()};
if(!S.mset)newMissions();
const mText=m=>MT_[m.id][0].replace('{n}',m.n.toLocaleString('fr-FR'))+(m.n>1&&MT_[m.id][0].endsWith('coffre')?'s':'')+(m.n>1&&MT_[m.id][0].endsWith('clé')?'s':'');
const mEvent=(id,v)=>{if(!S.mset||st!=='play')return;for(const m of S.mset){if(m.done||m.id!==id)continue;if(MT_[id][2])m.p=Math.max(m.p,v);else m.p+=v===undefined?1:v;if(m.p>=m.n){m.done=true;missionDone(m)}}};
const missionDone=m=>{SFX.mission();buzz('mission');toast('Mission accomplie !',mText(m));if(S.mset.every(x=>x.done)){S.mlevel=Math.min(29,S.mlevel+1);S.coins+=200+S.mlevel*50;setTimeout(()=>{toast('Multiplicateur x'+(S.mlevel+1)+' !','+'+(200+S.mlevel*50)+' pièces');SFX.record()},1600);newMissions()}save()};
let toastT=0;const toast=(t,s)=>{$('tT').textContent=t;$('tS').textContent=s||'';const e=$('toast');e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2400)};

/* ---------- flow ---------- */
const screens=['home','garage','upg','opts','pause','revive','over','board','daily','chestM'];
const show=id=>screens.forEach(s=>{const el=$(s);if(el)el.classList.toggle('on',s===id)});
let CHAL=null;try{const q=new URLSearchParams(location.search).get('c');if(q){const o=JSON.parse(decodeURIComponent(escape(atob(q))));if(o&&o.s)CHAL=o}}catch(e){}
const startRun=()=>{initAudio();clearWorld();D=0;nx={...NX0};WK.length=0;SEED=CHAL?CHAL.s:(Math.random()*1e9)|0;rs=SEED;
 Object.assign(pl,{lane:1,prev:1,x:0,vx:0,y:0,vy:0,air:false,stumble:0,inv:0,crash:false,ct:0,duck:0,ground:0,onBarge:false});PK.forEach(k=>PWR[k]=0);
 score=0;runCoins=0;runKeys=0;runChests=0;revives=0;safe=1;powPending=false;chestPending=false;keyPending=false;bioIdx=-1;clean=0;combo=0;Object.keys(RUN).forEach(k=>RUN[k]=0);
 boatRoot.rotation.set(0,0,0);curSpeed=12;setBoat(S.boat,S.paint[S.boat]||0);prewarm();
 chase.d=6.6;chase.target=6.6;chase.t=2.4;chase.show=true;
 st='play';camMode='play';show(null);$('hud').classList.add('on');$('tgt').hidden=!CHAL;if(CHAL)$('tgt').textContent='Objectif '+CHAL.p.toLocaleString('fr-FR');S.runs++;save();hint(S.runs<=3);SFX.click()};
const toMenu=()=>{$('danger').classList.remove('on');boatRoot.rotation.set(0,0,0);pl.crash=false;st='menu';camMode='menu';$('hud').classList.remove('on');$('pows').innerHTML='';clearWorld();D=0;nx={...NX0};prewarm();setBoat(S.boat,S.paint[S.boat]||0);show('home');renderHome()};
const pause=()=>{if(st!=='play')return;st='pause';show('pause');if(A.ctx)A.ctx.suspend()};
const resume=()=>{if(st!=='pause')return;st='play';show(null);if(A.ctx)A.ctx.resume()};
const crash=why=>{if(pl.crash)return;pl.crash=true;pl.ct=0;pl.why=why;shake=1;SFX.crash();buzz('crash');splash(pl.x,.2+pl.y,0,60,3.2);for(let i=0;i<20;i++)PT.emit(pl.x,.6+pl.y,0,rnd(-4,4),rnd(2,6),rnd(-3,3),1.2,.15,.1,C('#7a5a3a'),4,1);flashFx(.6);chase.target=6.4};
const stumble=txt=>{if(pl.inv>0)return;if(chase.t>0&&st==='play'){crash('caught');return}chase.t=4.5;chase.target=6.6;pl.stumble=.4;clean=0;shake=.5;SFX.stumble();buzz('stumble');popTxt(txt||'Accroché !','#ff8a8a');combo=0};
let rvT=0;
const reviveCost=()=>({k:1<<revives,c:400*(revives+1)});
const afterCrash=()=>{const c=reviveCost();$('rvCost').textContent=c.k;$('rvCoin').textContent=c.c;$('rvYes').disabled=S.keys<c.k;$('rvAlt').disabled=S.coins+runCoins<c.c;if(S.keys>=c.k||S.coins+runCoins>=c.c){st='revive';rvT=5;show('revive')}else finish()};
const doRevive=useKeys=>{const c=reviveCost();if(st!=='revive')return;if(useKeys){if(S.keys<c.k)return;S.keys-=c.k}else{if(S.coins+runCoins<c.c)return;if(runCoins>=c.c)runCoins-=c.c;else{S.coins-=c.c-runCoins;runCoins=0}}revives++;SFX.buy();buzz('buy');
 for(const e of ENT)if((['obs','low','barge','bridge','net','ramp'].includes(e.kind))&&e.z>-70&&e.z<20)e.dead=true;pl.crash=false;pl.inv=2.5;pl.y=0;pl.vy=0;pl.air=false;chase.t=0;chase.target=26;boatRoot.rotation.set(0,0,0);st='play';show(null);if(A.ctx)A.ctx.resume();save()};
let overT=0,overTo=0;
const finish=()=>{st='over';S.coins+=runCoins;S.keys+=runKeys;S.chests+=runChests;const sc=Math.floor(score),rec=sc>S.best;if(rec){S.best=sc;setTimeout(()=>{SFX.record();flashFx(.4)},450)}
 S.stats.dist+=Math.floor(D);S.stats.coinsTot+=runCoins;S.board.push({s:sc,d:Math.floor(D),t:Date.now()});S.board.sort((a,b)=>b.s-a.s);S.board=S.board.slice(0,10);const rank=S.board.findIndex(b=>b.s===sc&&b.d===Math.floor(D))+1;save();
 overT=0;overTo=sc;$('oScore').textContent='0';$('oRec').hidden=!rec;$('oBest').textContent=S.best.toLocaleString('fr-FR');$('oDist').textContent=Math.floor(D)+' m';$('oCoins').textContent=runCoins;
 $('oWhy').textContent={rock:'Contre un rocher',navbuoy:'Contre une bouée',yacht:'Contre un yacht',sail:'Contre un voilier',container:'Contre un conteneur',buoys:'Dans le barrage flottant',debris:'Dans les débris',oncoming:'Collision frontale',jetski:'Percuté par un jet-ski',barge:'Contre une barge',bridge:'Sous le pont, trop haut',net:'Pris dans le filet',caught:'Arrêté par les garde-côtes'}[pl.why]||'Collision';
 $('oRank').textContent=rank?('Classement perso : '+rank+(rank===1?'er':'e')):'';
 const cr=$('oChal');if(CHAL){cr.hidden=false;cr.textContent=sc>=CHAL.p?('Tu as battu '+(CHAL.n||'ton ami')+' ('+CHAL.p.toLocaleString('fr-FR')+') !'):('Il te manque '+(CHAL.p-sc).toLocaleString('fr-FR')+' points pour battre '+(CHAL.n||'ton ami'));cr.className='chal '+(sc>=CHAL.p?'win':'lose')}else cr.hidden=true;
 $('oChest').hidden=!S.chests;$('oChest').querySelector('span').textContent=S.chests;
 $('oTip').textContent=pick(['Glisse vers le bas pour te baisser sous les ponts et les filets.','Monte sur les barges par leur rampe jaune : là-haut, personne ne te gêne.','Deux accrochages trop rapprochés et les garde-côtes t’attrapent.','Termine tes 3 missions pour faire grimper ton multiplicateur.','Les clés violettes te permettent de continuer après un choc.','Frôler un obstacle rapporte des points bonus, enchaîne-les pour un combo.']);
 $('hud').classList.remove('on');$('danger').classList.remove('on');show('over')};
const flashFx=a=>{const f=$('flash');f.style.transition='none';f.style.opacity=a;requestAnimationFrame(()=>{f.style.transition='opacity .5s';f.style.opacity=0})};
const popTxt=(t,col)=>{const p=$('pop');p.textContent=t;p.style.color=col||'#fff';p.classList.remove('on');void p.offsetWidth;p.classList.add('on')};
let bannerT=0;const banner=(s,t)=>{$('bnS').textContent=s;$('bnT').textContent=t;$('banner').classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>$('banner').classList.remove('on'),2600)};
let hintStage=4,hintTO=0;const hint=on=>{hintStage=on?0:4;$('hint').classList.toggle('on',on);$('hintT').textContent='Glisse à gauche ou à droite pour changer de couloir';clearTimeout(hintTO);if(on)hintTO=setTimeout(()=>$('hint').classList.remove('on'),12000)};
const hintStep=n=>{if(hintStage>=4)return;if(n===1&&hintStage===0){hintStage=1;$('hintT').textContent='Glisse vers le haut pour sauter'}else if(n===2&&hintStage===1){hintStage=2;$('hintT').textContent='Glisse vers le bas pour te baisser'}else if(n===3&&hintStage===2){hintStage=4;$('hint').classList.remove('on')}};
const mult=()=>(1+S.mlevel)*BOATS[S.boat].mult*(PWR.x2>0?2:1);

/* ---------- collisions ---------- */
const H_STAND=1.55,H_DUCK=.72;
const collide=()=>{const H=pl.duck>0?H_DUCK:H_STAND;
 for(const e of ENT){if(e.dead)continue;const k=e.kind;
  if(k==='coin'){const dx=e.x-pl.x,dz=e.z,dy=e.y-(pl.y+.8);if(PWR.mag>0&&!e.mag&&Math.abs(dz)<16&&Math.abs(dx)<10&&e.z<4)e.mag=true;
   if(Math.abs(dx)<1.15&&Math.abs(dz)<1.5&&Math.abs(dy)<1.5){e.dead=true;runCoins++;mEvent('coins',runCoins);SFX.coin();buzz('coin');for(let i=0;i<6;i++)PT.emit(e.x,e.y,e.z,rnd(-2,2),rnd(1,3),rnd(-2,2),.5,.25,.05,CGOLD,3,1);const h=$('hc');h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop')}continue}
  if(k==='key'){if(Math.abs(e.x-pl.x)<1.3&&Math.abs(e.z)<1.6&&Math.abs(e.y-pl.y-.6)<2){e.dead=true;runKeys++;mEvent('keys');SFX.key();buzz('key');popTxt('Clé !','#b98cff')}continue}
  if(k==='chest'){if(Math.abs(e.x-pl.x)<1.4&&Math.abs(e.z)<1.8&&pl.y<2){e.dead=true;runChests++;S.stats.chests++;mEvent('chests');SFX.chest();buzz('chest');popTxt('Coffre au trésor !','#ffd23f');splash(e.x,.4,e.z,30,2)}continue}
  if(k==='pow'){if(Math.abs(e.x-pl.x)<1.4&&Math.abs(e.z)<1.8&&Math.abs(e.y-pl.y-.6)<2){e.dead=true;const kk=e.o.k;PWR[kk]=dur(kk);RUN.pows++;mEvent('pows');SFX.pow();buzz('pow');popTxt(POW[kk].n+' !',POW[kk].col);splash(e.x,1,e.z,20,1.6);if(kk==='turbo')flashFx(.3)}continue}
  if(k==='ramp'){if(!pl.air&&Math.abs(e.x-pl.x)<1.4&&Math.abs(e.z)<e.d){pl.vy=PWR.fly>0?18:14;pl.air=true;SFX.ramp();buzz('jump');splash(pl.x,.3,-1,24,2);popTxt('Rampe !','#ffd23f');RUN.ramps++;mEvent('ramps')}continue}
  if(pl.crash)continue;
  if(k==='bridge'){if(Math.abs(e.z)<1.7){if(!e.passed&&pl.y<2.7&&(H>1||pl.y>.4)){if(PWR.turbo>0||pl.inv>0)continue;if(PWR.shield>0){PWR.shield=0;SFX.shieldBreak();pl.inv=1;popTxt('Bouclier !','#7fd8ff');continue}crash('bridge');return}}
   if(!e.passed&&e.z>1.8){e.passed=true;if(pl.duck>0){RUN.ducks++;mEvent('ducks');score+=25*mult();popTxt('Juste dessous !','#7ff6ff')}}continue}
  if(k==='net'){if(Math.abs(e.x-pl.x)<1.3&&Math.abs(e.z)<.7){if(!e.hit&&pl.y+H>1.3&&pl.y<2.6){if(PWR.turbo>0){e.dead=true;SFX.smash();continue}if(pl.inv>0)continue;if(PWR.shield>0){PWR.shield=0;e.dead=true;SFX.shieldBreak();pl.inv=1;continue}crash('net');return}}
   if(!e.passed&&e.z>.8){e.passed=true;if(Math.abs(e.x-pl.x)<1.3&&pl.duck>0){RUN.ducks++;mEvent('ducks');score+=15*mult()}}continue}
  if(k==='barge'){const u=e.obj.userData,lz=-e.z;if(Math.abs(e.x-pl.x)>1.38)continue;
   if(u.ramp>0){if(!e.entered&&lz>=u.z1&&lz<=u.z1+u.ramp){e.entered=true;if(pl.y<1.2){SFX.metal();RUN.ramps++;mEvent('ramps');popTxt('À l’abordage !','#ffd23f')}}
    if(lz>=u.z0&&lz<=u.z1-.5&&pl.y<u.deck-.6&&!e.hit){if(PWR.turbo>0||pl.inv>0)continue;e.hit=true;stumble('Coque de barge !');pl.lane=pl.prev;continue}}
   else{if(lz>=u.z0&&lz<=u.z1&&pl.y<u.deck-.4){if(PWR.turbo>0){e.dead=true;smashE(e);continue}if(pl.inv>0)continue;if(PWR.shield>0){PWR.shield=0;e.dead=true;smashE(e);SFX.shieldBreak();pl.inv=1;continue}crash('barge');return}}
   continue}
  if(k!=='obs'&&k!=='low'||e.hit)continue;
  const ex=e.x,gap=Math.abs(ex-pl.x)-(e.w+.78),zo=Math.abs(e.z)<e.d+2.1;
  if(!e.passed&&e.z>e.d+2.2){e.passed=true;if(gap>-.05&&gap<.55&&pl.y<e.h&&PWR.turbo<=0){combo++;comboT=2.5;const pts=Math.round(30*mult()*(1+combo*.25));score+=pts;RUN.near++;mEvent('near');popTxt('Frôlé ! +'+pts+(combo>1?' · combo x'+combo:''),'#7ff6ff');SFX.near();buzz('near')}}
  if(!zo||gap>=0||pl.y>e.h-.05)continue;if(PWR.turbo>0){smashE(e);continue}if(pl.inv>0)continue;
  if(PWR.shield>0){PWR.shield=0;smashE(e);SFX.shieldBreak();buzz('shield');pl.inv=1;popTxt('Bouclier !','#7fd8ff');continue}
  const side=gap>-.55&&Math.abs(pl.vx)>2.5&&Math.abs(e.z)<e.d+1.2;if(side){e.hit=true;const back=pl.prev;pl.prev=pl.lane;pl.lane=back;pl.vx*=-.6;splash(pl.x+(ex>pl.x?1:-1),.2,0,16,1.5);stumble('Accroché !');continue}
  crash(e.type);return}};
const smashE=e=>{e.dead=true;e.hit=true;shake=Math.max(shake,.35);SFX.smash();splash(e.x,.5,e.z,40,2.5);for(let i=0;i<24;i++)PT.emit(e.x+rnd(-1,1),rnd(.5,2),e.z,rnd(-6,6),rnd(3,8),rnd(-8,-2),1.4,.25,.15,C(pick(['#7a7068','#f6f7f9','#c0392b','#5a3d26'])),4,1);score+=20*mult()};

/* ---------- update ---------- */
let lastUI=0,hcache={},fovNow=60,heartT=0;const tmpV=V3(),tmpL=V3();
const update=dt=>{
 T+=dt;WU.uT.value=T;FT.value=T;mixers.forEach(m=>m.mx.update(dt));
 let target=st==='play'?speedAt(D):st==='menu'||st==='garage'?7:curSpeed;if(st==='play'&&PWR.turbo>0)target*=1.6;if(pl.crash)target=0;if(st==='revive'||st==='over')target=Math.max(0,curSpeed-dt*20);
 if(st==='pause')return;curSpeed+=(target-curSpeed)*Math.min(1,dt*(pl.crash?4:1.5));const ws=curSpeed;D+=ws*dt;WU.uD.value=D;
 const bp=Math.max(0,D)/BL,i0=Math.floor(bp)%5,i1=(i0+1)%5,f=smooth(.86,1,bp-Math.floor(bp));blendBio(i0,i1,f);
 const bi=f>.5?i1:i0;if(bi!==bioIdx){if(bioIdx>=0&&st==='play'){banner(BIO[bi].s,BIO[bi].n);SFX.biome()}bioIdx=bi}
 WU.uTop.value.copy(cur.top);WU.uHor.value.copy(cur.hor);WU.uSunC.value.copy(cur.sunC);WU.uSunDir.value.copy(cur.sdv);WU.uShal.value.copy(cur.shal);WU.uDeep.value.copy(cur.deep);WU.uFog.value.copy(cur.hor);WU.uFloor.value.copy(cur.floor);
 WU.uClar.value=cur.clar;WU.uCaus.value=cur.caus;WU.uFogN.value=cur.fogN;WU.uFogF.value=cur.fogF;WU.uAmp.value=cur.amp;WU.uFoamAmt.value=cur.foam;WU.uGlow.value=cur.bio;WU.uSunUp.value=cur.sunUp;WU.uLight.value=cur.floorL;WU.uEnvGain.value=cur.gain;
 scene.fog.color.copy(cur.hor);scene.fog.near=cur.fogN;scene.fog.far=cur.fogF;hemi.color.copy(cur.top);hemi.groundColor.copy(cur.deep);hemi.intensity=cur.hemiI;sun.color.copy(cur.sunC);sun.intensity=cur.sunI;
 sun.position.set(pl.x,0,-2).addScaledVector(cur.sdv,50);sun.target.position.set(pl.x,0,-2);
 MT.warmL.emissiveIntensity=.4+cur.night*2.4;MT.redL.emissiveIntensity=MT.greenL.emissiveIntensity=.5+cur.night*2.5;
 if(st==='play'&&!pl.crash){if(D>=nx.row){const ex=spawnRow(SPAWN);nx.row=D+22+curSpeed*.78+(ex||0)}if(D>=nx.pow){nx.pow=D+rnd(260,400);powPending=true}if(D>=nx.chest){nx.chest=D+rnd(1300,2200);chestPending=true}if(D>=nx.key){nx.key=D+rnd(2000,3200);keyPending=true}}
 spawnDecor(SPAWN);
 /* player physics */
 if(st==='play'||st==='menu'||st==='garage'){const n=4,h=dt/n;for(let i=0;i<n;i++){const tx=st==='play'?laneX(pl.lane):0,Kk=95+curSpeed*1.4,ax=Kk*(tx-pl.x)-2*Math.sqrt(Kk)*.95*pl.vx;pl.vx+=ax*h;pl.x+=pl.vx*h;
  const gr=groundAt(pl.x),gh=gr.h;pl.onBarge=!!gr.b&&gh>.5;
  if(pl.air){pl.vy-=30*h;pl.y+=pl.vy*h;if(pl.y<=gh&&pl.vy<0){const big=pl.vy<-8;pl.air=false;pl.y=gh;if(st==='play'){SFX.land(big);buzz('land');if(!pl.onBarge)splash(pl.x,0,.5,big?40:20,big?2.6:1.6);else SFX.metal();shake=Math.max(shake,big?.3:.12)}pl.vy=0}}
  else{if(gh<pl.y-.25){pl.air=true;pl.vy=0}else pl.y=gh}}pl.ground=groundAt(pl.x).h}
 if(pl.duck>0)pl.duck-=dt;if(pl.inv>0)pl.inv-=dt;if(pl.laneT>0)pl.laneT-=dt;if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 if(st==='play'&&!pl.crash){PK.forEach(k=>{if(PWR[k]>0){PWR[k]-=dt;if(PWR[k]<=0){PWR[k]=0;if(k==='fly'||k==='turbo')pl.inv=Math.max(pl.inv,1.4)}}});score+=curSpeed*dt*.5*mult();clean+=ws*dt;
  mEvent('dist',D);mEvent('score',score);mEvent('clean',clean);collide()}
 if(pl.crash){pl.ct+=dt;if(pl.ct>1.2&&st==='play')afterCrash()}
 /* chaser */
 if(chase.t>0&&st==='play'){chase.t-=dt;if(chase.t<=0){chase.target=26}}
 chase.d+=(chase.target-chase.d)*Math.min(1,dt*(chase.target<chase.d?1.6:.7));
 if(chaser){const vis=chase.d<17&&(st==='play'||st==='revive'||st==='over');chaser.visible=vis;if(vis){const cx=lerp(chaser.position.x,pl.x+(pl.x>1?-2.7:2.7),Math.min(1,dt*2));chaser.position.set(cx,waveH(cx,chase.d)*.6,chase.d);chaser.rotation.set(Math.sin(T*2)*.03,Math.sin(T*.8)*.05,(cx-pl.x)*-.04);
  const fl=Math.sin(T*16)>0;chaser.userData.red.emissiveIntensity=fl?4:.3;chaser.userData.blue.emissiveIntensity=fl?.3:4;sirenL.position.set(cx,2.2,chase.d);sirenL.color.setHex(fl?0xff2030:0x2050ff);sirenL.intensity=clamp(1-(chase.d-7)/16,0,1)*(chase.t>0?1:.3);
  if(Math.random()<.9)PT.emit(cx+rnd(-.5,.5),.05,chase.d+2.4,rnd(-1,1),0,rnd(1,3),1.2,.5,1.8,foamCol(),0,.6)}else sirenL.intensity=0}
 if(siren&&A.ctx){const near=chaser&&chaser.visible?clamp(1-(chase.d-7)/18,0,1):0;siren.so.frequency.value=Math.sin(T*3.2)>0?760:570;siren.sg.gain.value=lerp(siren.sg.gain.value,near*.05*(st==='play'?1:.4),.2)}
 const danger=st==='play'&&chase.t>0?1:0;if(danger&&T-heartT>.6){heartT=T;SFX.heart()}
 /* boat visuals */
 const bo=boatObj,L=bo?bo.userData.L:5,foil=bo&&bo.userData.foil,spdF=clamp(curSpeed/42,0,1);
 const hB=waveH(pl.x,-L/2),hS=waveH(pl.x,L/2),hL=waveH(pl.x-1,0),hR=waveH(pl.x+1,0);const ride=foil&&!pl.onBarge?clamp(curSpeed/14,0,1)*.6:0,dk=pl.duck>0?smooth(0,.15,pl.duck)*smooth(1,.8,pl.duck):0;
 boatRoot.position.set(pl.x,pl.y+ride-dk*.32+Math.sin(T*2.1)*.02,0);
 if(pl.crash){boatRoot.rotation.y+=dt*3*Math.max(0,1-pl.ct);boatRoot.rotation.z=lerp(boatRoot.rotation.z,.6,dt*3)}
 else{boatRoot.rotation.order='YXZ';boatRoot.rotation.x=(pl.air?clamp(pl.vy*.03,-.3,.35):0)+.03+spdF*.045+(pl.onBarge?0:Math.atan2(hB-hS,L)*.7)*(pl.air?0:1)-dk*.12;boatRoot.rotation.z=clamp(-pl.vx*.05,-.35,.35)+(pl.onBarge?0:(hL-hR)*.3);boatRoot.rotation.y=clamp(-pl.vx*.035,-.25,.25)}
 if(bo){const cr=bo.userData.crew;if(cr&&cr.root.userData.scarf){const sc=cr.root.userData.scarf;sc.rotation.x=1.35+Math.sin(T*17)*.12*(.4+spdF);sc.rotation.z=Math.sin(T*11)*.25+pl.vx*.05}if(bo.userData.under)bo.userData.under.intensity=3;if(cr&&cr.root.userData.pony)cr.root.userData.pony.rotation.z=Math.sin(T*9)*.35-pl.vx*.06;if(cr&&cr.root.userData.pipe&&Math.random()<dt*3){const wp=cr.root.userData.pipe.getWorldPosition(V3());PT.emit(wp.x,wp.y+.05,wp.z,rnd(-.1,.1),.5,1.5,1.4,.05,.25,C('#dddddd'),5,.5)}if(cr){cr.J.head.rotation.z=clamp(pl.vx*.04,-.3,.3);cr.J.spine.rotation.z=clamp(pl.vx*.025,-.2,.2);cr.J.spine.rotation.x=-dk*.9;cr.J.neck.rotation.x=dk*.5}if(bo.userData.flag)bo.userData.flag.rotation.y=Math.PI/2+Math.sin(T*12)*.25;bo.userData.props.forEach(p=>{if(p)p.rotation.z+=dt*curSpeed*2});const gl=bo.userData.glow;if(gl){const s=cur.night*2.4;gl.scale.set(s,s,1);gl.material.opacity=cur.night*.6}}
 boatLight.position.set(pl.x,2.5,-1);boatLight.intensity=cur.night*3;
 shieldM.visible=PWR.shield>0&&st==='play';if(shieldM.visible){shieldM.position.copy(boatRoot.position);shieldM.position.y+=.6;const s=1+.03*Math.sin(T*6);shieldM.scale.set(1.9*s,1.3*s,L*.62*s);shieldM.material.opacity=PWR.shield<2?(.12+.12*Math.sin(T*20)):.22}
 const inWater=bo&&!pl.air&&!pl.crash&&curSpeed>1.5&&!(foil&&ride>.4)&&!pl.onBarge;
 if(inWater){const hw=bo.userData.hw,sz=L/2,fc=foamCol(),k=Math.ceil(curSpeed*dt*1.6);
  for(let i=0;i<k;i++){[-1,1].forEach(s=>PT.emit(pl.x+s*hw*.9,.05,sz,s*rnd(1,2.2)+pl.vx*.2,0,rnd(-.5,.5),1.6,.4,1.8,fc,0,.55));PT.emit(pl.x+rnd(-.3,.3),.06,sz+.4,rnd(-.6,.6),rnd(0,.6),0,1.1,.7,2.4,fc,0,.55)}
  if(curSpeed>14&&Math.random()<.7)[-1,1].forEach(s=>PT.emit(pl.x+s*hw*.85,.25,-L*.22,s*rnd(1.5,3),rnd(1.2,2.8),rnd(0,2),.5,.18,.4,fc,1,.85));
  if(curSpeed>12){const n2=Math.ceil(curSpeed*dt*.9);for(let i=0;i<n2;i++)PT.emit(pl.x+rnd(-.25,.25),.15,sz+.25,rnd(-.7,.7)-pl.vx*.1,rnd(2.4,4.6)*spdF+1,rnd(3,6),rnd(.7,1.1),rnd(.22,.32),rnd(.7,1.1),fc,1,.85)}
  if(Math.abs(pl.vx)>2.5){const s=Math.sign(pl.vx);for(let i=0;i<3;i++)PT.emit(pl.x+s*hw,.3,rnd(-1,1.5),s*rnd(3,6),rnd(2.5,5),rnd(0,2),.6,.22,.55,fc,1,.9)}}
 updWake(dt,ws,inWater,bo?bo.userData.hw:1,L/2);
 if(st==='play'&&PWR.turbo>0)for(let i=0;i<3;i++)PT.emit(pl.x+rnd(-.5,.5),.5+pl.y,L/2+.3,rnd(-1,1),rnd(0,1),rnd(2,6),.4,.6,.1,C(pick(['#ffd23f','#ff9a1f','#ff5a1a'])),3,1);
 for(let i=ENT.length-1;i>=0;i--){const e=ENT[i];if(!e.dead){e.t+=dt;e.z+=(ws+e.vz)*dt;
   if(e.mag){e.x+=(pl.x-e.x)*Math.min(1,dt*10);e.y+=(pl.y+.8-e.y)*Math.min(1,dt*10);e.z+=(0-e.z)*Math.min(1,dt*9)}
   let by=e.y;if(e.kind==='obs'||e.kind==='low'||e.type==='ramp'||e.type==='lbuoy'||e.kind==='chest')by+=waveH(e.x,e.z)*(e.type==='ramp'?.3:.7);if(e.kind==='barge')by+=waveH(e.x,e.z)*.15;
   e.obj.position.set(e.x,by,e.z);if((e.kind==='obs')&&e.type!=='jetski')e.obj.rotation.x=Math.sin(T*1.3+e.x)*.03;if(ANIM[e.type])ANIM[e.type](e,dt)}
  if(e.dead||e.z>e.far||e.z<-420){e.obj.visible=false;(POOL[e.type]||(POOL[e.type]=[])).push(e);ENT.splice(i,1)}}
 PT.update(dt,ws,0);
 /* camera */
 shake*=Math.pow(.02,dt);const sk=shake*.4;let cp,lk;
 if(camMode==='play'){cp=tmpV.set(pl.x*.6,5+spdF*.8+pl.y*.6,11.5+(PWR.turbo>0?1.4:0)-spdF*.8);lk=tmpL.set(pl.x*.75,1.2+pl.y*.6,-16-spdF*9)}
 else if(camMode==='garage'){const a=T*.22+gDrag+.6;cp=tmpV.set(Math.sin(a)*11,3.2,Math.cos(a)*11);lk=tmpL.set(0,-2.4,0)}
 else{const a=T*.1;cp=tmpV.set(Math.sin(a)*9,3.6,Math.cos(a)*7+4);lk=tmpL.set(0,-1.2,-1)}
 if(camMode==='garage'&&gTab==='pilots'&&boatObj&&boatObj.userData.crew){const wp=boatObj.userData.crew.J.head.getWorldPosition(V3());const a=T*.25+gDrag+.5;cp=tmpV.set(wp.x+Math.sin(a)*3,wp.y+.35,wp.z+Math.cos(a)*3);lk=tmpL.set(wp.x,wp.y-.78,wp.z)}
 const kf=1-Math.exp(-dt*(camMode==='play'?9:2.5));camPos.lerp(cp,kf);camLook.lerp(lk,kf);
 camera.position.set(camPos.x+(Math.random()-.5)*sk,camPos.y+(Math.random()-.5)*sk,camPos.z);camera.lookAt(camLook);if(camMode==='play')camera.rotateZ(-pl.vx*.008);
 const fovT=camMode==='play'?60+spdF*10+(PWR.turbo>0?12:0):camMode==='garage'?58:58;fovNow+=(fovT-fovNow)*Math.min(1,dt*3);if(Math.abs(camera.fov-fovNow)>.05){camera.fov=fovNow;camera.updateProjectionMatrix();PT.mat.uniforms.uScale.value=cv.clientHeight*renderer.getPixelRatio()/(2*Math.tan(fovNow*Math.PI/360))}
 oc.sky.position.copy(camera.position);
 if(vigPass){vigPass.uniforms.uT.value=T;vigPass.uniforms.uDanger.value+=((danger?1:0)-vigPass.uniforms.uDanger.value)*Math.min(1,dt*4);vigPass.uniforms.uSpeed.value=st==='play'?clamp((curSpeed-28)/14,0,1)*.9+(PWR.turbo>0?.6:0):0}
 if(eng&&A.ctx){const run=st==='play'&&!pl.crash;eng.o1.frequency.value=40+curSpeed*2.6+(pl.air?18:0)+(PWR.turbo>0?20:0);eng.o2.frequency.value=eng.o1.frequency.value;eng.ef.frequency.value=260+curSpeed*28+(pl.air?500:0);eng.eg.gain.value=lerp(eng.eg.gain.value,run?.05:(st==='menu'||st==='garage')?.018:0,dt*3)}
 if(st==='revive'){rvT-=dt;$('rvArc').setAttribute('stroke-dashoffset',(263.9*(1-rvT/5)).toFixed(1));$('rvN').textContent=Math.max(1,Math.ceil(rvT));if(rvT<=0)finish()}
 if(st==='over'){overT+=dt;const e=1-Math.pow(1-Math.min(1,overT),3),v=Math.round(overTo*e).toLocaleString('fr-FR');if($('oScore').textContent!==v)$('oScore').textContent=v}
 if(st==='play'&&T-lastUI>.08){lastUI=T;const sc=Math.floor(score).toLocaleString('fr-FR');if(hcache.s!==sc){hcache.s=sc;$('score').textContent=sc}$('score').classList.toggle('gold',PWR.x2>0);const dm=Math.floor(D)+' m';if(hcache.d!==dm){hcache.d=dm;$('dist').textContent=dm}
  const ml='x'+String(Math.round(mult()*10)/10).replace('.',',');if(hcache.m!==ml){hcache.m=ml;$('mul').textContent=ml}const cn=String(runCoins);if(hcache.c!==cn){hcache.c=cn;$('hCoins').textContent=cn}renderPows();$('danger').classList.toggle('on',!!danger)}};
const renderPows=()=>{const act=PK.filter(k=>PWR[k]>0),key=act.join(',');const box=$('pows');if(box.dataset.k!==key){box.dataset.k=key;box.innerHTML=act.map(k=>`<div class="pw glass" data-k="${k}"><canvas width="60" height="60"></canvas><div><span>${POW[k].n}</span><b><i style="background:${POW[k].col}"></i></b></div></div>`).join('');box.querySelectorAll('.pw').forEach(el=>drawIcon(el.querySelector('canvas').getContext('2d'),el.dataset.k,60))}
 box.querySelectorAll('.pw').forEach(el=>{const k=el.dataset.k;el.querySelector('i').style.width=clamp(PWR[k]/dur(k)*100,0,100)+'%'})};
