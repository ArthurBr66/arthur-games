/* Shared boot: three.js r164 modules + asset helpers, then loads the classic game scripts listed in window.GAME_SCRIPTS */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';

window.THREE=THREE;
window.ADD={GLTFLoader,RGBELoader,EffectComposer,RenderPass,UnrealBloomPass,OutputPass,ShaderPass,SkeletonUtils,BufferGeometryUtils};

const PH='https://dl.polyhaven.org/file/ph-assets/',J='https://cdn.jsdelivr.net/gh/mrdoob/three.js@r164/examples/';
window.ASSET={
 ph:id=>`${PH}Models/gltf/1k/${id}/${id}_1k.gltf`,
 hdri:(id,r)=>`${PH}HDRIs/hdr/${r||'1k'}/${id}_${r||'1k'}.hdr`,
 tex:(id,m,r)=>`${PH}Textures/jpg/${r||'1k'}/${id}/${id}_${m}_${r||'1k'}.jpg`,
 j:p=>J+p};

/* quality tier: 2 desktop, 1 good phone, 0 weak */
const ua=navigator.userAgent,mobile=/iPhone|iPad|Android|Mobile/i.test(ua)||(navigator.maxTouchPoints>1&&/Mac/.test(ua)&&innerWidth<1100);
window.DEVICE={mobile,tier:mobile?1:2};

const P={total:0,done:0,fns:[]};
const tick=()=>P.fns.forEach(f=>{try{f(P.done,P.total)}catch(e){}});
const track=pr=>{P.total++;tick();return pr.finally(()=>{P.done++;tick()})};
const PHMAP={},mgr=new THREE.LoadingManager();mgr.setURLModifier(u=>{for(const k in PHMAP)if(u.endsWith('/'+k))return PHMAP[k];return u});
const gl=new GLTFLoader(mgr),rl=new RGBELoader(),tl=new THREE.TextureLoader();
gl.setCrossOrigin('anonymous');tl.setCrossOrigin('anonymous');
const cache={};
window.LOAD={
 onProgress:f=>{P.fns.push(f);f(P.done,P.total)},
 ph:(id,res)=>cache['ph:'+id]||(cache['ph:'+id]=track(fetch('https://api.polyhaven.com/files/'+id).then(r=>r.json()).then(f=>{const g=f.gltf[res||'1k'].gltf;for(const k in g.include)PHMAP[k]=g.include[k].url;return new Promise((ok,ko)=>gl.load(g.url,ok,undefined,ko))}))),
 gltf:url=>cache[url]||(cache[url]=track(new Promise((res,rej)=>gl.load(url,res,undefined,rej)))),
 hdr:url=>cache[url]||(cache[url]=track(new Promise((res,rej)=>rl.load(url,t=>{t.mapping=THREE.EquirectangularReflectionMapping;res(t)},undefined,rej)))),
 tex:(url,srgb)=>cache[url]||(cache[url]=track(new Promise((res,rej)=>tl.load(url,t=>{t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;res(t)},undefined,rej)))),
 /* Poly Haven PBR set: diffuse + normal (+ roughness) */
 pbr:(id,rough)=>Promise.all([LOAD.tex(ASSET.tex(id,'diff'),true),LOAD.tex(ASSET.tex(id,'nor_gl')),rough?LOAD.tex(ASSET.tex(id,'rough')):Promise.resolve(null)]).then(([map,normalMap,roughnessMap])=>({map,normalMap,roughnessMap}))
};

const addScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('script '+src));document.body.appendChild(s)});
(async()=>{try{for(const s of (window.GAME_SCRIPTS||[]))await addScript(s+(window.BUILD?'?v='+window.BUILD:''))}catch(e){console.error(e);const l=document.getElementById('ldT');if(l)l.textContent='Erreur de chargement : '+e.message}})();
