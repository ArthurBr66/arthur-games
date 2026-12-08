/* ===================== SPLASH RUSH v3 — real assets, new obstacles, chase ===================== */
const PILOTS=[
 {n:'Léo',c:'#d0101e',t:'Casquette à l’envers et lunettes',s:'Le gamin du port, casquette à l’envers',price:0,o:{shirt:'#f4f4f2',hair:'#3a2a1a',skin:'#d9a07a',glasses:true}},
 {n:'Inès',c:'#ff4d6d',t:'Queue de cheval et bandeau',s:'Championne de jet-ski',price:900,o:{shirt:'#ff4d6d',hair:'#1e1510',skin:'#c98e66',glasses:true}},
 {n:'Marius',c:'#1d3fa6',t:'Pipe, barbe et marinière',s:'Vieux loup de mer',price:2200,o:{shirt:'#1d3fa6',hair:'#d8d8d8',skin:'#e0b090'}},
 {n:'Nina',c:'#f0a500',t:'Fleur et collier hawaïen',s:'Surfeuse de Biarritz',price:4500,o:{shirt:'#ffc400',hair:'#d8b060',skin:'#e8c0a0',glasses:true}},
 {n:'Kofi',c:'#2a2e38',t:'Casque et combinaison de course',s:'Pilote offshore',price:9000,o:{shirt:'#121418',hair:'#111111',skin:'#7a4a2a'}},
 {n:'Capitaine Or',c:'#c99a1c',t:'Tricorne et chaîne en or',s:'Légende des mers',price:20000,o:{shirt:'#8a1020',hair:'#2a1a10',skin:'#c98e66'}}];
