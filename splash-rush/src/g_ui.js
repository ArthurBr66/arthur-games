/* ===================== SPLASH RUSH v3 — menus ===================== */
const UPC=[300,800,2000,5000,12000];let gDrag=0;
const fmt=n=>Number(n).toLocaleString('fr-FR');
let misOpen=false;
const renderHome=()=>{$('mBest').textContent=fmt(S.best);$('mCoins').textContent=fmt(S.coins);$('mKeys').textContent=S.keys;$('mMul').textContent='x'+(S.mlevel+1);const P0=PILOTS[S.pilot]||PILOTS[0];$('mWho').textContent=S.name||P0.n;$('mAv').textContent=P0.n[0];$('mAv').style.background=P0.o.shirt;const dn=S.mset.filter(m=>m.done).length;$('mCount').textContent=dn+'/3';$('mBar').style.width=(S.mset.reduce((a,m)=>a+Math.min(1,m.p/m.n),0)/3*100)+'%';$('mPanel').classList.toggle('closed',!misOpen);
 $('gDot').hidden=!(BOATS.some((b,i)=>!S.own.includes(i)&&S.coins>=b.price)||PILOTS.some((p,i)=>!S.pilots.includes(i)&&S.coins>=p.price));$('uDot').hidden=!PK.some(k=>S.up[k]<5&&S.coins>=UPC[S.up[k]]);
 $('mList').innerHTML=S.mset.map(m=>`<div class="mi${m.done?' done':''}"><i></i><span>${mText(m)}</span><b>${m.done?'✓':fmt(Math.min(m.p,m.n))+'/'+fmt(m.n)}</b></div>`).join('');
 $('chalB').hidden=!CHAL;if(CHAL)$('chalB').textContent=(CHAL.n||'Un ami')+' te défie : '+fmt(CHAL.p)+' pts sur ce parcours';
 $('homeChest').hidden=!S.chests;$('homeChest').querySelector('span').textContent=S.chests};
const ownedPaints=b=>S.pown[b]||[0];
const bars=v=>`<div class="bars">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</div>`;
const renderGarage=()=>{$('gCoins').textContent=fmt(S.coins);$('tabB').classList.toggle('on',gTab==='boats');$('tabP').classList.toggle('on',gTab==='pilots');
 if(gTab==='pilots'){const p=PILOTS[gIdx],own=S.pilots.includes(gIdx);$('gName').textContent=p.n;$('gSub').textContent=p.s;$('gDots').innerHTML=PILOTS.map((_,i)=>`<i class="${i===gIdx?'on':''}"></i>`).join('');
  $('gStats').innerHTML=`<div style="grid-column:span 2"><span>Signature</span><b style="font-size:15px;white-space:normal">${p.t}</b></div><div><span>Rareté</span>${bars(1+Math.min(4,Math.floor(gIdx*.9)))}</div>`;
  $('gPaintsWrap').hidden=true;const a=$('gAct');a.className='play sm';a.disabled=false;
  if(!own){a.innerHTML=`DÉBLOQUER<small><i class="coin"></i>${fmt(p.price)}</small>`;a.disabled=S.coins<p.price}else if(S.pilot===gIdx){a.className='play sm tq';a.innerHTML='ÉQUIPÉ';a.disabled=true}else{a.className='play sm tq';a.innerHTML='CHOISIR'}
  const keep=S.pilot;S.pilot=gIdx;setBoat(S.boat,S.paint[S.boat]||0);S.pilot=keep;return}
 const b=BOATS[gIdx],own=S.own.includes(gIdx);$('gName').textContent=b.n;$('gSub').textContent=b.s;$('gDots').innerHTML=BOATS.map((_,i)=>`<i class="${i===gIdx?'on':''}"></i>`).join('');
 $('gStats').innerHTML=`<div><span>Multiplicateur</span><b>x${String(b.mult).replace('.',',')}</b></div><div><span>Style</span>${bars(b.st[1])}</div><div><span>Prestige</span>${bars(b.st[2])}</div>`;$('gPaintsWrap').hidden=false;
 const op=ownedPaints(gIdx);$('gPaints').innerHTML=b.paints.map((p,i)=>`<button class="sw${i===gPaint?' on':''}${own&&!op.includes(i)?' lock':''}" data-i="${i}" style="background:${p[1]}" aria-label="${p[0]}"></button>`).join('');
 const pp=paintPrice(gIdx,gPaint),pOwned=op.includes(gPaint);$('gPaintN').textContent=b.paints[gPaint][0]+(own&&!pOwned?' · '+fmt(pp)+' pièces':'');
 const a=$('gAct');a.className='play sm';a.disabled=false;if(!own){a.innerHTML=`ACHETER<small><i class="coin"></i>${fmt(b.price)}</small>`;a.disabled=S.coins<b.price}else if(!pOwned){a.innerHTML=`PEINDRE<small><i class="coin"></i>${fmt(pp)}</small>`;a.disabled=S.coins<pp}else if(S.boat===gIdx&&(S.paint[gIdx]||0)===gPaint){a.className='play sm tq';a.innerHTML='ÉQUIPÉ';a.disabled=true}else{a.className='play sm tq';a.innerHTML='CHOISIR'}
 setBoat(gIdx,gPaint)};
