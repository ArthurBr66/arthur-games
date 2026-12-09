/* ===================== PLONGEON v2 — core ===================== */
const $=id=>document.getElementById(id);
const TIER=DEVICE.tier;
const DEF={best:0,hi:0,coins:150,keys:1,diver:0,divers:[0],suit:{},suits:{},spot:0,spots:[0],stars:{},spotBest:{},sfx:true,mus:true,vib:true,hq:TIER>=2,runs:0,mlevel:0,mset:null,day:'',streak:0,name:'',board:[],stats:{dives:0,perfect:0,saltos:0,twists:0,best1:0}};
let S=JSON.parse(JSON.stringify(DEF));
try{const d=JSON.parse(localStorage.getItem('plongeon2')||'null');if(d)S={...S,...d,stats:{...S.stats,...(d.stats||{})}}}catch(e){}
const save=()=>{try{localStorage.setItem('plongeon2',JSON.stringify(S))}catch(e){}};
let SEED=0,rs=1;const R=()=>{rs|=0;rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- renderer ---------- */
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.useLegacyLights=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,1,.1,1400);camera.layers.enable(1);
scene.fog=new THREE.Fog(0xffffff,200,700);
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.6);sun.castShadow=true;sun.shadow.mapSize.set(TIER>=2?2048:1024,TIER>=2?2048:1024);{const c=sun.shadow.camera;c.left=-12;c.right=12;c.top=14;c.bottom=-14;c.near=1;c.far=200}sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
const SEA_Z=60;
const oc=makeOcean({renderer,scene,camera,size:[460,460],floorY:-16});oc.water.position.z=SEA_Z;oc.seabed.position.z=SEA_Z;const WU=oc.U;
const waveH=(x,z)=>oc.waveH(x,z,WU.uT.value,0);