const pilotLook=()=>{const p=PILOTS[S.pilot]||PILOTS[0];return p.o};
const pm=(c,r=.5,m=0)=>MS(c,r,m);
const stripeTex=(a,b)=>ctex(64,64,(g,w,h)=>{for(let y=0;y<h;y+=16){g.fillStyle=a;g.fillRect(0,y,w,8);g.fillStyle=b;g.fillRect(0,y+8,w,8)}},{rep:1});
/* each pilot gets a silhouette of their own */
const dressPilot=(h,id)=>{const H=h.J.head,Sp=h.J.spine;const add=(p,m)=>{p.add(m);m.traverse(o=>{if(o.isMesh)o.castShadow=true});return m};
 /* a friendly cartoon face for everyone */
 if(id!==4){const wh=pm('#ffffff',.3),ir=pm(['#4a2e1a','#3a2210','#4a7ab0','#3a8a6a','#2a1a10','#2a1a10'][id]||'#3a2210',.2),br=pm(['#3a2a1a','#1e1510','#d8d8d8','#c9a24a','#111','#1a120c'][id]||'#222',.8);
  [-1,1].forEach(s=>{if(id===5&&s<0)return;const e=M(new THREE.SphereGeometry(.021,10,8),wh,s*.036,.118,-.083);e.scale.set(1,1.15,.6);add(H,e);add(H,M(new THREE.SphereGeometry(.011,8,6),ir,s*.036,.116,-.097));add(H,M(new THREE.SphereGeometry(.005,6,4),pm('#000',.1),s*.036,.116,-.103));
   const bw=M(new THREE.BoxGeometry(.034,.009,.01),br,s*.037,.147,-.09);bw.rotation.z=s*(id===2?-.25:.12);add(H,bw)});
  const mo=M(new THREE.TorusGeometry(.024,.0055,6,14,Math.PI),pm('#8a3a2a',.6),0,.067,-.092);mo.rotation.set(0,0,Math.PI);add(H,mo);
  [-1,1].forEach(s=>add(H,M(new THREE.SphereGeometry(.017,8,6),pm('#ff9a8a',.8,0),s*.06,.085,-.075)).material.transparent=false)}
 const torso=Sp.children.find(c=>c.isMesh&&c.geometry.type==='LatheGeometry');const tmap=(t,rep)=>{if(!torso)return;torso.material=torso.material.clone();torso.material.color.set('#ffffff');torso.material.map=t;if(rep)t.repeat.set(1,rep)};
 if(id===0){add(H,M(new THREE.SphereGeometry(.108,18,10,0,TAU,0,Math.PI*.5),pm('#d0101e',.6),0,.13,0));add(H,M(new THREE.CylinderGeometry(.1,.1,.012,16,1,false,0,Math.PI).rotateY(-Math.PI/2),pm('#d0101e',.6),0,.13,.07));
  [-1,1].forEach(s=>add(h.J['el'+s],M(new THREE.CylinderGeometry(.04,.04,.05,10),pm('#ffffff',.8),0,-.22,0)));add(H,M(new THREE.TorusGeometry(.06,.01,6,16,Math.PI).rotateZ(0),pm('#15171c',.4),0,.13,0)).rotation.y=Math.PI/2}
 if(id===1){add(H,M(new THREE.TorusGeometry(.102,.013,6,24).rotateX(Math.PI/2.3),pm('#ff4d6d',.6),0,.15,0));const pt=new THREE.Group();pt.position.set(0,.17,.09);const tail=M(capsule(.045,.018,.3),pm('#1e1510',.8));pt.add(tail);pt.rotation.x=-2.5;add(H,pt);h.root.userData.pony=pt;
  [-1,1].forEach(s=>add(H,M(new THREE.SphereGeometry(.013,6,5),pm('#e3b23c',.2,1),s*.09,.065,-.005)))}
 if(id===2){const bd=M(new THREE.SphereGeometry(.085,14,10),pm('#ececec',.9),0,.035,-.035);bd.scale.set(1.02,.9,.8);add(H,bd);add(H,M(new THREE.BoxGeometry(.1,.022,.025),pm('#ececec',.9),0,.072,-.1));
  const hat=new THREE.Group();hat.position.set(0,.2,0);hat.add(M(new THREE.CylinderGeometry(.12,.1,.065,20),pm('#ffffff',.5)));hat.add(M(new THREE.CylinderGeometry(.103,.103,.032,20),pm('#0c2240',.5),0,-.035,0));hat.add(M(new THREE.CylinderGeometry(.1,.1,.01,16,1,false,0,Math.PI).rotateY(Math.PI/2),pm('#111',.3),0,-.05,-.06));hat.add(M(new THREE.SphereGeometry(.018,8,6),pm('#e3b23c',.2,1),0,-.03,-.103));add(H,hat);
  const pipe=new THREE.Group();pipe.position.set(.035,.05,-.1);pipe.add(M(new THREE.CylinderGeometry(.006,.006,.08,6).rotateX(Math.PI/2),pm('#3a2210',.6),0,0,-.035));pipe.add(M(new THREE.CylinderGeometry(.017,.013,.035,8),pm('#5a3a1a',.6),0,.014,-.075));add(H,pipe);h.root.userData.pipe=pipe;
  tmap(stripeTex('#ffffff','#1d3fa6'),5);Sp.scale.x=1.12}
 if(id===3){const back=M(new THREE.SphereGeometry(.112,16,12),pm('#e2bd6a',.8),0,.06,.045);back.scale.set(1.02,1.3,.9);add(H,back);add(H,M(new THREE.SphereGeometry(.032,8,6),pm('#ff3b5c',.5),.092,.15,-.02));
  add(Sp,M(new THREE.TorusGeometry(.125,.028,6,18).rotateX(Math.PI/2),pm('#ff7ad9',.7),0,.48,-.01));tmap(ctex(64,64,g=>{g.fillStyle='#ffc400';g.fillRect(0,0,64,64);for(let i=0;i<14;i++){g.fillStyle=pick(['#ff6f61','#ffffff','#2fb6a0']);g.beginPath();g.arc(Math.random()*64,Math.random()*64,4,0,TAU);g.fill()}},{rep:1}),2)}
 if(id===4){const hl=M(new THREE.SphereGeometry(.14,22,16),pm('#d0101e',.22,.25),0,.11,.005);hl.scale.set(1,1.05,1.12);add(H,hl);const vz=M(new THREE.SphereGeometry(.142,22,12,Math.PI-.95,1.9,1.15,.62),pm('#0b0d12',.04,.9),0,.11,.005);vz.scale.set(1,1.05,1.12);add(H,vz);add(H,M(new THREE.BoxGeometry(.025,.15,.26),pm('#ffffff',.3),0,.2,.01));
  tmap(ctex(64,64,g=>{g.fillStyle='#121418';g.fillRect(0,0,64,64);g.fillStyle='#d0101e';g.fillRect(24,0,16,64);g.fillStyle='#ffffff';g.fillRect(22,0,2,64);g.fillRect(40,0,2,64)},{rep:1}))}
 if(id===5){const hat=new THREE.Group();hat.position.set(0,.2,0);const tc=M(new THREE.ConeGeometry(.18,.12,3),pm('#1a120c',.6));tc.rotation.y=Math.PI/6;tc.scale.set(1,1,.75);hat.add(tc);hat.add(M(new THREE.TorusGeometry(.13,.01,6,24).rotateX(Math.PI/2),pm('#e3b23c',.2,1),0,-.04,0));hat.add(M(new THREE.SphereGeometry(.02,8,6),pm('#ffffff',.4),0,.0,-.12));add(H,hat);
  const bd=M(new THREE.SphereGeometry(.075,12,8),pm('#1a120c',.9),0,.03,-.04);bd.scale.set(1,.95,.8);add(H,bd);add(H,M(new THREE.BoxGeometry(.045,.04,.01),pm('#111',.5),-.035,.12,-.1));
  add(Sp,M(new THREE.TorusGeometry(.105,.009,6,20).rotateX(Math.PI/2.2),pm('#e3b23c',.15,1),0,.43,-.03));add(Sp,M(new THREE.CylinderGeometry(.028,.028,.007,16).rotateX(Math.PI/2),pm('#e3b23c',.15,1),0,.33,-.1));tmap(ctex(64,64,g=>{g.fillStyle='#8a1020';g.fillRect(0,0,64,64);g.fillStyle='#e3b23c';g.fillRect(30,0,4,64);for(let y=6;y<64;y+=12){g.beginPath();g.arc(24,y,2,0,TAU);g.arc(40,y,2,0,TAU);g.fill()}},{rep:1}))}
};