$('tabB').onclick=()=>{gTab='boats';gIdx=S.boat;gPaint=S.paint[gIdx]||0;SFX.click();renderGarage()};$('tabP').onclick=()=>{gTab='pilots';gIdx=S.pilot;SFX.click();renderGarage()};
$('gPaints').onclick=e=>{const b=e.target.closest('.sw');if(!b)return;gPaint=+b.dataset.i;SFX.click();buzz('ui');renderGarage()};
const gN=()=>gTab==='pilots'?PILOTS.length:BOATS.length;
$('gPrev').onclick=()=>{gIdx=(gIdx+gN()-1)%gN();gPaint=S.paint[gIdx]||0;SFX.click();renderGarage()};
$('gNext').onclick=()=>{gIdx=(gIdx+1)%gN();gPaint=S.paint[gIdx]||0;SFX.click();renderGarage()};
$('gAct').onclick=()=>{if(gTab==='pilots'){const p=PILOTS[gIdx];if(!S.pilots.includes(gIdx)){if(S.coins<p.price)return;S.coins-=p.price;S.pilots.push(gIdx);SFX.buy();buzz('buy');splash(0,.5,0,60,3)}else SFX.click();S.pilot=gIdx;save();renderGarage();return}
 const b=BOATS[gIdx];if(!S.own.includes(gIdx)){if(S.coins<b.price)return;S.coins-=b.price;S.own.push(gIdx);S.pown[gIdx]=[0];gPaint=0;S.boat=gIdx;S.paint[gIdx]=0;SFX.buy();buzz('buy');splash(0,.5,0,60,3)}
 else{const op=ownedPaints(gIdx);if(!op.includes(gPaint)){const pp=paintPrice(gIdx,gPaint);if(S.coins<pp)return;S.coins-=pp;S.pown[gIdx]=[...op,gPaint];SFX.buy();buzz('buy')}else SFX.click();S.boat=gIdx;S.paint[gIdx]=gPaint}save();renderGarage()};
const renderUps=()=>{$('uCoins').textContent=fmt(S.coins);$('ups').innerHTML=PK.map(k=>{const l=S.up[k],c=UPC[l];return `<div class="up"><canvas width="88" height="88" data-k="${k}"></canvas><div><b>${POW[k].n}</b><span>${POW[k].d} · ${dur(k).toFixed(1).replace('.',',')} s</span><div class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>${l<5?`<button class="play" data-u="${k}"${S.coins<c?' disabled':''}>+${String(POW[k].per).replace('.',',')} s<small><i class="coin"></i>${fmt(c)}</small></button>`:'<span class="chip">Max</span>'}</div>`}).join('');$('ups').querySelectorAll('canvas').forEach(c=>drawIcon(c.getContext('2d'),c.dataset.k,88))};
$('ups').onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const k=b.dataset.u,c=UPC[S.up[k]];if(S.coins<c)return;S.coins-=c;S.up[k]++;save();SFX.buy();buzz('buy');renderUps()};
const renderOpts=()=>{[['tSfx','sfx'],['tMus','mus'],['tVib','vib'],['tHq','hq']].forEach(([id,k])=>$(id).classList.toggle('on',!!S[k]));$('pName').value=S.name||''};
[['tSfx','sfx'],['tMus','mus'],['tVib','vib'],['tHq','hq']].forEach(([id,k])=>$(id).onclick=()=>{initAudio();S[k]=!S[k];save();setGains();renderOpts();SFX.click();if(k==='vib')buzz('ui');if(k==='hq'){setupPost();resize()}});
$('pName').oninput=e=>{S.name=e.target.value.slice(0,16);save()};
const renderBoard=()=>{$('bList').innerHTML=S.board.length?S.board.map((b,i)=>`<div class="br${i===0?' top':''}"><b>${i+1}</b><span>${fmt(b.s)} pts</span><em>${fmt(b.d)} m · ${new Date(b.t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</em></div>`).join(''):'<p class="note">Joue une course pour entrer dans ton classement.</p>';
 $('bStats').innerHTML=`<div><b>${fmt(S.stats.dist)} m</b><span>Distance totale</span></div><div><b>${fmt(S.stats.coinsTot)}</b><span>Pièces ramassées</span></div><div><b>${fmt(S.stats.chests)}</b><span>Coffres</span></div>`};
