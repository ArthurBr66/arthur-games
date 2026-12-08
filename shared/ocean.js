/* ===================================================================
   OCEAN CORE — shared by Splash Rush and Plongeon (three.js r128)
   =================================================================== */
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const C=h=>new THREE.Color(h);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
THREE.Object3D.prototype.ad=function(o){this.add(o);return o};
const MS=(c,r=.5,m=0,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:r,metalness:m},o||{}));
const ctex=(w,h,fn,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=o.linear?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t};
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
const M=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
const NOISE=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*noise(p);p*=2.03;a*=.5;}return f;}`;
const OUT=`#include <tonemapping_fragment>
#include <colorspace_fragment>`;
const FT={value:0};
const under=o=>{o.traverse(c=>c.layers.set(1));return o};

/* ---------- procedural textures ---------- */
const waterNormalTex=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),img=g.createImageData(N,N),H=new Float32Array(N*N);
 const W=[];for(let i=0;i<40;i++){let kx=0,ky=0;while(kx===0&&ky===0){kx=Math.round(rnd(-9,9));ky=Math.round(rnd(-9,9))}const k=Math.hypot(kx,ky);W.push([kx,ky,Math.random()*TAU,1/Math.pow(k,1.25)])}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let h=0;for(const w of W)h+=w[3]*Math.sin(TAU*(w[0]*x+w[1]*y)/N+w[2]);H[y*N+x]=h}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const hx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],hy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];let nx=-hx*2.2,ny=-hy*2.2,nz=1;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;const i=(y*N+x)*4;img.data[i]=(nx*.5+.5)*255;img.data[i+1]=(ny*.5+.5)*255;img.data[i+2]=(nz*.5+.5)*255;img.data[i+3]=255}
 g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
const rockTex=(base,dark,light,strata)=>ctex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?dark:light;g.globalAlpha=rnd(.03,.12);const s=rnd(2,14);g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,s,s*rnd(.4,1),Math.random()*3,0,TAU);g.fill()}
 if(strata){for(let y=0;y<h;y+=rnd(6,22)){g.globalAlpha=rnd(.08,.25);g.strokeStyle=Math.random()<.6?dark:light;g.lineWidth=rnd(1,4);g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.02+y)*3+rnd(-1.5,1.5));g.stroke()}}
 for(let i=0;i<60;i++){g.globalAlpha=rnd(.1,.3);g.strokeStyle=dark;g.lineWidth=rnd(.5,2);g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd(-18,18);y+=rnd(4,22);g.lineTo(x,y)}g.stroke()}g.globalAlpha=1},{rep:1});
const bumpFrom=tex=>{const src=tex.image,N=src.width,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.drawImage(src,0,0);const d=g.getImageData(0,0,N,N).data,out=g.createImageData(N,N);
 const L=i=>(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,hx=L((y*N+(x+1)%N)*4)-L((y*N+(x+N-1)%N)*4),hy=L((((y+1)%N)*N+x)*4)-L((((y+N-1)%N)*N+x)*4);let nx=-hx*3,ny=-hy*3,nz=1;const l=Math.hypot(nx,ny,nz);out.data[i]=(nx/l*.5+.5)*255;out.data[i+1]=(ny/l*.5+.5)*255;out.data[i+2]=(nz/l*.5+.5)*255;out.data[i+3]=255}
 g.putImageData(out,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const teakTex=ctex(512,512,(g,w,h)=>{const n=10,pw=w/n;for(let i=0;i<n;i++){const L=rnd(46,56);g.fillStyle=`hsl(${rnd(26,32)},${rnd(45,58)}%,${L}%)`;g.fillRect(i*pw,0,pw,h);
  for(let k=0;k<26;k++){g.strokeStyle=`rgba(80,45,15,${rnd(.06,.16)})`;g.lineWidth=rnd(.6,1.6);g.beginPath();const x0=i*pw+rnd(2,pw-2);g.moveTo(x0,0);for(let y=0;y<=h;y+=32)g.lineTo(x0+Math.sin(y*.02+k)*rnd(1,3),y);g.stroke()}
  g.fillStyle='#1c1410';g.fillRect(i*pw,0,3,h);const seg=rnd(120,260);for(let y=rnd(0,seg);y<h;y+=seg){g.fillRect(i*pw,y,pw,2.5)}}},{rep:1});
const tuftTex=(col)=>ctex(256,256,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);const s=64;for(let y=0;y<h;y+=s)for(let x=(y/s)%2?s/2:0;x<w+s;x+=s){const gr=g.createRadialGradient(x,y,2,x,y,s*.62);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.25,'rgba(0,0,0,.05)');gr.addColorStop(.7,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(x-s,y-s,s*2,s*2);g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(x,y,3,0,TAU);g.fill()}},{rep:1});
const skidTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#f2f2ef';g.fillRect(0,0,w,h);for(let y=4;y<h;y+=8)for(let x=4;x<w;x+=8){g.fillStyle='rgba(0,0,0,.08)';g.beginPath();g.arc(x+(y%16?4:0),y,1.6,0,TAU);g.fill()}},{rep:1});
const radialTex=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const foamTex=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<1600;i++){const x=Math.random()*w,y=Math.random()*h,r=rnd(1,6);const a=rnd(.15,.7);g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}},{rep:1});
const textTex=(txt,col,bg,font,w=512,h=128)=>ctex(w,h,(g)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}else g.clearRect(0,0,w,h);g.fillStyle=col;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4)});

