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

