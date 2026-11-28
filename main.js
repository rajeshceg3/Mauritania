import {geoMercator,geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import states from './au-states.json';
import {places,route} from './data.js';
import {defs,landmark,scene,compass,southernCross} from './art.js';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let saved; try{saved=JSON.parse(localStorage.getItem('australia-atlas-v1')||'{}')}catch{saved={}}
let seen=new Set(Array.isArray(saved.seen)?saved.seen:[]), current=null, step=0, revealed=false, sound=false, audio=null, ambienceFilter=null, pan=0, frame=0, restoreFocus=null;
let storageOK=true; const write=()=>{saved={seen:[...seen],last:current?.id,step};try{localStorage.setItem('australia-atlas-v1',JSON.stringify(saved))}catch{storageOK=false}for(const ap of $$('.atlas-progress')){ap.hidden=seen.size===0;ap.textContent=seen.size===56?'All 56 collected':`${seen.size} collected`}};
const icons={back:'<path d="M19 12H5m6-6-6 6 6 6"/>',next:'<path d="M5 12h14m-6-6 6 6-6 6"/>',book:'<path d="M4 4h7q2 0 2 2v15q0-3-3-3H4Zm16 0h-5q-2 0-2 2m0 15q0-3 3-3h4Z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',sound:'<path d="M4 10h4l5-4v12l-5-4H4Zm12-2q5 4 0 8m3-11q8 7 0 14"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M3 6h1M3 12h1M3 18h1"/>',check:'<path d="m5 12 4 4L19 6"/>',moon:'<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z"/>',sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
$('#app').innerHTML=`<header><button class="wordmark" id="home" aria-label="Field atlas, return to the map">${compass}<span>Field atlas</span></button><div class="header-tools"><button id="theme" class="icon-button" aria-label="Switch to dark mode" aria-pressed="false">${icon('moon')}</button><button id="sound" class="icon-button" aria-label="Turn on ambient sound" aria-pressed="false">${icon('sound')}</button><button id="notebook" class="notebook-button">${icon('book')}<span>Notebook</span><i id="count">${seen.size}</i></button><button id="information" class="icon-button" aria-label="About this atlas and sources">${icon('info')}</button></div></header><main id="main"><section id="atlas" aria-label="Illustrated atlas of Australia"><div class="atlas-title"><h1>Aus<span class="brk">-<br></span><em>tralia.</em></h1><p>A continent of old light.</p><div class="atlas-stats"><span>14 places · 56 field notes</span><span class="atlas-progress" hidden></span></div><div class="title-mark">${compass}</div></div><div class="map-wrap" id="map"></div><div class="atlas-bottom"><p id="landing-caption">Take the long way.</p><div class="atlas-actions"><button class="secondary" id="places">${icon('list')} All places</button><button class="primary" id="begin"><span class="wide-label">Set out</span><span class="phone-label">Go</span> ${icon('next')}</button></div></div></section><section id="journey" aria-label="Place discovery" hidden><div class="scene-viewport" id="scene-area"><div id="scene-pan"></div><button id="hotspot" aria-label="Explore the illustration"><span></span></button><button class="pan-reset" id="pan-reset" hidden>Recenter</button><div class="scene-coordinates" id="scene-coordinates"></div></div><article class="story"><button class="back-link" id="return">${icon('back')} Atlas</button><p class="country" id="country"></p><h1 id="place-title"></h1><nav class="seeds" aria-label="Discoveries" id="seeds"></nav><div class="story-copy" aria-live="polite"><h2 id="discovery-title"></h2><p id="discovery-text"></p></div><div class="story-bottom"><button class="quiet" id="field-note">Field note ${icon('book')}</button><button class="primary" id="next"></button></div></article></section></main><dialog id="sheet"><div class="sheet-head"><h2 id="sheet-title"></h2><button id="close-sheet" class="icon-button" aria-label="Close">${icon('close')}</button></div><div id="sheet-body"></div></dialog><div class="sr-only" role="status" id="status"></div>`;
const all=feature(states,states.objects.states).features;
const stateColor={WA:'#d9b381',NT:'#c97345',SA:'#cf9563',QL:'#a8ac7d',NS:'#8ba388',VI:'#9aa87c',TS:'#7d9a8a',CT:'#8ba388'};
all.forEach(f=>{f.color=stateColor[f.id]||'#c9a86a'});
const collection={type:'FeatureCollection',features:all};
const projection=geoMercator().fitExtent([[58,32],[686,646]],collection);const path=geoPath(projection);
const miniScale={rock:.15,wetland:.13,domes:.14,rainforest:.13,reef:.13,sails:.15,ridges:.13,stacks:.14,granite:.13,ranges:.14,waverock:.13,spires:.13,alpine:.14,lichen:.13};
const miniOffsets={uluru:[-8,-14],kakadu:[-4,-18],purnululu:[-16,0],daintree:[10,-10],reef:[34,-26],sydney:[8,10],bluems:[-26,-6],apostles:[-26,4],kangaroo:[-16,8],flinders:[-10,-12],waverock:[30,34],pinnacles:[-10,-30],cradle:[-10,20],bayoffires:[34,-6]};
const labelOffsetSets={"A":{"uluru":[-8,126],"kakadu":[0,-52],"purnululu":[-20,-70],"daintree":[70,-46],"reef":[118,42],"sydney":[96,-24],"bluems":[18,70],"apostles":[-26,28],"kangaroo":[-62,82],"flinders":[-88,158],"waverock":[0,70],"pinnacles":[-100,26],"cradle":[70,-44],"bayoffires":[-68,28]},"B":{"uluru":[-30,46],"kakadu":[6,-76],"apostles":[-60,44],"cradle":[-80,46]},"C":{"uluru":[-16,40],"kakadu":[0,-72],"cradle":[0,76]},"D":{"uluru":[-60,85],"kakadu":[-140,-30],"cradle":[0,52]}};
const mqD=matchMedia('(max-width:900px) and (max-height:480px)'),mqC=matchMedia('(max-width:360px)'),mqB=matchMedia('(max-width:600px)');
let labelOffsets=labelOffsetSets.A;
const visibleSets={A:['uluru','kakadu','purnululu','daintree','reef','sydney','bluems','apostles','kangaroo','waverock','pinnacles','cradle'],B:['kakadu','apostles','cradle','uluru'],C:['kakadu','uluru','cradle'],D:['kakadu','uluru','cradle']};
let visibleSet=null;
const viewBoxes={A:'0 0 760 700',B:'58 6 628 684',C:'0 0 760 700',D:'0 0 760 700'};
function pickOffsets(){const cls=mqD.matches?'D':mqC.matches?'C':mqB.matches?'B':'A';labelOffsets=labelOffsetSets[cls];visibleSet=visibleSets[cls];const svg=$('.atlas-svg');if(svg){if(svg.getAttribute('viewBox')!==viewBoxes[cls])svg.setAttribute('viewBox',viewBoxes[cls]);svg.classList.toggle('crop',cls==='B')}
 $$('.map-plate').forEach(b=>{b.style.display=visibleSet&&!visibleSet.includes(b.dataset.place)?'none':''});
 $$('line.leader').forEach(l=>{l.style.display=visibleSet&&!visibleSet.includes(l.dataset.leader)?'none':''});
 $$('circle[data-pin]').forEach(c=>{c.style.display=cls==='A'&&c.dataset.pin==='bayoffires'?'none':''})}
[mqD,mqC,mqB].forEach(m=>m.addEventListener('change',()=>{pickOffsets();layoutPlates()}));
const anchorEnd=new Set(['sydney','bluems','bayoffires','daintree']);const anchorStart=new Set(['pinnacles','waverock']);
let map=`<svg viewBox="0 0 760 700" class="atlas-svg" aria-label="Australia, choose a place">${defs}<g class="tropic" aria-hidden="true"><path d="${path({type:'LineString',coordinates:[[112.5,-23.4366],[154,-23.4366]]})}" fill="none" stroke="#4b3626" stroke-width="1" stroke-dasharray="1 7" stroke-linecap="round" opacity=".4"/></g><g class="state-shapes">${all.map(f=>`<path d="${path(f)}" fill="${f.color}" data-state="${f.id}" aria-hidden="true"/>`).join('')}</g><path class="state-texture" d="${path(collection)}" fill="url(#stipple)" aria-hidden="true"/><g class="trek" aria-hidden="true">${route.map((id,i)=>{if(i===route.length-1)return '';const a=projection(places.find(p=>p.id===id).pos),b=projection(places.find(p=>p.id===route[i+1]).pos);return `<path class="trek-seg" data-seg="${i}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" fill="none" stroke="#4b3626" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 9"/>`}).join('')}</g><g class="map-art" aria-hidden="true">`;
places.forEach(p=>{const [px,py]=projection(p.pos),[ox,oy]=miniOffsets[p.id]||[0,0],x=px+ox,y=py+oy;map+=`<g transform="translate(${x} ${y}) scale(${miniScale[p.type]}) translate(-420 -440)">${landmark(p.type,true)}</g>`});
map+=`</g><g class="map-labels">`;
map+=`<g class="map-pins" aria-hidden="true">${places.map(p=>{const [x,y]=projection(p.pos);const done=[...seen].some(k=>k.startsWith(p.id+':'));return `<circle data-pin="${p.id}" cx="${x}" cy="${y}" r="${done?3.4:2.8}" fill="${done?'#7a3a1e':''}"/>`}).join('')}</g>`;
map+=places.map(p=>{const [x,y]=projection(p.pos),[dx,dy]=labelOffsets[p.id];const d=Math.hypot(dx,dy);if(d<26)return '';return `<line class="leader" data-leader="${p.id}" aria-hidden="true" x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}"/>`}).join('');
const smallSet=['kangaroo','cradle','bayoffires','apostles'];
const geoAnchors={indian:[150,566],pacific:[710,632],southern:[236,678],tropic:[projection([110,-23.4366])[0],projection([110,-23.4366])[1]-10]};
function layoutPlates(){const svg=$('.atlas-svg');if(!svg)return;const ctm=svg.getScreenCTM();if(!ctm)return;const wrap=$('#map').getBoundingClientRect();
 for(const b of $$('.map-plate')){const p=places.find(q=>q.id===b.dataset.place);if(!p)continue;if(b.style.display==='none')continue;const [x,y]=projection(p.pos),[dx,dy]=labelOffsets[p.id];const pt=new DOMPoint(x+dx,y+dy).matrixTransform(ctm);
  const lx=anchorEnd.has(p.id)?pt.x-wrap.left-b.offsetWidth:anchorStart.has(p.id)?pt.x-wrap.left:pt.x-wrap.left-b.offsetWidth/2;
  b.style.left=`${lx}px`;b.style.top=`${pt.y-wrap.top-b.offsetHeight/2}px`;
  const line=svg.querySelector(`line.leader[data-leader="${p.id}"]`);
  if(line){const r=b.querySelector('span').getBoundingClientRect();
   const w2=(r.width/ctm.a)/2+4,h2=(r.height/ctm.d)/2+4;
   const pcx=((r.left+r.right)/2-ctm.e)/ctm.a,pcy=((r.top+r.bottom)/2-ctm.f)/ctm.d;
   const ddx=pcx-x,ddy=pcy-y;let ex=ddx,ey=ddy;const adx=Math.abs(ddx),ady=Math.abs(ddy);
   if(adx>1e-6||ady>1e-6){let t=1;
    if(adx>1e-6)t=Math.min(t,w2/adx);if(ady>1e-6)t=Math.min(t,h2/ady);
    t=Math.max(0,1-t);ex=ddx*t;ey=ddy*t;}
   const d=Math.hypot(ddx,ddy),ux=ddx/(d||1),uy=ddy/(d||1);
   line.setAttribute('x1',x+ux*5);line.setAttribute('y1',y+uy*5);
   line.setAttribute('x2',x+ex);line.setAttribute('y2',y+ey);}}
 for(const g of $$('.map-geo')){const a=geoAnchors[g.dataset.geo];if(!a)continue;const pt=new DOMPoint(a[0],a[1]).matrixTransform(ctm);g.style.left=`${pt.x-wrap.left-g.offsetWidth/2}px`;g.style.top=`${pt.y-wrap.top-g.offsetHeight/2}px`}}
window.__plateTest={
 set(m){Object.assign(labelOffsets,m);layoutPlates();},
 measure(){
  const svg=$('.atlas-svg');const ctm=svg.getScreenCTM();const out={scale:[ctm.a,ctm.d],origin:[ctm.e,ctm.f],pins:{},plates:{}};
  out.visible=[...document.querySelectorAll('.map-plate')].filter(b=>b.style.display!=='none').map(b=>b.dataset.place);out.minis={};for(const p of places){const [x,y]=projection(p.pos);const pt=new DOMPoint(x,y).matrixTransform(ctm);out.pins[p.id]=[pt.x,pt.y];const [ox,oy]=miniOffsets[p.id]||[0,0];const mp=new DOMPoint(x+ox,y+oy).matrixTransform(ctm);out.minis[p.id]=[mp.x,mp.y];
   const b=document.querySelector(`.map-plate[data-place="${p.id}"]`);const sp=b.querySelector('span');out.plates[p.id]=[b.offsetWidth,b.offsetHeight,anchorEnd.has(p.id)?'end':anchorStart.has(p.id)?'start':'center',sp.offsetWidth,sp.offsetHeight];}
  return out;
 },
 land(){
  const svg=$('.atlas-svg');const ctm=svg.getScreenCTM();const paths=[...document.querySelectorAll('.state-shapes path')];
  const rows=[];const cell=4;
  for(let vy=0;vy<700;vy+=cell){let row='';
   for(let vx=0;vx<760;vx+=cell){const pt=new DOMPoint(vx+cell/2,vy+cell/2);let hit=0;
    for(const p of paths){if(p.isPointInFill(pt)){hit=1;break}}
    row+=hit?'1':'0';}
   rows.push(row);}
  return {cell,rows};
 },
 rects(){
  const r={};
  document.querySelectorAll('.map-plate').forEach(b=>{if(b.style.display==='none')return;const q=b.getBoundingClientRect();r[b.dataset.place]=[q.x,q.y,q.width,q.height];});
  const t=document.querySelector('.atlas-title p');const tag=t?t.getBoundingClientRect():null;const h1q=document.querySelector('.atlas-title h1');const h1r=h1q?h1q.getBoundingClientRect():null;const ht=document.querySelector('.header-tools');const htr=ht?ht.getBoundingClientRect():null;
  const bar=document.querySelector('.atlas-bottom');const bb=bar?bar.getBoundingClientRect():null;
  const note=document.querySelector('.map-note');const nb=note&&getComputedStyle(note).display!=='none'?note.getBoundingClientRect():null;
  return {plates:r,tag:tag?[tag.x,tag.y,tag.width,tag.height]:null,h1:h1r?[h1r.x,h1r.y,h1r.width,h1r.height]:null,tools:htr?[htr.x,htr.y,htr.width,htr.height]:null,bar:bb?[bb.x,bb.y,bb.width,bb.height]:null,note:nb?[nb.x,nb.y,nb.width,nb.height]:null,vw:innerWidth,vh:innerHeight};
 }
};

map+=`</g><g class="ocean-ink" fill="none" stroke="#4e7d78" stroke-width="1.4" opacity=".65"><path d="M64 220q10 9 20 0t20 0M66 420q10 9 20 0t20 0"/><g class="ocean-east"><path d="M668 240q10 9 20 0t20 0M700 380q10 9 20 0t20 0"/></g><path d="M76 306q14-12 28 0q14-12 28 0M96 290q9-8 18 0" stroke="#7da59a" stroke-width="2"/><g class="s-cross" transform="translate(516 666) scale(1.15)" color="#4b3626" opacity=".7">${southernCross}</g></g></svg>`;
$('#journey').prepend($('#return'));
$('#map').innerHTML=map;
$('#map').insertAdjacentHTML('beforeend',`<div class="plate-layer">${places.map(p=>`<button class="map-plate ${p.id==='reef'?'wrap':''} ${smallSet.includes(p.id)?'small':''} ${anchorEnd.has(p.id)?'end':''} ${anchorStart.has(p.id)?'start':''}" data-place="${p.id}" aria-label="Explore ${p.place}"><span>${p.place}</span></button>`).join('')}<span class="map-geo" data-geo="indian">Indian Ocean</span><span class="map-geo" data-geo="pacific">Pacific Ocean</span><span class="map-geo" data-geo="southern">Southern Ocean</span><span class="map-geo" data-geo="tropic">Tropic of Capricorn</span></div><p class="map-note">Take the long way. <b>14 places · 56 field notes</b> <span class="atlas-progress" id="map-progress" hidden></span></p>`);
pickOffsets();layoutPlates();document.fonts?.ready.then(()=>{pickOffsets();layoutPlates()});let rsz;addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(layoutPlates,180)});
const phoneMq=matchMedia('(max-width:600px)');const fitMap=()=>{const svg=$('.atlas-svg');svg.classList.toggle('phone',phoneMq.matches);svg.setAttribute('viewBox',phoneMq.matches?'0 0 760 700':'0 0 760 700')};phoneMq.addEventListener('change',fitMap);fitMap();
updateTrek();
function updateTrek(){$$('.trek-seg').forEach(seg=>{const i=Number(seg.dataset.seg);const walked=[...seen].some(k=>k.startsWith(route[i]+':'));seg.classList.toggle('walked',walked)})}
function $$(s){return [...document.querySelectorAll(s)]}