/* ---------- ocean ---------- */
const makeOcean=(o)=>{
 const {renderer,scene,camera}=o,size=o.size||[300,340],floorY=o.floorY===undefined?-6.5:o.floorY;
 const U={uT:{value:0},uD:{value:0},uAmp:{value:.6},uClar:{value:.5},uFogN:{value:80},uFogF:{value:240},uGlow:{value:0},uSunUp:{value:1},uFoamAmt:{value:.55},uUseRefl:{value:0},
  uShal:{value:new THREE.Color()},uDeep:{value:new THREE.Color()},uTop:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uSunDir:{value:new THREE.Vector3(0,1,0)},uFog:{value:new THREE.Color()},
  uFloor:{value:new THREE.Color()},uCaus:{value:1},uLight:{value:1},uDisk:{value:1},uSGlow:{value:1},uStars:{value:0},uClouds:{value:.5},uTexN:{value:waterNormalTex},uRefl:{value:null},uTexM:{value:new THREE.Matrix4()},uUnder:{value:0},uEnvA:{value:null},uEnvB:{value:null},uEnvMix:{value:0},uEnvRot:{value:0},uEnvRotB:{value:0},uEnvOn:{value:0},uEnvGain:{value:1}};
 const ENVF=`uniform sampler2D uEnvA,uEnvB;uniform float uEnvMix,uEnvRot,uEnvRotB,uEnvOn,uEnvGain;
vec2 eqUv(vec3 d,float r){d=normalize(d);float a=atan(d.z,d.x)+r;return vec2(fract(a/6.2831853+.5),asin(clamp(d.y,-1.,1.))/3.14159265+.5);}
vec3 envS(vec3 d){return mix(texture2D(uEnvA,eqUv(d,uEnvRot)).rgb,texture2D(uEnvB,eqUv(d,uEnvRotB)).rgb,uEnvMix)*uEnvGain;}`;
 const WAVES=[[.3,1,.13,22],[-.6,1,.11,11],[1,.4,.08,6.5],[-.2,-1,.06,3.3],[.8,-.6,.04,1.9]].map(w=>{const l=Math.hypot(w[0],w[1]);return [w[0]/l,w[1]/l,w[2],w[3]]});
 const gwGLSL=WAVES.map(w=>`gw(vec2(${w[0].toFixed(4)},${w[1].toFixed(4)}),${w[2].toFixed(3)},${w[3].toFixed(2)},p,off,tg,bn);`).join('');
 const waterMat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:`uniform float uT,uD,uAmp;uniform mat4 uTexM;varying vec3 vW;varying vec3 vN;varying float vH;varying vec4 vR;
void gw(vec2 d,float st,float L,vec2 p,inout vec3 off,inout vec3 tg,inout vec3 bn){float k=6.2831853/L;float c=sqrt(9.8/k);float f=k*(dot(d,p)-c*uT);float s=st*uAmp;float a=s/k;
off.x+=d.x*a*cos(f);off.z+=d.y*a*cos(f);off.y+=a*sin(f);tg+=vec3(-d.x*d.x*s*sin(f),d.x*s*cos(f),-d.x*d.y*s*sin(f));bn+=vec3(-d.x*d.y*s*sin(f),d.y*s*cos(f),-d.y*d.y*s*sin(f));}
void main(){vec4 w=modelMatrix*vec4(position,1.);vec2 p=vec2(w.x,w.z-uD);vec3 off=vec3(0.),tg=vec3(1.,0.,0.),bn=vec3(0.,0.,1.);
${gwGLSL}
w.xyz+=off;vH=off.y;vN=normalize(cross(bn,tg));vW=w.xyz;vR=uTexM*vec4(w.xyz,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT,uD,uAmp,uClar,uFogN,uFogF,uGlow,uSunUp,uFoamAmt,uUseRefl;uniform vec3 uShal,uDeep,uTop,uHor,uSunC,uSunDir,uFog;uniform sampler2D uTexN,uRefl;
varying vec3 vW;varying vec3 vN;varying float vH;varying vec4 vR;
${NOISE}
${ENVF}
void main(){vec2 q=vec2(vW.x,vW.z-uD);
vec3 n1=texture2D(uTexN,q*.043+vec2(uT*.011,uT*.019)).xyz*2.-1.;vec3 n2=texture2D(uTexN,q*.107+vec2(-uT*.021,uT*.013)).xyz*2.-1.;vec3 n3=texture2D(uTexN,q*.31+vec2(uT*.033,-uT*.027)).xyz*2.-1.;
vec3 nm=n1*.5+n2*.35+n3*.22;float dist=length(vW-cameraPosition);float detail=mix(.6,.15,smoothstep(20.,140.,dist));
vec3 N=normalize(vN+vec3(nm.x,0.,nm.y)*detail);bool und=cameraPosition.y<vW.y;if(und)N=-N;
vec3 V=normalize(cameraPosition-vW);float NV=max(dot(N,V),0.);float fr=.02+.98*pow(1.-NV,5.);vec3 R=reflect(-V,N);
vec3 skyc=uEnvOn>.5?envS(vec3(R.x,max(R.y,.04),R.z)):mix(uHor,uTop,pow(clamp(R.y,0.,1.),.5));
if(uUseRefl>.5&&!und){vec2 ruv=vR.xy/vR.w+N.xz*.035;vec3 rc=texture2D(uRefl,ruv).rgb;skyc=mix(skyc,rc,.9);}
float sd=max(dot(R,uSunDir),0.);vec3 spec=uSunC*(pow(sd,1400.)*26.+pow(sd,140.)*.9+pow(sd,12.)*.05)*uSunUp;
vec3 body=mix(uDeep,uShal,.12+.88*pow(NV,1.5));float crest=smoothstep(-.05,.35,vH);body+=uShal*.25*crest*(1.-NV*.6);
body+=uSunC*uShal*pow(max(dot(-V,uSunDir)*.5+.5,0.),5.)*.4*smoothstep(0.,.3,vH);
float fo=noise(q*.33+uT*.05)*.6+noise(q*1.25-uT*.12)*.4;float foam=smoothstep(.6,.86,fo)*smoothstep(.12,.34,vH)*uFoamAmt;
float glit=step(.9935,hash(floor(q*9.)+floor(uT*8.)))*pow(sd,8.)*uSunUp*2.;
vec3 glow=uGlow*smoothstep(.72,.95,noise(q*2.2+uT*.25))*vec3(.15,.95,1.)*.8;
vec3 col=mix(body,skyc,fr)+spec+vec3(foam)+vec3(glit)+glow;float a=max(mix(uClar,1.,fr),foam);
if(und){float win=smoothstep(.5,.85,NV);col=mix(uDeep*1.3,mix(uHor,vec3(1.),.35)*1.15,win)+spec*.4;a=.9;col=mix(col,uDeep,smoothstep(4.,70.,dist));}
else{float ff=smoothstep(uFogN,uFogF,dist);col=mix(col,uFog,ff);a=mix(a,1.,ff);}
gl_FragColor=vec4(col,a);
${OUT}}`});
 const water=new THREE.Mesh(new THREE.PlaneGeometry(size[0],size[1],180,200).rotateX(-Math.PI/2),waterMat);water.renderOrder=2;water.frustumCulled=false;scene.add(water);
 const floorMat=new THREE.ShaderMaterial({uniforms:U,
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT,uD,uCaus,uLight,uUnder;uniform vec3 uFloor,uDeep;varying vec3 vW;
${NOISE}
void main(){vec2 q=vec2(vW.x,vW.z-uD);float r=.5+.5*sin(q.y*2.4+sin(q.x*.6)*2.5+noise(q*.5)*2.);
vec3 c=uFloor*(.78+.22*r)*(.85+.3*noise(q*3.))*(.8+.2*noise(q*.15));vec2 k=q*.55;
float c1=sin(k.x*2.1+sin(k.y*1.7+uT*1.2)*1.7+uT*.7);float c2=sin(k.y*2.4+sin(k.x*1.8-uT)*1.7-uT*.6);float ca=pow(1.-abs(c1+c2)*.5,7.);
float c3=sin(k.x*3.3+sin(k.y*2.9-uT*1.4)*1.3-uT*.9);float c4=sin(k.y*3.1+sin(k.x*2.7+uT*1.3)*1.3+uT*.8);float cb=pow(1.-abs(c3+c4)*.5,9.);
c*=uLight*(.68+(ca*1.4+cb*.9)*uCaus);float dist=length(vW-cameraPosition);c=mix(c,uDeep*.85,smoothstep(uUnder>.5?3.:6.,uUnder>.5?55.:85.,dist));
gl_FragColor=vec4(c,1.);
${OUT}}`});
 const seabed=new THREE.Mesh(new THREE.PlaneGeometry(size[0],size[1]).rotateX(-Math.PI/2),floorMat);seabed.position.y=floorY;under(seabed);scene.add(seabed);
 const skyMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 vP;void main(){vP=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 uTop,uHor,uSunC,uSunDir;uniform float uDisk,uSGlow,uStars,uClouds,uT;varying vec3 vP;
${NOISE}
float h3(vec3 p){return fract(sin(dot(p,vec3(17.1,113.7,71.3)))*43758.5453);}
${ENVF}
void main(){vec3 d=normalize(vP);float h=d.y;if(uEnvOn>.5){gl_FragColor=vec4(envS(vec3(d.x,max(h,.004),d.z)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
return;}vec3 c=mix(uHor,uTop,pow(clamp(h,0.,1.),.42));c=mix(c,uHor*.92,smoothstep(0.,-.12,h));
float s=max(dot(d,uSunDir),0.);c+=uSunC*(pow(s,5.)*.22+pow(s,40.)*.6+pow(s,400.)*1.2)*uSGlow;c+=uSunC*smoothstep(.99935,.99968,s)*9.*uDisk;
c+=uHor*.18*exp(-abs(h)*14.);
if(uClouds>.01&&h>-.02){vec2 cp=d.xz/(h+.1)*1.3+vec2(uT*.005,uT*.0018);float f=fbm(cp);float f2=fbm(cp*2.1+5.);float cl=smoothstep(.48,.8,f*.8+f2*.3)*smoothstep(-.02,.22,h)*uClouds;
 vec3 lit=mix(uHor*1.05+.08,vec3(1.),.6)+uSunC*pow(s,3.)*.6;vec3 sh=mix(uHor,uTop,.5)*.8;c=mix(c,mix(sh,lit,smoothstep(.4,.9,f2)),cl);}
if(uStars>.01&&h>0.){vec3 g=floor(d*300.);float r=h3(g);float st=step(.997,r)*(.55+.45*sin(uT*2.+r*60.));c+=vec3(st)*uStars*smoothstep(0.,.25,h);float mw=fbm(d.xy*3.+d.z*2.)*smoothstep(.3,.8,1.-abs(d.x*.8+d.y*.6));c+=vec3(.55,.6,.9)*mw*.18*uStars;}
gl_FragColor=vec4(c,1.);
${OUT}}`});
 const skyGeo=new THREE.SphereGeometry(500,40,20),sky=new THREE.Mesh(skyGeo,skyMat);sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
 const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(skyGeo,skyMat));let pmrem=null,envRT=null;
 const refreshEnv=()=>{try{if(!pmrem)pmrem=new THREE.PMREMGenerator(renderer);const rt=pmrem.fromScene(envScene,.03);if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture}catch(e){}};
 /* planar reflection */
 const rt=new THREE.WebGLRenderTarget(512,512,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType});rt.texture.generateMipmaps=false;U.uRefl.value=rt.texture;
 const rcam=new THREE.PerspectiveCamera();rcam.layers.set(0);rcam.matrixAutoUpdate=true;
 const _n=V3(0,1,0),_rp=new THREE.Vector3(),_cp=new THREE.Vector3(),_rot=new THREE.Matrix4(),_look=new THREE.Vector3(),_view=new THREE.Vector3(),_tgt=new THREE.Vector3(),_plane=new THREE.Plane(),_clip=new THREE.Vector4(),_q=new THREE.Vector4();
 let reflOn=false,reflScale=.5;
 const reflect=(hide)=>{if(!reflOn){U.uUseRefl.value=0;return}
  camera.updateMatrixWorld();_rp.set(0,0,0);_cp.setFromMatrixPosition(camera.matrixWorld);if(_cp.y<.05){U.uUseRefl.value=0;return}U.uUseRefl.value=1;
  _rot.extractRotation(camera.matrixWorld);_view.subVectors(_rp,_cp);_view.reflect(_n).negate();_view.add(_rp);
  _look.set(0,0,-1).applyMatrix4(_rot).add(_cp);_tgt.subVectors(_rp,_look);_tgt.reflect(_n).negate();_tgt.add(_rp);
  rcam.position.copy(_view);rcam.up.set(0,1,0).applyMatrix4(_rot).reflect(_n);rcam.lookAt(_tgt);rcam.far=camera.far;rcam.near=camera.near;rcam.updateMatrixWorld();rcam.projectionMatrix.copy(camera.projectionMatrix);
  const tm=U.uTexM.value;tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);tm.multiply(rcam.projectionMatrix);tm.multiply(rcam.matrixWorldInverse);
  _plane.setFromNormalAndCoplanarPoint(_n,_rp);_plane.applyMatrix4(rcam.matrixWorldInverse);_clip.set(_plane.normal.x,_plane.normal.y,_plane.normal.z,_plane.constant);
  const pm=rcam.projectionMatrix,e=pm.elements;_q.x=(Math.sign(_clip.x)+e[8])/e[0];_q.y=(Math.sign(_clip.y)+e[9])/e[5];_q.z=-1;_q.w=(1+e[10])/e[14];_clip.multiplyScalar(2/_clip.dot(_q));e[2]=_clip.x;e[6]=_clip.y;e[10]=_clip.z+1-.003;e[14]=_clip.w;
  water.visible=false;const hidden=[];if(hide)hide.forEach(h=>{if(h.visible){h.visible=false;hidden.push(h)}});
  const cur=renderer.getRenderTarget(),xr=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,rcam);renderer.setRenderTarget(cur);renderer.shadowMap.autoUpdate=xr;
  water.visible=true;hidden.forEach(h=>h.visible=true)};
 const resize=(w,h,hq)=>{reflOn=!!hq;const s=reflScale*(renderer.getPixelRatio());rt.setSize(Math.max(64,Math.round(w*s)),Math.max(64,Math.round(h*s)))};
 const waveH=(x,z,t,d)=>{const px=x,pz=z-d,A=U.uAmp.value;let y=0;for(const w of WAVES){const k=TAU/w[3],c=Math.sqrt(9.8/k),f=k*(w[0]*px+w[1]*pz-c*t);y+=(w[2]*A/k)*Math.sin(f)}return y};
 return {U,water,seabed,sky,refreshEnv,reflect,resize,waveH,skyMat};
};

