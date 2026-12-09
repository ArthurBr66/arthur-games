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
