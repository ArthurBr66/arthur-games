{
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


/* platform + splash FX (from v1) */
const PMT={steel:MS('#c9ced6',.35,.85),red:MS('#e3202d',.45,.1),warm:MS('#fff2c0',.4,0,{emissive:C('#ffb35a'),emissiveIntensity:1.5})};
const plate=ctex(256,256,(g,w,h)=>{g.fillStyle='#8d949c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=(y/16)%2?8:0;x<w;x+=16){g.save();g.translate(x+4,y+8);g.rotate(.7);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-5,-1.5,10,3);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-5,1.5,10,1.2);g.restore()}},{rep:1});
const plateN=bumpFrom(plate);
const platTex=ctex(512,128,(g,w,h)=>{g.fillStyle='#e3202d';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='900 86px Anton,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HAUT VOL',w/2,h/2+4)});
let signTex=null;
const buildPlatform=()=>{const g=new THREE.Group(),L=3.4;
 const deck=M(new THREE.BoxGeometry(1.4,.1,L),MS('#ffffff',.45,.8,{map:plate,normalMap:plateN}),0,-.05,L/2);deck.castShadow=deck.receiveShadow=true;g.add(deck);
 g.add(M(new THREE.BoxGeometry(1.44,.04,.12),PMT.red,0,.01,L-.06));const towel=M(new THREE.BoxGeometry(.9,.012,.6),MS('#ffffff',.95,0,{color:C('#2fb6d8')}),0,.006,L-.45);g.add(towel);
 const side=M(new THREE.BoxGeometry(.06,.36,L),MS('#ffffff',.5,.1,{map:platTex}),.73,-.15,L/2);side.rotation.y=0;g.add(side);const side2=side.clone();side2.position.x=-.73;g.add(side2);
 [-1,1].forEach(s=>{const pts=[V3(s*.66,0,0),V3(s*.66,1.05,.1),V3(s*.66,1.05,L*.62),V3(s*.66,0,L*.72)];g.add(railTubeP(pts));for(let k=1;k<4;k++)g.add(M(new THREE.CylinderGeometry(.02,.02,1.05,6),PMT.steel,s*.66,.52,k*L*.18));
  const st=M(new THREE.BoxGeometry(.08,.08,3.2),PMT.steel,s*.55,-1.25,1.25);st.rotation.x=-.78;g.add(st)});
 const fp=new THREE.Group();fp.position.set(-.6,0,.2);fp.add(M(new THREE.CylinderGeometry(.02,.025,2.4,6),PMT.steel,0,1.2,0));const ft=ctex(128,80,c=>{c.fillStyle='#e3202d';c.fillRect(0,0,128,80);c.fillStyle='#fff';c.fillRect(0,34,128,12)});
 const flag=M(new THREE.PlaneGeometry(.8,.5,10,1).translate(.4,0,0),MS('#ffffff',.7,0,{map:ft,side:THREE.DoubleSide}),0,2.15,0);fp.add(flag);g.add(fp);g.userData.flag=flag;
 const sign=M(new THREE.PlaneGeometry(1.1,.5),new THREE.MeshBasicMaterial({map:textTex('10 M','#fff','#111','900 80px Anton,Impact',256,112),transparent:true}),.76,-.55,L*.55);sign.rotation.y=Math.PI/2;g.add(sign);g.userData.sign=sign;
 const lamp=M(new THREE.SphereGeometry(.07,8,6),PMT.warm,.6,1.1,.15);g.add(lamp);
 g.traverse(c=>{if(c.isMesh)c.castShadow=true});g.userData.L=L;return g};
const railTubeP=pts=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.025,6,false),PMT.steel);


const ringMat=()=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false});
const RINGS=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.92,1,64),ringMat());m.rotation.x=-Math.PI/2;m.renderOrder=3;m.visible=false;scene.add(m);return {m,t:9}});
const foamDisk=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({map:foamTex,transparent:true,opacity:0,depthWrite:false}));foamDisk.rotation.x=-Math.PI/2;foamDisk.renderOrder=3;scene.add(foamDisk);let foamT=9,foamS=1;
const splashAt=(x,z,q)=>{const n=[36,110,220,460][q],pw=[.55,1,1.5,2.3][q],c=fcol();
 for(let i=0;i<n;i++){const a=Math.random()*TAU,r=rnd(.05,.45)*pw,s=rnd(.6,2.2)*pw;PT.emit(x+Math.cos(a)*r,.05,z+Math.sin(a)*r,Math.cos(a)*s,rnd(2.5,7.5)*pw*(q===0?.7:1),Math.sin(a)*s,rnd(.6,1.3),rnd(.07,.16)*(1+q*.4),rnd(.2,.35),c,1,.95)}
 const col=q===0?14:q===1?26:44;for(let i=0;i<col;i++)PT.emit(x+rnd(-.15,.15),.1,z+rnd(-.15,.15),rnd(-.4,.4)*pw,rnd(5,11)*pw*(q===0?.55:1),rnd(-.4,.4)*pw,rnd(.8,1.4),rnd(.1,.2),rnd(.25,.4),c,1,.9);
 for(let i=0;i<n*.5;i++){const a=Math.random()*TAU,s=rnd(.5,2)*pw;PT.emit(x+Math.cos(a)*.5*pw,.08,z+Math.sin(a)*.5*pw,Math.cos(a)*s,0,Math.sin(a)*s,rnd(1.6,3),rnd(.5,1)*pw,rnd(2,3.4)*pw,c,0,.55)}
 RINGS.forEach((r,i)=>{r.t=-i*.18;r.x=x;r.z=z;r.p=pw});foamT=0;foamS=.8+pw*1.2;foamDisk.position.set(x,.07,z)};
const updFx=dt=>{RINGS.forEach(r=>{r.t+=dt;const v=r.t>0&&r.t<3.2;r.m.visible=v;if(v){const s=.6+r.t*2.4*r.p;r.m.scale.set(s,s,1);r.m.position.set(r.x,.08+waveH(r.x,r.z)*.6,r.z);r.m.material.opacity=(1-r.t/3.2)*.7}});
 foamT+=dt;foamDisk.visible=foamT<6;if(foamDisk.visible){const s=foamS*(1+foamT*.25);foamDisk.scale.set(s,s,1);foamDisk.material.opacity=Math.max(0,1-foamT/6)*.85;foamDisk.position.y=.07+waveH(foamDisk.position.x,foamDisk.position.z)*.6}};


/* ===================== PLONGEON v2 — world ===================== */
const pilotLook=()=>({}),dressPilot=()=>{};
const PT=makeParticles(scene,2600);
const CW=C('#ffffff'),CBUB=C('#e2f6ff');const fcol=()=>CW;
/* static mesh merge (same as Splash Rush) */
const VCM={};
const bake=root=>{const keep=new Set();Object.entries(root.userData||{}).forEach(([kk,v])=>{if(kk==='sway')return;(Array.isArray(v)?v:[v]).forEach(x=>{if(x&&x.root&&x.root.isObject3D)x=x.root;if(x&&x.isObject3D)x.traverse(o=>keep.add(o))})});
 root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),dead=[];
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||keep.has(o)||o.morphTargetInfluences)return;const mats=Array.isArray(o.material)?null:o.material;if(!mats)return;
  let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.morphAttributes={};g.clearGroups();
  g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));const plain=mats.isMeshStandardMaterial&&!mats.isMeshPhysicalMaterial&&!mats.map&&!mats.normalMap&&!mats.transparent&&!mats.vertexColors&&mats.metalness<.5&&(!mats.emissive||mats.emissive.getHex()===0||mats.emissiveIntensity===0);
  if(plain){const n=g.attributes.position.count,ca=new Float32Array(n*3),c=mats.color;for(let i=0;i<n;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(ca,3))}
  const k=plain?'vc'+mats.side:mats.uuid;if(!groups.has(k))groups.set(k,{m:plain?(VCM[mats.side]||(VCM[mats.side]=MS('#ffffff',.6,.05,{vertexColors:true,side:mats.side}))):mats,list:[],cast:false,recv:false});const G=groups.get(k);G.list.push(g);G.cast=G.cast||o.castShadow;G.recv=G.recv||o.receiveShadow;dead.push(o)});
 if(dead.length<4)return;dead.forEach(o=>{o.parent&&o.parent.remove(o)});
 groups.forEach(G=>{const mg=ADD.BufferGeometryUtils.mergeGeometries(G.list,false);if(!mg)return;const m=new THREE.Mesh(mg,G.m);m.castShadow=G.cast;m.receiveShadow=G.recv;m.renderOrder=G.m.transparent?3:0;root.add(m)})};

/* ---------- cliff ---------- */
const world=new THREE.Group();scene.add(world);
let cliff=null,cliffMeshes=[],CLIFF_H=38;const ray=new THREE.Raycaster();
/* front surface of the cliff, sampled once from the scan's vertices (fast lookups for camera and platform) */
const SG={x0:-40,y0:-6,nx:81,ny:56,z:null};
const buildSurf=meshes=>{const z=new Float32Array(SG.nx*SG.ny).fill(-1e9),v=new THREE.Vector3();meshes.forEach(m=>{m.updateMatrixWorld(true);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=1){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const cx=Math.round(v.x-SG.x0),cy=Math.round(v.y-SG.y0);if(cx<0||cy<0||cx>=SG.nx||cy>=SG.ny)continue;const k=cy*SG.nx+cx;if(v.z>z[k])z[k]=v.z}});
 for(let pass=0;pass<4;pass++)for(let cy=0;cy<SG.ny;cy++)for(let cx=0;cx<SG.nx;cx++){const k=cy*SG.nx+cx;if(z[k]>-1e8)continue;let best=-1e9;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<SG.nx&&Y<SG.ny)best=Math.max(best,z[Y*SG.nx+X])});z[k]=best}SG.z=z};