/* ---------- post ---------- */
let composer=null,bloom=null,vigPass=null;
const gradeShader={uniforms:{tDiffuse:{value:null},uT:{value:0},uUnder:{value:0},uSlow:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uUnder,uSlow;varying vec2 vUv;
void main(){vec2 c=vUv-.5;float r=length(c);vec3 col=texture2D(tDiffuse,vUv).rgb;
 float lum=dot(col,vec3(.299,.587,.114));col=max(mix(vec3(lum),col,1.2),0.);col=(col-.5)*1.06+.5;
 col*=mix(.7,1.,smoothstep(.86,.28,r));
 col=mix(col,col*vec3(.75,.95,1.1),uUnder*.35);
 col=mix(col,mix(vec3(dot(col,vec3(.33))),col,.75)*vec3(1.06,1.,.9),uSlow*.6);
 if(uSlow>0.){float bar=step(.5-uSlow*.06,abs(c.y));col=mix(col,vec3(0.),bar);}
 gl_FragColor=vec4(col,1.);}`};
const setupPost=()=>{composer=new ADD.EffectComposer(renderer);composer.addPass(new ADD.RenderPass(scene,camera));bloom=new ADD.UnrealBloomPass(new THREE.Vector2(256,256),.3,.4,3);composer.addPass(bloom);composer.addPass(new ADD.OutputPass());vigPass=new ADD.ShaderPass(gradeShader);composer.addPass(vigPass)};

/* ---------- spots ---------- */
const SPOTS=[
 {n:'Les Calanques',s:'Calcaire blanc, eau turquoise',hdri:'kloofendal_43d_clear_puresky',az:.75,tint:'#f2ece0',shal:'#22c3d4',deep:'#065e8a',clar:.55,floor:'#efdcae',caus:.5,amp:.35,foam:.3,need:0,veg:'#6c8a3e',houses:0,pines:1},
 {n:'Polignano a Mare',s:'Le village blanc perché sur la falaise',hdri:'kloofendal_38d_partly_cloudy_puresky',az:1.1,tint:'#e9d4b0',shal:'#1b9fd6',deep:'#03306e',clar:.7,floor:'#cdb98f',caus:.3,amp:.45,foam:.4,need:250,veg:'#7a8a3a',houses:1,pines:0},
 {n:'Açores',s:'Basalte noir et houle atlantique',hdri:'qwantani_mid_morning_puresky',az:.5,tint:'#6d6762',shal:'#20a698',deep:'#073e4a',clar:.66,floor:'#4a4a48',caus:.35,amp:.7,foam:.6,need:600,veg:'#4a8a3a',houses:0,pines:0,lush:1},
 {n:'La Quebrada',s:'Acapulco à l’heure dorée',hdri:'qwantani_late_afternoon_puresky',az:1.25,tint:'#d4a07c',shal:'#2a9cc4',deep:'#0a3a6a',clar:.72,floor:'#b89a7a',caus:.3,amp:.55,foam:.5,need:1100,veg:'#56602a',houses:0,pines:1}
];
const ENV={};let pmrem=null;
const analyseHDR=(id,tex,az)=>{const img=tex.image,w=img.width,h=img.height,d=img.data,half=d instanceof Uint16Array,f=half?THREE.DataUtils.fromHalfFloat:(v=>v);
 const px=(x,y)=>{const k=(y*w+x)*4;return [f(d[k]),f(d[k+1]),f(d[k+2])]};let best=-1,bx=0,by=0;for(let y=0;y<h*.5;y+=2)for(let x=0;x<w;x+=2){const p=px(x,y),l=p[0]*.3+p[1]*.59+p[2]*.11;if(l>best){best=l;bx=x;by=y}}
 const u=(bx+.5)/w,v=1-(by+.5)/h,phiT=(u-.5)*TAU,theta=(v-.5)*Math.PI,elev=Math.max(.12,theta);
 const E={tex,rot:phiT-az,sun:new THREE.Vector3(Math.cos(elev)*Math.cos(az),Math.sin(elev),Math.cos(elev)*Math.sin(az)).normalize(),sunC:new THREE.Color(),hor:new THREE.Color(),top:new THREE.Color()};
 const sc=px(bx,by),m=Math.max(sc[0],sc[1],sc[2])||1;E.sunC.setRGB(sc[0]/m,sc[1]/m,sc[2]/m);
 const avgRow=vv=>{const y=Math.round((1-vv)*h-.5);let r=0,g=0,b=0,n=0;for(let x=0;x<w;x+=4){const p=px(x,y);r+=p[0];g+=p[1];b+=p[2];n++}return new THREE.Color(r/n,g/n,b/n)};
 E.hor.copy(avgRow(.515));E.top.copy(avgRow(.92));try{if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);E.pm=pmrem.fromEquirectangular(tex).texture}catch(e){}ENV[id]=E;return E};
let curSpot=null;
const applySpot=i=>{const sp=SPOTS[i],E=ENV[sp.hdri];if(!E)return;curSpot=i;
 WU.uEnvOn.value=1;WU.uEnvA.value=E.tex;WU.uEnvB.value=E.tex;WU.uEnvMix.value=0;WU.uEnvRot.value=E.rot;WU.uEnvRotB.value=E.rot;WU.uEnvGain.value=1;
 WU.uTop.value.copy(E.top);WU.uHor.value.copy(E.hor);WU.uSunC.value.copy(E.sunC);WU.uSunDir.value.copy(E.sun);WU.uShal.value.copy(C(sp.shal));WU.uDeep.value.copy(C(sp.deep));WU.uFog.value.copy(E.hor);WU.uFloor.value.copy(C(sp.floor));
 WU.uClar.value=sp.clar;WU.uCaus.value=sp.caus;WU.uFogN.value=200;WU.uFogF.value=700;WU.uAmp.value=sp.amp;WU.uFoamAmt.value=sp.foam;WU.uGlow.value=0;WU.uSunUp.value=1;WU.uLight.value=.9;
 scene.environment=E.pm;scene.environmentRotation&&(scene.environmentRotation.y=-E.rot);scene.fog.color.copy(E.hor);scene.fog.near=200;scene.fog.far=700;
 hemi.color.copy(E.top);hemi.groundColor.copy(C(sp.deep));hemi.intensity=.6;sun.color.copy(E.sunC);sun.intensity=2.6;underFog=false};
let underFog=false;
const setUnder=u=>{if(u===underFog)return;underFog=u;const sp=SPOTS[curSpot];if(u){scene.fog.color.copy(C(sp.deep)).lerp(C(sp.shal),.3);scene.fog.near=1;scene.fog.far=34}else{scene.fog.color.copy(ENV[sp.hdri].hor);scene.fog.near=200;scene.fog.far=700}};

/* ---------- assets ---------- */
const GL={};
const prepModel=(root,size,axis)=>{root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});const b=new THREE.Box3().setFromObject(root),s=new THREE.Vector3();b.getSize(s);const k=size/(axis==='y'?s.y:axis==='x'?s.x:Math.max(s.x,s.y,s.z));root.scale.multiplyScalar(k);const b2=new THREE.Box3().setFromObject(root),c=new THREE.Vector3();b2.getCenter(c);root.position.x-=c.x;root.position.z-=c.z;root.position.y-=b2.min.y;const g=new THREE.Group();g.add(root);return g};
const loadAssets=async()=>{
 const need=[['cliff','ph:coastal_cliff_01'],['rocks','ph:rock_moss_set_01'],['buoy','ph:lifebuoy'],['mount','ph:mountainside'],['stork',ASSET.j('models/gltf/Stork.glb')],['flamingo',ASSET.j('models/gltf/Flamingo.glb')]];
 const ld=([k,u])=>(u.startsWith('ph:')?LOAD.ph(u.slice(3)):LOAD.gltf(u)).then(g=>{GL[k]=g}).catch(e=>console.warn('asset',k,e));
 const sp=SPOTS[S.spot];
 await Promise.all([LOAD.hdr(ASSET.hdri(sp.hdri,'1k')).then(t=>analyseHDR(sp.hdri,t,sp.az)),...need.map(ld)]);
 SPOTS.forEach(s=>{if(!ENV[s.hdri])LOAD.hdr(ASSET.hdri(s.hdri,'1k')).then(t=>analyseHDR(s.hdri,t,s.az)).catch(()=>{})});
};