/* ---------- particles ---------- */
const makeParticles=(scene,N=2000,additive=false)=>{
 const pos=new Float32Array(N*3),sa=new Float32Array(N*2),col=new Float32Array(N*3),P=[];for(let i=0;i<N;i++)P.push({l:0});let h=0;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aSA',new THREE.BufferAttribute(sa,2).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aCol',new THREE.BufferAttribute(col,3).setUsage(THREE.DynamicDrawUsage));
 const mat=new THREE.ShaderMaterial({uniforms:{uScale:{value:400}},transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
  vertexShader:`attribute vec2 aSA;attribute vec3 aCol;uniform float uScale;varying float vA;varying vec3 vC;void main(){vA=aSA.y;vC=aCol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSA.x*uScale/max(-mv.z,.5);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);if(d>.5)discard;float a=smoothstep(.5,.1,d)*vA;gl_FragColor=vec4(vC,a);
${OUT}}`});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=3;scene.add(pts);
 const emit=(x,y,z,vx,vy,vz,life,s0,s1,c,k,a)=>{const p=P[h];h=(h+1)%N;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.l=life;p.m=life;p.s0=s0;p.s1=s1;p.r=c.r;p.g=c.g;p.b=c.b;p.k=k||0;p.a=a===undefined?1:a};
 const update=(dt,ws=0,waterY=0)=>{for(let i=0;i<N;i++){const p=P[i],j=i*3;if(p.l<=0){sa[i*2]=0;continue}p.l-=dt;
  if(p.k===1){p.vy-=15*dt;if(p.y<waterY&&p.vy<0)p.l=Math.min(p.l,.06)}else if(p.k===0){const d=Math.pow(.3,dt);p.vx*=d;p.vz*=d}else if(p.k===2){p.vy+=(1.8-p.vy)*dt*3;p.vx*=Math.pow(.5,dt);if(p.y>waterY-.05)p.l=0}else if(p.k===3){const d=Math.pow(.1,dt);p.vx*=d;p.vy*=d;p.vz*=d}else if(p.k===4){p.vy-=14*dt}else if(p.k===5){p.vy+=.4*dt}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=(p.vz+ws)*dt;const t=1-p.l/p.m;pos[j]=p.x;pos[j+1]=p.y;pos[j+2]=p.z;sa[i*2]=lerp(p.s0,p.s1,t);sa[i*2+1]=p.a*(p.k===0?(1-t)*(1-t):p.k===5?Math.sin(t*Math.PI):1-t*t);col[j]=p.r;col[j+1]=p.g;col[j+2]=p.b}
  g.attributes.position.needsUpdate=true;g.attributes.aSA.needsUpdate=true;g.attributes.aCol.needsUpdate=true};
 return {emit,update,mat,pts}};