const surfZ=(x,y)=>{if(!SG.z){ray.set(V3(x,y,200),V3(0,0,-1));const h=ray.intersectObjects(cliffMeshes,false);return h.length?h[0].point.z:0}let m=-1e9;const cx=Math.round(x-SG.x0),cy=Math.round(y-SG.y0);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=clamp(cx+dx,0,SG.nx-1),Y=clamp(cy+dy,0,SG.ny-1);m=Math.max(m,SG.z[Y*SG.nx+X])}return m>-1e8?m:0};
const jit=(g,amt,seed)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+amt*(Math.sin(x*4.1+y*2.3+seed)*Math.cos(z*3.7-x*1.3)+.5*Math.sin(y*7.3+z*5.1+seed));p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g};
let PLATFORM=null,shelf=null,buoy=null,safety=[],crowd=[],gulls=[],mixers=[],schools=[],rays=[];
const buildWorld=i=>{const sp=SPOTS[i];world.clear();cliffMeshes=[];crowd=[];safety=[];gulls=[];mixers.length=0;schools=[];rays=[];
 /* the scanned cliff: three copies side by side, scaled up to a high-diving wall */
 if(GL.cliff){const tint=C(sp.tint);const base=prepModel(GL.cliff.scene.clone(true),CLIFF_H,'y');base.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color=tint.clone();o.material.envMapIntensity=.8;o.castShadow=false;o.receiveShadow=true}});base.rotation.y=CLIFF_ROT;CLIFF_W=new THREE.Box3().setFromObject(base).getSize(V3()).x;
  for(let k=-1;k<=1;k++){const c=k?base.clone(true):base;c.traverse(o=>{if(o.isMesh)cliffMeshes.push(o)});
   c.rotation.y=CLIFF_ROT+(k?Math.PI*.04*k:0);c.position.set(k*CLIFF_W*.92,-3,k?-6:0);if(k)c.scale.x*=k<0?-1:1;world.add(c)}}
 else{const m=M(new THREE.BoxGeometry(300,CLIFF_H+6,30),MS(sp.tint,.95),0,(CLIFF_H+6)/2-4,-15);world.add(m);cliffMeshes.push(m)}
 world.updateMatrixWorld(true);SG.z=null;try{const mid=[];world.children.forEach(c=>{if(c.position.x===0)c.traverse(o=>{if(o.isMesh&&cliffMeshes.includes(o))mid.push(o)})});buildSurf(mid.length?mid:cliffMeshes)}catch(e){console.warn(e)}
 /* plateau on top */
 const top=M(new THREE.PlaneGeometry(400,140,40,14).rotateX(-Math.PI/2),MS(sp.veg,.95),0,CLIFF_H-3.2,-75);{const p=top.geometry.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)+Math.sin(p.getX(k)*.05)*1.5+Math.cos(p.getZ(k)*.08)*1.2)}top.geometry.computeVertexNormals();top.receiveShadow=true;world.add(top);
 if(sp.pines){const n=40,trG=new THREE.CylinderGeometry(.22,.38,1,7).translate(0,.5,0),caG=jit(new THREE.IcosahedronGeometry(1,2),.15,3);
  const tr=new THREE.InstancedMesh(trG,MS('#5a3e2a',.9),n),ca=new THREE.InstancedMesh(caG,MS(sp.veg,.85,0,{color:C(sp.veg).multiplyScalar(.7)}),n*4),o=new THREE.Object3D();let k=0;
  for(let a=0;a<n;a++){const x=rnd(-140,140);if(Math.abs(x)<8){continue}const z=rnd(-12,-60),y=CLIFF_H-3.4,h=rnd(6,11);o.position.set(x,y,z);o.rotation.set(0,0,rnd(-.2,.2));o.scale.set(1,h,1);o.updateMatrix();tr.setMatrixAt(a,o.matrix);
   for(let j=0;j<4;j++){o.position.set(x+rnd(-1.8,1.8),y+h+rnd(-.3,.6),z+rnd(-1.8,1.8));o.rotation.set(0,rnd(0,6),0);const s=rnd(2,3);o.scale.set(s*1.3,s*.45,s*1.3);o.updateMatrix();ca.setMatrixAt(k++,o.matrix)}}ca.count=k;world.add(tr,ca)}
 if(sp.houses){const cols=['#f6f1e6','#efe3cf','#f3e9d8','#e9d8bc','#f8f6f0'];const vil=new THREE.Group();
  const fac=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=30;y<h-20;y+=70)for(let x=24;x<w-30;x+=62){g.fillStyle='#2d4a6a';g.fillRect(x,y,26,40);g.fillStyle='#3d7a5a';g.fillRect(x-6,y,5,40);g.fillRect(x+27,y,5,40)}},{rep:1});
  for(let a=0;a<60;a++){const x=(a%2?1:-1)*rnd(9,110),z=rnd(-6,-40),w=rnd(5,10),h=rnd(5,13),d=rnd(5,9);const m=MS(pick(cols),.85,0,{map:fac});const b=M(new THREE.BoxGeometry(w,h,d),m,x,CLIFF_H-3.2+h/2,z);b.castShadow=true;vil.add(b);vil.add(M(new THREE.BoxGeometry(w+.2,.5,d+.2),MS('#e8e0d0',.8),x,CLIFF_H-3.2+h+.25,z))}
  const ch=new THREE.Group();ch.add(M(new THREE.BoxGeometry(6,20,6),MS('#efe3cf',.8),0,10,0));ch.add(M(new THREE.SphereGeometry(3,16,10,0,TAU,0,Math.PI/2),MS('#3a8a7a',.5,.3),0,20,0));ch.position.set(-32,CLIFF_H-3.2,-22);vil.add(ch);bake(vil);world.add(vil)}
 /* distant mountains */
 if(GL.mount)[-1,1].forEach(s=>{const m=prepModel(GL.mount.scene.clone(true),150,'max');m.position.set(s*230,-6,40);m.rotation.y=s*.8;m.traverse(o=>{if(o.isMesh)o.castShadow=false});world.add(m)});
 /* platform */
 PLATFORM=buildPlatform();world.add(PLATFORM);
 /* rocky shelf at the foot of the cliff */
 shelf=new THREE.Group();world.add(shelf);
 const rv=[];if(GL.rocks)GL.rocks.scene.traverse(o=>{if(o.isMesh)rv.push(o)});
 const rock=s=>{let m;if(rv.length){m=pick(rv).clone();m.position.set(0,0,0);m.rotation.set(0,0,0);m=prepModel(m,s,'max')}else{m=M(jit(new THREE.IcosahedronGeometry(s/2,2),.2,s),MS('#6a6460',.9))}return m};
 for(let a=0;a<36;a++){const x=rnd(-90,90);if(Math.abs(x)<6)continue;const r=rock(rnd(3,8));r.position.set(x,-1.2,surfZ(x,1)+rnd(0,4));r.rotation.y=rnd(0,6);world.add(r)}
 shelf.userData.mk=()=>{shelf.clear();for(let a=0;a<9;a++){const r=rock(rnd(2,3.4));shelf.add(r)}};shelf.userData.mk();
 /* target lifebuoy */
 buoy=new THREE.Group();if(GL.buoy){const b=prepModel(GL.buoy.scene.clone(true),2.6,'max');b.rotation.x=0;buoy.add(b)}else buoy.add(M(new THREE.TorusGeometry(1.1,.13,10,40).rotateX(Math.PI/2),MS('#ff6a1a',.4)));world.add(buoy);
 /* spectator boats with people */
 const zb=surfZ(0,.5);
 [[4,-16,22],[3,17,26],[0,-12,36],[2,12,40],[4,-22,46],[1,24,34]].forEach(([t,x,dz],n)=>{const b=new THREE.Group();const bo=buildBoat(t,Math.floor(Math.random()*6),true).clone(true);b.add(bo);
  const L=bo.userData.L||6;for(let k=0;k<(t===4?5:3);k++){const h=HUMAN({suit:pick(['#d81e2c','#1d3fa6','#15171c']),shirt:Math.random()<.6?pick(['#f4f4f2','#ffcf33','#ff6f61','#1f6fd1','#2fb6a0']):null,skin:pick(['#e0b090','#c98e66','#8a5a3a','#f0c8a8']),hair:pick(['#1e1510','#5a3a1a','#d8b060']),cap:Math.random()<.3?'#f4f4f2':null,glasses:Math.random()<.5});
   h.setPose(POSES.stand);h.root.position.set(rnd(-.5,.5),t===4?1.7:.5,-L*.25+k*L*.14);h.root.rotation.y=Math.PI;b.add(h.root);crowd.push({h,ph:Math.random()*6})}
  b.position.set(x,0,zb+dz);b.rotation.y=Math.atan2(-x,-dz)+rnd(-.5,.5)+Math.PI;world.add(b)});
 /* safety divers */
 for(let k=0;k<2;k++){const h=HUMAN({suit:'#ff6a1a',shirt:'#ff6a1a',skin:'#c98e66',hair:'#111'});h.setPose({'sh-1':[.4,0,-1.2],sh1:[.4,0,1.2],'el-1':[.6,0,0],el1:[.6,0,0],'hip-1':[.5,0,-.2],hip1:[.3,0,.2],'kn-1':[-.8,0,0],kn1:[-.5,0,0]});world.add(h.root);safety.push({h,ph:k*2})}
 /* birds */
 ['stork','flamingo'].forEach((k,n)=>{if(!GL[k])return;for(let a=0;a<3;a++){const inner=GL[k].scene.clone(true),b=prepModel(inner,k==='stork'?2.2:2.6,'max');b.traverse(o=>{if(o.isMesh)o.castShadow=false});const mx=new THREE.AnimationMixer(inner);const ac=mx.clipAction(GL[k].animations[0]);ac.play();ac.time=Math.random();mixers.push(mx);b.userData.o={r:rnd(20,40),y:rnd(CLIFF_H*.5,CLIFF_H+8),sp:rnd(.12,.22)*(a%2?1:-1),ph:rnd(0,6)};world.add(b);gulls.push(b)}});
 /* under water */
 for(let a=0;a<12;a++){const c=coralCluster();c.position.set(rnd(-24,24),-16,zb+rnd(8,46));c.scale.setScalar(rnd(1,1.8));bake(c);world.add(under(c))}
 for(let a=0;a<4;a++){const f=school(pick(pick([['tang','regal','clown','parrot'],['sardine','sardine','snapper'],['parrot','regal','tang']])),Math.floor(rnd(24,40)));f.position.set(rnd(-12,12),rnd(-11,-5),zb+rnd(10,30));f.userData.c=f.position.clone();f.userData.ph=rnd(0,6);world.add(under(f));schools.push(f)}
 const rm=new THREE.MeshBasicMaterial({color:0xfff6dd,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 for(let a=0;a<9;a++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.4,rnd(1.5,3),18,12,1,true).translate(0,-9,0),rm);r.position.set(rnd(-12,12),0,zb+rnd(6,30));r.rotation.set(rnd(-.2,.2),0,rnd(-.25,.25));world.add(under(r));rays.push(r)}
 applySpot(i)};
