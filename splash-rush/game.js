{
/* ===================== SPLASH RUSH v3 — core ===================== */
const $=id=>document.getElementById(id);
const LANE=3.2,SPAWN=-175,TIER=DEVICE.tier;
const DEF={best:0,coins:0,keys:1,boat:0,own:[0],paint:{},pown:{},pilot:0,pilots:[0],up:{mag:0,shield:0,turbo:0,fly:0,x2:0},sfx:true,mus:true,vib:true,hq:TIER>=2,runs:0,mlevel:0,mset:null,mprog:{},chests:0,day:'',streak:0,name:'',board:[],stats:{jumps:0,ducks:0,near:0,ramps:0,pows:0,chests:0,coinsTot:0,dist:0}};
let S=JSON.parse(JSON.stringify(DEF));
try{const d=JSON.parse(localStorage.getItem('splashrush3')||'null');if(d)S={...S,...d,up:{...S.up,...(d.up||{})},stats:{...S.stats,...(d.stats||{})}};else{const o=JSON.parse(localStorage.getItem('splashrush1')||'null');if(o){S.best=o.best||0;S.coins=o.coins||0;S.own=o.own||[0];S.paint=o.paint||{};S.pown=o.pown||{};S.boat=o.boat||0;S.up={...S.up,...(o.up||{})}}}}catch(e){}
const save=()=>{try{localStorage.setItem('splashrush3',JSON.stringify(S))}catch(e){}};

/* seeded RNG for the course (friend challenges replay the same course) */
let SEED=0,rs=1;const R=()=>{rs|=0;rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const Rr=(a,b)=>a+R()*(b-a),Rp=a=>a[Math.floor(R()*a.length)];

/* ---------- renderer ---------- */
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:TIER<2?true:false,powerPreference:'high-performance'});
renderer.useLegacyLights=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.1,900);camera.layers.enable(1);
scene.fog=new THREE.Fog(0xffffff,80,250);
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,.55);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.castShadow=true;sun.shadow.mapSize.set(TIER>=2?2048:1024,TIER>=2?2048:1024);{const c=sun.shadow.camera;c.left=-9;c.right=9;c.top=12;c.bottom=-9;c.near=1;c.far=120}sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const boatLight=new THREE.PointLight(0xffd9a0,0,16,2);scene.add(boatLight);
const sirenL=new THREE.PointLight(0x2050ff,0,9,2);scene.add(sirenL);
const oc=makeOcean({renderer,scene,camera,size:[300,340],floorY:-6.5});oc.water.position.z=-135;oc.seabed.position.z=-135;const WU=oc.U;
const waveH=(x,z)=>oc.waveH(x,z,WU.uT.value,WU.uD.value);