/* ---------- geometry utils ---------- */
const mergeGeos=list=>{const P=[],N=[],UV=[];for(const it of list){let g=it.g||it;g=g.index?g.toNonIndexed():g.clone();if(it.m)g.applyMatrix4(it.m);if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv?g.attributes.uv.array:null;
  for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length/3;i++){if(it.uv){UV.push(it.uv[0],it.uv[1])}else if(uv){UV.push(uv[i*2],uv[i*2+1])}else UV.push(0,0)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));return g};
const triGeo=(pts)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();return g};
const body=(prof,seg,sx=1,sy=1)=>{const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(Math.max(p[0],.0005),p[1])),seg);g.rotateX(Math.PI/2);g.scale(sx,sy,1);return g};
const capsule=(r1,r2,len,seg=12)=>{const P=[];for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;P.push(new THREE.Vector2(Math.max(.0005,Math.sin(a)*r1),r1*Math.cos(a)))}for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;P.push(new THREE.Vector2(Math.max(.0005,Math.cos(a)*r2),-len+r2-r2*Math.sin(a)))}
 P.sort((a,b)=>a.y-b.y);return new THREE.LatheGeometry(P,seg)};
/* bending shader: axis 'x' lateral or 'y' vertical along +z tail */
const bendMat=(mat,axis,freq,amp,z0,z1,k=4)=>{mat.onBeforeCompile=sh=>{sh.uniforms.uTime=FT;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float ph_=0.;
 #ifdef USE_INSTANCING
 ph_=instanceMatrix[3].x*3.1+instanceMatrix[3].y*1.7+instanceMatrix[3].z*.9;
 #else
 ph_=modelMatrix[3].x*.7+modelMatrix[3].z*.3;
 #endif
 float bw_=sin(uTime*${freq.toFixed(2)}+ph_-position.z*${k.toFixed(2)})*${amp.toFixed(3)}*smoothstep(${z0.toFixed(2)},${z1.toFixed(2)},position.z);
 transformed.${axis}+=bw_;`)};mat.customProgramCacheKey=()=>'bend'+axis+freq+amp+z0+z1;return mat};

/* ---------- fauna ---------- */
const eye=(g,x,y,r)=>{g.fillStyle='#111';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.3,0,TAU);g.fill()};
const FISH={
 tang:{sy:1.45,draw:(g,w,h)=>{g.fillStyle='#ffd21a';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.5,'rgba(255,170,0,.25)');gr.addColorStop(1,'rgba(255,255,255,.35)');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,h*.06,w,h*.03)}},
 regal:{sy:1.25,draw:(g,w,h)=>{g.fillStyle='#1d58d8';g.fillRect(0,0,w,h);g.fillStyle='#0b1230';g.beginPath();g.moveTo(w*.3,h*.85);g.bezierCurveTo(w*.35,h*.4,w*.65,h*.4,w*.7,h*.85);g.lineTo(w*.6,h*.85);g.bezierCurveTo(w*.58,h*.55,w*.42,h*.55,w*.4,h*.85);g.fill();g.fillStyle='#ffd21a';g.fillRect(0,0,w,h*.1)}},
 clown:{sy:1.1,draw:(g,w,h)=>{g.fillStyle='#ff6a00';g.fillRect(0,0,w,h);[.78,.52,.26].forEach(v=>{const y=(1-v)*h;g.fillStyle='#111';g.fillRect(0,y-h*.065,w,h*.13);g.fillStyle='#fff';g.fillRect(0,y-h*.05,w,h*.1)});g.fillStyle='#111';g.fillRect(0,0,w,h*.04)}},
 sardine:{sy:.85,draw:(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#eef3f7');gr.addColorStop(.3,'#b9c8d6');gr.addColorStop(.5,'#2a4a78');gr.addColorStop(.7,'#b9c8d6');gr.addColorStop(1,'#eef3f7');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(20,40,70,.6)';for(let i=0;i<6;i++){g.beginPath();g.arc(w*.36,h*(.25+i*.08),2.2,0,TAU);g.fill();g.beginPath();g.arc(w*.64,h*(.25+i*.08),2.2,0,TAU);g.fill()}}},
 parrot:{sy:1.15,draw:(g,w,h)=>{g.fillStyle='#22c7a9';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=(y/8)%2*6;x<w;x+=12){g.strokeStyle='rgba(255,120,190,.55)';g.lineWidth=1.5;g.beginPath();g.arc(x,y,5,0,Math.PI);g.stroke()}g.fillStyle='#ff7ab8';g.fillRect(0,0,w,h*.08)}},
 snapper:{sy:1.15,draw:(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#ffe0d8');gr.addColorStop(.5,'#e8433a');gr.addColorStop(1,'#ffe0d8');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,220,80,.7)';g.fillRect(w*.2,0,w*.05,h);g.fillRect(w*.75,0,w*.05,h)}}
};
const fishTex={};
const fishGeoCache={};
const fishGeo=k=>fishGeoCache[k]||(fishGeoCache[k]=(()=>{const sp=FISH[k],prof=[[0,-.5],[.05,-.48],[.11,-.42],[.16,-.3],[.185,-.14],[.18,.04],[.14,.2],[.085,.33],[.04,.42],[.028,.46]];
 const b=body(prof,16,.5,sp.sy);const tail=triGeo([0,.04,.43, 0,.24,.64, 0,0,.55, 0,.04,.43, 0,0,.55, 0,-.04,.43, 0,-.04,.43, 0,0,.55, 0,-.24,.64]);
 const dorsal=triGeo([0,.16*sp.sy,-.18, 0,.3*sp.sy,.02, 0,.15*sp.sy,.16, 0,.16*sp.sy,-.18, 0,.15*sp.sy,.16, 0,.12*sp.sy,.24]);const anal=triGeo([0,-.15*sp.sy,.02, 0,-.25*sp.sy,.12, 0,-.12*sp.sy,.24]);
 const pect=triGeo([.07,-.02,-.2, .2,-.08,-.06, .07,-.06,-.1, -.07,-.02,-.2, -.07,-.06,-.1, -.2,-.08,-.06]);
 return mergeGeos([b,{g:tail,uv:[.5,.97]},{g:dorsal,uv:[.5,.5]},{g:anal,uv:[.02,.5]},{g:pect,uv:[.25,.3]}])})());
const fishMat=k=>{if(!fishTex[k]){const t=ctex(128,128,(g,w,h)=>{FISH[k].draw(g,w,h);eye(g,w*.25,h*.9,4);eye(g,w*.75,h*.9,4)});fishTex[k]=bendMat(MS('#ffffff',.35,.15,{map:t,side:THREE.DoubleSide}),'x',13,.07,-.1,.6,5)}return fishTex[k]};
const school=(k,n)=>{const im=new THREE.InstancedMesh(fishGeo(k),fishMat(k),n);im.frustumCulled=false;const ph=[];for(let i=0;i<n;i++)ph.push([Math.random()*TAU,rnd(.5,1.2),rnd(-.7,.7),rnd(.7,1.4),rnd(.25,.45)]);const g=new THREE.Group();g.add(im);g.userData={im,ph,r:rnd(1.2,2.4)};return under(g)};
const _d=new THREE.Object3D();
const animSchool=(g,T)=>{const u=g.userData;for(let i=0;i<u.ph.length;i++){const p=u.ph[i],a=T*p[1]*.6+p[0];_d.position.set(Math.cos(a)*u.r*p[3],Math.sin(a*1.3+p[0])*.5+p[2],Math.sin(a)*u.r*p[3]*.7);_d.rotation.set(Math.sin(T+i)*.1,-a+Math.PI,0);const s=p[4];_d.scale.set(s,s,s);_d.updateMatrix();u.im.setMatrixAt(i,_d.matrix)}u.im.instanceMatrix.needsUpdate=true};
const counter=(top,side,belly,extra)=>(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,belly);gr.addColorStop(.28,belly);gr.addColorStop(.38,side);gr.addColorStop(.5,top);gr.addColorStop(.62,side);gr.addColorStop(.72,belly);gr.addColorStop(1,belly);g.fillStyle=gr;g.fillRect(0,0,w,h);if(extra)extra(g,w,h)};
const dolphinGeo=geo('dolphinG',()=>{const prof=[[0,-1.3],[.035,-1.24],[.055,-1.12],[.08,-1.03],[.17,-.95],[.26,-.76],[.32,-.46],[.335,-.15],[.31,.2],[.235,.55],[.13,.86],[.075,1.04],[.06,1.14]];const b=body(prof,22,.88,1);
 const dors=triGeo([0,.28,-.18, 0,.3,.32, 0,.62,.18, 0,.62,.18, 0,.3,.32, 0,.72,.42]);const fl=triGeo([.05,0,1.1, .58,-.02,1.36, .1,0,1.3, -.05,0,1.1, -.1,0,1.3, -.58,-.02,1.36, .05,0,1.1, .1,0,1.3, -.1,0,1.3, .05,0,1.1, -.1,0,1.3, -.05,0,1.1]);
 const pec=triGeo([.24,-.17,-.5, .55,-.36,-.18, .26,-.2,-.3, -.24,-.17,-.5, -.26,-.2,-.3, -.55,-.36,-.18]);return mergeGeos([b,{g:dors,uv:[.5,.5]},{g:fl,uv:[.5,.95]},{g:pec,uv:[.4,.3]}])});
const dolphinMat=geo('dolphinM',()=>bendMat(MS('#ffffff',.32,.05,{map:ctex(256,256,counter('#3f4c5a','#7f8e9c','#e7ecf0',(g,w,h)=>{eye(g,w*.24,h*.88,4);eye(g,w*.76,h*.88,4);g.strokeStyle='rgba(30,40,50,.4)';g.lineWidth=2;g.beginPath();g.moveTo(w*.15,h*.93);g.lineTo(w*.25,h*.9);g.stroke()})),side:THREE.DoubleSide}),'y',7,.13,.2,1.3,2));
const dolphin=()=>{const m=new THREE.Mesh(dolphinGeo,dolphinMat);return m};
const sharkGeo=geo('sharkG',()=>{const prof=[[0,-1.55],[.09,-1.42],[.19,-1.2],[.29,-.9],[.36,-.5],[.38,-.1],[.33,.35],[.22,.8],[.12,1.1],[.075,1.26]];const b=body(prof,22,.82,.95);
 const dors=triGeo([0,.3,-.38, 0,.3,.22, 0,1.02,.1, 0,1.02,.1, 0,.3,.22, 0,.95,.2]);const tail=triGeo([0,.05,1.18, 0,.82,1.72, 0,0,1.45, 0,-.05,1.22, 0,0,1.45, 0,-.48,1.58]);
 const pec=triGeo([.26,-.22,-.55, .95,-.6,-.05, .28,-.26,-.18, -.26,-.22,-.55, -.28,-.26,-.18, -.95,-.6,-.05]);const d2=triGeo([0,.18,.75, 0,.18,.95, 0,.36,.92]);return mergeGeos([b,{g:dors,uv:[.5,.5]},{g:tail,uv:[.5,.97]},{g:pec,uv:[.42,.4]},{g:d2,uv:[.5,.8]}])});
const sharkMat=geo('sharkM',()=>bendMat(MS('#ffffff',.42,.05,{map:ctex(256,256,counter('#55626f','#7c8996','#eef1f3',(g,w,h)=>{eye(g,w*.26,h*.84,3);eye(g,w*.74,h*.84,3);g.strokeStyle='rgba(40,50,60,.55)';g.lineWidth=1.6;for(let i=0;i<5;i++){[.3,.7].forEach(u=>{g.beginPath();g.moveTo(w*u,h*(.66+i*.025));g.lineTo(w*(u+(u<.5?-.06:.06)),h*(.66+i*.025));g.stroke()})}})),side:THREE.DoubleSide}),'x',4,.16,-.2,1.6,1.5));
const shark=()=>new THREE.Mesh(sharkGeo,sharkMat);
const whaleGeo=geo('whaleG',()=>{const prof=[[0,-6],[.7,-5.75],[1.3,-5.1],[1.75,-3.9],[1.95,-2.4],[1.9,-.5],[1.6,1.5],[1.05,3.3],[.5,4.8],[.32,5.4]];const b=body(prof,26,.92,.84);
 const pec=triGeo([1.4,-.9,-2.6, 5.4,-2.3,-.9, 1.6,-1.1,-1.2, 5.4,-2.3,-.9, 4.9,-2.25,-.5, 1.6,-1.1,-1.2, -1.4,-.9,-2.6, -1.6,-1.1,-1.2, -5.4,-2.3,-.9, -5.4,-2.3,-.9, -1.6,-1.1,-1.2, -4.9,-2.25,-.5]);
 const fl=triGeo([.3,0,5.3, 2.4,.05,6.6, .4,0,6.1, -.3,0,5.3, -.4,0,6.1, -2.4,.05,6.6, .3,0,5.3, .4,0,6.1, -.4,0,6.1, .3,0,5.3, -.4,0,6.1, -.3,0,5.3]);const dh=triGeo([0,1.3,2.2, 0,1.3,2.9, 0,1.62,2.85]);
 return mergeGeos([b,{g:pec,uv:[.05,.4]},{g:fl,uv:[.5,.97]},{g:dh,uv:[.5,.6]}])});
const whaleMat=geo('whaleM',()=>bendMat(MS('#ffffff',.55,.02,{map:ctex(256,256,counter('#26303d','#3a4655','#cfd6dc',(g,w,h)=>{g.strokeStyle='rgba(40,50,60,.6)';g.lineWidth=1.4;for(let i=0;i<26;i++){const x=i<13?w*(.02+i*.022):w*(.98-(i-13)*.022);g.beginPath();g.moveTo(x,h*.95);g.lineTo(x,h*.55);g.stroke()}for(let i=0;i<40;i++){g.fillStyle='rgba(220,225,230,.25)';g.beginPath();g.arc(Math.random()*w,Math.random()*h*.6,rnd(1,4),0,TAU);g.fill()}eye(g,w*.2,h*.82,3);eye(g,w*.8,h*.82,3)})),side:THREE.DoubleSide}),'y',1.8,.45,1,6.6,.35));
const whale=()=>new THREE.Mesh(whaleGeo,whaleMat);
const turtle=()=>{const g=new THREE.Group();const st=ctex(256,256,(c,w,h)=>{c.fillStyle='#5a4a26';c.fillRect(0,0,w,h);const pts=[];for(let i=0;i<14;i++)pts.push([Math.random()*w,Math.random()*h]);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){let a=1e9,b=1e9;for(const p of pts){const d=Math.hypot(p[0]-x,p[1]-y);if(d<a){b=a;a=d}else if(d<b)b=d}const e=b-a;c.fillStyle=e<5?'rgba(220,200,140,.55)':`rgba(${110+a*.6},${85+a*.4},${40},.35)`;c.fillRect(x,y,4,4)}});
 const sh=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,TAU,0,Math.PI/2),MS('#ffffff',.5,0,{map:st}));sh.scale.set(.55,.24,.72);g.add(sh);const pl=new THREE.Mesh(new THREE.CircleGeometry(1,24).rotateX(Math.PI/2),MS('#e8d8a0',.7));pl.scale.set(.54,1,.7);g.add(pl);
 const skin=MS('#8c9a62',.7,0,{map:ctex(64,64,(c)=>{c.fillStyle='#8c9a62';c.fillRect(0,0,64,64);for(let i=0;i<60;i++){c.fillStyle='rgba(60,70,40,.5)';c.fillRect(Math.random()*64,Math.random()*64,5,4)}})});
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),skin);hd.scale.set(1,.8,1.25);hd.position.set(0,.02,-.82);g.add(hd);g.userData.fl=[];
 const fsh=new THREE.Shape();fsh.moveTo(0,-.05);fsh.quadraticCurveTo(.35,-.12,.62,-.05);fsh.quadraticCurveTo(.4,.04,0,.07);fsh.closePath();const fg=new THREE.ShapeGeometry(fsh).rotateX(-Math.PI/2);
 [[-1,-.4,1],[1,-.4,1],[-1,.45,.55],[1,.45,.55]].forEach(([s,z,sc],i)=>{const p=new THREE.Group();p.position.set(s*.42,0,z);const f=new THREE.Mesh(fg,skin.clone());f.material.side=THREE.DoubleSide;f.scale.set(s*sc,1,sc);f.rotation.y=s*(i<2?.4:-.5);p.add(f);g.add(p);g.userData.fl.push(p)});return under(g)};
const mantaGeo=geo('mantaG',()=>{const NX=28,NZ=10,P=[],UV=[],I=[];for(let i=0;i<=NX;i++){const x=(i/NX*2-1)*2.1,s=Math.abs(x)/2.1;const zl=-1+1.35*Math.pow(s,1.6),zt=.95-1.1*Math.pow(s,.75)+.35*Math.pow(s,5);
  for(let j=0;j<=NZ;j++){const t=j/NZ,z=lerp(zl,zt,t),y=.14*(1-s*s)*Math.sin(Math.PI*t);P.push(x,y,z);UV.push(i/NX,1-t)}}
 for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const a=i*(NZ+1)+j,b=a+NZ+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g});
const mantaMat=geo('mantaM',()=>{const m=MS('#ffffff',.6,0,{map:ctex(256,128,(c,w,h)=>{c.fillStyle='#1d2433';c.fillRect(0,0,w,h);c.fillStyle='rgba(230,235,240,.75)';c.beginPath();c.ellipse(w*.36,h*.35,w*.08,h*.18,-.4,0,TAU);c.fill();c.beginPath();c.ellipse(w*.64,h*.35,w*.08,h*.18,.4,0,TAU);c.fill()}),side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=FT;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float ph_=modelMatrix[3].x*.5;transformed.y+=sin(uTime*1.8+ph_-abs(position.x)*.8)*.42*pow(abs(position.x)/2.1,1.4);`)};m.customProgramCacheKey=()=>'manta';return m});
const manta=()=>{const g=new THREE.Group();g.add(new THREE.Mesh(mantaGeo,mantaMat));const t=M(new THREE.CylinderGeometry(.01,.035,1.8,5),mantaMat,0,0,1.6);t.rotation.x=Math.PI/2;g.add(t);return under(g)};
const jelly=c=>{const g=new THREE.Group(),m=MS(c,.2,0,{transparent:true,opacity:.55,emissive:C(c),emissiveIntensity:1.3,side:THREE.DoubleSide,depthWrite:false});
 const bell=new THREE.Mesh(new THREE.LatheGeometry([[.02,.32],[.22,.3],[.38,.2],[.48,.04],[.5,-.02],[.44,-.04]].map(p=>new THREE.Vector2(p[0],p[1])),28),m);g.add(bell);
 const am=MS(c,.3,0,{transparent:true,opacity:.45,emissive:C(c),emissiveIntensity:1,side:THREE.DoubleSide,depthWrite:false});for(let i=0;i<4;i++){const a=i/4*TAU,pts=[];for(let k=0;k<=10;k++)pts.push(V3(Math.cos(a)*.08+Math.sin(k*.9+i)*.06,-k*.12,Math.sin(a)*.08+Math.cos(k*.8+i)*.06));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.03,5),am))}
 const lm=new THREE.LineBasicMaterial({color:C(c),transparent:true,opacity:.6});for(let i=0;i<14;i++){const a=i/14*TAU,pts=[];for(let k=0;k<=12;k++)pts.push(V3(Math.cos(a)*.45+Math.sin(k*.7+i)*.04,-.03-k*.14,Math.sin(a)*.45+Math.cos(k*.6+i)*.04));g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lm))}
 g.userData.bell=bell;return under(g)};