/* day-drift: light phases shared by every scene */
const phases=[
 {t:0,sky0:'#f0b98a',sky1:'#f7e3c2',sun:'#f7d9a8',sunx:96,suny:318,shade:'#8a5a7a',shadeop:.14,starop:.18,duskop:0,rock:'#a85438',water:'#8fb5ac',shell:'#f2e4cc',glow:.18},
 {t:.14,sky0:'#a8ccd4',sky1:'#efe6c8',sun:'#f2e3b3',sunx:210,suny:180,shade:'#7a5a4a',shadeop:.05,starop:0,duskop:0,rock:'#c05f33',water:'#7fb0a8',shell:'#f4ecd6',glow:0},
 {t:.38,sky0:'#8fc3cf',sky1:'#f2ecd2',sun:'#f6ecc4',sunx:430,suny:106,shade:'#6a5a4a',shadeop:0,starop:0,duskop:0,rock:'#b85a30',water:'#6faeab',shell:'#f6f0dd',glow:0},
 {t:.58,sky0:'#e8a86b',sky1:'#f6d9a4',sun:'#f0b25e',sunx:640,suny:196,shade:'#b06030',shadeop:.10,starop:0,duskop:.15,rock:'#c63d1e',water:'#9d9683',shell:'#f6e2bc',glow:.5},
 {t:.76,sky0:'#7a5a72',sky1:'#e8b083',sun:'#e8945a',sunx:780,suny:322,shade:'#4a4468',shadeop:.22,starop:.35,duskop:1,rock:'#7e3a4a',water:'#5d7a80',shell:'#d9c2ae',glow:.26},
 {t:.9,sky0:'#3a3f5c',sky1:'#8a6a72',sun:'#e8e3cf',sunx:520,suny:120,shade:'#2a3350',shadeop:.3,starop:.95,duskop:.4,rock:'#4a3450',water:'#3d565e',shell:'#b8b4b2',glow:0},
 {t:1,sky0:'#f0b98a',sky1:'#f7e3c2',sun:'#f7d9a8',sunx:96,suny:318,shade:'#8a5a7a',shadeop:.14,starop:.18,duskop:0,rock:'#a85438',water:'#8fb5ac',shell:'#f2e4cc',glow:.18}
];
const CYCLE=96000; let dayT=reduced.matches?.58:Math.random()*.5+.05, dayFrame=0, lastTick=0;
function hexLerp(a,b,k){const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));return '#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*k).toString(16).padStart(2,'0')).join('')}
function applyLight(svg){
 const n=phases.length;let i=0;while(i<n-2&&dayT>phases[i+1].t)i++;
 const a=phases[i],b=phases[i+1],k=(dayT-a.t)/(b.t-a.t);
 for(const key of['sky0','sky1','sun','shade','rock','water','shell'])svg.style.setProperty('--'+key,hexLerp(a[key],b[key],k));
 for(const key of['shadeop','starop','duskop','glow'])svg.style.setProperty('--'+key,(a[key]+(b[key]-a[key])*k).toFixed(3));
 svg.style.setProperty('--sunx',(a.sunx+(b.sunx-a.sunx)*k)+'px');
 svg.style.setProperty('--suny',(a.suny+(b.suny-a.suny)*k)+'px');
 const s0=svg.querySelector('.sky0'),s1=svg.querySelector('.sky1');if(s0)s0.style.stopColor=hexLerp(a.sky0,b.sky0,k);if(s1)s1.style.stopColor=hexLerp(a.sky1,b.sky1,k);
 const w0=svg.querySelector('.water0'),w1=svg.querySelector('.water1');if(w0){const w=hexLerp(a.water,b.water,k);w0.style.stopColor=w;if(w1)w1.style.stopColor=hexLerp(a.water,b.water,Math.min(1,k*1.15))}
}