/* challenge link */
const shareRun=async()=>{const data={s:SEED,p:Math.floor(score),n:S.name||'Un ami'};const q=btoa(unescape(encodeURIComponent(JSON.stringify(data))));const url=location.origin+location.pathname+'?c='+q;
 const txt=`J’ai fait ${fmt(data.p)} points sur Splash Rush. Même parcours, à toi de me battre :`;
 try{if(navigator.share){await navigator.share({title:'Splash Rush',text:txt,url});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(txt+' '+url);toast('Lien copié','Envoie-le à tes amis')}catch(e){$('shareUrl').hidden=false;$('shareUrl').value=url;$('shareUrl').select();toast('Copie le lien ci-dessous','')}};
/* daily reward */
const DAILY=[{c:100},{c:200},{k:1},{c:400},{c:600},{k:2},{c:1500,k:1}];
const today=()=>new Date().toDateString();
const checkDaily=()=>{if(S.day===today())return false;const y=new Date(Date.now()-864e5).toDateString();S.streak=S.day===y?(S.streak%7)+1:1;S.day=today();save();
 $('dGrid').innerHTML=DAILY.map((r,i)=>`<div class="dd${i+1<S.streak?' got':''}${i+1===S.streak?' now':''}"><small>Jour ${i+1}</small><b>${r.c?'<i class="coin"></i>'+fmt(r.c):''}${r.k?'<i class="key"></i>'+r.k:''}</b></div>`).join('');show('daily');return true};
$('dGet').onclick=()=>{const r=DAILY[S.streak-1];S.coins+=r.c||0;S.keys+=r.k||0;save();SFX.buy();buzz('buy');show('home');renderHome()};
/* chest opening */
let chestFrom='home';
const openChest=()=>{if(!S.chests)return;S.chests--;const r=Math.random();let txt,sub;if(r<.55){const c=Math.round(rnd(150,600)/10)*10;S.coins+=c;txt=fmt(c)+' pièces';sub='Pas mal !'}else if(r<.82){S.keys++;txt='1 clé';sub='Elle te sauvera une course'}else if(r<.95){const c=1500;S.coins+=c;txt=fmt(c)+' pièces';sub='Gros lot !'}else{S.keys+=3;txt='3 clés';sub='Jackpot !'}
 save();const box=$('cBox');box.classList.remove('open');void box.offsetWidth;box.classList.add('open');$('cTxt').textContent=txt;$('cSub').textContent=sub;$('cMore').hidden=!S.chests;$('cMore').textContent='Ouvrir le suivant ('+S.chests+')';SFX.chest();buzz('chest')};
const showChest=from=>{chestFrom=from;show('chestM');openChest()};
$('cMore').onclick=openChest;$('cClose').onclick=()=>{if(chestFrom==='over'){show('over');$('oChest').hidden=!S.chests;$('oChest').querySelector('span').textContent=S.chests}else{show('home');renderHome()}};
$('oChest').onclick=()=>showChest('over');$('homeChest').onclick=()=>showChest('home');
$('misB').onclick=()=>{misOpen=!misOpen;SFX.click();renderHome()};$('whoB').onclick=()=>{$('gB').onclick();$('tabP').onclick()};
$('playB').onclick=startRun;$('againB').onclick=startRun;$('shareB').onclick=shareRun;$('chalB').onclick=startRun;
$('gB').onclick=()=>{initAudio();SFX.click();st='garage';camMode='garage';gTab='boats';gIdx=S.boat;gPaint=S.paint[gIdx]||0;show('garage');renderGarage()};
$('oG').onclick=()=>{toMenu();$('gB').onclick()};$('oM').onclick=()=>{SFX.click();toMenu()};
$('uB').onclick=()=>{initAudio();SFX.click();show('upg');renderUps()};$('oB').onclick=()=>{initAudio();SFX.click();show('opts');renderOpts()};$('bB').onclick=()=>{initAudio();SFX.click();show('board');renderBoard()};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{SFX.click();if(st==='garage'){st='menu';camMode='menu';setBoat(S.boat,S.paint[S.boat]||0)}show('home');renderHome()});
$('pauseB').onclick=e=>{e.stopPropagation();pause()};$('resB').onclick=resume;$('quitB').onclick=()=>{if(A.ctx)A.ctx.resume();toMenu()};
$('rvYes').onclick=()=>doRevive(true);$('rvAlt').onclick=()=>doRevive(false);$('rvNo').onclick=()=>{if(st==='revive')finish()};
const DEV=/[?&]dev/.test(location.search);document.addEventListener('visibilitychange',()=>{if(document.hidden&&!DEV)pause()});
let gd0=null;cv.addEventListener('pointerdown',e=>{if(st==='garage')gd0=e.clientX});addEventListener('pointermove',e=>{if(st==='garage'&&gd0!==null){gDrag+=(e.clientX-gd0)*.01;gd0=e.clientX}});addEventListener('pointerup',()=>gd0=null);