const coralCols=['#ff6f91','#ff9f43','#c56cf0','#ffd23f','#ff4d6d','#3ae0c5','#ff8a5c','#f5f0e0'];
const staghorn=(col,depth=3)=>{const g=new THREE.Group(),m=MS(col,.75,0,{flatShading:false});const br=(p,len,r,d)=>{const c=new THREE.Mesh(geo('stg',()=>new THREE.CylinderGeometry(.7,1,1,6).translate(0,.5,0)),m);c.scale.set(r,len,r);p.add(c);if(d<=0){const t=M(geo('stgt',()=>new THREE.SphereGeometry(1,6,4)),MS('#ffffff',.7),0,1,0);t.scale.set(1,.6/len*r*1.2,1);c.add(t);return}
 const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++){const s=new THREE.Group();s.position.y=1;s.rotation.set(rnd(-.7,.7),Math.random()*TAU,rnd(-.7,.7));s.scale.set(1/r,1/len,1/r);c.add(s);const s2=new THREE.Group();s2.scale.set(1,1,1);s.add(s2);br(s2,len*rnd(.55,.8),r*.75,d-1)}};br(g,rnd(.5,.8),.07,depth);return g};
const brainTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#d9b77a';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,80,40,.55)';g.lineWidth=3;for(let i=0;i<40;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<30;k++){x+=Math.cos(k*.4+i)*6;y+=Math.sin(k*.5+i*2)*6;g.lineTo(x,y)}g.stroke()}});
const fanTex=ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;for(let i=0;i<14;i++){const a=Math.PI*(i/13);g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2+Math.cos(a)*w*.5,h-Math.sin(a)*h*.95);g.stroke()}for(let r=10;r<64;r+=7){g.beginPath();g.arc(w/2,h,r*1.5,Math.PI,TAU);g.stroke()}});
const coralCluster=()=>{const g=new THREE.Group(),n=5+Math.floor(Math.random()*6);g.userData.sway=[];
 for(let i=0;i<n;i++){const x=rnd(-2.6,2.6),z=rnd(-2.6,2.6),t=Math.random();let o;
  if(t<.3){o=staghorn(pick(coralCols),Math.random()<.5?2:3)}
  else if(t<.5){o=new THREE.Mesh(geo('brainG',()=>new THREE.SphereGeometry(1,24,14,0,TAU,0,Math.PI/2)),MS(pick(['#d9b77a','#c9a6e0','#a8d08a']),.85,0,{map:brainTex}));o.scale.set(rnd(.4,.8),rnd(.3,.5),rnd(.4,.8))}
  else if(t<.65){o=new THREE.Mesh(geo('fanG',()=>new THREE.PlaneGeometry(1.4,1.2).translate(0,.6,0)),MS(pick(['#c56cf0','#ff6f91','#ffb347']),.8,0,{map:fanTex,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));o.rotation.y=Math.random()*3;g.userData.sway.push(o)}
  else if(t<.8){o=new THREE.Group();const m=MS(pick(['#ff7ab8','#ffd2a0','#8af0d0']),.6,0,{emissive:C('#401020'),emissiveIntensity:.2});for(let k=0;k<26;k++){const c=new THREE.Mesh(geo('anT',()=>new THREE.CylinderGeometry(.012,.03,.4,4).translate(0,.2,0)),m);c.position.set(rnd(-.15,.15),.1,rnd(-.15,.15));c.rotation.set(rnd(-.6,.6),0,rnd(-.6,.6));o.add(c)}o.add(M(geo('anB',()=>new THREE.CylinderGeometry(.18,.22,.15,10)),MS('#b04a6a',.7),0,.05,0));g.userData.sway.push(o)}
  else if(t<.9){o=new THREE.Mesh(geo('tbl',()=>new THREE.CylinderGeometry(1,.15,.12,14)),MS(pick(['#a8c8a0','#e0c8a8','#b8a0d8']),.8));o.scale.setScalar(rnd(.5,1));o.position.y=.4}
  else{o=new THREE.Group();for(let k=0;k<6;k++){const l=new THREE.Mesh(geo('kelp',()=>new THREE.PlaneGeometry(.14,2.2,1,6).translate(0,1.1,0)),MS('#3e7a3a',.8,0,{side:THREE.DoubleSide}));l.position.set(rnd(-.3,.3),0,rnd(-.3,.3));l.rotation.y=Math.random()*3;o.add(l)}g.userData.sway.push(o)}
  o.position.x=x;o.position.z=z;if(!o.position.y)o.position.y=0;g.add(o)}
 const rk=new THREE.Mesh(geo('crk',()=>new THREE.IcosahedronGeometry(1,1)),MS('#7a7064',.95,0,{flatShading:true}));rk.scale.set(1.3,.5,1);rk.position.y=-.1;g.add(rk);return under(g)};
const swayCluster=(g,T)=>g.userData.sway.forEach((s,i)=>{s.rotation.z=Math.sin(T*1.2+i)*.1;s.rotation.x=Math.cos(T*.9+i)*.06});
const gullGeo=geo('gullG',()=>body([[0,-.26],[.04,-.23],[.07,-.16],[.085,-.05],[.08,.06],[.05,.18],[.02,.28],[.01,.32]],12,.9,1));
const gullMat=geo('gullM',()=>MS('#ffffff',.6));
const wingMat=geo('wingM',()=>MS('#ffffff',.6,0,{side:THREE.DoubleSide,map:ctex(128,32,(g,w,h)=>{g.fillStyle='#f4f6f8';g.fillRect(0,0,w,h);g.fillStyle='#9aa6b2';g.fillRect(0,0,w,h*.65);g.fillStyle='#1b1d22';g.fillRect(w*.78,0,w*.22,h)})}));
const gull=()=>{const b=new THREE.Group();b.add(new THREE.Mesh(gullGeo,gullMat));b.add(M(geo('beak',()=>new THREE.ConeGeometry(.018,.08,6).rotateX(-Math.PI/2)),MS('#f2b81a',.5),0,.005,-.29));
 const ws=new THREE.Shape();ws.moveTo(0,-.06);ws.lineTo(.36,-.04);ws.lineTo(.36,.08);ws.lineTo(0,.08);const wg=new THREE.ShapeGeometry(ws).rotateX(-Math.PI/2);
 const os=new THREE.Shape();os.moveTo(0,-.04);os.quadraticCurveTo(.25,-.02,.42,.09);os.lineTo(0,.08);const og=new THREE.ShapeGeometry(os).rotateX(-Math.PI/2);
 b.userData.w=[-1,1].map(s=>{const inn=new THREE.Group();inn.position.set(s*.05,.02,-.03);inn.scale.x=s;const m1=new THREE.Mesh(wg,wingMat);inn.add(m1);const out=new THREE.Group();out.position.x=.36;inn.add(out);out.add(new THREE.Mesh(og,wingMat));b.add(inn);return [inn,out]});
 b.add(M(geo('gtail',()=>new THREE.ConeGeometry(.06,.16,3).rotateX(Math.PI/2)),gullMat,0,0,.34));return b};
const flapGull=(b,T,ph,glide)=>{const a=glide?.05+Math.sin(T*1.5+ph)*.05:Math.sin(T*8+ph)*.55;b.userData.w.forEach(([i,o])=>{i.rotation.z=a;o.rotation.z=a*.6})};

/* ---------- human figure ---------- */
const HUMAN=(o={})=>{const skin=MS(o.skin||'#d9a07a',.55,0),suit=MS(o.suit||'#1f6fd1',.45),hairM=MS(o.hair||'#2b1d14',.8),shirt=o.shirt?MS(o.shirt,.75):null,trunk=shirt||skin;
 const root=new THREE.Group(),J={};const jn=(name,parent,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);J[name]=g;return g};
 const hips=jn('hips',root,0,0,0);const pel=M(new THREE.SphereGeometry(1,16,12),suit);pel.scale.set(.165,.11,.11);hips.add(pel);
 const spine=jn('spine',hips,0,.06,0);const tor=new THREE.Mesh(new THREE.LatheGeometry([[.001,0],[.13,.0],[.14,.08],[.135,.18],[.15,.3],[.17,.4],[.16,.47],[.09,.52],[.001,.53]].map(p=>new THREE.Vector2(p[0],p[1])),18),trunk);tor.scale.set(1,1,.68);spine.add(tor);
 if(o.chest!==false&&!shirt){const pec=M(new THREE.SphereGeometry(1,12,8),skin,0,.37,-.06);pec.scale.set(.15,.06,.06);spine.add(pec)}
 const neck=jn('neck',spine,0,.52,0);neck.add(M(new THREE.CylinderGeometry(.045,.05,.08,10),skin,0,.04,0));
 const head=jn('head',neck,0,.08,0);const hd=M(new THREE.SphereGeometry(.1,20,16),skin,0,.1,0);hd.scale.set(.9,1.12,1);head.add(hd);
 const hr=M(new THREE.SphereGeometry(.104,20,12,0,TAU,0,Math.PI*.55),hairM,0,.115,.008);hr.scale.set(.92,1.1,1.04);hr.rotation.x=.25;head.add(hr);
 head.add(M(geo('nose',()=>new THREE.ConeGeometry(.016,.04,6).rotateX(-Math.PI/2)),skin,0,.09,-.1));[-1,1].forEach(s=>head.add(M(geo('ear',()=>new THREE.SphereGeometry(.022,8,6)),skin,s*.088,.1,0)));
 if(o.glasses){head.add(M(geo('gls',()=>new THREE.BoxGeometry(.17,.035,.03)),MS('#0c1420',.05,.6),0,.12,-.088))}
 if(o.cap){const cp=M(new THREE.SphereGeometry(.108,18,10,0,TAU,0,Math.PI*.5),MS(o.cap,.6),0,.13,0);head.add(cp);head.add(M(geo('visor',()=>new THREE.CylinderGeometry(.1,.1,.012,16,1,false,0,Math.PI).rotateY(Math.PI/2)),MS(o.cap,.6),0,.13,-.06))}
 const arm=(s)=>{const sh=jn('sh'+s,spine,s*.19,.45,0);const ua=M(capsule(.05,.042,.29),trunk===skin?skin:shirt,0,0,0);sh.add(ua);if(shirt){}const el=jn('el'+s,sh,0,-.29,0);el.add(M(capsule(.042,.033,.26),skin));const hand=jn('hand'+s,el,0,-.27,0);const hm=M(new THREE.SphereGeometry(1,10,8),skin,0,-.05,0);hm.scale.set(.035,.07,.022);hand.add(hm)};
 arm(-1);arm(1);
 const leg=(s)=>{const hp=jn('hip'+s,hips,s*.09,-.04,0);hp.add(M(capsule(.075,.055,.43),skin));const sw=M(new THREE.SphereGeometry(1,12,8),suit,0,-.04,0);sw.scale.set(.08,.08,.08);hp.add(sw);const kn=jn('kn'+s,hp,0,-.43,0);kn.add(M(capsule(.055,.04,.42),skin));const an=jn('an'+s,kn,0,-.43,0);const ft=M(new THREE.SphereGeometry(1,10,8),skin,0,-.03,-.06);ft.scale.set(.045,.035,.12);an.add(ft)};
 leg(-1);leg(1);
 root.traverse(c=>{if(c.isMesh){c.castShadow=true}});
 const setPose=(p)=>{for(const k in J){const r=p[k]||[0,0,0];J[k].rotation.set(r[0],r[1],r[2])}};
 const blend=(a,b,t)=>{const out={};const ks=new Set([...Object.keys(a),...Object.keys(b)]);ks.forEach(k=>{const x=a[k]||[0,0,0],y=b[k]||[0,0,0];out[k]=[lerp(x[0],y[0],t),lerp(x[1],y[1],t),lerp(x[2],y[2],t)]});return out};
 return {root,J,setPose,blend}};