/* ---------- GLTF-based builders (with procedural fallback) ---------- */
let ROCKV=[],BUOY=null,BARREL=null,CRATE=null,CHEST=null,LIFEB=null,BIRDS={};
const cloneM=o=>o.clone(true);
const onAssets=()=>{
 if(GL.rocks){const ms=[];GL.rocks.scene.traverse(o=>{if(o.isMesh)ms.push(o)});ROCKV=ms.map(m=>{const c=m.clone();c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);return prepModel(c,2.6,'max')})}
 if(GL.buoy)BUOY=prepModel(GL.buoy.scene.clone(true),3.1,'y');
 if(GL.barrel){BARREL=prepModel(GL.barrel.scene.clone(true),.9,'y')}
 if(GL.crate)CRATE=prepModel(GL.crate.scene.clone(true),.85,'max');
 if(GL.chest)CHEST=prepModel(GL.chest.scene.clone(true),1.1,'max');
 if(GL.lifebuoy)LIFEB=prepModel(GL.lifebuoy.scene.clone(true),.85,'max');
 ['stork','flamingo','parrot'].forEach(k=>{if(GL[k])BIRDS[k]=GL[k]});
 boot2()};
const onLateAsset=k=>{};
const foam2=r=>{const f=foamRing(r);return f};
B.rock=()=>{const g=new THREE.Group();let m;if(ROCKV.length){m=pick(ROCKV).clone(true);const s=rnd(1,1.25);m.scale.multiplyScalar(s);m.position.y=-.55;m.rotation.y=rnd(0,6)}else{m=new THREE.Mesh(pick(rockGeo),rockMat);m.scale.set(1.2,1.8,1.15);m.position.y=.7;m.castShadow=true}
 g.add(m);g.add(foam2(1.35));const bc=M(new THREE.SphereGeometry(.09,8,6),MT.redL,0,2.5,0);g.add(bc);g.userData.bc=bc;const gl=gull();gl.position.set(.2,2.1,.1);gl.rotation.y=1.2;gl.visible=false;g.add(gl);g.userData.gull=gl;return g};
