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