const CLIFF_ROT=0;let CLIFF_W=280;

/* ===================== PLONGEON v2 — divers ===================== */
const DIVERS=[
 {n:'Lucas',c:'#d0101e',t:'Le local des Calanques',sig:'Short rouge et bandana',price:0,o:{suit:'#d0101e',skin:'#d9a07a',hair:'#3a2a1a'},eye:'#4a2e1a',brow:'#3a2a1a'},
 {n:'Maya',c:'#1d6fd1',t:'Championne d’Europe',sig:'Maillot une pièce et chignon',price:700,o:{suit:'#1d6fd1',shirt:'#1d6fd1',skin:'#c98e66',hair:'#1e1510'},eye:'#3a2210',brow:'#1e1510'},
 {n:'Tiago',c:'#1a9a4a',t:'L’acrobate de Rio',sig:'Boucles et couleurs du Brésil',price:1800,o:{suit:'#ffd400',skin:'#8a5a3a',hair:'#111111'},eye:'#2a1a10',brow:'#111'},
 {n:'Yuki',c:'#15171c',t:'La précision japonaise',sig:'Bonnet blanc et lunettes de nage',price:3500,o:{suit:'#15171c',shirt:'#15171c',skin:'#e8c4a0',hair:'#111111'},eye:'#2a1a10',brow:'#111'},
 {n:'Oscar',c:'#8a5a2a',t:'Gentleman des années 30',sig:'Maillot rayé rétro et moustache',price:7000,o:{suit:'#1d3fa6',shirt:'#ffffff',skin:'#e0b090',hair:'#7a5a3a'},eye:'#4a7ab0',brow:'#5a3a1a'},
 {n:'Aurore',c:'#c99a1c',t:'La légende de La Quebrada',sig:'Maillot doré et queue de cheval',price:15000,o:{suit:'#e3b23c',shirt:'#e3b23c',skin:'#c98e66',hair:'#5a3010'},eye:'#3a8a6a',brow:'#3a1a08'}];
const pmm=(c,r=.5,m=0)=>MS(c,r,m);
const dressDiver=(h,id)=>{const D0=DIVERS[id],H=h.J.head,Sp=h.J.spine;const add=(p,m)=>{p.add(m);m.traverse(o=>{if(o.isMesh)o.castShadow=true});return m};
 const torso=Sp.children.find(c=>c.isMesh&&c.geometry.type==='LatheGeometry');
 /* face */
 const wh=pmm('#ffffff',.3),ir=pmm(D0.eye,.2),br=pmm(D0.brow,.8);
 [-1,1].forEach(s=>{const e=M(new THREE.SphereGeometry(.021,10,8),wh,s*.036,.118,-.083);e.scale.set(1,1.15,.6);add(H,e);add(H,M(new THREE.SphereGeometry(.011,8,6),ir,s*.036,.116,-.097));add(H,M(new THREE.SphereGeometry(.005,6,4),pmm('#000',.1),s*.036,.116,-.103));const bw=M(new THREE.BoxGeometry(.034,.009,.01),br,s*.037,.147,-.09);bw.rotation.z=s*.12;add(H,bw)});
 const mo=M(new THREE.TorusGeometry(.024,.0055,6,14,Math.PI),pmm('#8a3a2a',.6),0,.067,-.092);mo.rotation.z=Math.PI;add(H,mo);
 [-1,1].forEach(s=>add(H,M(new THREE.SphereGeometry(.017,8,6),pmm('#ff9a8a',.8),s*.06,.085,-.075)));
 if(id===0){const bd=M(new THREE.TorusGeometry(.104,.014,6,24).rotateX(Math.PI/2.4),pmm('#d0101e',.7),0,.15,0);add(H,bd);const kn=M(new THREE.ConeGeometry(.03,.09,6),pmm('#d0101e',.7),0,.13,.1);kn.rotation.x=2;add(H,kn)}
 if(id===1){add(H,M(new THREE.SphereGeometry(.05,12,10),pmm('#1e1510',.8),0,.2,.06))}
 if(id===2){for(let k=0;k<14;k++){const a=k/14*TAU;add(H,M(new THREE.SphereGeometry(.035,8,6),pmm('#111',.9),Math.cos(a)*.08,.19+Math.sin(k*1.7)*.02,Math.sin(a)*.07+.01))}
  add(h.J['el-1'],M(new THREE.CylinderGeometry(.04,.04,.04,10),pmm('#1a9a4a',.7),0,-.22,0));add(h.J.el1,M(new THREE.CylinderGeometry(.04,.04,.04,10),pmm('#ffd400',.7),0,-.22,0))}
 if(id===3){const cap=M(new THREE.SphereGeometry(.112,20,12,0,TAU,0,Math.PI*.58),pmm('#f4f4f2',.35),0,.11,.005);cap.scale.set(.95,1.12,1.05);add(H,cap);
  const gg=new THREE.Group();gg.position.set(0,.13,-.092);[-1,1].forEach(s=>{const l=M(new THREE.TorusGeometry(.022,.006,6,14),pmm('#19d3e6',.1,.6),s*.036,0,0);gg.add(l);gg.add(M(new THREE.CircleGeometry(.02,12),MS('#0b3a5a',.05,.8,{transparent:true,opacity:.6}),s*.036,0,-.002))});add(H,gg)}
 if(id===4){add(H,M(new THREE.BoxGeometry(.07,.014,.016),pmm('#5a3a1a',.9),0,.084,-.098));if(torso){torso.material=torso.material.clone();torso.material.color.set('#ffffff');torso.material.map=ctex(64,64,(g,w,hh)=>{for(let y=0;y<hh;y+=12){g.fillStyle='#1d3fa6';g.fillRect(0,y,w,6);g.fillStyle='#ffffff';g.fillRect(0,y+6,w,6)}},{rep:1});torso.material.map.repeat.set(1,4)}}
 if(id===5){const pt=new THREE.Group();pt.position.set(0,.17,.09);pt.add(M(capsule(.045,.018,.32),pmm('#5a3010',.8)));pt.rotation.x=-2.4;add(H,pt);h.root.userData.pony=pt;[-1,1].forEach(s=>add(H,M(new THREE.SphereGeometry(.013,6,5),pmm('#e3b23c',.2,1),s*.09,.065,-.005)))}
 if(torso&&D0.o.shirt&&id!==4){torso.material=torso.material.clone();torso.material.roughness=.35}
};
const POSE={...POSES,
 pencil:{'sh-1':[0,0,-.06],sh1:[0,0,.06],'el-1':[0,0,0],el1:[0,0,0],an1:[-.6,0,0],'an-1':[-.6,0,0],neck:[.05,0,0]},
 armsUp:{'sh-1':[3.1,0,-.05],sh1:[3.1,0,.05],an1:[-.4,0,0],'an-1':[-.4,0,0]},
 twist:{'sh-1':[.1,0,-.05],sh1:[.1,0,.05],'el-1':[2.4,0,0],el1:[2.4,0,0],an1:[-.6,0,0],'an-1':[-.6,0,0]},
 tread:{'sh-1':[.4,0,-1.2],sh1:[.4,0,1.2],'el-1':[.6,0,0],el1:[.6,0,0],'hip-1':[.5,0,-.2],hip1:[.3,0,.2],'kn-1':[-.8,0,0],kn1:[-.5,0,0]},
 wave:{'sh-1':[0,0,-.12],sh1:[2.8,0,.5],el1:[.4,0,0]},
 victory:{'sh-1':[2.7,0,-.6],sh1:[2.7,0,.6],'el-1':[.2,0,0],el1:[.2,0,0]}};
const diverG=new THREE.Group();scene.add(diverG);const diverTw=new THREE.Group();diverG.add(diverTw);let diver=null;
const buildDiver=id=>{if(diver)diverTw.remove(diver.root);const o=DIVERS[id].o,sc=typeof suitColor==='function'?suitColor(id):o.suit;diver=HUMAN({...o,suit:sc,shirt:o.shirt?(o.shirt==='#ffffff'?o.shirt:sc):undefined,chest:true});dressDiver(diver,id);diver.root.rotation.y=Math.PI;diver.root.position.y=-.06;diverTw.add(diver.root);diver.root.traverse(o=>{if(o.isMesh)o.castShadow=true})};
const pose=P=>diver.setPose(P);