B.navbuoy=()=>{const g=new THREE.Group();if(BUOY){const b=BUOY.clone(true);b.position.y=-.7;g.add(b)}else g.add(buoyBody(true));g.add(foam2(.9));const lt=new THREE.Sprite(new THREE.SpriteMaterial({map:radialTex,color:0x66ff88,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));lt.position.y=2.3;lt.scale.set(1.4,1.4,1);g.add(lt);g.userData.lt=lt;return g};
B.buoys=()=>{const g=new THREE.Group();const rope=M(new THREE.CylinderGeometry(.03,.03,3.2,6),MT.rope,0,.2,0);rope.rotation.z=Math.PI/2;g.add(rope);
 for(let i=0;i<4;i++){let b;if(BARREL){b=BARREL.clone(true);b.rotation.z=Math.PI/2;b.position.set(-1.15+i*.77,.02,rnd(-.1,.1));b.rotation.y=rnd(-.2,.2)}else{b=M(new THREE.CylinderGeometry(.28,.28,.8,14),MS('#8a5a2a',.8),-1.15+i*.77,.1,0);b.rotation.z=Math.PI/2}g.add(b)}
 [-1.65,1.65].forEach(x=>{const p=M(new THREE.CylinderGeometry(.09,.11,1.1,8),MS('#ffcc1a',.4),x,.25,0);g.add(p);g.add(M(new THREE.SphereGeometry(.07,8,6),MT.warmL,x,.85,0))});g.add(foam2(1.6));return g};
B.debris=()=>{const g=new THREE.Group();for(let i=0;i<5;i++){let c;if(CRATE&&i%2){c=CRATE.clone(true)}else if(BARREL){c=BARREL.clone(true);c.rotation.z=Math.PI/2}else c=M(new THREE.BoxGeometry(.7,.6,.7),MS('#8a6a3a',.85));c.position.set(rnd(-1.2,1.2),-.1,rnd(-.5,.5));c.rotation.y=rnd(0,6);g.add(c)}g.add(foam2(1.4));return g};
B.chest=()=>{const g=new THREE.Group();let c=CHEST?CHEST.clone(true):M(new THREE.BoxGeometry(1,.7,.7),MS('#8a5a2a',.6));c.position.y=.1;g.add(c);g.userData.c=c;
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:radialTex,color:0xffd23f,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9}));gl.scale.set(3.4,3.4,1);gl.position.y=.6;g.add(gl);g.userData.gl=gl;
 if(LIFEB){const l=LIFEB.clone(true);l.position.set(0,-.05,0);l.scale.multiplyScalar(1.6);g.add(l)}return g};
