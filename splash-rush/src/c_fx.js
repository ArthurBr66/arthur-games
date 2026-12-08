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