/* ---------- boot ---------- */
const resize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,S.hq?(TIER>=2?1.75:1.6):1.2);renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);renderer.shadowMap.enabled=true;camera.aspect=w/h;camera.updateProjectionMatrix();PT.mat.uniforms.uScale.value=h*dpr/(2*Math.tan(camera.fov*Math.PI/360));oc.resize(w,h,S.hq);if(composer){composer.setPixelRatio(dpr);composer.setSize(w,h);bloom&&bloom.setSize(w*dpr/2,h*dpr/2)}};
new ResizeObserver(resize).observe(cv);
let last=0,booted=false;
const loop=t=>{const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;try{if(!window.__freeze)update(dt)}catch(err){console.error(err)}
 try{oc.reflect([PT.pts,wakeMesh,shieldM])}catch(err){console.error(err)}if(composer)composer.render(dt);else renderer.render(scene,camera);requestAnimationFrame(loop)};
const boot2=()=>{if(booted)return;booted=true;chaser=buildChaser();chaser.visible=false;scene.add(chaser);
 blendBio(0,1,0);bioIdx=0;st='menu';prewarm();setBoat(S.boat,S.paint[S.boat]||0);renderHome();
 $('loading').classList.add('off');if(!checkDaily())show('home')};
window.__sr={step:(n,dt)=>{dt=dt||1/60;if(st==='pause')resume();for(let i=0;i<n;i++){T+=0;update(dt)}try{oc.reflect([PT.pts,wakeMesh,shieldM])}catch(e){}if(composer)composer.render(dt);else renderer.render(scene,camera);return {st,D:Math.round(D),score:Math.round(score),y:pl.y.toFixed(2),crash:pl.crash,why:pl.why}},get st(){return st},start:()=>startRun(),steer,jump,duck,get D(){return D},get score(){return score},ents:()=>ENT.length,setD:v=>{D=v},pow:k=>{PWR[k]=dur(k);if(k==='fly')skyCoins()},S,chase,pl,cam:camera,scene,spawn,laneX,get bloom(){return bloom},get composer(){return composer},renderer,WU,ENV};
if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>({S}));
LOAD.onProgress((d,t)=>{const el=$('ldT');if(el&&!booted)el.textContent='Chargement de l’océan… '+(t?Math.round(d/t*100):0)+' %'});
setupPost();resize();requestAnimationFrame(loop);
loadAssets().catch(e=>{console.error(e);assetsReady=true;onAssets()});
setTimeout(()=>{if(!booted){console.warn('asset timeout');onAssets()}},25000);