const keyTex=ctex(128,128,c=>{const g2=c.createRadialGradient(64,58,6,64,64,60);g2.addColorStop(0,'#ffffff');g2.addColorStop(.3,'#b98cff');g2.addColorStop(1,'#3a1a7a');c.fillStyle=g2;c.beginPath();c.arc(64,64,58,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=6;c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(48,64,16,0,TAU);c.fill();c.fillRect(56,58,44,12);c.fillRect(86,58,8,24);c.fillRect(74,58,8,18);c.fillStyle='#7b3fe4';c.beginPath();c.arc(48,64,7,0,TAU);c.fill()});
B.key=()=>{const g=new THREE.Group(),s=new THREE.Sprite(new THREE.SpriteMaterial({map:keyTex,transparent:true}));s.scale.set(1.1,1.1,1);g.add(s);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:radialTex,color:0xb98cff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gl.scale.set(2.6,2.6,1);g.add(gl);return g};
/* cargo barge you can ride on (ramp at the back) */
const rustM=MS('#7a4630',.75,.35);setPBR(rustM,'rust',[2,6]);const deckM=MS('#4a4e54',.85,.2);setPBR(deckM,'planks',[2,7]);
const chevT=ctex(256,256,(c,w,h)=>{c.fillStyle='#ffcc1a';c.fillRect(0,0,w,h);c.fillStyle='#1b1b1b';for(let i=-2;i<6;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+32,0);c.lineTo(i*64+32+h/2,h/2);c.lineTo(i*64+32,h);c.lineTo(i*64,h);c.lineTo(i*64+h/2,h/2);c.fill()}},{rep:1});
const contM=['#c0392b','#1f5fa8','#2e8b57','#e67e22','#d4a017','#5b6470'].map(c=>{const m=MS(c,.6,.3,{map:contTex});setPBR(m,'corr',[3,1.2]);m.color=C(c);return m});
const BARGE={L:14,R:4.2,D:1.7};
B.barge=()=>{const g=new THREE.Group(),{L,R,D}=BARGE,W=2.75;
 const hull=M(new THREE.BoxGeometry(W,D+.7,L),rustM,0,(D+.7)/2-.7,-R/2);hull.castShadow=hull.receiveShadow=true;g.add(hull);
 const dk=M(new THREE.BoxGeometry(W-.2,.06,L-.2),deckM,0,D+.03,-R/2);dk.receiveShadow=true;g.add(dk);
 g.add(M(new THREE.BoxGeometry(W+.06,.16,L+.02),MS('#e8e8e2',.5),0,D-.25,-R/2));
 [-1,1].forEach(s=>{for(let i=0;i<4;i++){g.add(M(new THREE.CylinderGeometry(.09,.11,.28,10),MS('#1d2026',.4,.6),s*(W/2-.25),D+.14,-R/2-L/2+1+i*(L-2)/3))}const tire=M(new THREE.TorusGeometry(.28,.11,8,16),MT.rubber,s*(W/2+.08),D-.6,-R/2);tire.rotation.y=Math.PI/2;g.add(tire)});
 const sh=new THREE.Shape();sh.moveTo(0,-.4);sh.lineTo(R,-.4);sh.lineTo(0,D+.06);sh.closePath();const eg=new THREE.ExtrudeGeometry(sh,{depth:W-.3,bevelEnabled:false});eg.translate(0,0,-(W-.3)/2);eg.rotateY(-Math.PI/2);
 const rmp=new THREE.Mesh(eg,[MS('#ffffff',.6,0,{map:teakTex}),MS('#ffffff',.5,.1,{map:chevT})]);rmp.position.z=L/2-R/2;rmp.castShadow=true;g.add(rmp);
 [-1,1].forEach(s=>g.add(M(new THREE.CylinderGeometry(.18,.18,R+.4,12),MS('#ff7a1a',.45),s*(W/2-.1),.1,L/2-R/2+R/2)).rotation.x=Math.PI/2+.38);
 g.userData={z0:-R/2-L/2,z1:-R/2+L/2,ramp:R,deck:D,len:L+R};return g};