const POSES={
 stand:{'sh-1':[0,0,-.12],sh1:[0,0,.12],el1:[.15,0,0],'el-1':[.15,0,0]},
 sit:{'hip-1':[1.45,0,-.05],hip1:[1.45,0,.05],'kn-1':[-1.4,0,0],kn1:[-1.4,0,0],'sh-1':[.9,0,-.15],sh1:[.9,0,.15],'el-1':[.5,0,0],el1:[.5,0,0],spine:[-.1,0,0]},
 standDrive:{'sh-1':[.95,0,-.12],sh1:[.95,0,.12],'el-1':[.45,0,0],el1:[.45,0,0],'kn-1':[-.15,0,0],kn1:[-.15,0,0],'hip-1':[.1,0,0],hip1:[.1,0,0]},
 ready:{'sh-1':[-.5,0,-.2],sh1:[-.5,0,.2],'el-1':[.2,0,0],el1:[.2,0,0],'hip-1':[.35,0,0],hip1:[.35,0,0],'kn-1':[-.7,0,0],kn1:[-.7,0,0],an1:[.35,0,0],'an-1':[.35,0,0],spine:[-.35,0,0]},
 reach:{'sh-1':[3.05,0,-.1],sh1:[3.05,0,.1],spine:[.05,0,0],neck:[-.2,0,0]},
 swan:{'sh-1':[.2,0,-1.45],sh1:[.2,0,1.45],spine:[.15,0,0],neck:[.2,0,0]},
 tuck:{'hip-1':[2.2,0,-.05],hip1:[2.2,0,.05],'kn-1':[-2.3,0,0],kn1:[-2.3,0,0],'sh-1':[1.4,0,.2],sh1:[1.4,0,-.2],'el-1':[1.6,0,0],el1:[1.6,0,0],spine:[-.6,0,0],neck:[-.4,0,0]},
 pike:{'hip-1':[2.3,0,0],hip1:[2.3,0,0],'sh-1':[2.3,0,-.05],sh1:[2.3,0,.05],spine:[-.5,0,0]},
 dive:{'sh-1':[3.14,0,-.04],sh1:[3.14,0,.04],'el-1':[0,0,0],el1:[0,0,0],neck:[-.15,0,0],an1:[-.6,0,0],'an-1':[-.6,0,0]},
 flail:{'sh-1':[2.2,0,-1],sh1:[2.6,0,1.1],'el-1':[1,0,0],el1:[.6,0,0],'hip-1':[.8,0,-.2],hip1:[.2,0,.2],'kn-1':[-1.2,0,0],kn1:[-.4,0,0]},
 swim:{'sh-1':[2.6,0,-.4],sh1:[2.6,0,.4],'el-1':[.3,0,0],el1:[.3,0,0],'kn-1':[-.3,0,0],kn1:[-.1,0,0]},
 cheer:{'sh-1':[2.8,0,-.5],sh1:[2.8,0,.5],'el-1':[.3,0,0],el1:[.3,0,0]}
};

