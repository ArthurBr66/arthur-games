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
const sirenL=new THREE.PointLight(0x2050ff,0,22,2);scene.add(sirenL);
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
 {n:'Lagon turquoise',s:'Eaux cristallines et récifs de corail',hdri:'kloofendal_43d_clear_puresky',az:-1.0,gain:.95,shal:'#4fe8da',deep:'#0a86b4',clar:.34,floor:'#f1e1b6',caus:1,fogN:150,fogF:460,hemiI:.55,sunI:2.6,amp:.5,foam:.4,bio:0,floorL:1,sunUp:1,night:0},
 {n:'Riviera',s:'Falaises, villas et dauphins',hdri:'kloofendal_38d_partly_cloudy_puresky',az:-2.1,gain:.9,shal:'#22a8de',deep:'#042f74',clar:.62,floor:'#cdb98f',caus:.55,fogN:140,fogF:440,hemiI:.5,sunI:2.5,amp:.8,foam:.6,bio:0,floorL:.8,sunUp:1,night:0},
 {n:'Coucher de soleil',s:'Les baleines dansent au loin',hdri:'qwantani_sunset_puresky',az:-1.57,gain:1,shal:'#c9806a',deep:'#262559',clar:.78,floor:'#8a6a6a',caus:.25,fogN:110,fogF:400,hemiI:.45,sunI:2.3,amp:.7,foam:.5,bio:0,floorL:.55,sunUp:1,night:.15},
 {n:'Récif des épaves',s:'Épaves et trésors engloutis',hdri:'qwantani_mid_morning_puresky',az:-.6,gain:.95,shal:'#36d6ae',deep:'#085868',clar:.44,floor:'#c9bf98',caus:.85,fogN:130,fogF:430,hemiI:.55,sunI:2.4,amp:.65,foam:.5,bio:0,floorL:.9,sunUp:1,night:0},
 {n:'Nuit bioluminescente',s:'Le plancton s’illumine sous la coque',hdri:'qwantani_night_puresky',az:-1.9,gain:1.6,shal:'#123c6a',deep:'#010818',clar:.8,floor:'#2c3a4c',caus:.12,fogN:80,fogF:320,hemiI:.35,sunI:.55,amp:.55,foam:.35,bio:1,floorL:.3,sunUp:.35,night:1}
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