B.bargeOn=()=>{const g=new THREE.Group(),{D}=BARGE,L=16,W=2.75;const hull=M(new THREE.BoxGeometry(W,D+.7,L),rustM,0,(D+.7)/2-.7,0);hull.castShadow=true;g.add(hull);
 const bow=M(new THREE.CylinderGeometry(W/2,W/2,D+.7,16,1,false,0,Math.PI),rustM,0,(D+.7)/2-.7,L/2);bow.rotation.y=-Math.PI/2;bow.scale.z=.7;g.add(bow);
 for(let i=0;i<3;i++){const c=M(new THREE.BoxGeometry(2.4,2.5,4.2),pick(contM),0,D+1.25,-L/2+2.6+i*4.5);c.castShadow=true;g.add(c)}
 const wh=M(new THREE.BoxGeometry(2.3,1.6,1.8),MT.white,0,D+.8,L/2-1.6);g.add(wh);g.add(M(new THREE.BoxGeometry(2.32,.5,1.82),MT.tint,0,D+1.2,L/2-1.6));
 g.add(M(new THREE.SphereGeometry(.12,8,6),MT.warmL,-.9,D+1.9,L/2-1));g.add(M(new THREE.SphereGeometry(.12,8,6),MT.warmL,.9,D+1.9,L/2-1));
 g.userData={z0:-L/2,z1:L/2+1.2,ramp:0,deck:D+2.5,len:L};return g};
/* stone bridge: duck to pass under */
const stoneM=MS("#b8ab96",.85,0,{map:rockT,normalMap:rockN});setPBR(stoneM,'stone',[6,1.2]);
B.bridge=()=>{const g=new THREE.Group(),W=44,top=2.55,clear=1.22;const sh=new THREE.Shape();sh.moveTo(-W/2,-1.8);sh.lineTo(W/2,-1.8);sh.lineTo(W/2,top);sh.lineTo(-W/2,top);sh.closePath();
 [-1,0,1].forEach(l=>{const cx=l*LANE,hw=1.42,hp=new THREE.Path();hp.moveTo(cx-hw,-1.2);hp.lineTo(cx+hw,-1.2);hp.lineTo(cx+hw,clear-.55);hp.absellipse(cx,clear-.55,hw,.55,0,Math.PI,false);hp.lineTo(cx-hw,-1.2);sh.holes.push(hp)});
 const eg=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:16});eg.translate(0,0,-1.5);const m=new THREE.Mesh(eg,stoneM);m.castShadow=m.receiveShadow=true;g.add(m);
 g.add(M(new THREE.BoxGeometry(W,.5,.35),stoneM,0,top+.25,1.35));g.add(M(new THREE.BoxGeometry(W,.5,.35),stoneM,0,top+.25,-1.35));
 for(let i=-6;i<=6;i++){const p=new THREE.Group();p.position.set(i*3.4,top+.5,1.35);p.add(M(new THREE.CylinderGeometry(.04,.05,1.6,6),MS('#1d2026',.4,.7),0,.8,0));p.add(M(new THREE.SphereGeometry(.13,10,8),MT.warmL,0,1.65,0));g.add(p)}
 const sign=M(new THREE.PlaneGeometry(2.8,.5),new THREE.MeshBasicMaterial({map:textTex('BAISSE-TOI !','#1b1b1b','#ffcc1a','900 64px Arial',512,96),transparent:true}),0,clear+.45,1.56);g.add(sign);
 return g};