/* ===================== PLONGEON v2 — gameplay ===================== */
const G=9.81,LADDER=[12,15,18,21,24,27,30,32];
const hLvl=l=>Math.min(CLIFF_H-6,l<LADDER.length?LADDER[l]:32);
/* ---------- audio ---------- */
const A=makeAudio();let windL=null,mNext=0,mStep=0;
const initAudio=()=>{if(!A.init())return;setGains();A.loop(true,'lowpass',520,.55,'amb');windL=A.loop(false,'bandpass',600,0,'sfx');mNext=A.ctx.currentTime+.1;setInterval(sched,40)};
const setGains=()=>{if(!A.ctx)return;A.bus.sfx.gain.value=S.sfx?.6:0;A.bus.amb.gain.value=S.sfx?.32:0;A.bus.mus.gain.value=S.mus?.22:0};
const SFX={
 click:()=>A.tone(880,.04,'sine',.08),buy:()=>[0,7,12,19].forEach((n,i)=>A.tone(659*2**(n/12),.3,'sine',.15,0,0,A.t(i*.06))),
 jump:()=>{A.nz(.2,.25,'lowpass',900,300);A.tone(220,.12,'sine',.1,140)},tuck:()=>A.nz(.12,.12,'bandpass',1800,900),tick:()=>A.tone(1400,.03,'sine',.05),twist:()=>A.nz(.18,.15,'bandpass',2600,1200),
 rip:()=>{A.nz(.18,.5,'bandpass',2200,600);A.tone(160,.25,'sine',.25,60)},splash:q=>{A.nz(.5+q*.4,.4+q*.2,'lowpass',2600,200);A.nz(1.2+q*.5,.25,'lowpass',900,120,0,0,true);A.tone(90,.4,'sine',.3,40)},
 slap:()=>{A.nz(.15,.9,'highpass',700,300);A.nz(1.4,.4,'lowpass',2000,150)},under:()=>A.nz(1.6,.3,'lowpass',400,120,0,0,true),
 cheer:k=>{for(let i=0;i<10*k;i++)A.nz(rnd(.4,1.4),rnd(.04,.09),'bandpass',rnd(600,1600),rnd(500,1400),0,A.t(rnd(0,.8)));for(let i=0;i<k*2;i++)A.tone(rnd(1800,2600),.35,'sine',.05,rnd(2400,3200),0,A.t(rnd(.1,.9)),.05)},
 aww:()=>{for(let i=0;i<8;i++)A.tone(rnd(180,300),1.2,'sawtooth',.012,rnd(120,180),0,A.t(rnd(0,.3)),.2)},
 judge:i=>A.tone(660+i*90,.09,'triangle',.1),good:()=>[0,4,7,12].forEach((n,i)=>A.tone(523*2**(n/12),.35,'triangle',.11,0,0,A.t(i*.07))),
 mission:()=>[0,4,7,12].forEach((n,i)=>A.tone(659*2**(n/12),.3,'triangle',.13,0,0,A.t(i*.07))),record:()=>[0,4,7,12,16,19,24].forEach((n,i)=>A.tone(523*2**(n/12),.4,'triangle',.11,0,0,A.t(i*.07)))};
const CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],mf=n=>440*2**((n-69)/12);
const sched=()=>{const ac=A.ctx;if(!ac||ac.state!=='running')return;const sp=60/88/4,mb=A.bus.mus;if(mNext<ac.currentTime)mNext=ac.currentTime+.05;
 while(mNext<ac.currentTime+.15){const s=mStep%16,ch=CH[Math.floor(mStep/32)%4],t=mNext;if(s===0)ch.forEach(n=>A.tone(mf(n),2.6,'sine',.05,0,mb,t,.4));if(s%4===2)A.tone(mf(ch[(s/2)%3]+24),.5,'triangle',.025,0,mb,t);if(s===0||s===10)A.tone(mf(ch[0]-12),1.2,'triangle',.12,0,mb,t,.01);if(st==='play'&&s%4===0)A.tone(110,.12,'sine',.25,50,mb,t);mNext+=sp;mStep++}};
const HAP={ui:[6],jump:[14],tuck:[6],tick:[4],twist:[8],rip:[10,20,10],good:[18,30,18],bad:[60,40,90],flat:[120,60,160],buy:[10,30,25],judge:[5],mission:[15,30,15,30,40]};
const buzz=k=>vibe(S.vib,HAP[k]||[8]);

/* ---------- state ---------- */
let st='load',ph='none',T=0,level=0,h=12,total=0,streak=0,perfects=0,revives=0,timeScale=1,phT=0,lastFail='',bestDive=0,diveCount=0;
const D={y:0,z:0,vy:0,vz:0,th:0,L:0,tuck:0,hold:false,armed:false,tw:0,twT:0,inWater:false,E:0,feet:true,band:false};
let gaugeT=0,gP=0,wnd=0,zEdge=0,zRock=0,zTgt=0,zBase=0,deckY=0,camPos=V3(30,16,90),camLook=V3(0,18,0),fov=55,shake=0;
let REC=[],repI=0,lastScore=null,camSafeZ=0;
const fallT=()=>{const vy=2.4,hc=deckY+.95;return (vy+Math.sqrt(vy*vy+2*G*(hc-.3)))/G};
const pForZ=z=>{const t=fallT();return clamp(((z-zEdge-.125*wnd*t*t)/t-.4)/1.6,0,1)};
const gSpeed=()=>2.4+Math.min(2,level*.17);
const placeDive=()=>{h=hLvl(level);deckY=h;const zc=surfZ(0,h);PLATFORM.position.set(0,h,zc-.2);zEdge=zc-.2+PLATFORM.userData.L-.25;zBase=surfZ(0,.5);const ft=fallT();
 zRock=Math.max(zBase+1.4,zEdge+.4*ft+.18*1.6*ft);zTgt=zEdge+.4*ft+(.6+(R()-.4)*.16)*1.6*ft;
 shelf.children.forEach((r,i)=>{const f=(i%5)/4;r.position.set(rnd(-3,3),-1.4,zBase+f*(zRock-zBase)*.95);r.rotation.y=rnd(0,6)});
 buoy.position.set(0,0,zTgt);safety.forEach((s,i)=>{s.x=(i?1:-1)*3.4;s.z=zTgt+(i?1.5:-1)});
 camSafeZ=Math.max(zEdge-3.3,surfZ(1.3,deckY+2.2)+1.2,surfZ(1.3,deckY+3.5)+.8,surfZ(0,deckY+1)+.9);PLATFORM.userData.sign.material.map=textTex(h+' M','#fff','#111','900 80px Lilita One,Arial',256,112)};
const setupDive=()=>{placeDive();wnd=level<2?0:(R()*2-1)*Math.min(1.2,.25+level*.12);for(let i=0;i<4;i++){const a=pForZ(zTgt),b=pForZ(zRock+.4);if(a>.86||a<b+.14)wnd*=.5}
 Object.assign(D,{y:deckY+.95,z:zEdge-.35,vy:0,vz:0,th:0,tuck:0,hold:false,armed:false,tw:0,twT:0,inWater:false,E:0,band:false});
 diverG.position.set(0,D.y,D.z);diverG.rotation.set(0,0,0);diverTw.rotation.set(0,0,0);pose(POSE.stand);
 $('hH').textContent=h+' m';$('hN').textContent='Plongeon '+(level+1);const kmh=Math.round(Math.abs(wnd)*14);$('wT').textContent=kmh<2?'Vent nul':(kmh+' km/h '+(wnd>0?'arrière':'de face'));$('wA').style.transform=`rotate(${wnd>=0?-90:90}deg)`;$('wA').style.opacity=kmh<2?.35:1;
 const pr=pForZ(zRock+.4),pt=pForZ(zTgt);$('gIn').style.setProperty('--rock',(pr*100).toFixed(1)+'%');const band=$('gBand');band.style.bottom=((pt-.07)*100).toFixed(1)+'%';band.style.height='14%';$('gTgt').style.bottom=`calc(${(pt*100).toFixed(1)}% - 6px)`;
 ph='intro';phT=0;gaugeT=Math.random()*3;banner(SPOTS[S.spot].n,h+' m');setUnder(false);REC=[]};
const banner=(s,t)=>{$('bnS').textContent=s;$('bnT').textContent=t;const b=$('banner');b.classList.add('on');clearTimeout(banner.t);banner.t=setTimeout(()=>b.classList.remove('on'),1800)};
const fade=(a,ms)=>{const f=$('fade');f.style.transition=`opacity ${ms||450}ms`;f.style.opacity=a};

/* ---------- splash fx ---------- */
/* (splashAt / RINGS / foamDisk / updFx come from b_plat.js) */

/* ---------- input ---------- */
let tp=null;
const press=()=>{initAudio();if(st!=='play')return;if(ph==='ready'){jump();return}if(ph==='air'&&D.armed){D.hold=true;SFX.tuck();buzz('tuck');hint(null)}if(ph==='replay'){skipReplay()}};
const release=()=>{D.hold=false;if(ph==='air')D.armed=true};
const twist=d=>{if(st!=='play'||ph!=='air')return;if(D.twT-D.tw>.2)return;D.twT+=Math.PI;SFX.twist();buzz('twist');D.twDir=d};
cv.addEventListener('pointerdown',e=>{e.preventDefault();tp={x:e.clientX,y:e.clientY,done:false};press()});
cv.addEventListener('pointermove',e=>{if(!tp||tp.done)return;const dx=e.clientX-tp.x;if(Math.abs(dx)>34&&ph==='air'){tp.done=true;twist(Math.sign(dx))}});
addEventListener('pointerup',()=>{tp=null;release()});addEventListener('pointercancel',()=>{tp=null;release()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(e.repeat)return;if(st==='play')press();else if(st==='menu'||st==='over')startRun()}else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();twist(e.code==='ArrowLeft'?-1:1)}else if(e.code==='Escape'||e.code==='KeyP'){st==='play'?pause():st==='pause'&&resume()}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')release()});
const jump=()=>{gP=.5-.5*Math.cos(gaugeT*gSpeed());const p=gP;ph='air';phT=0;D.vz=.4+1.6*p;D.vy=2.4;D.L=.55+.35*p;D.armed=false;D.hold=false;const pt=pForZ(zTgt);D.band=Math.abs(p-pt)<.07;
 SFX.jump();buzz('jump');$('gauge').classList.remove('on');$('dial').classList.add('on');hint(S.runs<=3&&level<2?'Maintiens pour tourner · glisse sur le côté pour une vrille':null);
 for(let i=0;i<8;i++)PT.emit(rnd(-.3,.3),deckY+.05,zEdge-.3,rnd(-.6,.6),rnd(.3,1),rnd(-.2,.6),.5,.08,.04,C('#d8d0c0'),4,.7)};
