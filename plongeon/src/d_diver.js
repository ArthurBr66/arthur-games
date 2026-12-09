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
