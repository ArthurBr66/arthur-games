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
