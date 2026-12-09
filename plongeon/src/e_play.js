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