/* ---------- audio helpers ---------- */
const makeAudio=()=>{const A={ctx:null,bus:{},WN:null,BN:null};
 A.init=(gains)=>{if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return false}try{const ac=new(window.AudioContext||window.webkitAudioContext)();A.ctx=ac;const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);['sfx','mus','amb'].forEach(k=>{A.bus[k]=ac.createGain();A.bus[k].connect(comp)});
  const mk=br=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(br){v=(v+.02*w)/1.02;d[i]=v*3.5}else d[i]=w}return b};A.WN=mk(false);A.BN=mk(true);return true}catch(e){A.ctx=null;return false}};
 A.t=s=>A.ctx?A.ctx.currentTime+(s||0):0;
 A.tone=(f,d,type,v,f2,b,t0,att)=>{const ac=A.ctx;if(!ac)return;const t=t0||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);if(att){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att)}else g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(b||A.bus.sfx);o.start(t);o.stop(t+d+.05)};
 A.nz=(d,v,type,f,f2,b,t0,brown)=>{const ac=A.ctx;if(!ac)return;const t=t0||ac.currentTime,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=brown?A.BN:A.WN;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(b||A.bus.sfx);s.start(t,Math.random());s.stop(t+d)};
 A.loop=(brown,type,f,gain,bus)=>{const ac=A.ctx;const s=ac.createBufferSource();s.buffer=brown?A.BN:A.WN;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;const g=ac.createGain();g.gain.value=gain;s.connect(fl);fl.connect(g);g.connect(A.bus[bus||'amb']);s.start();return {fl,g}};
 return A};
const canVib=typeof navigator.vibrate==='function';
const iosTap=()=>{try{const l=document.createElement('label');l.ariaHidden='true';l.style.display='none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.appendChild(i);document.head.appendChild(l);l.click();l.remove()}catch(e){}};
const vibe=(on,p)=>{if(!on)return;try{if(canVib)navigator.vibrate(p);else iosTap()}catch(e){}};