/* ---------- post-processing ---------- */
let composer=null,bloom=null;
const vignetteShader={uniforms:{tDiffuse:{value:null},uDanger:{value:0},uSpeed:{value:0},uT:{value:0},uUnder:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float uDanger,uSpeed,uT,uUnder;varying vec2 vUv;
void main(){vec2 c=vUv-.5;float r=length(c);vec2 uv=vUv;
 if(uSpeed>0.){uv=.5+c*(1.-uSpeed*.035*r);}
 vec3 col=texture2D(tDiffuse,uv).rgb;
 if(uSpeed>0.){vec3 s=vec3(0.);for(int i=1;i<6;i++){s+=texture2D(tDiffuse,.5+c*(1.-uSpeed*.012*float(i)*r)).rgb;}col=mix(col,s/5.,uSpeed*smoothstep(.18,.6,r)*.8);}
 float lum=dot(col,vec3(.299,.587,.114));col=max(mix(vec3(lum),col,1.22),0.);col=(col-.5)*1.07+.5;
 float v=smoothstep(.85,.25,r);col*=mix(.72,1.,v);
 float pulse=.5+.5*sin(uT*9.);col=mix(col,col*vec3(1.25,.55,.5),uDanger*smoothstep(.25,.75,r)*(.55+.45*pulse));
 col=mix(col,vec3(dot(col,vec3(.33)))*vec3(.85,1.05,1.15),uUnder*.25);
 gl_FragColor=vec4(col,1.);}`};
let vigPass=null;
const setupPost=()=>{if(composer){composer.dispose&&composer.dispose();composer=null}
 if(!S.hq&&TIER<1)return;
 composer=new ADD.EffectComposer(renderer);composer.addPass(new ADD.RenderPass(scene,camera));
 bloom=new ADD.UnrealBloomPass(new THREE.Vector2(256,256),.35,.4,3.2);composer.addPass(bloom);
 composer.addPass(new ADD.OutputPass());vigPass=new ADD.ShaderPass(vignetteShader);composer.addPass(vigPass)};

/* ---------- biomes ---------- */
const BIO=[
 {n:'Lagon turquoise',s:'Eaux cristallines et récifs de corail',hdri:'kloofendal_43d_clear_puresky',az:.9,gain:1,shal:'#25c4d8',deep:'#06608e',clar:.55,floor:'#efdcae',caus:.45,fogN:160,fogF:480,hemiI:.6,sunI:2.7,amp:.55,foam:.5,bio:0,floorL:1,sunUp:1,night:0},
 {n:'Riviera',s:'Falaises, villas et dauphins',hdri:'kloofendal_38d_partly_cloudy_puresky',az:1.3,gain:1,shal:'#1b8fd0',deep:'#03306e',clar:.72,floor:'#cdb98f',caus:.3,fogN:150,fogF:460,hemiI:.6,sunI:2.6,amp:.8,foam:.6,bio:0,floorL:.8,sunUp:1,night:0},
 {n:'Heure dorée',s:'Les baleines dansent au loin',hdri:'qwantani_late_afternoon_puresky',az:1.1,gain:1,shal:'#2a9cc4',deep:'#0a3a6a',clar:.75,floor:'#b89a7a',caus:.25,fogN:140,fogF:440,hemiI:.62,sunI:2.6,amp:.7,foam:.55,bio:0,floorL:.7,sunUp:1,night:0},
 {n:'Récif des épaves',s:'Épaves et trésors engloutis',hdri:'qwantani_mid_morning_puresky',az:.6,gain:1,shal:'#20bfae',deep:'#055a6a',clar:.6,floor:'#c9bf98',caus:.4,fogN:150,fogF:460,hemiI:.62,sunI:2.6,amp:.65,foam:.5,bio:0,floorL:.9,sunUp:1,night:0},
 {n:'Grand large',s:'Houle, cargos et goélands',hdri:'syferfontein_18d_clear_puresky',az:1.6,gain:1,shal:'#1478c0',deep:'#022a5e',clar:.82,floor:'#9a9a8a',caus:.15,fogN:160,fogF:480,hemiI:.6,sunI:2.7,amp:.95,foam:.7,bio:0,floorL:.6,sunUp:1,night:0}
];
const BL=900;
const ENV=BIO.map(()=>({tex:null,pm:null,rot:0,sun:new THREE.Vector3(.3,.6,-.7).normalize(),sunC:new THREE.Color(1,.95,.85),hor:new THREE.Color(.75,.85,.95),top:new THREE.Color(.25,.5,.9),ready:false}));
let pmrem=null;
/* read an HDRI: find the sun, the horizon colour and zenith colour; rotate it so the sun sits where we want */
const analyseHDR=(i,tex)=>{const E=ENV[i],b=BIO[i],img=tex.image,w=img.width,h=img.height,d=img.data,half=d instanceof Uint16Array,f=half?THREE.DataUtils.fromHalfFloat:(v=>v);
 const px=(x,y)=>{const k=(y*w+x)*4;return [f(d[k]),f(d[k+1]),f(d[k+2])]};
 let best=-1,bx=0,by=0;for(let y=0;y<h*.5;y+=2)for(let x=0;x<w;x+=2){const p=px(x,y),l=p[0]*.3+p[1]*.59+p[2]*.11;if(l>best){best=l;bx=x;by=y}}
 const u=(bx+.5)/w,v=1-(by+.5)/h,phiT=(u-.5)*TAU,theta=(v-.5)*Math.PI;
 const elev=Math.max(.06,theta);E.rot=phiT-b.az;E.sun.set(Math.cos(elev)*Math.cos(b.az),Math.sin(elev),Math.cos(elev)*Math.sin(b.az)).normalize();
 const sc=px(bx,by),m=Math.max(sc[0],sc[1],sc[2])||1;E.sunC.setRGB(sc[0]/m,sc[1]/m,sc[2]/m);
 const avgRow=vv=>{const y=Math.round((1-vv)*h-.5);let r=0,g=0,bb=0,n=0;for(let x=0;x<w;x+=4){const p=px(x,y);r+=p[0];g+=p[1];bb+=p[2];n++}return new THREE.Color(r/n,g/n,bb/n)};
 E.hor.copy(avgRow(.515)).multiplyScalar(b.gain);E.top.copy(avgRow(.92)).multiplyScalar(b.gain);
 E.tex=tex;try{if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);E.pm=pmrem.fromEquirectangular(tex).texture}catch(e){}
 E.ready=true};
const cur={hor:new THREE.Color(),top:new THREE.Color(),sunC:new THREE.Color(),shal:new THREE.Color(),deep:new THREE.Color(),floor:new THREE.Color(),sdv:new THREE.Vector3()};
const NK=['clar','caus','fogN','fogF','hemiI','sunI','amp','foam','bio','floorL','sunUp','night','gain'];
const BC=BIO.map(b=>({shal:C(b.shal),deep:C(b.deep),floor:C(b.floor)}));
const lerpRot=(a,b,f)=>{let d=b-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return a+d*f};
let envShown=-1;
const blendBio=(i0,i1,f)=>{const a=BIO[i0],b=BIO[i1],A=ENV[i0],B2=ENV[i1].ready?ENV[i1]:A;
 cur.shal.copy(BC[i0].shal).lerp(BC[i1].shal,f);cur.deep.copy(BC[i0].deep).lerp(BC[i1].deep,f);cur.floor.copy(BC[i0].floor).lerp(BC[i1].floor,f);
 NK.forEach(k=>cur[k]=a[k]+(b[k]-a[k])*f);
 cur.hor.copy(A.hor).lerp(B2.hor,f);cur.top.copy(A.top).lerp(B2.top,f);cur.sunC.copy(A.sunC).lerp(B2.sunC,f);cur.sdv.copy(A.sun).lerp(B2.sun,f).normalize();
 if(A.tex){WU.uEnvOn.value=1;WU.uEnvA.value=A.tex;WU.uEnvB.value=B2.tex||A.tex;WU.uEnvMix.value=B2.tex?f:0;WU.uEnvRot.value=A.rot;WU.uEnvRotB.value=B2.rot;WU.uEnvGain.value=1}
 const want=f<.5||!B2.pm?i0:i1;if(want!==envShown&&ENV[want].pm){envShown=want;scene.environment=ENV[want].pm;scene.environmentRotation&&(scene.environmentRotation.y=-ENV[want].rot)}};
/* the sky + water shaders take one rotation per texture: bake it by sampling with each biome's own rotation */
const bioAt=d=>Math.floor(Math.max(0,d)/BL)%5;

/* ---------- assets ---------- */
const GL={};const ASSETS_ESSENTIAL=[['rocks','ph:rock_moss_set_01'],['buoy','ph:ocean_buoy'],['barrel','ph:Barrel_01'],['crate','ph:wooden_crate_01'],['chest','ph:treasure_chest'],['lifebuoy','ph:lifebuoy'],
 ['stork',ASSET.j('models/gltf/Stork.glb')],['flamingo',ASSET.j('models/gltf/Flamingo.glb')],['parrot',ASSET.j('models/gltf/Parrot.glb')]];
const ASSETS_LATER=[['ship','ph:dutch_ship_medium'],['mount','ph:mountainside'],['barrels','ph:wooden_barrels_01']];
const prepModel=(root,size,axis)=>{root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.envMapIntensity=1}}});const b=new THREE.Box3().setFromObject(root),s=new THREE.Vector3();b.getSize(s);const k=size/(axis==='y'?s.y:axis==='x'?s.x:Math.max(s.x,s.y,s.z));root.scale.multiplyScalar(k);const b2=new THREE.Box3().setFromObject(root),c=new THREE.Vector3();b2.getCenter(c);root.position.x-=c.x;root.position.z-=c.z;root.position.y-=b2.min.y;const g=new THREE.Group();g.add(root);return g};
const PBR={};
const loadPBR=()=>{[['teak','teak_veneer'],['cherry','lacquered_cherry_wood'],['leather','leather_white'],['rust','rusty_metal'],['corr','corrugated_iron'],['stone','rustic_stone_wall'],['planks','weathered_planks']].forEach(([k,id])=>LOAD.pbr(id).then(t=>{PBR[k]=t;applyPBR(k)}).catch(()=>{}))};
const PBR_TARGETS={};const onPBR=(k,fn)=>{(PBR_TARGETS[k]=PBR_TARGETS[k]||[]).push(fn);if(PBR[k])fn(PBR[k])};
const applyPBR=k=>(PBR_TARGETS[k]||[]).forEach(fn=>fn(PBR[k]));
const setPBR=(mat,k,rep)=>onPBR(k,t=>{const m=t.map.clone(),n=t.normalMap.clone();[m,n].forEach(x=>{x.repeat.set(rep[0],rep[1]);x.needsUpdate=true});mat.map=m;mat.normalMap=n;mat.needsUpdate=true});
let assetsReady=false;
const loadAssets=async()=>{
 const hd=BIO.map((b,i)=>()=>LOAD.hdr(ASSET.hdri(b.hdri,'1k')).then(t=>analyseHDR(i,t)).catch(e=>console.warn('hdr',b.hdri,e)));
 const ess=ASSETS_ESSENTIAL.map(([k,u])=>(u.startsWith('ph:')?LOAD.ph(u.slice(3)):LOAD.gltf(u)).then(g=>{GL[k]=g}).catch(e=>console.warn('asset',k,e)));
 await Promise.all([hd[0](),...ess]);
 assetsReady=true;onAssets();
 loadPBR();for(let i=1;i<5;i++)hd[i]();
 ASSETS_LATER.forEach(([k,u])=>(u.startsWith('ph:')?LOAD.ph(u.slice(3)):LOAD.gltf(u)).then(g=>{GL[k]=g;onLateAsset(k)}).catch(()=>{}));
};

/* ---------- materials ---------- */
const MP=(c,r,m,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:C(c),roughness:r,metalness:m,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.2},o||{}));
const MT={chrome:MS('#eef1f6',.1,1,{side:THREE.DoubleSide}),steel:MS('#c9ced6',.25,.9),black:MS('#16181d',.4,.2,{side:THREE.DoubleSide}),rubber:MS('#1a1b1e',.85),
 glass:MS('#a8d8ff',.02,.2,{transparent:true,opacity:.28,side:THREE.DoubleSide,envMapIntensity:2}),tint:MS('#0b121c',.05,.6,{envMapIntensity:1.8,side:THREE.DoubleSide}),
 teak:MS('#ffffff',.65,0,{map:teakTex}),skid:MS('#ffffff',.85,0,{map:skidTex}),white:MS('#f6f7f9',.22,.05,{envMapIntensity:1.2}),gel:MP('#f4f5f7',.14,0),
 redL:MS('#ff3b30',.4,0,{emissive:C('#ff2a1a'),emissiveIntensity:2}),greenL:MS('#30d158',.4,0,{emissive:C('#20e050'),emissiveIntensity:2}),warmL:MS('#fff2c0',.4,0,{emissive:C('#ffd27a'),emissiveIntensity:2}),
 rope:MS('#e6dcc4',.9),fender:MS('#f2f3f5',.45)};
teakTex.repeat.set(1,1);
const rivaTex=ctex(512,512,(g,w,h)=>{const n=9,pw=w/n;for(let i=0;i<n;i++){g.fillStyle=`hsl(25,10%,${rnd(70,80)}%)`;g.fillRect(i*pw,0,pw,h);for(let k=0;k<30;k++){g.strokeStyle=`rgba(60,30,10,${rnd(.04,.12)})`;g.lineWidth=rnd(.5,1.5);g.beginPath();const x0=i*pw+rnd(2,pw-2);g.moveTo(x0,0);for(let y=0;y<=h;y+=32)g.lineTo(x0+Math.sin(y*.015+k)*rnd(1,4),y);g.stroke()}g.fillStyle='#fffaf0';g.fillRect(i*pw,0,4,h)}},{rep:1});

/* ---------- boat construction ---------- */
const loft=(H,i0,i1,fn,mat,vs=1)=>{const rings=[],zs=[];for(let i=i0;i<=i1;i++){rings.push(fn(H[i]));zs.push(H[i].z)}
 const n=rings.length,m=rings[0].length,pos=[],uv=[],idx=[],z0=zs[0],L=Math.abs(zs[n-1]-z0)||1;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){pos.push(rings[i][j][0],rings[i][j][1],zs[i]);uv.push(j/(m-1),Math.abs(zs[i]-z0)/L*vs)}
 for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const me=new THREE.Mesh(g,mat);me.castShadow=me.receiveShadow=true;return me};
const hull=o=>{const N=44,H=[];
 for(let i=0;i<=N;i++){const t=i/N,wt=t<.4?lerp(.9,1,t/.4):Math.pow(Math.max(0,Math.cos((t-.4)/.6*Math.PI/2)),.62),k=-o.D*(t<.6?1:1-.9*Math.pow((t-.6)/.4,1.5));H.push({t,z:o.L/2-t*o.L,hw:Math.max(.004,o.B/2*wt),k:Math.min(k,-.03),g:o.sh+o.rise*Math.pow(t,2.2)})}
 const g=new THREE.Group(),ia=o.cock?Math.round(o.cock[0]*N):0,ib=o.cock?Math.round(o.cock[1]*N):0,cd=o.cd||.32;
 g.add(loft(H,0,N,h=>{const R=[[h.hw*.95,.02],[h.hw*.93,h.k*.1],[h.hw*.86,h.k*.2],[h.hw*.36,h.k*.74],[0,h.k]];return [...R.map(p=>[-p[0],p[1]]),...R.slice(0,4).reverse()]},o.mBot));
 g.add(loft(H,0,N,h=>[[-h.hw*.97,.13],[-h.hw*.95,.02]],o.mStr));g.add(loft(H,0,N,h=>[[h.hw*.95,.02],[h.hw*.97,.13]],o.mStr));
 g.add(loft(H,0,N,h=>[[-h.hw,h.g],[-h.hw*.995,h.g*.6+.05],[-h.hw*.97,.13]],o.mTop,o.vsTop||1));g.add(loft(H,0,N,h=>[[h.hw*.97,.13],[h.hw*.995,h.g*.6+.05],[h.hw,h.g]],o.mTop,o.vsTop||1));
 const deck=(a,b,y,ins,mat)=>g.add(loft(H,a,b,h=>[[h.hw*ins,(y===null?h.g:h.g-y)+.004],[-h.hw*ins,(y===null?h.g:h.g-y)+.004]],mat||o.mDeck,o.L*(b-a)/N*(o.deckRep||.8)));
 if(o.cock){deck(0,ia,null,1);deck(ib,N,null,1);deck(ia,ib,cd,.9,o.mFloor||o.mDeck);
  g.add(loft(H,ia,ib,h=>[[-h.hw*.9,h.g-cd],[-h.hw*.9,h.g]],o.mIn||o.mTop));g.add(loft(H,ia,ib,h=>[[h.hw*.9,h.g],[h.hw*.9,h.g-cd]],o.mIn||o.mTop));
  g.add(loft(H,ia,ib,h=>[[-h.hw*.9,h.g+.006],[-h.hw,h.g+.006]],o.mCoam||o.mTop));g.add(loft(H,ia,ib,h=>[[h.hw,h.g+.006],[h.hw*.9,h.g+.006]],o.mCoam||o.mTop));
  [ia,ib].forEach(i=>{const h=H[i];g.add(M(new THREE.BoxGeometry(h.hw*1.8,cd,.04),o.mIn||o.mTop,0,h.g-cd/2,h.z))})}
 else deck(0,N,null,1);
 const h0=H[0],sh=new THREE.Shape(),ol=[[-h0.hw,h0.g],[-h0.hw*.995,h0.g*.6+.05],[-h0.hw*.97,.13],[-h0.hw*.95,.02],[-h0.hw*.93,h0.k*.1],[-h0.hw*.86,h0.k*.2],[-h0.hw*.36,h0.k*.74],[0,h0.k]];
 const full=[...ol,...ol.slice(0,7).reverse().map(p=>[-p[0],p[1]])];full.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
 const tr=new THREE.Mesh(new THREE.ShapeGeometry(sh),o.mTr||o.mTop);tr.position.z=h0.z;tr.castShadow=true;g.add(tr);
 if(o.mRub){const pts=[];for(let i=0;i<=N;i+=2)pts.push(V3(-H[i].hw*1.012,H[i].g-.025,H[i].z));for(let i=N;i>=0;i-=2)pts.push(V3(H[i].hw*1.012,H[i].g-.025,H[i].z));const rr=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.032,6,false),o.mRub);rr.castShadow=true;g.add(rr)}
 g.userData.H=H;return g};
const hAt=(H,z)=>{let best=H[0];for(const h of H)if(Math.abs(h.z-z)<Math.abs(best.z-z))best=h;return best};
const decal=(g,tex,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.3,metalness:.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m};
const seat=(w,mat,d=.5)=>{const g=new THREE.Group(),base=M(new THREE.BoxGeometry(w,.16,d),mat,0,.08,0);g.add(base);const bk=M(new THREE.BoxGeometry(w,.44,.12),mat,0,.32,d/2-.03);bk.rotation.x=.2;g.add(bk);
 g.add(M(new THREE.BoxGeometry(w*.98,.04,d*.96),MT.black,0,.005,0));const pipe=MS('#ffffff',.5);[-1,1].forEach(s=>g.add(M(new THREE.BoxGeometry(.02,.17,d),pipe,s*w/2,.08,0)));g.traverse(c=>{if(c.isMesh)c.castShadow=c.receiveShadow=true});return g};
const wheel=()=>{const g=new THREE.Group();g.add(M(new THREE.TorusGeometry(.17,.02,10,28),MT.chrome));for(let i=0;i<3;i++){const s=M(new THREE.BoxGeometry(.012,.17,.012),MT.chrome,0,0,0);s.rotation.z=i*TAU/3;s.position.set(Math.sin(i*TAU/3)*.085,Math.cos(i*TAU/3)*.085,0);g.add(s)}g.add(M(new THREE.CylinderGeometry(.03,.03,.04,12).rotateX(Math.PI/2),MT.black));const p=M(new THREE.CylinderGeometry(.02,.02,.32,8).rotateX(Math.PI/2),MT.chrome,0,0,.16);g.add(p);g.rotation.x=-.85;return g};
const gaugeTex=ctex(256,64,(g,w,h)=>{g.fillStyle='#14171c';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=32+i*64;g.fillStyle='#0a0c10';g.beginPath();g.arc(x,32,24,0,TAU);g.fill();g.strokeStyle='#c9ced6';g.lineWidth=3;g.stroke();g.strokeStyle='#e8eef5';g.lineWidth=1;for(let k=0;k<9;k++){const a=Math.PI*.8+k/8*Math.PI*1.4;g.beginPath();g.moveTo(x+Math.cos(a)*18,32+Math.sin(a)*18);g.lineTo(x+Math.cos(a)*22,32+Math.sin(a)*22);g.stroke()}g.strokeStyle='#ff5a3a';g.lineWidth=2;g.beginPath();g.moveTo(x,32);const a=Math.PI*(1+i*.3);g.lineTo(x+Math.cos(a)*18,32+Math.sin(a)*18);g.stroke()}});
const dash=(w)=>{const g=new THREE.Group();const b=M(new THREE.BoxGeometry(w,.18,.32),MS('#1d2026',.5),0,0,0);g.add(b);const f=M(new THREE.PlaneGeometry(w*.8,w*.8/4),MS('#ffffff',.3,0,{map:gaugeTex}),0,.02,-.161);f.rotation.x=.1;g.add(f);return g};
const wind=(w,h,tilt,mat,frame)=>{const g=new THREE.Group(),th=1.6,r=w/2/Math.sin(th/2),oz=r*Math.cos(th/2);
 const gl=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32,1,true,Math.PI-th/2,th),mat||MT.glass);gl.position.set(0,h/2,oz);g.add(gl);
 const fr=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.03,32,1,true,Math.PI-th/2,th),frame||MT.chrome);fr.position.set(0,h,oz);g.add(fr);
 [-1,1].forEach(s=>{const a=Math.PI+s*th/2,p=M(new THREE.BoxGeometry(.025,h,.025),frame||MT.chrome,Math.sin(a)*r,h/2,oz+Math.cos(a)*r);g.add(p)});g.rotation.x=tilt;return g};
const cleat=()=>{const g=new THREE.Group();g.add(M(new THREE.BoxGeometry(.04,.04,.06),MT.chrome,0,.02,0));g.add(M(new THREE.CylinderGeometry(.015,.015,.2,8).rotateX(Math.PI/2),MT.chrome,0,.05,0));return g};
const fender=()=>{const g=new THREE.Group();g.add(M(new THREE.CylinderGeometry(.11,.11,.5,14),MT.fender));[-1,1].forEach(s=>g.add(M(new THREE.SphereGeometry(.11,14,8),MT.fender,0,s*.25,0)));g.add(M(new THREE.CylinderGeometry(.006,.006,.35,4),MT.rope,0,.42,0));return g};
const railTube=(pts,r,mat)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*6,r,6,false),mat);t.castShadow=true;return t};
const outboard=(col,txt)=>{const g=new THREE.Group(),m=MS(col,.22,.15,{envMapIntensity:1.3}),dark=MS('#1b1d22',.45,.3);
 const sh=new THREE.Shape();sh.moveTo(-.27,0);sh.lineTo(.27,0);sh.quadraticCurveTo(.33,.28,.2,.52);sh.quadraticCurveTo(0,.62,-.22,.5);sh.quadraticCurveTo(-.33,.26,-.27,0);
 const eg=new THREE.ExtrudeGeometry(sh,{depth:.36,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:3,curveSegments:12});eg.translate(0,0,-.18);eg.rotateY(Math.PI/2);
 const cw=new THREE.Mesh(eg,m);cw.position.y=.22;g.add(cw);g.add(M(new THREE.BoxGeometry(.46,.06,.62),MT.chrome,0,.2,0));g.add(M(new THREE.BoxGeometry(.36,.24,.46),dark,0,.06,0));
 const leg=new THREE.Shape();leg.moveTo(-.12,0);leg.lineTo(.1,0);leg.lineTo(.07,-.62);leg.lineTo(-.1,-.62);leg.closePath();const lg=new THREE.ExtrudeGeometry(leg,{depth:.07,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:2});lg.translate(0,0,-.035);lg.rotateY(Math.PI/2);g.add(new THREE.Mesh(lg,dark));
 g.add(M(new THREE.BoxGeometry(.3,.015,.36),dark,0,-.42,0));const gc=M(new THREE.SphereGeometry(1,14,10),dark,0,-.62,-.02);gc.scale.set(.06,.06,.2);g.add(gc);
 const prop=new THREE.Group();prop.position.set(0,-.62,.2);for(let i=0;i<3;i++){const b=M(new THREE.BoxGeometry(.18,.01,.07),MT.steel,0,0,0);b.position.set(Math.cos(i*TAU/3)*.09,Math.sin(i*TAU/3)*.09,0);b.rotation.set(.5,0,i*TAU/3);prop.add(b)}prop.add(M(new THREE.CylinderGeometry(.03,.03,.08,10).rotateX(Math.PI/2),MT.steel));g.add(prop);g.userData.prop=prop;
 if(txt){const t=textTex(txt,'#ffffff',null,'900 64px Arial',512,96);[-1,1].forEach(s=>decal(g,t,.42,.08,s*.245,.5,0,s*Math.PI/2))}
 g.traverse(c=>{if(c.isMesh)c.castShadow=true});return g};
const flagpole=()=>{const g=new THREE.Group();g.add(M(new THREE.CylinderGeometry(.01,.012,.6,6),MT.chrome,0,.3,0));const ft=ctex(96,64,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,96,64);c.fillStyle='#d8312b';c.fillRect(0,0,96,21);c.fillRect(0,43,96,21)});
 const pg=new THREE.PlaneGeometry(.36,.22,8,1).translate(.18,0,0);const f=M(pg,MS('#ffffff',.7,0,{side:THREE.DoubleSide,map:ft}),0,.48,0);f.rotation.y=Math.PI/2;g.add(f);g.userData.f=f;return g};
const navLights=(g,x,y,z)=>{g.add(M(new THREE.SphereGeometry(.04,8,6),MT.redL,-x,y,z));g.add(M(new THREE.SphereGeometry(.04,8,6),MT.greenL,x,y,z));const s=new THREE.Sprite(new THREE.SpriteMaterial({map:radialTex,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(0,y+1,z+1.5);s.scale.set(.001,.001,1);g.add(s);g.userData.glow=s};
const captain=(o,pose,x,y,z)=>{const h=HUMAN({...o,cap:null,glasses:false,...pilotLook()});dressPilot(h,S.pilot);h.setPose(POSES[pose]);h.root.position.set(x,y,z);return h};
const BOATS=[
 {n:'Lagune',s:'Runabout vintage en acajou',price:0,mult:1,st:[2,4,3],paints:[['Acajou','#8a3c18'],['Teck doré','#b06a2c'],['Ivoire','#efe6d2'],['Bleu Riviera','#2a5a9a'],['Vert anglais','#2a6a4a'],['Noir laqué','#24262c']]},
 {n:'Zodiac',s:'Semi-rigide de plongée',price:1500,mult:1.2,st:[3,2,2],paints:[['Gris ardoise','#454a52'],['Orange sauvetage','#ff6a1a'],['Rouge','#c8102e'],['Jaune','#ffc72c'],['Noir','#1c1e22'],['Sable','#d9c49a']]},
 {n:'Fusée',s:'Offshore de course',price:5000,mult:1.5,st:[5,3,4],paints:[['Rouge course','#d0101e'],['Jaune soleil','#ffc400'],['Bleu Monaco','#0b3d91'],['Noir carbone','#18191e'],['Blanc nacré','#f2f4f8'],['Vert émeraude','#0f7a5a']]},
 {n:'Catamaran',s:'Power cat de croisière',price:12000,mult:1.8,st:[3,4,3],paints:[['Blanc','#f4f6fa'],['Bleu nuit','#0d2244'],['Gris perle','#b9c0c9'],['Corail','#ff6f61'],['Turquoise','#19b5c4'],['Noir','#1a1b20']]},
 {n:'Riviera 70',s:'Yacht sport',price:30000,mult:2.2,st:[4,5,5],paints:[['Blanc','#f6f7f9'],['Bleu marine','#0c2240'],['Gris titane','#5b6470'],['Noir','#17181d'],['Champagne','#d8c39a'],['Bordeaux','#5a1424']]},
 {n:'Hydro',s:'Hydroptère électrique',price:60000,mult:3,st:[5,5,5],paints:[['Blanc arctique','#f4f7fb'],['Noir mat','#141518'],['Bleu électrique','#1f6bff'],['Orange','#ff6a1a'],['Menthe','#4fe0b0'],['Violet','#7b3fe4']]}
];
const paintPrice=(b,i)=>i===0?0:Math.round((250+b*200)*(1+i*.4)/50)*50;
const BCACHE={};
const buildBoat=(t,pi,noCrew)=>{const key=t+'-'+pi+(noCrew?'n':'-p'+S.pilot);if(BCACHE[key])return BCACHE[key];
 const P=BOATS[t].paints[pi][1],g=new THREE.Group(),gloss=MP(P,.16,.05);let H,L=5,hw=.95,crew=null;const props=[];
 const addProps=o=>{props.push(o.userData.prop);return o};
 if(t===0){
  const top=MP(P,.2,0,{map:rivaTex}),dk=MP(P,.22,0,{map:rivaTex});
  const h=hull({L:5.6,B:2.0,D:.55,sh:.52,rise:.14,cock:[.16,.5],cd:.34,mBot:MS('#f2eee4',.3),mStr:MS('#d9b44a',.2,.7),mTop:top,mDeck:dk,mFloor:MT.teak,mIn:MS('#efe4cc',.5),mCoam:MT.chrome,mTr:top,mRub:MT.chrome,vsTop:3,deckRep:.6});g.add(h);H=h.userData.H;L=5.6;
  g.add(wind(1.62,.3,.45,MT.glass,MT.chrome)).position.set(0,.52,-.12);g.add(M(new THREE.BoxGeometry(.03,.32,.03),MT.chrome,0,.66,-.42));
  const lth=MS('#ffffff',.42,0,{map:tuftTex('#efe2c6')});const s1=seat(1.55,lth);s1.position.set(0,.2,.28);g.add(s1);const s2=seat(1.55,lth);s2.position.set(0,.2,1.05);g.add(s2);
  const d=dash(1.2);d.position.set(0,.5,-.2);g.add(d);const w=wheel();w.position.set(-.38,.64,-.05);g.add(w);
  if(!noCrew){crew=captain({shirt:'#f4f4f2',glasses:true,hair:'#3a2a1a'},'sit',-.38,.3,.32);g.add(crew.root)}
  for(let i=0;i<5;i++)g.add(M(new THREE.BoxGeometry(.06,.025,.34),MT.chrome,-.32+i*.16,.54,2.1));g.add(M(new THREE.SphereGeometry(.06,12,8),MT.chrome,0,.7,-2.55));
  [[-.7,2.6],[.7,2.6],[0,-2.4]].forEach(([x,z])=>{const c=cleat();c.position.set(x,hAt(H,z).g,z);g.add(c)});
  const f=flagpole();f.position.set(0,.5,2.72);g.add(f);g.userData.flag=f.userData.f;navLights(g,.78,.62,-1.2);
  decal(g,textTex('LAGUNE','#d9b44a',null,'italic 700 92px Georgia',512,128),1.1,.27,0,.32,2.805,0);hw=.98;
 }else if(t===1){
  const h=hull({L:4.8,B:2.0,D:.45,sh:.4,rise:.08,mBot:MS('#4a4f58',.45),mStr:MS('#2a2e35',.5),mTop:MS('#e8eaee',.35),mDeck:MT.skid});g.add(h);H=h.userData.H;L=4.8;
  const pts=[];for(let i=0;i<=44;i+=2)pts.push(V3(-H[i].hw*1.02,H[i].g+.08,H[i].z));for(let i=44;i>=0;i-=2)pts.push(V3(H[i].hw*1.02,H[i].g+.08,H[i].z));
  const tt=ctex(256,64,(c,w,h2)=>{c.fillStyle=P;c.fillRect(0,0,w,h2);c.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<w;x+=64)c.fillRect(x,0,2,h2);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,4,w,6)},{rep:1});tt.repeat.set(12,1);
  const tm=MS('#ffffff',.55,0,{map:tt});g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.3,16,false),tm));
  [-1,1].forEach(s=>{g.add(M(new THREE.SphereGeometry(.3,16,10),tm,s*H[0].hw*1.02,H[0].g+.08,H[0].z));const rp=[];for(let i=4;i<=36;i+=4)rp.push(V3(s*(H[i].hw*1.02+.29),H[i].g+.14,H[i].z));g.add(railTube(rp,.012,MT.rope))});
  const con=M(new THREE.BoxGeometry(.72,.75,.55),MT.gel,0,.78,.1);con.castShadow=true;g.add(con);g.add(wind(.7,.32,.4,MT.glass,MT.black)).position.set(0,1.15,-.12);const d=dash(.6);d.position.set(0,1.07,.0);g.add(d);const w=wheel();w.position.set(0,1.08,.34);g.add(w);
  g.add(M(new THREE.BoxGeometry(.8,.12,.5),MS('#2a2e35',.6),0,.92,.95));
  if(!noCrew){crew=captain({shirt:'#1f6fd1',glasses:true,cap:'#f4f4f2'},'standDrive',0,1.35,.72);g.add(crew.root)}
  const ob=addProps(outboard('#17191d','MARLIN 150'));ob.position.set(0,.5,2.55);ob.scale.setScalar(1.25);g.add(ob);navLights(g,.9,.65,-1.8);hw=1.15;
 }else if(t===2){
  const h=hull({L:6.6,B:1.85,D:.5,sh:.44,rise:.22,cock:[.18,.42],cd:.3,mBot:MS('#16181d',.3),mStr:MS('#f4f6fa',.2),mTop:gloss,mDeck:MT.gel,mFloor:MT.skid,mIn:MS('#22262e',.6),mCoam:MT.black,mTr:gloss,mRub:MT.black});g.add(h);H=h.userData.H;L=6.6;
  [-1,1].forEach(s=>{g.add(M(new THREE.BoxGeometry(.07,.012,3.4),MT.gel,s*.18,hAt(H,-1.5).g+.012,-1.5))});
  g.add(wind(1.5,.24,.75,MT.tint,MT.black)).position.set(0,.45,-.12);
  const sm=MS('#ffffff',.45,0,{map:tuftTex('#2a2e35')});[-.36,.36].forEach(x=>{const s=seat(.55,sm);s.position.set(x,.14,.5);g.add(s)});
  const d=dash(1.1);d.position.set(0,.42,-.2);g.add(d);const w=wheel();w.position.set(-.36,.56,.06);g.add(w);
  if(!noCrew){crew=captain({shirt:'#ffffff',glasses:true,cap:'#d0101e'},'sit',-.36,.26,.5);g.add(crew.root)}
  [-.42,.42].forEach(x=>{const ob=addProps(outboard('#f4f6fa','MARLIN 400'));ob.position.set(x,.38,3.45);ob.scale.setScalar(1.15);g.add(ob)});
  const num=textTex('07','#ffffff',null,'italic 900 110px Arial',256,128);[-1,1].forEach(s=>{const hh=hAt(H,.9);decal(g,num,.7,.35,s*(hh.hw+.01),.3,.9,s*Math.PI/2)});navLights(g,.8,.5,-1.6);hw=.92;
 }else if(t===3){
  [-1.05,1.05].forEach(x=>{const h=hull({L:5.8,B:.86,D:.5,sh:.5,rise:.15,mBot:MS('#1d2633',.35),mStr:MS('#c9a227',.25,.5),mTop:gloss,mDeck:MT.skid,mRub:MT.black});h.position.x=x;g.add(h);H=h.userData.H});L=5.8;
  g.add(M(new THREE.BoxGeometry(2.9,.16,4.4),MT.gel,0,.6,.35));g.add(M(new THREE.BoxGeometry(2.6,.05,1.6),MT.teak,0,.7,1.65));
  const cab=M(new THREE.BoxGeometry(2.2,.72,1.8),MT.gel,0,1.04,-.1);cab.castShadow=true;g.add(cab);g.add(M(new THREE.BoxGeometry(2.24,.3,1.84),MT.tint,0,1.15,-.1));g.add(M(new THREE.BoxGeometry(2.24,.3,.06),MT.tint,0,1.15,-1.02));
  [[-1.15,.95],[1.15,.95],[-1.15,2.0],[1.15,2.0]].forEach(([x,z])=>g.add(M(new THREE.CylinderGeometry(.035,.035,1.1,8),MT.chrome,x,1.25,z)));const ht=M(new THREE.BoxGeometry(2.6,.08,2.0),MT.gel,0,1.82,.9);ht.castShadow=true;g.add(ht);
  const lth=MS('#ffffff',.45,0,{map:tuftTex('#e9e1cf')});const s=seat(1.8,lth,.6);s.position.set(0,.7,1.75);g.add(s);
  if(!noCrew){crew=captain({shirt:'#ff6f61',glasses:true},'standDrive',-.5,1.62,1.1);g.add(crew.root)}const w=wheel();w.position.set(-.5,1.36,.78);g.add(w);
  [-1.05,1.05].forEach(x=>{const ob=addProps(outboard('#f4f6fa','MARLIN 250'));ob.position.set(x,.48,3.05);g.add(ob);[-1,1].forEach(sd=>{const f=fender();f.position.set(x+sd*.47,.25,-.6+sd*.3);f.rotation.z=sd*.08;})});
  [-1,1].forEach(sd=>{const f=fender();f.position.set(sd*1.5,.3,.2);g.add(f)});navLights(g,1.4,.75,-1.5);hw=1.45;
 }else if(t===4){
  const h=hull({L:7.6,B:2.5,D:.72,sh:.78,rise:.3,cock:[.06,.3],cd:.38,mBot:MS('#1b2a3a',.35),mStr:MS('#c9a227',.25,.6),mTop:gloss,mDeck:MT.teak,mFloor:MT.teak,mIn:MT.gel,mCoam:MT.gel,mTr:gloss,mRub:MT.chrome,deckRep:.5});g.add(h);H=h.userData.H;L=7.6;
  const prof=(pts,depth,y,mat)=>{const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));const eg=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3});eg.translate(0,0,-depth/2);eg.rotateY(-Math.PI/2);const m=new THREE.Mesh(eg,mat);m.position.y=y;m.castShadow=true;return m};
  g.add(prof([[-2.2,0],[1.4,0],[1.4,.72],[-.5,.72],[-2.2,.12]],1.9,.82,MT.gel));g.add(prof([[-1.75,.3],[1.3,.3],[1.3,.6],[-.75,.6],[-1.85,.34]],1.96,.82,MT.tint));
  g.add(prof([[-.4,0],[1.2,0],[1.2,.08],[-.4,.08]],1.6,1.58,MT.gel));g.add(wind(1.4,.26,.6,MT.tint,MT.black)).position.set(0,1.64,-.45);
  g.add(M(new THREE.TorusGeometry(.95,.06,8,28,Math.PI),MT.gel,0,1.62,.95));g.add(M(new THREE.CylinderGeometry(.16,.16,.12,16),MT.gel,0,2.62,.95));g.add(M(new THREE.CylinderGeometry(.012,.012,.9,6),MT.chrome,.4,2.95,.95));
  if(!noCrew){crew=captain({shirt:'#0c2240',glasses:true,cap:'#f4f4f2'},'sit',-.35,1.78,.12);g.add(crew.root)}const lth=MS('#ffffff',.42,0,{map:tuftTex('#efe4cc')});[-.35,.35].forEach(x=>{const s=seat(.5,lth);s.position.set(x,1.66,.15);g.add(s)});const w=wheel();w.position.set(-.35,1.98,-.12);g.add(w);
  g.add(M(new THREE.BoxGeometry(2.2,.08,.6),MT.teak,0,.14,4.08));const rp=[];for(let i=14;i<=44;i+=2)rp.push(V3(-H[i].hw*.9,H[i].g+.34,H[i].z));for(let i=44;i>=14;i-=2)rp.push(V3(H[i].hw*.9,H[i].g+.34,H[i].z));g.add(railTube(rp,.02,MT.chrome));
  for(let i=16;i<=42;i+=4)[-1,1].forEach(s=>g.add(M(new THREE.CylinderGeometry(.012,.012,.34,6),MT.chrome,s*H[i].hw*.9,H[i].g+.17,H[i].z)));
  const s1=seat(1.7,lth,.6);s1.position.set(0,.42,2.6);g.add(s1);[-1,1].forEach(sd=>[.4,-1.2].forEach(z=>{const f=fender();f.position.set(sd*(hAt(H,z).hw+.12),.45,z);g.add(f)}));
  decal(g,textTex('RIVIERA','#c9a227',null,'700 90px Georgia',512,128),1.4,.34,0,.48,3.805,0);navLights(g,1.2,1.0,-1.9);hw=1.25;
 }else{
  const led=MS('#19d3e6',.3,0,{emissive:C('#19d3e6'),emissiveIntensity:2});
  const h=hull({L:6,B:1.75,D:.45,sh:.5,rise:.2,cock:[.2,.55],cd:.28,mBot:MS('#1d2128',.25),mStr:led,mTop:gloss,mDeck:MS('#e9edf2',.2),mFloor:MT.skid,mIn:MS('#22262e',.6),mCoam:MT.black,mTr:gloss,mRub:MT.black});g.add(h);H=h.userData.H;L=6;
  const can=M(new THREE.SphereGeometry(1,32,18),MT.tint,0,.62,.2);can.scale.set(.72,.34,1.5);g.add(can);
  const st=MS('#2a2f38',.25,.8);g.add(M(new THREE.BoxGeometry(.08,.9,.35),st,0,-.55,-1.8));g.add(M(new THREE.BoxGeometry(1.5,.04,.32),st,0,-.98,-1.8));[-.6,.6].forEach(x=>g.add(M(new THREE.BoxGeometry(.08,.9,.35),st,x,-.55,2.1)));g.add(M(new THREE.BoxGeometry(1.9,.04,.32),st,0,-.98,2.1));
  const pod=new THREE.Group();pod.position.set(0,-.98,2.3);pod.add(M(new THREE.CylinderGeometry(.08,.05,.4,12).rotateX(Math.PI/2),st));const pr=new THREE.Group();pr.position.z=.24;for(let i=0;i<3;i++){const b=M(new THREE.BoxGeometry(.2,.01,.06),MT.steel);b.position.set(Math.cos(i*TAU/3)*.1,Math.sin(i*TAU/3)*.1,0);b.rotation.set(.5,0,i*TAU/3);pr.add(b)}pod.add(pr);pod.userData.prop=pr;g.add(addProps(pod));
  if(!noCrew){crew=captain({shirt:'#121418',glasses:true},'sit',-.3,.32,.55);g.add(crew.root)}navLights(g,.8,.55,-1.4);hw=.9;g.userData.foil=true;
 }
 /* ---- livery & personality: every boat gets its own look ---- */
 const LV=[{a:'#f3d27a',b:'#1a1c22',port:'PORTOFINO',font:'italic 900 92px Georgia'},{a:'#ff6a1a',b:'#f4f4f2',port:'BIARRITZ',font:'900 84px Arial'},{a:'#ffffff',b:'#111317',port:'MONACO',font:'italic 900 96px Arial'},{a:'#c9a227',b:'#0d2244',port:'ST-TROPEZ',font:'italic 900 86px Georgia'},{a:'#c9a227',b:'#0c2240',port:'CANNES',font:'700 88px Georgia'},{a:'#19d3e6',b:'#0b0d12',port:'NICE',font:'900 86px Arial'}][t];
 const acc=MP(LV.a,.25,LV.a==='#ffffff'?0:.35),dark=MP(LV.b,.25,.1);
 if(H&&t!==3){const N=H.length-1;
  const band=(y1,y2,m,k)=>{g.add(loft(H,0,Math.round(N*k),h=>[[h.hw*1.006,h.g*y1],[h.hw*1.006,h.g*y2]],m));g.add(loft(H,0,Math.round(N*k),h=>[[-h.hw*1.006,h.g*y2],[-h.hw*1.006,h.g*y1]],m))};
  if(t!==0)band(.62,.74,acc,.96);band(.5,.56,t===0?acc:dark,.9);
  g.add(loft(H,0,N,h=>[[h.hw*.972,.15],[h.hw*.975,.21]],dark));g.add(loft(H,0,N,h=>[[-h.hw*.975,.21],[-h.hw*.972,.15]],dark));
  const h0=H[0];
  if(t!==0){const nm=textTex(BOATS[t].n.toUpperCase(),LV.a==='#ffffff'?'#ffffff':LV.a,null,LV.font,512,128);decal(g,nm,Math.min(1.4,h0.hw*1.35),.32,0,h0.g*.62,h0.z+.013,0)}
  decal(g,textTex(LV.port,'#ffffff',null,'800 54px Arial',512,80),Math.min(.9,h0.hw*.9),.13,0,h0.g*.36,h0.z+.013,0);
  if(t===0||t===4||t===5){const sp=M(new THREE.BoxGeometry(h0.hw*1.6,.05,.34),MT.teak,0,.1,h0.z+.18);g.add(sp);
   [-1,1].forEach(s=>{const lad=new THREE.Group();lad.position.set(s*h0.hw*.55,.1,h0.z+.33);for(let k=0;k<2;k++)lad.add(M(new THREE.CylinderGeometry(.01,.01,.16,6).rotateZ(Math.PI/2),MT.chrome,0,-.06-k*.1,0));[-1,1].forEach(q=>lad.add(M(new THREE.CylinderGeometry(.01,.01,.26,6),MT.chrome,q*.08,-.1,0)));if(s>0)g.add(lad)});
   const pts=[];for(let i=0;i<=8;i++){const a=i/8;pts.push(V3(lerp(-h0.hw*.85,h0.hw*.85,a),h0.g+.32,h0.z-.05+Math.sin(a*Math.PI)*.06))}g.add(railTube(pts,.018,MT.chrome));[-.85,0,.85].forEach(f=>g.add(M(new THREE.CylinderGeometry(.012,.012,.32,6),MT.chrome,f*h0.hw,h0.g+.16,h0.z-.05)))}
  g.add(M(new THREE.SphereGeometry(.045,8,6),MT.warmL,0,h0.g+.08,h0.z+.02))}
 if(t===2){const sp=textTex('MARLIN · RACING','#111317','#ffc400','900 50px Arial',512,72);[-1,1].forEach(s=>{const hh=hAt(H,-1.4);decal(g,sp,1.2,.17,s*(hh.hw+.012),.42,-1.4,s*Math.PI/2)})}
 if(t===5){const glow=new THREE.PointLight(0x19d3e6,0,6,2);glow.position.set(0,-.2,0);g.add(glow);g.userData.under=glow}
 if(crew){const sc=new THREE.Mesh(new THREE.PlaneGeometry(.09,.5,1,6).translate(0,-.25,0),MS(LV.a==='#ffffff'?'#d0101e':LV.a,.8,0,{side:THREE.DoubleSide}));sc.position.set(.04,.55,.06);sc.rotation.x=1.25;crew.J.neck.add(sc);crew.root.userData.scarf=sc;crew.J.head.scale.setScalar(1.1)}
 g.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true}});g.userData.L=L;g.userData.hw=hw;g.userData.crew=crew;g.userData.props=props;try{bake(g)}catch(e){console.warn('bake boat',e)}BCACHE[key]=g;return g};


/* ---------- particles & wake ---------- */
const PT=makeParticles(scene,2200);
const CW=C('#ffffff'),CGLOW=C('#7ff6ff'),CGOLD=C('#ffd23f'),CBUB=C('#d8f4ff');
const foamCol=()=>cur.bio>.5?CGLOW:CW;
const splash=(x,y,z,n,pow)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rnd(.4,1)*pow;PT.emit(x,y,z,Math.cos(a)*s,rnd(2,5)*pow*.5,Math.sin(a)*s,rnd(.5,.9),rnd(.2,.35),rnd(.45,.75),foamCol(),1,.9)}for(let i=0;i<n*.6;i++){const a=Math.random()*TAU,s=rnd(.5,1.4)*pow*.6;PT.emit(x+Math.cos(a)*.6,.05,z+Math.sin(a)*.6,Math.cos(a)*s,0,Math.sin(a)*s,rnd(1,1.6),rnd(.6,1),rnd(2,3),foamCol(),0,.6)}};
const WMAX=96,WK=[];
const wGeo=new THREE.BufferGeometry(),wPos=new Float32Array(3*WMAX*2*3),wUv=new Float32Array(3*WMAX*2*2),wA=new Float32Array(3*WMAX*2);const widx=[];for(let s=0;s<3;s++)for(let i=0;i<WMAX-1;i++){const a=(s*WMAX+i)*2;widx.push(a,a+2,a+1,a+1,a+2,a+3)}
wGeo.setIndex(widx);wGeo.setAttribute('position',new THREE.BufferAttribute(wPos,3).setUsage(THREE.DynamicDrawUsage));wGeo.setAttribute('uv',new THREE.BufferAttribute(wUv,2).setUsage(THREE.DynamicDrawUsage));wGeo.setAttribute('aA',new THREE.BufferAttribute(wA,1).setUsage(THREE.DynamicDrawUsage));
const wMat=new THREE.ShaderMaterial({uniforms:{uTex:{value:foamTex},uCol:{value:new THREE.Color(1,1,1)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:`attribute float aA;varying vec2 vUv;varying float vA;void main(){vUv=uv;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D uTex;uniform vec3 uCol;varying vec2 vUv;varying float vA;void main(){float e=smoothstep(0.,.3,vUv.x)*smoothstep(1.,.7,vUv.x);float f=texture2D(uTex,vec2(vUv.x*.5,vUv.y)).a;float f2=texture2D(uTex,vec2(vUv.x*.9+.3,vUv.y*1.7)).a;float a=clamp((f*.8+f2*.6)*e*vA*1.3,0.,1.);gl_FragColor=vec4(uCol,a);
${OUT}}`});
const wakeMesh=new THREE.Mesh(wGeo,wMat);wakeMesh.frustumCulled=false;wakeMesh.renderOrder=3;scene.add(wakeMesh);
let wakeLast=0;
const updWake=(dt,ws,on,hw,sz)=>{for(const p of WK){p.z+=ws*dt;p.age+=dt}while(WK.length&&(WK[WK.length-1].age>3.4||WK.length>WMAX))WK.pop();
 if(on&&(D-wakeLast>.7||!WK.length)){wakeLast=D;WK.unshift({x:pl.x,z:sz,age:0,v:D*.08,k:clamp(curSpeed/20,.2,1)})}
 const n=WK.length;for(let s=0;s<3;s++)for(let i=0;i<WMAX;i++){const p=WK[Math.min(i,Math.max(0,n-1))]||{x:pl.x,z:sz,age:3.4,v:0,k:0},alive=i<n?1:0;
  const sp=hw+p.age*2.5,wd=.35+p.age*.6;let x0,x1;if(s===0){x0=p.x-sp-wd/2;x1=p.x-sp+wd/2}else if(s===1){x0=p.x+sp-wd/2;x1=p.x+sp+wd/2}else{const hf=hw*.75+p.age*.55;x0=p.x-hf;x1=p.x+hf}
  const b=(s*WMAX+i)*2,y0=waveH(x0,p.z)*.8+.05,y1=waveH(x1,p.z)*.8+.05;wPos.set([x0,y0,p.z,x1,y1,p.z],b*3);wUv.set([0,p.v,1,p.v],b*2);const a=alive*Math.pow(Math.max(0,1-p.age/3.4),1.4)*(s===2?.7:.95)*p.k;wA[b]=a;wA[b+1]=a}
 wGeo.attributes.position.needsUpdate=true;wGeo.attributes.uv.needsUpdate=true;wGeo.attributes.aA.needsUpdate=true;wMat.uniforms.uCol.value.copy(foamCol())};


/* ---------- world builders ---------- */
const rockT=rockTex('#8a8076','#4e463e','#b8ad9e',false),rockN=bumpFrom(rockT);rockT.repeat.set(2,2);rockN.repeat.set(2,2);
const jitter=(g,amt,seed=0)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+amt*(Math.sin(x*4.1+y*2.3+seed)*Math.cos(z*3.7-x*1.3)+.5*Math.sin(y*7.3+z*5.1+seed)+.25*Math.sin(x*11.+z*9.+seed));p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g};
const rockGeo=[0,1,2].map(i=>jitter(new THREE.IcosahedronGeometry(1,3),.2+i*.04,i*3));
const rockMat=MS('#ffffff',.9,0,{map:rockT,normalMap:rockN,normalScale:new THREE.Vector2(1.2,1.2)});
const foamRingMat=new THREE.MeshBasicMaterial({map:foamTex,transparent:true,opacity:.75,depthWrite:false});
const foamRing=(r)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r*.85,r*1.6,40,1),foamRingMat);m.rotation.x=-Math.PI/2;m.position.y=.06;m.renderOrder=3;return m};
const palm=h=>{const g=new THREE.Group(),lean=rnd(.4,1.1);const curve=new THREE.QuadraticBezierCurve3(V3(0,0,0),V3(lean*.4,h*.55,0),V3(lean,h,0));
 const bark=ctex(64,256,(c,w,hh)=>{c.fillStyle='#8b6a43';c.fillRect(0,0,w,hh);for(let y=0;y<hh;y+=10){c.fillStyle='rgba(50,30,15,.35)';c.fillRect(0,y,w,3)}},{rep:1});
 const tr=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.14,8),MS('#ffffff',.9,0,{map:bark}));tr.castShadow=true;g.add(tr);
 const lg=geo('leaf2',()=>{const p=new THREE.PlaneGeometry(.7,2.8,6,10),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),t=(y+1.4)/2.8,w=Math.sin(Math.PI*Math.min(1,t*1.15))*(1-t*.3);a.setXYZ(i,t*2.6,.6*Math.sin(t*2.5)-1.6*t*t-Math.abs(x)*.25,x*w)}p.computeVertexNormals();return p});
 const lm=MS('#ffffff',.6,0,{side:THREE.DoubleSide,map:geo('leafT',()=>ctex(64,256,(c,w,hh)=>{c.fillStyle='#3f8f3a';c.fillRect(0,0,w,hh);c.strokeStyle='#2c6a2a';c.lineWidth=1;for(let y=0;y<hh;y+=5){c.beginPath();c.moveTo(w/2,y);c.lineTo(0,y-6);c.moveTo(w/2,y);c.lineTo(w,y-6);c.stroke()}c.fillStyle='#d8d0a0';c.fillRect(w/2-1,0,2,hh)})),alphaTest:.2});
 for(let k=0;k<11;k++){const l=new THREE.Mesh(lg,lm);l.position.set(lean,h,0);l.rotation.set(rnd(-.15,.15),k*TAU/11+rnd(-.2,.2),rnd(-.1,.2));l.castShadow=true;g.add(l)}
 for(let k=0;k<4;k++)g.add(M(new THREE.SphereGeometry(.12,8,6),MS('#5a3a1a',.7),lean+Math.cos(k*1.6)*.16,h-.15,Math.sin(k*1.6)*.16));return g};
const B={};
B.rock=()=>{const g=new THREE.Group(),m=new THREE.Mesh(pick(rockGeo),rockMat);m.scale.set(1.2,1.8,1.15);m.position.y=.7;m.castShadow=true;g.add(m);
 const wet=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.45,.5,24,1,true),MS('#2e3a2a',.6,0,{transparent:true,opacity:.7}));wet.position.y=.05;g.add(wet);g.add(foamRing(1.25));
 const bc=M(new THREE.SphereGeometry(.09,8,6),MT.redL,0,2.6,0);g.add(bc);g.userData.bc=bc;const gl=gull();gl.position.set(.25,2.42,.1);gl.rotation.y=1.2;g.add(gl);g.userData.gull=gl;return g};
B.yacht=()=>{const r=new THREE.Group();r.add(buildBoat(4,0,true).clone());r.add(foamRing(1.6));return r};
B.oncoming=()=>{const r=new THREE.Group(),b=buildBoat(2,Math.floor(Math.random()*6)).clone();b.rotation.y=Math.PI;r.add(b);return r};
const sailTex=ctex(256,256,(c,w,h)=>{c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=2;for(let y=30;y<h;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(w,y-10);c.stroke()}c.fillStyle='#1f3a6a';c.font='900 40px Arial';c.textAlign='center';c.fillText('FRA 64',w*.45,h*.42)});
B.sail=()=>{const g=new THREE.Group(),h=hull({L:4.4,B:1.6,D:.5,sh:.45,rise:.12,mBot:MS('#1b2a3a',.4),mStr:MS('#c9a227',.3),mTop:MT.gel,mDeck:MT.teak,mRub:MT.black});g.add(h);
 g.add(M(new THREE.CylinderGeometry(.05,.06,5.6,8),MS('#d9dde3',.3,.7),0,3.25,-.3));g.add(M(new THREE.CylinderGeometry(.04,.04,1.9,8).rotateX(Math.PI/2),MS('#d9dde3',.3,.7),0,1.15,.6));
 const sm=MS('#ffffff',.8,0,{side:THREE.DoubleSide,map:sailTex});const sail=(a,b,c,bulge)=>{const N=8,P=[],UV=[],I=[];for(let i=0;i<=N;i++)for(let j=0;j<=N-i;j++){const u=i/N,v=j/N,w=1-u-v,x=a[0]*w+b[0]*u+c[0]*v+bulge*Math.sin(Math.PI*u)*Math.sin(Math.PI*(v+u*.5))*.6,y=a[1]*w+b[1]*u+c[1]*v,z=a[2]*w+b[2]*u+c[2]*v;P.push(x,y,z);UV.push(v+u*.3,u)}
  let k=0;const id=[];for(let i=0;i<=N;i++){id[i]=[];for(let j=0;j<=N-i;j++)id[i][j]=k++}for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){I.push(id[i][j],id[i+1][j],id[i][j+1]);if(j<N-i-1)I.push(id[i+1][j],id[i+1][j+1],id[i][j+1])}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));ge.setIndex(I);ge.computeVertexNormals();const m=new THREE.Mesh(ge,sm);m.castShadow=true;return m};
 g.add(sail([0,1.2,-.25],[0,5.95,-.28],[0,1.2,1.55],.35));g.add(sail([0,.8,-.4],[0,5.3,-.36],[0,.75,-2.05],.28));g.userData.sm=sm;return g};
const contTex=ctex(512,256,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=12){c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x,0,5,h);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x+6,0,2,h)}for(let i=0;i<30;i++){c.fillStyle='rgba(120,60,20,.15)';c.fillRect(Math.random()*w,Math.random()*h*.6,rnd(2,6),rnd(20,90))}c.fillStyle='rgba(255,255,255,.9)';c.font='900 64px Arial';c.textAlign='center';c.fillText('OCEANIX',w/2,h*.55)});
const contN=bumpFrom(ctex(128,128,(c,w,h)=>{for(let x=0;x<w;x+=8){c.fillStyle='#fff';c.fillRect(x,0,4,h);c.fillStyle='#777';c.fillRect(x+4,0,4,h)}},{rep:1}));contN.repeat.set(8,4);
B.container=()=>{const g=new THREE.Group(),m=MS('#c0392b',.55,.25,{map:contTex,normalMap:contN});const b=M(new THREE.BoxGeometry(2.4,2.5,6),m,0,.55,0);b.castShadow=true;g.add(b);g.add(M(new THREE.BoxGeometry(2.44,.1,6.04),MS('#2a2a2a',.6),0,1.82,0));g.add(foamRing(1.9));g.userData.m=m;return g};
const buoyBody=(top)=>{const g=new THREE.Group(),y=MS('#ffcc1a',.35,.05);g.add(M(new THREE.CylinderGeometry(.34,.42,.7,16),y,0,.3,0));g.add(M(new THREE.TorusGeometry(.42,.06,8,20).rotateX(Math.PI/2),MT.black,0,.02,0));
 for(let i=0;i<3;i++){const a=i/3*TAU;g.add(M(new THREE.CylinderGeometry(.02,.02,.7,6),y,Math.cos(a)*.18,1,Math.sin(a)*.18))}g.add(M(new THREE.CylinderGeometry(.22,.22,.04,12),y,0,1.35,0));g.add(M(new THREE.SphereGeometry(.07,8,6),MT.warmL,0,1.42,0));
 if(top)g.add(M(new THREE.ConeGeometry(.16,.3,12),MT.black,0,1.55,0));g.traverse(c=>{if(c.isMesh)c.castShadow=true});return g};
B.buoys=()=>{const g=new THREE.Group();g.add(M(new THREE.CylinderGeometry(.025,.025,3.1,6),MT.rope,0,.14,0)).rotation.z=Math.PI/2;
 for(let i=0;i<7;i++){const f=M(new THREE.SphereGeometry(.2,16,10),i%2?MT.white:MS('#e0302a',.35),-1.35+i*.45,.12,0);f.scale.set(1,.85,1);g.add(f)}[-1.75,1.75].forEach(x=>{const b=buoyBody(x>0);b.position.x=x;b.scale.setScalar(.8);g.add(b)});return g};
const barkTex=ctex(256,128,(c,w,h)=>{c.fillStyle='#4a3424';c.fillRect(0,0,w,h);for(let i=0;i<120;i++){c.strokeStyle=`rgba(${rnd(20,90)},${rnd(15,60)},10,.6)`;c.lineWidth=rnd(1,3);c.beginPath();const y=Math.random()*h;c.moveTo(0,y);c.bezierCurveTo(w*.3,y+rnd(-6,6),w*.6,y+rnd(-6,6),w,y+rnd(-4,4));c.stroke()}},{rep:1});
const ringTex=ctex(128,128,(c,w,h)=>{c.fillStyle='#c49a6a';c.fillRect(0,0,w,h);for(let r=4;r<64;r+=4){c.strokeStyle=`rgba(120,80,40,${rnd(.2,.5)})`;c.lineWidth=1.5;c.beginPath();c.arc(64,64,r,0,TAU);c.stroke()}});
B.log=()=>{const g=new THREE.Group(),m=M(new THREE.CylinderGeometry(.34,.38,3,18),[MS('#ffffff',.95,0,{map:barkTex}),MS('#ffffff',.85,0,{map:ringTex}),MS('#ffffff',.85,0,{map:ringTex})],0,.08,0);m.rotation.z=Math.PI/2;m.castShadow=true;g.add(m);
 const st=M(new THREE.CylinderGeometry(.08,.11,.7,8),MS('#ffffff',.95,0,{map:barkTex}),.6,.38,0);st.rotation.z=-.6;g.add(st);g.add(foamRing(1.2).translateZ(0));return g};
B.ramp=()=>{const g=new THREE.Group(),sh=new THREE.Shape();sh.moveTo(2.3,-.05);sh.lineTo(-2.3,-.05);sh.lineTo(-2.3,1.25);sh.closePath();const eg=new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});eg.translate(0,0,-1.3);eg.rotateY(-Math.PI/2);
 const ch=ctex(256,256,(c,w,h)=>{c.fillStyle='#ffcc1a';c.fillRect(0,0,w,h);c.fillStyle='#1b1b1b';for(let i=-2;i<6;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+32,0);c.lineTo(i*64+32+h/2,h/2);c.lineTo(i*64+32,h);c.lineTo(i*64,h);c.lineTo(i*64+h/2,h/2);c.fill()}},{rep:1});
 const m=new THREE.Mesh(eg,[MS('#ffffff',.7,0,{map:teakTex}),MS('#ffffff',.45,0,{map:ch})]);m.castShadow=true;g.add(m);[-1.45,1.45].forEach(x=>g.add(M(new THREE.CylinderGeometry(.24,.24,4.6,14),MS('#ff7a1a',.45),x,.05,0)).rotation.x=Math.PI/2);return g};
B.coin=()=>{const g=new THREE.Group(),m=geo('coinM',()=>MS('#ffcf33',.18,1,{emissive:C('#5a3800'),emissiveIntensity:.3,envMapIntensity:1.6}));g.add(M(geo('coinD',()=>new THREE.CylinderGeometry(.42,.42,.08,32).rotateX(Math.PI/2)),m));g.add(M(geo('coinR',()=>new THREE.TorusGeometry(.42,.05,8,32)),m));g.add(M(geo('coinS',()=>new THREE.BoxGeometry(.16,.4,.1)),m));return g};
const POW={mag:{n:'Aimant',d:'Attire toutes les pièces',base:7,per:2.5,col:'#ff4d5a'},shield:{n:'Bouclier',d:'Encaisse un choc',base:10,per:4,col:'#3fa9ff'},turbo:{n:'Turbo',d:'Fonce et pulvérise tout',base:4,per:1.2,col:'#ff9a1f'},fly:{n:'Super saut',d:'Des sauts géants par-dessus tout',base:6,per:1.5,col:'#2fe6c8'},x2:{n:'Score x2',d:'Double les points gagnés',base:8,per:3,col:'#ffd23f'}};
const PK=Object.keys(POW);
const drawIcon=(c,k,s)=>{c.save();c.scale(s/64,s/64);c.lineCap='round';c.lineJoin='round';const col=POW[k].col;const gr=c.createRadialGradient(32,28,4,32,32,30);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,col);gr.addColorStop(1,'#0a2a5a');c.fillStyle=gr;c.beginPath();c.arc(32,32,29,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.strokeStyle='#fff';
 if(k==='mag'){c.lineWidth=9;c.beginPath();c.arc(32,30,11,Math.PI,0);c.stroke();c.beginPath();c.moveTo(21,30);c.lineTo(21,44);c.moveTo(43,30);c.lineTo(43,44);c.stroke()}else if(k==='shield'){c.beginPath();c.moveTo(32,14);c.lineTo(47,20);c.quadraticCurveTo(47,40,32,50);c.quadraticCurveTo(17,40,17,20);c.closePath();c.fill()}
 else if(k==='turbo'){c.beginPath();c.moveTo(36,12);c.lineTo(20,36);c.lineTo(31,36);c.lineTo(27,52);c.lineTo(45,26);c.lineTo(33,26);c.closePath();c.fill()}else if(k==='fly'){c.beginPath();c.moveTo(14,36);c.quadraticCurveTo(22,18,50,16);c.quadraticCurveTo(40,22,44,26);c.quadraticCurveTo(34,26,38,32);c.quadraticCurveTo(28,32,32,38);c.quadraticCurveTo(22,40,14,36);c.fill()}
 else{c.font='900 24px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('x2',32,33)}c.restore()};
const ICON={};PK.forEach(k=>{ICON[k]=ctex(128,128,c=>drawIcon(c,k,128))});
B.pow=()=>{const g=new THREE.Group();g.add(M(new THREE.SphereGeometry(.75,32,20),MS('#ffffff',.02,.2,{transparent:true,opacity:.2,envMapIntensity:2.5})));const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ICON.mag,transparent:true}));sp.scale.set(1.05,1.05,1);g.add(sp);g.userData.sp=sp;
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:radialTex,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.8}));gl.scale.set(2.8,2.8,1);g.add(gl);g.userData.gl=gl;return g};
B.lbuoy=()=>{const g=new THREE.Group(),y=MS('#ffcc1a',.35);g.add(M(new THREE.SphereGeometry(.24,14,10),y,0,.06,0));g.add(M(new THREE.CylinderGeometry(.03,.03,.4,6),MT.black,0,.38,0));g.add(M(new THREE.ConeGeometry(.08,.14,8),y,0,.6,0));g.add(M(new THREE.SphereGeometry(.045,6,5),MT.warmL,0,.7,0));return g};
const sandT=ctex(256,256,(c,w,h)=>{c.fillStyle='#efdcac';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){c.fillStyle=Math.random()<.5?'rgba(180,150,100,.25)':'rgba(255,250,235,.35)';c.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}},{rep:1});sandT.repeat.set(4,4);
B.island=()=>{const g=new THREE.Group(),r=rnd(4.5,7.5);const sd=M(new THREE.SphereGeometry(1,32,14,0,TAU,0,Math.PI/2),MS('#ffffff',.95,0,{map:sandT}));sd.scale.set(r,rnd(.9,1.3),r*.75);sd.position.y=-.3;sd.receiveShadow=true;g.add(sd);
 const wet=M(new THREE.CylinderGeometry(r*1.02,r*1.06,.3,40,1,true),MS('#b8a070',.5,0,{transparent:true,opacity:.8}));wet.scale.z=.75;wet.position.y=.02;g.add(wet);const fr=foamRing(r*.95);fr.scale.set(1,.75,1);g.add(fr);
 const gr=M(new THREE.SphereGeometry(1,24,12,0,TAU,0,Math.PI/2),MS('#4f9a3c',.9,0,{flatShading:true}));gr.scale.set(r*.6,rnd(1.1,1.6),r*.45);gr.position.y=.15;g.add(gr);
 const shl=under(M(new THREE.CircleGeometry(r*1.8,40),MS('#ecdcae',.95)));shl.rotation.x=-Math.PI/2;shl.position.y=-2.2;g.add(shl);
 const n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const p=palm(rnd(3.4,5.2));p.position.set(rnd(-r*.5,r*.5),.6,rnd(-r*.3,r*.3));p.rotation.y=Math.random()*TAU;g.add(p)}
 for(let i=0;i<3;i++){const rk=new THREE.Mesh(pick(rockGeo),rockMat);rk.scale.setScalar(rnd(.4,.9));rk.position.set(rnd(-r,r)*.9,.1,rnd(-r,r)*.6);g.add(rk)}return g};
const thatch=ctex(256,128,(c,w,h)=>{c.fillStyle='#b08a50';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.strokeStyle=`rgba(${rnd(80,140)},${rnd(60,100)},30,.5)`;c.lineWidth=1;const x=Math.random()*w,y=Math.random()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(-3,3),y+rnd(8,18));c.stroke()}},{rep:1});
B.bung=()=>{const g=new THREE.Group(),stilt=MS('#6a4a2a',.9),th=MS('#ffffff',.95,0,{map:thatch}),wall=MS('#ffffff',.8,0,{map:teakTex});for(let i=0;i<3;i++){const z=i*6;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>g.add(M(new THREE.CylinderGeometry(.08,.08,3,6),stilt,a,-.6,z+b)));
 g.add(M(new THREE.BoxGeometry(2.6,.12,2.6),MT.teak,0,.95,z));g.add(M(new THREE.BoxGeometry(1.8,1,1.6),wall,0,1.5,z));const rf=M(new THREE.ConeGeometry(1.75,1.25,4),th,0,2.62,z);rf.rotation.y=Math.PI/4;g.add(rf);g.add(M(new THREE.BoxGeometry(.5,.55,.04),MT.warmL,0,1.5,z-.82));g.add(M(new THREE.BoxGeometry(.6,.08,2.6),MT.teak,1.6,.9,z+3))}g.traverse(c=>{if(c.isMesh)c.castShadow=true});return g};
const tileTex=ctex(128,128,(c,w,h)=>{c.fillStyle='#c4552f';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=12){c.fillStyle='rgba(80,20,10,.35)';c.fillRect(0,y,w,2);for(let x=(y/12)%2*8;x<w;x+=16){c.fillStyle='rgba(255,180,140,.15)';c.fillRect(x,y+2,8,10)}}},{rep:1});
const cliffT=rockTex('#a8977e','#6e6050','#d0c2a8',true),cliffN=bumpFrom(cliffT);cliffT.repeat.set(2,3);cliffN.repeat.set(2,3);
B.cliff=()=>{const g=new THREE.Group(),rm=MS('#ffffff',.95,0,{map:cliffT,normalMap:cliffN});for(let i=0;i<5;i++){const m=new THREE.Mesh(pick(rockGeo),rm);const s=rnd(3,6);m.scale.set(s,rnd(4,8),s);m.position.set(rnd(-3,3),rnd(-1,1.5),i*4-8);g.add(m)}
 for(let i=0;i<4;i++){const v=new THREE.Group(),y=rnd(4,7);v.add(M(new THREE.BoxGeometry(2.6,1.6,2.2),MS('#f6f1e8',.85),0,.8,0));const rf=M(new THREE.ConeGeometry(1.95,.9,4),MS('#ffffff',.8,0,{map:tileTex}),0,2.05,0);rf.rotation.y=Math.PI/4;v.add(rf);
  for(let k=0;k<3;k++){v.add(M(new THREE.BoxGeometry(.38,.55,.05),MT.warmL,-.8+k*.8,.9,-1.12));v.add(M(new THREE.BoxGeometry(.5,.62,.04),MS('#3a6a9a',.6),-.8+k*.8,.9,-1.1))}v.position.set(rnd(-2,2),y,i*4-6);v.rotation.y=rnd(-.3,.3);g.add(v)}
 for(let i=0;i<6;i++){const c=M(new THREE.ConeGeometry(.45,3.2,8),MS('#2b4a2a',.9),rnd(-3,3),rnd(5,7.5),rnd(-8,8));g.add(c)}g.traverse(c=>{if(c.isMesh)c.castShadow=true});return g};
B.lighthouse=()=>{const g=new THREE.Group();const base=new THREE.Mesh(pick(rockGeo),rockMat);base.scale.set(4,3,4);g.add(base);
 for(let i=0;i<5;i++)g.add(M(new THREE.CylinderGeometry(1.1-i*.12,1.2-i*.12,1.6,24),i%2?MS('#d8312b',.45):MS('#f6f7f9',.45),0,3+i*1.6,0));g.add(M(new THREE.CylinderGeometry(.95,.95,.25,24),MT.black,0,11,0));g.add(M(new THREE.CylinderGeometry(.55,.55,1,16),MT.warmL,0,11.6,0));g.add(M(new THREE.ConeGeometry(.75,.8,16),MS('#d8312b',.45),0,12.5,0));
 const beam=M(new THREE.CylinderGeometry(.3,3.5,40,16,1,true).translate(0,20,0).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0,11.6,0);g.add(beam);g.userData.beam=beam;return g};
B.farsail=()=>{const g=B.sail();g.scale.setScalar(.8);return g};
B.balloon=()=>{const g=new THREE.Group(),pts=[];for(let i=0;i<=16;i++){const t=i/16,a=t*Math.PI;pts.push(new THREE.Vector2(Math.sin(a)*2.4*(t<.85?1:.6)+.15,-Math.cos(a)*2.8))}
 const tx=ctex(512,128,(c,w,h)=>{const cs=['#ff5a5f','#ffd23f','#19d3e6','#ffffff','#7b3fe4','#ff9a1f'];for(let i=0;i<16;i++){c.fillStyle=cs[i%6];c.fillRect(i*w/16,0,w/16,h)}c.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<16;i++)c.fillRect(i*w/16,0,2,h)});
 g.add(new THREE.Mesh(new THREE.LatheGeometry(pts,32),MS('#ffffff',.7,0,{map:tx,side:THREE.DoubleSide})));g.add(M(new THREE.BoxGeometry(.6,.5,.6),MS('#8a5a2a',.9),0,-3.9,0));
 const lm=new THREE.LineBasicMaterial({color:0x553322});for(let i=0;i<4;i++){const a=i/4*TAU+.78;g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(Math.cos(a)*.3,-3.65,Math.sin(a)*.3),V3(Math.cos(a)*.7,-2.7,Math.sin(a)*.7)]),lm))}g.userData.sway=Math.random()*6;return g};
B.plane=()=>{const g=new THREE.Group(),w=MT.white,r=MS('#d8312b',.4);const f=M(body([[0,-2],[.25,-1.8],[.36,-1],[.36,.6],[.2,1.6],[.08,2.1]],16),w);f.rotation.y=Math.PI/2;g.add(f);g.add(M(new THREE.BoxGeometry(.9,.08,5.4),w,.2,.35,0));g.add(M(new THREE.BoxGeometry(.5,.8,.06),r,-1.9,.45,0));g.add(M(new THREE.BoxGeometry(.5,.06,1.6),w,-1.9,.1,0));
 [-1,1].forEach(s=>{const fl=M(body([[0,-1.3],[.14,-1.1],[.16,.4],[.06,1.3]],12),w,0,-.95,s*1);fl.rotation.y=Math.PI/2;g.add(fl)});const pr=M(new THREE.BoxGeometry(.04,1.4,.12),MT.black,2.1,0,0);g.add(pr);g.userData.pr=pr;return g};
B.gulls=()=>{const g=new THREE.Group();for(let i=0;i<6;i++){const b=gull();b.position.set(rnd(-3,3),rnd(-1,1),i*1.6);b.scale.setScalar(rnd(1,1.25));b.userData.ph=Math.random()*6;g.add(b)}return g};
B.pelicans=()=>{const g=new THREE.Group();for(let i=0;i<4;i++){const b=gull();b.scale.setScalar(2);b.position.set(i*1.6-2.4,0,i*2);b.userData.ph=i*.4;b.traverse(c=>{if(c.isMesh&&c.material===gullMat)c.material=MS('#c9b8a0',.7)});g.add(b)}return g};
const SPECIES=[['tang','regal','clown','parrot'],['sardine','sardine','snapper','regal'],['snapper','sardine','tang','parrot'],['parrot','regal','clown','tang'],['sardine','snapper','sardine','regal']];
B.fish=()=>new THREE.Group();
B.manta=()=>manta();B.turtle=()=>turtle();
B.dolphins=()=>{const g=new THREE.Group();for(let i=0;i<3;i++){const d=dolphin();d.position.set(i*1.4-1.4,0,i*2.2);d.userData.ph=i*.45;d.userData.py=-1;g.add(d)}return g};
B.shark=()=>{const g=new THREE.Group(),s=shark();g.add(s);return g};
B.whale=()=>{const g=new THREE.Group();g.add(whale());return g};
B.diver=()=>{const g=new THREE.Group(),h=HUMAN({skin:'#d9a07a',suit:'#111318',shirt:'#15171c',hair:'#111'});h.setPose(POSES.swim);h.root.rotation.x=-Math.PI/2;g.add(h.root);
 const tank=M(new THREE.CylinderGeometry(.09,.09,.6,12),MS('#ffcc1a',.35,.3),0,.18,.25);tank.rotation.x=Math.PI/2;g.add(tank);[-1,1].forEach(s=>{const f=M(new THREE.BoxGeometry(.16,.015,.38),MS('#19d3e6',.4),s*.09,0,1.32);g.add(f)});g.add(M(new THREE.BoxGeometry(.18,.08,.04),MT.tint,0,.05,-.9));g.userData.h=h;return under(g)};
const wreckT=rockTex('#4a3b2c','#2a2018','#6a5a40',true);
B.wreck=()=>{const g=new THREE.Group(),wm=MS('#ffffff',.95,0,{map:wreckT}),h=hull({L:16,B:4.2,D:2.2,sh:1.6,rise:.6,mBot:wm,mStr:MS('#3a5a3a',.9),mTop:wm,mDeck:wm});h.rotation.z=.55;h.rotation.x=.12;g.add(h);
 const mast=M(new THREE.CylinderGeometry(.18,.22,9,8),wm,0,4,-2);mast.rotation.z=.9;g.add(mast);for(let i=0;i<4;i++)g.add(M(new THREE.BoxGeometry(1,1,1),MS('#6a5238',.9),rnd(-5,5),.2,rnd(-6,6))).rotation.y=Math.random()*3;for(let i=0;i<3;i++){const c=coralCluster();c.position.set(rnd(-5,5),.2,rnd(-6,6));g.add(c)}return under(g)};
B.temple=()=>{const g=new THREE.Group(),st=MS('#ffffff',.85,0,{map:rockTex('#d8d0b8','#a09880','#f0ead8',false)}),moss=MS('#6f8f6a',.9);g.add(M(new THREE.BoxGeometry(9,.6,5),moss,0,.3,0));
 for(let i=0;i<5;i++){const h=i===2?2.2:rnd(3.5,5);const col=new THREE.Mesh(new THREE.CylinderGeometry(.38,.42,h,16),st);col.position.set(-3.6+i*1.8,.6+h/2,-1.6);g.add(col);if(h>3)g.add(M(new THREE.BoxGeometry(1,.3,1),st,-3.6+i*1.8,.6+h+.15,-1.6))}
 const fc=M(new THREE.CylinderGeometry(.4,.4,4,16),st,1.5,.95,1.2);fc.rotation.z=Math.PI/2;fc.rotation.y=.4;g.add(fc);const head=new THREE.Group();head.add(M(new THREE.SphereGeometry(1.4,24,18),st));head.add(M(new THREE.BoxGeometry(.35,.8,.5),st,0,-.1,-1.35));head.position.set(-2,1.2,2.2);head.rotation.set(-.3,.6,.4);g.add(head);return under(g)};
B.coral=()=>coralCluster();
B.jelly=()=>jelly(pick(['#ff7ad9','#7ff6ff','#b48cff']));
B.star=()=>{const g=new THREE.Group();g.add(M(new THREE.PlaneGeometry(14,.12),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));return g};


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

/* ===================== SPLASH RUSH v3 — menus ===================== */
const UPC=[300,800,2000,5000,12000];let gDrag=0;
const fmt=n=>Number(n).toLocaleString('fr-FR');
let misOpen=false;
const renderHome=()=>{$('mBest').textContent=fmt(S.best);$('mCoins').textContent=fmt(S.coins);$('mKeys').textContent=S.keys;$('mMul').textContent='x'+(S.mlevel+1);const P0=PILOTS[S.pilot]||PILOTS[0];$('mWho').textContent=S.name||P0.n;$('mAv').textContent=P0.n[0];$('mAv').style.background=P0.c;const dn=S.mset.filter(m=>m.done).length;$('mCount').textContent=dn+'/3';$('mBar').style.width=(S.mset.reduce((a,m)=>a+Math.min(1,m.p/m.n),0)/3*100)+'%';$('mPanel').classList.toggle('closed',!misOpen);
 $('gDot').hidden=!(BOATS.some((b,i)=>!S.own.includes(i)&&S.coins>=b.price)||PILOTS.some((p,i)=>!S.pilots.includes(i)&&S.coins>=p.price));$('uDot').hidden=!PK.some(k=>S.up[k]<5&&S.coins>=UPC[S.up[k]]);
 $('mList').innerHTML=S.mset.map(m=>`<div class="mi${m.done?' done':''}"><i></i><span>${mText(m)}</span><b>${m.done?'✓':fmt(Math.min(m.p,m.n))+'/'+fmt(m.n)}</b></div>`).join('');
 $('chalB').hidden=!CHAL;if(CHAL)$('chalB').textContent=(CHAL.n||'Un ami')+' te défie : '+fmt(CHAL.p)+' pts sur ce parcours';
 $('homeChest').hidden=!S.chests;$('homeChest').querySelector('span').textContent=S.chests};
const ownedPaints=b=>S.pown[b]||[0];
const bars=v=>`<div class="bars">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</div>`;
const renderGarage=()=>{$('gCoins').textContent=fmt(S.coins);$('tabB').classList.toggle('on',gTab==='boats');$('tabP').classList.toggle('on',gTab==='pilots');
 if(gTab==='pilots'){const p=PILOTS[gIdx],own=S.pilots.includes(gIdx);$('gName').textContent=p.n;$('gSub').textContent=p.s;$('gDots').innerHTML=PILOTS.map((_,i)=>`<i class="${i===gIdx?'on':''}"></i>`).join('');
  $('gStats').innerHTML=`<div style="grid-column:span 2"><span>Signature</span><b style="font-size:15px;white-space:normal">${p.t}</b></div><div><span>Rareté</span>${bars(1+Math.min(4,Math.floor(gIdx*.9)))}</div>`;
  $('gPaintsWrap').hidden=true;const a=$('gAct');a.className='play sm';a.disabled=false;
  if(!own){a.innerHTML=`DÉBLOQUER<small><i class="coin"></i>${fmt(p.price)}</small>`;a.disabled=S.coins<p.price}else if(S.pilot===gIdx){a.className='play sm tq';a.innerHTML='ÉQUIPÉ';a.disabled=true}else{a.className='play sm tq';a.innerHTML='CHOISIR'}
  const keep=S.pilot;S.pilot=gIdx;setBoat(S.boat,S.paint[S.boat]||0);S.pilot=keep;return}
 const b=BOATS[gIdx],own=S.own.includes(gIdx);$('gName').textContent=b.n;$('gSub').textContent=b.s;$('gDots').innerHTML=BOATS.map((_,i)=>`<i class="${i===gIdx?'on':''}"></i>`).join('');
 $('gStats').innerHTML=`<div><span>Multiplicateur</span><b>x${String(b.mult).replace('.',',')}</b></div><div><span>Style</span>${bars(b.st[1])}</div><div><span>Prestige</span>${bars(b.st[2])}</div>`;$('gPaintsWrap').hidden=false;
 const op=ownedPaints(gIdx);$('gPaints').innerHTML=b.paints.map((p,i)=>`<button class="sw${i===gPaint?' on':''}${own&&!op.includes(i)?' lock':''}" data-i="${i}" style="background:${p[1]}" aria-label="${p[0]}"></button>`).join('');
 const pp=paintPrice(gIdx,gPaint),pOwned=op.includes(gPaint);$('gPaintN').textContent=b.paints[gPaint][0]+(own&&!pOwned?' · '+fmt(pp)+' pièces':'');
 const a=$('gAct');a.className='play sm';a.disabled=false;if(!own){a.innerHTML=`ACHETER<small><i class="coin"></i>${fmt(b.price)}</small>`;a.disabled=S.coins<b.price}else if(!pOwned){a.innerHTML=`PEINDRE<small><i class="coin"></i>${fmt(pp)}</small>`;a.disabled=S.coins<pp}else if(S.boat===gIdx&&(S.paint[gIdx]||0)===gPaint){a.className='play sm tq';a.innerHTML='ÉQUIPÉ';a.disabled=true}else{a.className='play sm tq';a.innerHTML='CHOISIR'}
 setBoat(gIdx,gPaint)};
$('tabB').onclick=()=>{gTab='boats';gIdx=S.boat;gPaint=S.paint[gIdx]||0;SFX.click();renderGarage()};$('tabP').onclick=()=>{gTab='pilots';gIdx=S.pilot;SFX.click();renderGarage()};
$('gPaints').onclick=e=>{const b=e.target.closest('.sw');if(!b)return;gPaint=+b.dataset.i;SFX.click();buzz('ui');renderGarage()};
const gN=()=>gTab==='pilots'?PILOTS.length:BOATS.length;
$('gPrev').onclick=()=>{gIdx=(gIdx+gN()-1)%gN();gPaint=S.paint[gIdx]||0;SFX.click();renderGarage()};
$('gNext').onclick=()=>{gIdx=(gIdx+1)%gN();gPaint=S.paint[gIdx]||0;SFX.click();renderGarage()};
$('gAct').onclick=()=>{if(gTab==='pilots'){const p=PILOTS[gIdx];if(!S.pilots.includes(gIdx)){if(S.coins<p.price)return;S.coins-=p.price;S.pilots.push(gIdx);SFX.buy();buzz('buy');splash(0,.5,0,60,3)}else SFX.click();S.pilot=gIdx;save();renderGarage();return}
 const b=BOATS[gIdx];if(!S.own.includes(gIdx)){if(S.coins<b.price)return;S.coins-=b.price;S.own.push(gIdx);S.pown[gIdx]=[0];gPaint=0;S.boat=gIdx;S.paint[gIdx]=0;SFX.buy();buzz('buy');splash(0,.5,0,60,3)}
 else{const op=ownedPaints(gIdx);if(!op.includes(gPaint)){const pp=paintPrice(gIdx,gPaint);if(S.coins<pp)return;S.coins-=pp;S.pown[gIdx]=[...op,gPaint];SFX.buy();buzz('buy')}else SFX.click();S.boat=gIdx;S.paint[gIdx]=gPaint}save();renderGarage()};
const renderUps=()=>{$('uCoins').textContent=fmt(S.coins);$('ups').innerHTML=PK.map(k=>{const l=S.up[k],c=UPC[l];return `<div class="up"><canvas width="88" height="88" data-k="${k}"></canvas><div><b>${POW[k].n}</b><span>${POW[k].d} · ${dur(k).toFixed(1).replace('.',',')} s</span><div class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>${l<5?`<button class="play" data-u="${k}"${S.coins<c?' disabled':''}>+${String(POW[k].per).replace('.',',')} s<small><i class="coin"></i>${fmt(c)}</small></button>`:'<span class="chip">Max</span>'}</div>`}).join('');$('ups').querySelectorAll('canvas').forEach(c=>drawIcon(c.getContext('2d'),c.dataset.k,88))};
$('ups').onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const k=b.dataset.u,c=UPC[S.up[k]];if(S.coins<c)return;S.coins-=c;S.up[k]++;save();SFX.buy();buzz('buy');renderUps()};
const renderOpts=()=>{[['tSfx','sfx'],['tMus','mus'],['tVib','vib'],['tHq','hq']].forEach(([id,k])=>$(id).classList.toggle('on',!!S[k]));$('pName').value=S.name||''};
[['tSfx','sfx'],['tMus','mus'],['tVib','vib'],['tHq','hq']].forEach(([id,k])=>$(id).onclick=()=>{initAudio();S[k]=!S[k];save();setGains();renderOpts();SFX.click();if(k==='vib')buzz('ui');if(k==='hq'){setupPost();resize()}});
$('pName').oninput=e=>{S.name=e.target.value.slice(0,16);save()};
const renderBoard=()=>{$('bList').innerHTML=S.board.length?S.board.map((b,i)=>`<div class="br${i===0?' top':''}"><b>${i+1}</b><span>${fmt(b.s)} pts</span><em>${fmt(b.d)} m · ${new Date(b.t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</em></div>`).join(''):'<p class="note">Joue une course pour entrer dans ton classement.</p>';
 $('bStats').innerHTML=`<div><b>${fmt(S.stats.dist)} m</b><span>Distance totale</span></div><div><b>${fmt(S.stats.coinsTot)}</b><span>Pièces ramassées</span></div><div><b>${fmt(S.stats.chests)}</b><span>Coffres</span></div>`};
/* challenge link */
const shareRun=async()=>{const data={s:SEED,p:Math.floor(score),n:S.name||'Un ami'};const q=btoa(unescape(encodeURIComponent(JSON.stringify(data))));const url=location.origin+location.pathname+'?c='+q;
 const txt=`J’ai fait ${fmt(data.p)} points sur Splash Rush. Même parcours, à toi de me battre :`;
 try{if(navigator.share){await navigator.share({title:'Splash Rush',text:txt,url});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(txt+' '+url);toast('Lien copié','Envoie-le à tes amis')}catch(e){$('shareUrl').hidden=false;$('shareUrl').value=url;$('shareUrl').select();toast('Copie le lien ci-dessous','')}};
/* daily reward */
const DAILY=[{c:100},{c:200},{k:1},{c:400},{c:600},{k:2},{c:1500,k:1}];
const today=()=>new Date().toDateString();
const checkDaily=()=>{if(S.day===today())return false;const y=new Date(Date.now()-864e5).toDateString();S.streak=S.day===y?(S.streak%7)+1:1;S.day=today();save();
 $('dGrid').innerHTML=DAILY.map((r,i)=>`<div class="dd${i+1<S.streak?' got':''}${i+1===S.streak?' now':''}"><small>Jour ${i+1}</small><b>${r.c?'<i class="coin"></i>'+fmt(r.c):''}${r.k?'<i class="key"></i>'+r.k:''}</b></div>`).join('');show('daily');return true};
$('dGet').onclick=()=>{const r=DAILY[S.streak-1];S.coins+=r.c||0;S.keys+=r.k||0;save();SFX.buy();buzz('buy');show('home');renderHome()};
/* chest opening */
let chestFrom='home';
const openChest=()=>{if(!S.chests)return;S.chests--;const r=Math.random();let txt,sub;if(r<.55){const c=Math.round(rnd(150,600)/10)*10;S.coins+=c;txt=fmt(c)+' pièces';sub='Pas mal !'}else if(r<.82){S.keys++;txt='1 clé';sub='Elle te sauvera une course'}else if(r<.95){const c=1500;S.coins+=c;txt=fmt(c)+' pièces';sub='Gros lot !'}else{S.keys+=3;txt='3 clés';sub='Jackpot !'}
 save();const box=$('cBox');box.classList.remove('open');void box.offsetWidth;box.classList.add('open');$('cTxt').textContent=txt;$('cSub').textContent=sub;$('cMore').hidden=!S.chests;$('cMore').textContent='Ouvrir le suivant ('+S.chests+')';SFX.chest();buzz('chest')};
const showChest=from=>{chestFrom=from;show('chestM');openChest()};
$('cMore').onclick=openChest;$('cClose').onclick=()=>{if(chestFrom==='over'){show('over');$('oChest').hidden=!S.chests;$('oChest').querySelector('span').textContent=S.chests}else{show('home');renderHome()}};
$('oChest').onclick=()=>showChest('over');$('homeChest').onclick=()=>showChest('home');
$('misB').onclick=()=>{misOpen=!misOpen;SFX.click();renderHome()};$('whoB').onclick=()=>{$('gB').onclick();$('tabP').onclick()};
$('playB').onclick=startRun;$('againB').onclick=startRun;$('shareB').onclick=shareRun;$('chalB').onclick=startRun;
$('gB').onclick=()=>{initAudio();SFX.click();st='garage';camMode='garage';gTab='boats';gIdx=S.boat;gPaint=S.paint[gIdx]||0;show('garage');renderGarage()};
$('oG').onclick=()=>{toMenu();$('gB').onclick()};$('oM').onclick=()=>{SFX.click();toMenu()};
$('uB').onclick=()=>{initAudio();SFX.click();show('upg');renderUps()};$('oB').onclick=()=>{initAudio();SFX.click();show('opts');renderOpts()};$('bB').onclick=()=>{initAudio();SFX.click();show('board');renderBoard()};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{SFX.click();if(st==='garage'){st='menu';camMode='menu';setBoat(S.boat,S.paint[S.boat]||0)}show('home');renderHome()});
$('pauseB').onclick=e=>{e.stopPropagation();pause()};$('resB').onclick=resume;$('quitB').onclick=()=>{if(A.ctx)A.ctx.resume();toMenu()};
$('rvYes').onclick=()=>doRevive(true);$('rvAlt').onclick=()=>doRevive(false);$('rvNo').onclick=()=>{if(st==='revive')finish()};
const DEV=/[?&]dev/.test(location.search);document.addEventListener('visibilitychange',()=>{if(document.hidden&&!DEV)pause()});
let gd0=null;cv.addEventListener('pointerdown',e=>{if(st==='garage')gd0=e.clientX});addEventListener('pointermove',e=>{if(st==='garage'&&gd0!==null){gDrag+=(e.clientX-gd0)*.01;gd0=e.clientX}});addEventListener('pointerup',()=>gd0=null);

/* ---------- boot ---------- */
const resize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,S.hq?(TIER>=2?1.75:1.6):1.2);renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);renderer.shadowMap.enabled=true;camera.aspect=w/h;camera.updateProjectionMatrix();PT.mat.uniforms.uScale.value=h*dpr/(2*Math.tan(camera.fov*Math.PI/360));oc.resize(w,h,S.hq);if(composer){composer.setPixelRatio(dpr);composer.setSize(w,h);bloom&&bloom.setSize(w*dpr/2,h*dpr/2)}};
new ResizeObserver(resize).observe(cv);
let last=0,booted=false;
const loop=t=>{const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;try{if(!window.__freeze)update(dt)}catch(err){console.error(err)}
 try{oc.reflect([PT.pts,wakeMesh,shieldM])}catch(err){console.error(err)}if(composer)composer.render(dt);else renderer.render(scene,camera);requestAnimationFrame(loop)};
const boot2=()=>{if(booted)return;booted=true;chaser=buildChaser();chaser.visible=false;scene.add(chaser);
 blendBio(0,1,0);bioIdx=0;st='menu';prewarm();setBoat(S.boat,S.paint[S.boat]||0);renderHome();
 $('loading').classList.add('off');if(!checkDaily())show('home')};
window.__sr={step:(n,dt)=>{dt=dt||1/60;if(st==='pause')resume();for(let i=0;i<n;i++){T+=0;update(dt)}try{oc.reflect([PT.pts,wakeMesh,shieldM])}catch(e){}if(composer)composer.render(dt);else renderer.render(scene,camera);return {st,D:Math.round(D),score:Math.round(score),y:pl.y.toFixed(2),crash:pl.crash,why:pl.why}},get st(){return st},start:()=>startRun(),steer,jump,duck,get D(){return D},get score(){return score},ents:()=>ENT.length,setD:v=>{D=v},pow:k=>{PWR[k]=dur(k);if(k==='fly')skyCoins()},S,chase,pl,cam:camera,scene,spawn,laneX,get bloom(){return bloom},get composer(){return composer},renderer,WU,ENV};
if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>({S}));
LOAD.onProgress((d,t)=>{const el=$('ldT');if(el&&!booted)el.textContent='Chargement de l’océan… '+(t?Math.round(d/t*100):0)+' %'});
setupPost();resize();requestAnimationFrame(loop);
loadAssets().catch(e=>{console.error(e);assetsReady=true;onAssets()});
setTimeout(()=>{if(!booted){console.warn('asset timeout');onAssets()}},25000);

}