function tick(now){
 if(!current){dayFrame=0;return}
 const dt=Math.min(100,now-(lastTick||now));lastTick=now;
 const speed=(revealed||$('#sheet').open)?.12:1;
 dayT=(dayT+dt*speed/CYCLE)%1;
 const svg=$('.scene-svg');if(svg)applyLight(svg);
 dayFrame=requestAnimationFrame(tick);
}
function startDay(){if(reduced.matches){const svg=$('.scene-svg');if(svg)applyLight(svg);return}if(!dayFrame){lastTick=0;dayFrame=requestAnimationFrame(tick)}}
function stopDay(){cancelAnimationFrame(dayFrame);dayFrame=0}
function tuneAmbience(){if(ambienceFilter&&audio){const hz={rock:260,wetland:520,domes:300,rainforest:700,reef:560,sails:480,ridges:420,stacks:900,granite:850,ranges:380,waverock:320,spires:300,alpine:500,lichen:800}[current?.type]||450;ambienceFilter.frequency.setTargetAtTime(hz,audio.currentTime,.6)}}
function openPlace(id,s=0){current=places.find(p=>p.id===id);tuneAmbience();step=Math.min(3,Math.max(0,s));revealed=false;$('#atlas').hidden=true;$('#journey').hidden=false;document.body.classList.add('on-journey');$('#scene-pan').innerHTML=scene(current);$('#scene-coordinates').textContent=current.place+' · '+current.name;pan=0;updatePan();renderStep();location.hash=`${id}/${step+1}`;write();startDay();$('#place-title').setAttribute('tabindex','-1');$('#place-title').focus({preventScroll:true})}
function renderStep(){revealed=false;const entry=current.steps[step];$('#country').textContent=current.name;$('#place-title').textContent=current.place;$('#discovery-title').textContent=entry[0];$('#discovery-text').textContent=entry[2].split('. ')[0]+'.';$('#seeds').innerHTML=current.steps.map((s,i)=>`<button aria-label="Discovery ${i+1}: ${s[0]}" aria-current="${i===step?'step':'false'}" data-step="${i}" class="seed ${seen.has(`${current.id}:${i}`)?'read':''}"><span></span></button>`).join('');$('#next').innerHTML=`<span class="wide-label">${entry[1]}</span><span class="phone-label" aria-hidden="true">Explore</span> ${icon('next')}`;$('#next').setAttribute('aria-label',entry[1]);$('#hotspot').setAttribute('aria-label',entry[1]);$('#scene-area').dataset.type=current.type;$('#scene-area').dataset.sceneStep=step;requestAnimationFrame(positionHotspot);$('#scene-area').classList.remove('awakened');$('#status').textContent=`${current.place}. ${entry[0]}. ${step+1} of 4 discoveries.`;$('#field-note').textContent='Field note';$('#field-note').insertAdjacentHTML('beforeend',icon('book'));updateHash()}
function updateHash(){history.replaceState(null,'',`#${current.id}/${step+1}`)}
function reveal(){revealed=true;seen.add(`${current.id}:${step}`);write();$('#scene-area').classList.add('awakened');$('#discovery-text').textContent=current.steps[step][2];$('#next').innerHTML=`<span class="wide-label">${step<3?'Next discovery':'Next place'}</span><span class="phone-label" aria-hidden="true">Next</span> ${icon('next')}`;$('#next').setAttribute('aria-label',step<3?'Next discovery':'Next place');$('#count').textContent=seen.size;const seed=$(`.seed[data-step="${step}"]`);seed?.classList.add('read');const pin=$(`circle[data-pin="${current.id}"]`);if(pin){pin.setAttribute('r','3.4');pin.setAttribute('fill','#7a3a1e')}updateTrek();$('#field-note').textContent='Reference';$('#field-note').insertAdjacentHTML('beforeend',icon('info'));$('#status').textContent='Field note opened. Saved in your notebook.'}
function next(){if(!revealed){reveal();return}if(step<3){step++;renderStep();write()}else{const at=route.indexOf(current.id);if(at===route.length-1){showNotebook(true)}else openPlace(route[at+1])}}
function home(){stopDay();cancelAnimationFrame(frame);current=null;$('#journey').hidden=true;$('#atlas').hidden=false;document.body.classList.remove('on-journey');history.replaceState(null,'',location.pathname);$('#begin').focus({preventScroll:true})}
function openSheet(title,body){restoreFocus=document.activeElement;$('#sheet-title').textContent=title;$('#sheet-body').innerHTML=body;$('#sheet').showModal();$('#sheet').scrollTop=0}
function showPlaces(){openSheet('Choose a place',`<div class="places-grid">${route.map((id,i)=>{const p=places.find(p=>p.id===id);const n=[...seen].filter(k=>k.startsWith(id+':')).length;return `<button class="place-row" data-open="${p.id}"><span class="place-number">${String(i+1).padStart(2,'0')}</span><span><b>${p.place}</b><small>${p.name}</small></span><span class="row-progress">${n}/4</span>${icon('next')}</button>`}).join('')}</div>`)}
function showNotebook(done=false){openSheet(done?'A continent, more closely seen.':'Your field notebook',`<p class="sheet-intro">${seen.size} of 56 discoveries. ${storageOK?'Kept on this device.':'Your browser is blocking storage. Notes last only for this visit.'}</p>${seen.size?`<div class="notebook-list">${places.filter(p=>[...seen].some(k=>k.startsWith(p.id+':'))).map(p=>`<section><h3>${p.place}</h3>${p.steps.map((s,i)=>seen.has(`${p.id}:${i}`)?`<button class="note-row" data-open="${p.id}" data-index="${i}"><span class="ink-check">${icon('check')}</span>${s[0]}${icon('next')}</button>`:'').join('')}</section>`).join('')}</div>`:'<div class="empty-notebook">'+compass+'<p>No discoveries yet.<br>Start with a place that calls to you.</p><button class="primary" data-start="true">Set out '+icon('next')+'</button></div>'}`)}
function showInfo(){openSheet(current?current.place+' · Reference':'About the atlas',`${current?`<p class="sheet-intro">The illustration is an original interpretation, not a photograph or a survey.</p><a class="source-link" href="${current.source}" target="_blank" rel="noopener noreferrer">${current.agency} ${icon('next')}</a>`:`<p class="sheet-intro">One island continent, fourteen places, fifty-six small ways to look more closely.</p><p>Choose a place, touch its illustration, then follow the next discovery. You can leave the track at any time. Your notebook stays on this device.</p><p>Original, interpretive vector illustrations. Light in each scene drifts through an Australian day; nothing here is a photograph. Map geometry: Natural Earth. Small-scale boundaries are approximate.</p><a class="source-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Map data · Natural Earth ${icon('next')}</a><h3>Field references</h3>${places.map(p=>`<a class="reference-row" href="${p.source}" target="_blank" rel="noopener noreferrer"><b>${p.place}</b><span>${p.agency}</span>${icon('next')}</a>`).join('')}`}<p class="reference-footer">Ambient sound is a quiet, synthetic wind texture, not a field recording. No voices. No analytics or account.</p>`)}
$('#app').addEventListener('click',e=>{const target=e.target.closest('[data-place],.seed[data-step],[data-open],[data-start]');if(!target)return;if(target.dataset.place)openPlace(target.dataset.place);if(target.matches('.seed[data-step]')){step=Number(target.dataset.step);renderStep();write()}if(target.dataset.open){$('#sheet').close();openPlace(target.dataset.open,Number(target.dataset.index)||0)}if(target.dataset.start){$('#sheet').close();openPlace(route[0])}});
$('#app').addEventListener('keydown',e=>{const t=e.target.closest('[data-place]');if(t&&t.tagName!=='BUTTON'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPlace(t.dataset.place)}});
$('#begin').onclick=()=>{const id=saved.last&&places.some(p=>p.id===saved.last)?saved.last:route[0];openPlace(id,Number(saved.step)||0)};
$('#places').onclick=()=>showPlaces();$('#notebook').onclick=()=>showNotebook();$('#information').onclick=showInfo;$('#home').onclick=home;$('#return').onclick=home;$('#next').onclick=next;$('#hotspot').onclick=reveal;$('#field-note').onclick=()=>{if(!revealed)reveal();else showInfo()};$('#close-sheet').onclick=()=>$('#sheet').close();$('#sheet').addEventListener('close',()=>restoreFocus?.isConnected&&restoreFocus.getClientRects().length&&restoreFocus.focus({preventScroll:true}));$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet')&&e.clientX<$('#sheet').getBoundingClientRect().left)$('#sheet').close()});
const focalPoints={rock:[[410,360],[300,430],[200,400],[560,310]],wetland:[[420,505],[170,400],[560,500],[430,540]],domes:[[360,380],[360,300],[560,400],[430,520]],rainforest:[[420,310],[340,380],[430,585],[500,480]],reef:[[430,455],[430,340],[250,430],[520,610]],sails:[[400,395],[150,430],[675,540],[400,470]],ridges:[[425,390],[225,470],[640,500],[425,445]],stacks:[[330,480],[500,500],[100,470],[660,520]],granite:[[260,420],[430,425],[700,430],[560,450]],ranges:[[430,395],[430,455],[500,550],[620,240]],waverock:[[420,425],[400,465],[480,400],[300,560]],spires:[[470,470],[470,420],[300,520],[620,530]],alpine:[[400,330],[360,520],[600,452],[240,430]],lichen:[[370,485],[220,480],[370,520],[600,480]]};
const depth={'.lyr-sky':.35,'.lyr-mid':.7,'.lyr-fore':1};
function positionHotspot(){if(!current)return;const svg=$('.scene-svg');if(!svg)return;const ctm=svg.getScreenCTM();if(!ctm)return;const p=focalPoints[current.type][step];const point=new DOMPoint(p[0],p[1]).matrixTransform(ctm),rect=$('#scene-area').getBoundingClientRect();$('#hotspot').style.left=(point.x-rect.x+pan*depth['.lyr-mid'])+'px';$('#hotspot').style.top=(point.y-rect.y)+'px'}
function updatePan(){for(const sel in depth){const lyr=$(sel);if(lyr)lyr.style.transform=`translate3d(${pan*depth[sel]}px,0,0)`}$('#pan-reset').hidden=Math.abs(pan)<5;positionHotspot()}
let drag=null;$('#scene-area').addEventListener('pointerdown',e=>{if(e.target.closest('button')||!e.isPrimary)return;cancelAnimationFrame(frame);drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,t:performance.now(),v:0,start:pan,moved:false};$('#scene-area').setPointerCapture(e.pointerId)});
$('#scene-area').addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)<8)return;if(!drag.moved&&Math.abs(dy)>Math.abs(dx)){drag=null;return}drag.moved=true;const t=performance.now();drag.v=(e.clientX-drag.lastX)/Math.max(1,t-drag.t);drag.lastX=e.clientX;drag.t=t;pan=Math.max(-100,Math.min(100,drag.start+dx));updatePan()});
function endDrag(){if(!drag)return;const velocity=performance.now()-drag.t>85?0:drag.v;drag=null;if(reduced.matches)return;let v=Math.max(-7,Math.min(7,velocity*8));const glide=()=>{v*=.88;if(Math.abs(v)<.15)return;pan=Math.max(-100,Math.min(100,pan+v));updatePan();if(Math.abs(pan)<100)frame=requestAnimationFrame(glide)};frame=requestAnimationFrame(glide)}
$('#scene-area').addEventListener('pointerup',endDrag);$('#scene-area').addEventListener('pointercancel',()=>{drag=null;cancelAnimationFrame(frame)});$('#pan-reset').onclick=()=>{cancelAnimationFrame(frame);pan=0;updatePan()};
$('#scene-area').tabIndex=0;$('#scene-area').setAttribute('aria-label','Illustration. Drag sideways to look around, or use left and right arrow keys.');$('#scene-area').addEventListener('keydown',e=>{if(e.target!==$('#scene-area')||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();pan=e.key==='Home'?0:Math.max(-100,Math.min(100,pan+(e.key==='ArrowLeft'?25:-25)));updatePan()});
async function toggleAudio(){if(sound){await audio.suspend();sound=false}else{if(!audio){audio=new AudioContext();const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),out=buffer.getChannelData(0);let prev=0;for(let i=0;i<out.length;i++){prev=(prev+Math.random()*.04-.02)/1.02;out[i]=prev*.7}const node=audio.createBufferSource();node.buffer=buffer;node.loop=true;const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;ambienceFilter=filter;tuneAmbience();const gain=audio.createGain();gain.gain.value=.13;node.connect(filter).connect(gain).connect(audio.destination);node.start()}await audio.resume();sound=true}$('#sound').setAttribute('aria-pressed',String(sound));$('#sound').setAttribute('aria-label',sound?'Turn off ambient sound':'Turn on ambient sound')}
const themeBtn=$('#theme');const setTheme=t=>{if(t==='dark')document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;try{localStorage.setItem('australia-atlas-theme',t)}catch(e){}themeBtn.innerHTML=icon(t==='dark'?'sun':'moon');themeBtn.setAttribute('aria-pressed',String(t==='dark'));themeBtn.setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode')};themeBtn.onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');if(document.documentElement.dataset.theme==='dark')setTheme('dark');$('#sound').onclick=()=>toggleAudio().catch(()=>{$('#status').textContent='Sound could not start in this browser.'});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDay();if(sound)toggleAudio()}else if(current)startDay()});reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);stopDay();if(current)startDay()});
window.addEventListener('hashchange',()=>{const m=location.hash.match(/^#([a-z]+)\/([1-4])$/);if(m&&places.some(p=>p.id===m[1])){if(current?.id!==m[1]||step!==Number(m[2])-1)openPlace(m[1],Number(m[2])-1)}else if(!location.hash&&current)home()});
new ResizeObserver(()=>positionHotspot()).observe($('#scene-area'));
const match=location.hash.match(/^#([a-z]+)\/([1-4])$/);if(match&&places.some(p=>p.id===match[1]))openPlace(match[1],Number(match[2])-1);