let hintTO=0;const hint=t=>{const el=$('hint');clearTimeout(hintTO);if(!t){el.classList.remove('on');return}el.textContent=t;el.classList.add('on');hintTO=setTimeout(()=>el.classList.remove('on'),3800)};

/* ---------- missions ---------- */
const MT_={dives:['Réussis {n} plongeons',6,0],note:['Obtiens une note de {n} sur un plongeon',60,1],saltos:['Enchaîne {n} demi-saltos',14,0],twists:['Place {n} demi-vrilles',4,0],perfect:['Fais {n} entrées parfaites',2,0],height:['Plonge de {n} m',21,1],total:['Fais {n} points en une session',180,1],target:['Tombe {n} fois dans la bouée',3,0]};
const mTarget=id=>{const b=MT_[id][1];let n=Math.round(b*(1+S.mlevel*.28));if(id==='height')n=Math.min(32,b+S.mlevel*3);return n};
const newMissions=()=>{const ids=Object.keys(MT_).sort(()=>Math.random()-.5).slice(0,3);S.mset=ids.map(id=>({id,n:mTarget(id),p:0,done:false}));save()};if(!S.mset)newMissions();
const mText=m=>MT_[m.id][0].replace('{n}',m.n.toLocaleString('fr-FR'));
const mEvent=(id,v)=>{if(!S.mset||st!=='play')return;for(const m of S.mset){if(m.done||m.id!==id)continue;if(MT_[id][2])m.p=Math.max(m.p,v);else m.p+=v===undefined?1:v;if(m.p>=m.n){m.done=true;missionDone(m)}}};
const missionDone=m=>{SFX.mission();buzz('mission');toast('Mission accomplie !',mText(m));if(S.mset.every(x=>x.done)){S.mlevel=Math.min(29,S.mlevel+1);S.coins+=200+S.mlevel*50;setTimeout(()=>{toast('Multiplicateur x'+(S.mlevel+1)+' !','+'+(200+S.mlevel*50)+' pièces');SFX.record()},1600);newMissions()}save()};
let toastT=0;const toast=(t,s)=>{$('tT').textContent=t;$('tS').textContent=s||'';const e=$('toast');e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2400)};

/* ---------- flow ---------- */
const screens=['home','divers','spots','opts','pause','rv','over','board','daily'];
const show=id=>screens.forEach(s=>{const el=$(s);if(el)el.classList.toggle('on',s===id)});
let CHAL=null;try{const q=new URLSearchParams(location.search).get('c');if(q){const o=JSON.parse(decodeURIComponent(escape(atob(q))));if(o&&o.s)CHAL=o}}catch(e){}
const startRun=()=>{initAudio();SFX.click();if(CHAL&&CHAL.sp!==undefined&&S.spots.includes(CHAL.sp)&&S.spot!==CHAL.sp){S.spot=CHAL.sp;buildWorld(S.spot)}buildDiver(S.diver);applySuit();SEED=CHAL?CHAL.s:(Math.random()*1e9)|0;rs=SEED;
 level=0;total=0;streak=0;perfects=0;revives=0;bestDive=0;diveCount=0;S.runs++;save();st='play';show(null);$('hud').classList.add('on');$('score').textContent='0';$('tgt').hidden=!CHAL;if(CHAL)$('tgt').textContent='Objectif '+CHAL.p;fade(1,250);setTimeout(()=>{setupDive();fade(0,450)},260)};
const toMenu=()=>{st='menu';ph='none';$('hud').classList.remove('on');$('gauge').classList.remove('on');$('dial').classList.remove('on');$('judge').classList.remove('on');setUnder(false);level=3;placeDive();diverG.position.set(0,deckY+.95,zEdge-.7);diverG.rotation.set(0,0,0);diverTw.rotation.set(0,0,0);if(diver)pose(POSE.wave);show('home');renderHome()};
const pause=()=>{if(st!=='play')return;st='pause';show('pause');if(A.ctx)A.ctx.suspend()};
const resume=()=>{if(st!=='pause')return;st='play';show(null);if(A.ctx)A.ctx.resume()};
const QN=[[9,'PARFAIT','#ffd23f'],[7.5,'SUPERBE','#2fe6c8'],[5.5,'CORRECT','#ffffff'],[3,'LIMITE','#ffb36a'],[0,'PLAT !','#ff5a63']];
const rotLabel=n=>{const w=Math.floor(n/2),hf=n%2;return (w?w:'')+(hf?'½':'')||'0'};
const enterWater=()=>{D.inWater=true;const th=((D.th%TAU)+TAU)%TAU,err=Math.min(th,Math.abs(th-Math.PI),TAU-th);const feet=Math.min(th,TAU-th)<Math.abs(th-Math.PI);D.feet=feet;
 const halves=Math.round(D.th/Math.PI),tws=Math.round(D.twT/Math.PI),midTw=Math.abs(D.twT-D.tw)>.35;
 let E=err<.1?9.6:err<.2?8.8:err<.35?7.4:err<.55?5.6:err<.8?3.4:1.2;if(D.tuck>.5)E-=2;if(midTw)E-=2.5;if(D.band)E+=.3;const bull=Math.abs(D.z-zTgt)<1.6;if(bull)E+=.4;E=clamp(E,0,10);D.E=E;
 const q=E>=8.5?0:E>=6?1:E>=3?2:3;splashAt(0,D.z,q);shake=[.15,.3,.5,.9][q];
 if(q===0){SFX.rip();buzz('rip')}else if(q<3){SFX.splash(q);buzz(q===1?'good':'bad')}else{SFX.slap();buzz('flat')}setTimeout(()=>SFX.under(),180);
 const DD=Math.round((1+.42*halves+.35*tws+(h-12)/40+(feet&&h>=20?.2:0))*10)/10;
 const J=[0,1,2,3,4].map(()=>clamp(Math.round((E+rnd(-.6,.6))*2)/2,0,10));const srt=J.slice().sort((a,b)=>a-b),mid=srt[1]+srt[2]+srt[3];const pts=Math.round(mid*DD*(1+S.mlevel*.05)*10)/10;
 lastScore={J,DD,pts,halves,tws,feet,bull,E,q,fail:E<3};
 if(E>=3){total=Math.round((total+pts)*10)/10;diveCount++;if(pts>bestDive)bestDive=pts;if(E>=9){perfects++;S.stats.perfect++;mEvent('perfect')}S.stats.dives++;S.stats.saltos+=halves;S.stats.twists+=tws;
  mEvent('dives');mEvent('note',pts);mEvent('saltos',halves);if(tws)mEvent('twists',tws);mEvent('height',h);mEvent('total',total);if(bull)mEvent('target');save();setTimeout(()=>{SFX.cheer(E>=8.5?3:E>=6?2:1)},600);crowdCheer(E>=8.5?2.6:1.6)}
 else{lastFail='flat';SFX.aww()}
 ph='under';phT=0;timeScale=.35};
const failRocks=()=>{lastFail='rocks';lastScore=null;ph='fail';phT=0;fade(1,140);buzz('flat');SFX.slap();SFX.aww();setTimeout(()=>{showFail('LES ROCHERS !','Saute plus loin : vise la zone verte');fade(0,600);D.inWater=true;D.y=-1.6;D.z=zRock+2.5;D.vy=0;D.vz=0;D.th=0;D.tw=D.twT=0;pose(POSE.tread);diverG.rotation.set(0,0,0);diverTw.rotation.set(0,0,0)},160)};
const showFail=(t,s)=>{const j=$('judge');j.classList.add('on','fail');$('jQ').textContent=t;$('jQ').style.color='#ff5a63';$('jD').textContent=s;$('jRow').innerHTML='';$('jP').textContent=''};
const showJudges=()=>{const L=lastScore,j=$('judge');j.classList.remove('fail');j.classList.add('on');const qn=QN.find(x=>L.E>=x[0]);$('jQ').textContent=L.fail?'PLAT !':qn[1];$('jQ').style.color=L.fail?'#ff5a63':qn[2];
 $('jD').textContent=[(L.halves?rotLabel(L.halves)+' salto':'Droit'),L.tws?rotLabel(L.tws)+' vrille':null,L.feet?'pieds':'tête','coeff. '+String(L.DD).replace('.',','),L.bull?'dans le mille':null].filter(Boolean).join(' · ');
 const srt=L.J.slice().sort((a,b)=>a-b);let lo=L.J.indexOf(srt[0]),hi=L.J.lastIndexOf(srt[4]);if(hi===lo)hi=(lo+1)%5;
 $('jRow').innerHTML=L.J.map((v,i)=>`<i class="${i===lo||i===hi?'x':''}" style="animation-delay:${i*.12}s">${String(v).replace('.',',')}</i>`).join('');L.J.forEach((v,i)=>setTimeout(()=>{SFX.judge(i);buzz('judge')},i*120+100));
 $('jP').textContent=L.fail?'':'+'+String(L.pts).replace('.',',');if(!L.fail){setTimeout(()=>SFX.good(),800);const sc=String(total).replace('.',',');$('score').textContent=sc}};