/* hanging net across one lane: duck */
const netT=ctex(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(240,236,220,.95)';c.lineWidth=3;for(let x=0;x<=w;x+=16){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<=h;y+=16){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.fillStyle='#d8312b';c.fillRect(0,0,w,14);for(let x=0;x<w;x+=64){c.fillStyle='#fff';c.fillRect(x,0,32,14)}});
B.net=()=>{const g=new THREE.Group();[-1.55,1.55].forEach(x=>{g.add(M(new THREE.CylinderGeometry(.1,.12,3.6,10),MS('#6a4a2a',.85),x,1.3,0));g.add(M(new THREE.CylinderGeometry(.25,.3,.4,12),MS('#ffcc1a',.4),x,-.05,0))});
 const n=M(new THREE.PlaneGeometry(3.1,1.4,12,6),MS('#ffffff',.8,0,{map:netT,transparent:true,side:THREE.DoubleSide,alphaTest:.3}),0,2.05,0);g.add(n);g.userData.n=n;g.add(foam2(1.2));return g};
/* jet-ski crossing lanes */
B.jetski=()=>{const g=new THREE.Group(),col=pick(['#ff3b47','#ffc400','#19d3e6','#7b3fe4']);const h=hull({L:2.4,B:.95,D:.35,sh:.45,rise:.1,mBot:MS('#1b1d22',.4),mStr:MS(col,.3),mTop:MP(col,.15,0),mDeck:MS('#22262e',.7)});g.add(h);
 g.add(M(new THREE.BoxGeometry(.45,.25,.9),MS('#15171c',.5),0,.62,.2));const r=HUMAN({shirt:col,skin:'#c98e66',hair:'#111',glasses:true});r.setPose(POSES.standDrive);r.root.position.set(0,.95,.25);r.root.scale.setScalar(.92);g.add(r.root);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
/* coast guard chaser */
let chaser=null;
const buildChaser=()=>{const g=new THREE.Group(),b=buildBoat(1,0,true).clone(true);g.add(b);
 const bar=new THREE.Group();bar.position.set(0,1.75,.3);bar.add(M(new THREE.BoxGeometry(.9,.12,.2),MT.dark||MS('#1d2026',.5)));const red=M(new THREE.BoxGeometry(.38,.13,.21),MS('#ff2030',.3,0,{emissive:C('#ff2030'),emissiveIntensity:3}),-.22,0,0),blue=M(new THREE.BoxGeometry(.38,.13,.21),MS('#2050ff',.3,0,{emissive:C('#2050ff'),emissiveIntensity:3}),.22,0,0);bar.add(red,blue);g.add(bar);
 g.add(M(new THREE.BoxGeometry(.04,1.2,.04),MT.steel,0,1.2,.3));
 const crew=[];[[-.25,'standDrive'],[.35,'standDrive']].forEach(([x,p])=>{const h=HUMAN({shirt:'#ff6a1a',skin:'#c98e66',hair:'#111',cap:'#0c2240',glasses:true});h.setPose(POSES[p]);h.root.position.set(x,1.35,.7+x);g.add(h.root);crew.push(h)});
 const txt=textTex('GARDE-CÔTES','#ffffff','#ff6a1a','900 54px Arial',512,96);[-1,1].forEach(s=>decal(g,txt,1.5,.28,s*1.2,.62,.2,s*Math.PI/2));
 g.scale.setScalar(.82);g.userData={red:red.material,blue:blue.material};g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
/* birds from real animated models */
const mixers=[];
B.flock=()=>{const g=new THREE.Group(),keys=Object.keys(BIRDS);if(!keys.length){return B.gulls()}const k=pick(keys),src=BIRDS[k],n=k==='flamingo'?4:k==='parrot'?3:5;
 for(let i=0;i<n;i++){const inner=src.scene.clone(true);const b=prepModel(inner,k==='flamingo'?2.2:k==='parrot'?1.1:1.8,'max');b.traverse(o=>{if(o.isMesh)o.castShadow=false});b.position.set(rnd(-4,4),rnd(-1.2,1.2),i*2.4);const mx=new THREE.AnimationMixer(inner);const a=mx.clipAction(src.animations[0]);a.play();a.time=Math.random()*a.getClip().duration;a.timeScale=rnd(.9,1.15);mixers.push({mx,b});g.add(b)}g.userData.kind=k;return g};
/* late decor: anchored galleon, distant islands */
B.galleon=()=>{const g=new THREE.Group();if(GL.ship){const s=prepModel(GL.ship.scene.clone(true),26,'max');s.position.y=-1.3;s.rotation.y=rnd(-.6,.6)+Math.PI/2;g.add(s)}return g};
B.mount=()=>{const g=new THREE.Group();if(GL.mount){const s=prepModel(GL.mount.scene.clone(true),rnd(70,110),'max');s.position.y=-3;s.rotation.y=rnd(0,6);g.add(s)}return g};