const skipReplay=()=>{if(ph!=='replay')return;ph='score';phT=0;showJudges()};
const afterFail=()=>{$('judge').classList.remove('on');const cost={k:1<<revives,c:300*(revives+1)};$('rvCost').textContent=cost.k;$('rvCoin').textContent=cost.c;$('rvYes').disabled=S.keys<cost.k;$('rvAlt').disabled=S.coins<cost.c;
 if(S.keys>=cost.k||S.coins>=cost.c){st='rv';rvT=5;$('rvWhy').textContent=lastFail==='rocks'?'Trop près des rochers':'Entrée à plat';show('rv')}else finish()};
let rvT=0;
const doRevive=useKey=>{const cost={k:1<<revives,c:300*(revives+1)};if(st!=='rv')return;if(useKey){if(S.keys<cost.k)return;S.keys-=cost.k}else{if(S.coins<cost.c)return;S.coins-=cost.c}revives++;save();SFX.buy();buzz('buy');st='play';show(null);fade(1,250);setTimeout(()=>{setupDive();fade(0,450)},260)};
const nextDive=()=>{$('judge').classList.remove('on');level++;if(h>S.hi)S.hi=h;save();fade(1,350);setTimeout(()=>{setupDive();fade(0,500)},370)};
let overT=0,overTo=0;
const finish=()=>{st='over';ph='none';$('judge').classList.remove('on');const coins=Math.round(total/3)+perfects*10;S.coins+=coins;const rec=total>S.best;if(rec){S.best=total;setTimeout(SFX.record,400)}if(bestDive>S.stats.best1)S.stats.best1=bestDive;
 const sb=S.spotBest[S.spot]||0;if(total>sb)S.spotBest[S.spot]=total;S.board.push({s:total,d:diveCount,sp:S.spot,t:Date.now()});S.board.sort((a,b)=>b.s-a.s);S.board=S.board.slice(0,10);save();
 overT=0;overTo=total;$('oScore').textContent='0';$('oRec').hidden=!rec;$('oBest').textContent=String(S.best).replace('.',',');$('oDives').textContent=diveCount;$('oBestD').textContent=String(bestDive).replace('.',',');$('oCoins').textContent=coins;
 $('oWhy').textContent=lastFail==='rocks'?'Trop près des rochers':'Entrée à plat';const cr=$('oChal');if(CHAL){cr.hidden=false;cr.textContent=total>=CHAL.p?('Tu as battu '+(CHAL.n||'ton ami')+' !'):('Il te manque '+String(Math.round((CHAL.p-total)*10)/10).replace('.',',')+' points pour battre '+(CHAL.n||'ton ami'));cr.className='chal '+(total>=CHAL.p?'win':'lose')}else cr.hidden=true;
 $('oTip').textContent=pick(['Relâche un peu avant la verticale : le corps continue de tourner.','Une vrille (glisse sur le côté) augmente le coefficient de difficulté.','Au-dessus de 20 m, entrer pieds en premier rapporte plus.','La zone verte tient compte du vent : fais-lui confiance.','Les juges enlèvent la note la plus haute et la plus basse.']);
 $('hud').classList.remove('on');$('dial').classList.remove('on');$('gauge').classList.remove('on');show('over')};
const crowdCheer=d=>crowd.forEach(c=>c.cheer=d*rnd(.7,1.2));

/* ---------- update ---------- */
const tmpV=V3(),tmpL=V3();
const update=rdt=>{T+=rdt;WU.uT.value=T;FT.value=T;mixers.forEach(m=>m.update(rdt));if(st==='pause')return;
 const slowT=(ph==='air'&&D.y<5.5&&D.vy<0)?.32:(ph==='under'&&phT<.4)?.35:1;timeScale+=(slowT-timeScale)*Math.min(1,rdt*8);const dt=rdt*timeScale;phT+=rdt;
 if(PLATFORM)PLATFORM.userData.flag.rotation.y=Math.sin(T*6)*.3+(wnd>0?-.3:wnd<0?.3:0);
 gulls.forEach(g=>{const u=g.userData.o,a=T*u.sp+u.ph;g.position.set(Math.cos(a)*u.r,u.y+Math.sin(T*.6+u.ph)*2,zBase+18+Math.sin(a)*u.r*.6);g.rotation.y=-a+(u.sp>0?0:Math.PI)});
 if(buoy)buoy.position.y=waveH(0,buoy.position.z)*.8;
 safety.forEach(s=>{const hm=s.h;hm.root.position.set(s.x,-1.15+waveH(s.x,s.z)*.8,s.z);hm.root.rotation.y=Math.atan2(-s.x,-(s.z-zEdge))+Math.PI;hm.J['sh-1'].rotation.z=-1.2+Math.sin(T*2+s.ph)*.4;hm.J.sh1.rotation.z=1.2-Math.sin(T*2+s.ph)*.4});
 crowd.forEach(c=>{if(c.cheer>0){c.cheer-=rdt;const b=Math.abs(Math.sin(T*9+c.ph));c.h.setPose(POSE.cheer);c.h.J['sh-1'].rotation.z=-.5-b*.3;c.h.J.sh1.rotation.z=.5+b*.3}else if(c.cheer!==undefined){c.cheer=undefined;c.h.setPose(POSE.stand)}});
 schools.forEach(f=>{animSchool(f,T);const u=f.userData;f.position.x=u.c.x+Math.sin(T*.2+u.ph)*6;f.position.z=u.c.z+Math.cos(T*.17+u.ph)*4;f.rotation.y=Math.atan2(Math.cos(T*.2+u.ph),-Math.sin(T*.17+u.ph))});
 rays.forEach((r,i)=>r.material.opacity=.05+.03*Math.sin(T*.7+i));
 if(diver&&diver.root.userData.pony)diver.root.userData.pony.rotation.z=Math.sin(T*3)*.2;
 if(st==='play'){
  if(ph==='intro'){pose(diver.blend(POSE.stand,POSE.ready,smooth(.6,1.4,phT)));if(phT>1.5){ph='ready';phT=0;$('gauge').classList.add('on');if(S.runs<=3&&level===0)hint('Touche quand la jauge est dans la zone verte')}}
  else if(ph==='ready'){gaugeT+=rdt;gP=.5-.5*Math.cos(gaugeT*gSpeed());$('gNeedle').style.bottom=`calc(${(gP*100).toFixed(1)}% - 2px)`;pose(diver.blend(POSE.ready,POSE.armsUp,.25+.25*Math.sin(T*2)))}
  else if(ph==='air'){D.vy-=G*dt;D.vz+=wnd*.25*dt;D.y+=D.vy*dt;D.z+=D.vz*dt;D.tuck+=((D.hold?1:0)-D.tuck)*Math.min(1,dt*11);
   let om=D.L*lerp(1,8.2,D.tuck);const th=((D.th%TAU)+TAU)%TAU,tgt=th<Math.PI*.5?0:th<Math.PI*1.5?Math.PI:TAU,es=tgt-th;if(D.tuck<.25&&Math.abs(es)<.32)om+=es*2.4*(1-D.tuck*4);D.th+=Math.max(0,om)*dt;
   if(D.tw<D.twT){D.tw=Math.min(D.twT,D.tw+dt*10*(1-D.tuck*.7))}
   const nh=Math.floor((D.th+Math.PI/2)/Math.PI);if(nh!==D._nh){D._nh=nh;if(nh>0){SFX.tick();buzz('tick')}}
   const head=(1-Math.cos(D.th))/2,twisting=D.twT-D.tw>.05;let P=diver.blend(POSE.pencil,POSE.dive,smooth(.25,.75,head));if(phT<.55&&D.tuck<.3&&!twisting)P=diver.blend(POSE.swan,P,smooth(.1,.55,phT));if(twisting)P=diver.blend(P,POSE.twist,.8);P=diver.blend(P,POSE.tuck,D.tuck);pose(P);
   diverG.position.set(0,D.y,D.z);diverG.rotation.set(D.th,0,0);diverTw.rotation.y=D.tw*(D.twDir||1);
   REC.push([D.y,D.z,D.th,D.tw*(D.twDir||1),D.tuck,twisting?1:0]);
   const hr=Math.round(D.th/Math.PI),tr=Math.round(D.twT/Math.PI);$('rotN').innerHTML=rotLabel(hr)+'<small>salto'+(tr?' · '+rotLabel(tr)+' vrille':'')+'</small>';$('dBody').setAttribute('transform',`rotate(${(-D.th*57.3).toFixed(1)})`);
   if(windL){windL.g.gain.value=lerp(windL.g.gain.value,clamp(-D.vy/22,0,1)*.35,.2);windL.fl.frequency.value=400+(-D.vy)*60}
   if(D.y<3.2&&D.z<zRock&&D.vy<0){failRocks();$('dial').classList.remove('on');if(windL)windL.g.gain.value=0}else if(D.y<=.3){$('dial').classList.remove('on');if(windL)windL.g.gain.value=0;enterWater()}}
  else if(ph==='under'||ph==='fail'){
   if(D.inWater){const k=Math.exp(-dt*2.4);D.vy=D.vy*k+(phT>1.1?1.2:0)*dt*4;D.vz*=k;D.y+=D.vy*dt;D.z+=D.vz*dt;if(D.y>-1.1&&phT>1.5){D.y=-1.1;D.vy=0}
    if(ph==='under'){if(phT<1.1){diverG.rotation.x+=(Math.round(D.th/Math.PI)*Math.PI-diverG.rotation.x)*Math.min(1,dt*6);pose(diver.blend(POSE.pencil,POSE.dive,D.feet?0:1))}else{diverG.rotation.x+=((D.feet?0:TAU*Math.round(D.th/TAU))-diverG.rotation.x)*Math.min(1,rdt*2);pose(diver.blend(POSE.swim,POSE.tread,smooth(1.4,2.6,phT)))}}
    diverG.position.set(0,D.y,D.z);if(Math.random()<rdt*30&&D.y<-.2)PT.emit(rnd(-.2,.2),D.y+rnd(-.3,.5),D.z+rnd(-.2,.2),rnd(-.3,.3),rnd(1,2.2),rnd(-.3,.3),2.2,.06,.14,CBUB,2,.85)}
   if(ph==='under'&&phT>2.1){if(lastScore&&!lastScore.fail&&REC.length>20){ph='replay';phT=0;repI=0;$('rep').classList.add('on')}else{ph='score';phT=0;showJudges()}}
   if(ph==='fail'&&phT>2.6){afterFail();ph='wait'}}
  else if(ph==='replay'){repI+=rdt*60*.38;const i=Math.min(REC.length-1,Math.floor(repI)),r=REC[i];diverG.position.set(0,r[0],r[1]);diverG.rotation.set(r[2],0,0);diverTw.rotation.y=r[3];const head=(1-Math.cos(r[2]))/2;let P=diver.blend(POSE.pencil,POSE.dive,smooth(.25,.75,head));if(r[5])P=diver.blend(P,POSE.twist,.8);pose(diver.blend(P,POSE.tuck,r[4]));
   if(i>=REC.length-1){splashAt(0,r[1],lastScore.q);ph='score';phT=0;$('rep').classList.remove('on');showJudges()}}
  else if(ph==='score'){if(phT>3.4){$('rep').classList.remove('on');if(lastScore&&!lastScore.fail)nextDive();else afterFail();ph='wait'}}
 }
 if(st==='rv'){rvT-=rdt;$('rvArc').setAttribute('stroke-dashoffset',(263.9*(1-rvT/5)).toFixed(1));$('rvN').textContent=Math.max(1,Math.ceil(rvT));if(rvT<=0)finish()}
 if(st==='over'){overT+=rdt;const e=1-Math.pow(1-Math.min(1,overT/1.1),3),v=String(Math.round(overTo*e*10)/10).replace('.',',');if($('oScore').textContent!==v)$('oScore').textContent=v}
 PT.update(dt,0,0);updFx(dt);
 /* camera */
 let cp,lk,f=55,k=3;
 if(st==='divers'){const wp=diver.J.head.getWorldPosition(V3()),a=T*.25+.6;cp=tmpV.set(wp.x+Math.sin(a)*2.6,wp.y+.1,wp.z+Math.cos(a)*2.6);lk=tmpL.set(wp.x,wp.y-.85,wp.z);f=50;k=3}
 else if(st!=='play'||ph==='none'){const a=T*.05;cp=tmpV.set(Math.sin(a)*16+20,deckY*.5+5+Math.sin(T*.13)*2,zEdge+58+Math.cos(a)*8);lk=tmpL.set(0,deckY*.82,zEdge-4);f=50;k=1.5}
 else if(ph==='intro'){const t=smooth(0,1.5,phT);cp=tmpV.set(lerp(10+h*.15,1.3,t),lerp(h*.55+3,deckY+2.15,t),lerp(zEdge+18,camSafeZ,t));lk=tmpL.set(lerp(0,-.5,t),lerp(deckY,h*.2,t),lerp(zEdge,zEdge+16,t));k=4;f=lerp(50,62,t)}
 else if(ph==='ready'){cp=tmpV.set(1.3+Math.sin(T*.7)*.05,deckY+2.15+Math.sin(T*1.3)*.03,camSafeZ);lk=tmpL.set(-.5,h*.15,zEdge+15);k=4;f=64}
 else if(ph==='air'){const low=smooth(6,1.5,D.y);const sx=6.5+h*.16;cp=tmpV.set(lerp(sx,4.2,low),Math.max(lerp(D.y+1.4,1.1,low),.9),D.z-lerp(1.2+h*.05,-1.6,low));lk=tmpL.set(0,lerp(D.y-1.2,D.y-.3,low),D.z+lerp(.8,0,low));k=lerp(5,9,low);f=lerp(58,48,low)}
 else if(ph==='replay'){const a=-.9+repI/Math.max(1,REC.length)*1.6;cp=tmpV.set(Math.sin(a)*5.5,diverG.position.y+.6,diverG.position.z+Math.cos(a)*5.5);lk=tmpL.copy(diverG.position);k=6;f=46}
 else{const und=D.inWater&&phT>.25&&phT<2.1&&ph!=='score';cp=und?tmpV.set(3.4,-1.7,D.z+1.2):tmpV.set(5,2.6+phT*.4,D.z-4.5-phT*.4);lk=und?tmpL.set(0,Math.min(-.6,D.y),D.z):tmpL.set(0,0,D.z+1.5);k=und?5:2.5;f=52}
 if(cp.y>-.5&&Math.abs(cp.x)<38){const sz=surfZ(cp.x,cp.y)+1.4;if(cp.z<sz)cp.z=sz}
 const kf=1-Math.exp(-rdt*k);camPos.lerp(cp,kf);camLook.lerp(lk,kf);fov+=(f-fov)*kf;
 shake*=Math.pow(.03,rdt);const sk=shake*.25;camera.position.set(camPos.x+(Math.random()-.5)*sk,camPos.y+(Math.random()-.5)*sk,camPos.z);camera.lookAt(camLook);
 if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix();PT.mat.uniforms.uScale.value=cv.clientHeight*renderer.getPixelRatio()/(2*Math.tan(fov*Math.PI/360))}
 const u=camera.position.y-waveH(camera.position.x,camera.position.z)<0;setUnder(u);
 if(vigPass){vigPass.uniforms.uUnder.value+=((u?1:0)-vigPass.uniforms.uUnder.value)*Math.min(1,rdt*6);vigPass.uniforms.uSlow.value+=((ph==='replay'?1:0)-vigPass.uniforms.uSlow.value)*Math.min(1,rdt*5)}
 oc.sky.position.copy(camera.position);
 const fp=st==='play'?diverG.position:PLATFORM?PLATFORM.position:V3();sun.position.copy(fp).addScaledVector(ENV[SPOTS[curSpot||0].hdri]?ENV[SPOTS[curSpot||0].hdri].sun:V3(0,1,0),80);sun.target.position.copy(fp);
};

/* ===================== PLONGEON v2 — menus ===================== */
const fmt=n=>Number(n).toLocaleString('fr-FR');
const SUITC=[null,'#ff6a1a','#19d3e6','#7b3fe4','#f4f4f2','#ff4d9a'],SUITN=['Origine','Orange','Lagon','Violet','Blanc','Rose'];
const suitColor=id=>{const i=(S.suit[id]||0);return i?SUITC[i]:DIVERS[id].o.suit};
const applySuit=()=>{};
let misOpen=false,dIdx=S.diver,dSuit=S.suit[S.diver]||0;
const renderHome=()=>{const P0=DIVERS[S.diver];$('mWho').textContent=S.name||P0.n;$('mAv').textContent=P0.n[0];$('mAv').style.background=P0.c;$('mMul').textContent='x'+(1+S.mlevel*.05).toFixed(2).replace('.',',');
 $('mCoins').textContent=fmt(S.coins);$('mKeys').textContent=S.keys;$('mBest').textContent=String(S.best).replace('.',',');
 const sp=SPOTS[S.spot];$('mSpot').textContent=sp.n;$('mSpotS').textContent='Record ici : '+String(S.spotBest[S.spot]||0).replace('.',',');
 const dn=S.mset.filter(m=>m.done).length;$('mCount').textContent=dn+'/3';$('mBar').style.width=(S.mset.reduce((a,m)=>a+Math.min(1,m.p/m.n),0)/3*100)+'%';$('mPanel').classList.toggle('closed',!misOpen);
 $('mList').innerHTML=S.mset.map(m=>`<div class="mi${m.done?' done':''}"><i></i><span>${mText(m)}</span><b>${m.done?'✓':fmt(Math.min(m.p,m.n))+'/'+fmt(m.n)}</b></div>`).join('');
 $('dDot').hidden=!DIVERS.some((d,i)=>!S.divers.includes(i)&&S.coins>=d.price);$('sDot').hidden=!SPOTS.some((s,i)=>!S.spots.includes(i)&&spotOpen(i));
 $('chalB').hidden=!CHAL;if(CHAL)$('chalB').textContent=(CHAL.n||'Un ami')+' te défie : '+CHAL.p+' pts';};
const spotOpen=i=>i===0||(S.spotBest[i-1]||0)>=SPOTS[i].need||S.best>=SPOTS[i].need*1.4;
/* divers */
const renderDivers=()=>{const d=DIVERS[dIdx],own=S.divers.includes(dIdx);$('dName').textContent=d.n;$('dSub').textContent=d.t;$('dSig').textContent=d.sig;$('dCoins').textContent=fmt(S.coins);
 $('dDots').innerHTML=DIVERS.map((_,i)=>`<i class="${i===dIdx?'on':''}"></i>`).join('');const owned=S.suits[dIdx]||[0];
 $('dSuits').innerHTML=SUITC.map((c,i)=>`<button class="sw${i===dSuit?' on':''}${own&&!owned.includes(i)?' lock':''}" data-i="${i}" style="background:${c||d.o.suit}" aria-label="${SUITN[i]}"></button>`).join('');$('dSuitN').textContent='Maillot : '+SUITN[dSuit]+(own&&!owned.includes(dSuit)?' · 400 pièces':'');
 const a=$('dAct');a.className='play sm';a.disabled=false;if(!own){a.innerHTML=`DÉBLOQUER<small><i class="coin"></i>${fmt(d.price)}</small>`;a.disabled=S.coins<d.price}else if(!owned.includes(dSuit)){a.innerHTML='ACHETER LE MAILLOT<small><i class="coin"></i>400</small>';a.disabled=S.coins<400}else if(S.diver===dIdx&&(S.suit[dIdx]||0)===dSuit){a.className='play sm tq';a.innerHTML='CHOISI';a.disabled=true}else{a.className='play sm tq';a.innerHTML='CHOISIR'}
 const keep=S.suit[dIdx];S.suit[dIdx]=dSuit;buildDiver(dIdx);S.suit[dIdx]=keep;pose(POSE.wave)};
$('dPrev').onclick=()=>{dIdx=(dIdx+DIVERS.length-1)%DIVERS.length;dSuit=S.suit[dIdx]||0;SFX.click();renderDivers()};$('dNext').onclick=()=>{dIdx=(dIdx+1)%DIVERS.length;dSuit=S.suit[dIdx]||0;SFX.click();renderDivers()};
$('dSuits').onclick=e=>{const b=e.target.closest('.sw');if(!b)return;dSuit=+b.dataset.i;SFX.click();buzz('ui');renderDivers()};
$('dAct').onclick=()=>{const d=DIVERS[dIdx];if(!S.divers.includes(dIdx)){if(S.coins<d.price)return;S.coins-=d.price;S.divers.push(dIdx);S.suits[dIdx]=[0];SFX.buy();buzz('buy')}else{const ow=S.suits[dIdx]||[0];if(!ow.includes(dSuit)){if(S.coins<400)return;S.coins-=400;S.suits[dIdx]=[...ow,dSuit];SFX.buy();buzz('buy')}else SFX.click();S.diver=dIdx;S.suit[dIdx]=dSuit}save();renderDivers()};
/* spots */
const renderSpots=()=>{$('spC').textContent=fmt(S.coins);$('spL').innerHTML=SPOTS.map((s,i)=>{const open=spotOpen(i),own=S.spots.includes(i)||open;if(open&&!S.spots.includes(i)){S.spots.push(i);save()}
 return `<button class="spot${S.spot===i?' sel':''}${own?'':' lock'}" data-s="${i}"><span class="sth" style="background:linear-gradient(160deg,#5aa8f0,${s.shal} 55%,${s.deep})"><i style="background:${s.tint}"></i></span><span class="stx"><b>${s.n}</b><em>${s.s}</em><small>${own?('Record : '+String(S.spotBest[i]||0).replace('.',',')):('Débloqué avec '+s.need+' pts à '+SPOTS[i-1].n)}</small></span>${S.spot===i?'<u>Choisi</u>':''}</button>`}).join('')};
$('spL').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const i=+b.dataset.s;if(!S.spots.includes(i))return;SFX.click();if(S.spot!==i){S.spot=i;save();const sp=SPOTS[i];const go=()=>{buildWorld(i);toMenu();show('spots');renderSpots()};if(ENV[sp.hdri])go();else LOAD.hdr(ASSET.hdri(sp.hdri,'1k')).then(t=>{analyseHDR(sp.hdri,t,sp.az);go()})}};
/* records, options */
const renderBoard=()=>{$('bList').innerHTML=S.board.length?S.board.map((b,i)=>`<div class="br${i===0?' top':''}"><b>${i+1}</b><span>${String(b.s).replace('.',',')} pts</span><em>${b.d} plongeons · ${SPOTS[b.sp]?SPOTS[b.sp].n:''}</em></div>`).join(''):'<p class="note">Fais une session pour entrer dans ton classement.</p>';
 $('bStats').innerHTML=`<div><b>${fmt(S.stats.dives)}</b><span>Plongeons</span></div><div><b>${fmt(S.stats.perfect)}</b><span>Parfaits</span></div><div><b>${String(S.stats.best1).replace('.',',')}</b><span>Meilleure note</span></div>`};
const renderOpts=()=>{[['tSfx','sfx'],['tMus','mus'],['tVib','vib'],['tHq','hq']].forEach(([id,k])=>$(id).classList.toggle('on',!!S[k]));$('pName').value=S.name||''};
[['tSfx','sfx'],['tMus','mus'],['tVib','vib'],['tHq','hq']].forEach(([id,k])=>$(id).onclick=()=>{initAudio();S[k]=!S[k];save();setGains();renderOpts();SFX.click();if(k==='vib')buzz('ui');if(k==='hq')resize()});
$('pName').oninput=e=>{S.name=e.target.value.slice(0,16);save()};
/* daily */
const DAILY=[{c:100},{c:200},{k:1},{c:400},{c:600},{k:2},{c:1500,k:1}];const today=()=>new Date().toDateString();
const checkDaily=()=>{if(S.day===today())return false;const y=new Date(Date.now()-864e5).toDateString();S.streak=S.day===y?(S.streak%7)+1:1;S.day=today();save();
 $('dGrid').innerHTML=DAILY.map((r,i)=>`<div class="dd${i+1<S.streak?' got':''}${i+1===S.streak?' now':''}"><small>Jour ${i+1}</small><b>${r.c?'<i class="coin"></i>'+fmt(r.c):''}${r.k?'<i class="key"></i>'+r.k:''}</b></div>`).join('');show('daily');return true};
$('dGet').onclick=()=>{const r=DAILY[S.streak-1];S.coins+=r.c||0;S.keys+=r.k||0;save();SFX.buy();buzz('buy');show('home');renderHome()};
/* challenge */
const shareRun=async()=>{const data={s:SEED,p:total,n:S.name||'Un ami',sp:S.spot};const q=btoa(unescape(encodeURIComponent(JSON.stringify(data))));const url=location.origin+location.pathname+'?c='+q;const txt=`J’ai fait ${String(total).replace('.',',')} points à Plongeon (${SPOTS[S.spot].n}). Même vent, mêmes hauteurs : à toi !`;
 try{if(navigator.share){await navigator.share({title:'Plongeon',text:txt,url});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(txt+' '+url);toast('Lien copié','Envoie-le à tes amis')}catch(e){$('shareUrl').hidden=false;$('shareUrl').value=url;$('shareUrl').select()}};
/* wiring */
$('misB').onclick=()=>{misOpen=!misOpen;SFX.click();renderHome()};
$('playB').onclick=startRun;$('againB').onclick=startRun;$('chalB').onclick=startRun;$('shareB').onclick=shareRun;
const openDivers=()=>{initAudio();SFX.click();st='divers';dIdx=S.diver;dSuit=S.suit[dIdx]||0;show('divers');renderDivers()};
$('dvB').onclick=openDivers;$('whoB').onclick=openDivers;$('spB').onclick=()=>{initAudio();SFX.click();show('spots');renderSpots()};$('bB').onclick=()=>{initAudio();SFX.click();show('board');renderBoard()};$('opB').onclick=()=>{initAudio();SFX.click();show('opts');renderOpts()};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{SFX.click();if(st==='divers'){st='menu';buildDiver(S.diver);pose(POSE.wave)}show('home');renderHome()});
$('pauseB').onclick=e=>{e.stopPropagation();pause()};$('pauseB').onpointerdown=e=>e.stopPropagation();$('resB').onclick=resume;$('quitB').onclick=()=>{if(A.ctx)A.ctx.resume();toMenu()};
$('rvYes').onclick=()=>doRevive(true);$('rvAlt').onclick=()=>doRevive(false);$('rvNo').onclick=()=>{if(st==='rv')finish()};$('oM').onclick=()=>{SFX.click();toMenu()};$('rep').onclick=e=>{e.stopPropagation();skipReplay()};
const DEV=/[?&]dev/.test(location.search);document.addEventListener('visibilitychange',()=>{if(document.hidden&&!DEV)pause()});

/* ---------- boot ---------- */
const resize=()=>{const w=cv.clientWidth,hh=cv.clientHeight;if(!w||!hh)return;const dpr=Math.min(devicePixelRatio||1,S.hq?(TIER>=2?1.75:1.6):1.25);renderer.setPixelRatio(dpr);renderer.setSize(w,hh,false);camera.aspect=w/hh;camera.updateProjectionMatrix();PT.mat.uniforms.uScale.value=hh*dpr/(2*Math.tan(camera.fov*Math.PI/360));oc.resize(w,hh,S.hq);if(composer){composer.setPixelRatio(dpr);composer.setSize(w,hh);bloom.setSize(w*dpr/2,hh*dpr/2)}};
new ResizeObserver(resize).observe(cv);
let last=0,booted=false;
const loop=t=>{const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;try{if(!window.__freeze)update(dt)}catch(err){console.error(err)}try{oc.reflect([PT.pts,foamDisk,...RINGS.map(r=>r.m)])}catch(err){}if(composer)composer.render(dt);else renderer.render(scene,camera);requestAnimationFrame(loop)};
const boot2=()=>{if(booted)return;booted=true;buildWorld(S.spot);buildDiver(S.diver);st='menu';toMenu();$('loading').classList.add('off');if(!checkDaily())show('home')};
window.__pg={get st(){return st},get ph(){return ph},D,get total(){return total},start:()=>startRun(),press,release,twist,S,cam:camera,scene,renderer,step:(n,dt)=>{for(let i=0;i<n;i++)update(dt||1/60);composer?composer.render():renderer.render(scene,camera);return {st,ph,y:D.y.toFixed(2),th:D.th.toFixed(2),total}},get world(){return world},surfZ,get PLATFORM(){return PLATFORM}};
LOAD.onProgress((d,t)=>{const el=$('ldT');if(el&&!booted)el.textContent='Préparation de la falaise… '+(t?Math.round(d/t*100):0)+' %'});
setupPost();resize();requestAnimationFrame(loop);
loadAssets().then(boot2).catch(e=>{console.error(e);boot2()});setTimeout(()=>{if(!booted)boot2()},30000);

}
