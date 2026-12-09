import {geoMercator} from 'd3-geo';
import geo from './mauritania-geo.json';
import {places,route} from './data.js';
import {defs,landmark,scene,compass,shipMark} from './art.js';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let saved; try{saved=JSON.parse(localStorage.getItem('mauritania-atlas-v1')||'{}')}catch{saved={}}
let seen=new Set(Array.isArray(saved.seen)?saved.seen:[]), current=null, step=0, revealed=false, sound=false, audio=null, ambienceFilter=null, pan=0, frame=0, restoreFocus=null;
let storageOK=true; const write=()=>{saved={seen:[...seen],last:current?.id,step};try{localStorage.setItem('mauritania-atlas-v1',JSON.stringify(saved))}catch{storageOK=false}for(const ap of $$('.atlas-progress')){ap.hidden=seen.size===0;ap.textContent=seen.size===56?'All 56 collected':`${seen.size} collected`}};
const icons={back:'<path d="M19 12H5m6-6-6 6 6 6"/>',next:'<path d="M5 12h14m-6-6 6 6-6 6"/>',book:'<path d="M4 4h7q2 0 2 2v15q0-3-3-3H4Zm16 0h-5q-2 0-2 2m0 15q0-3 3-3h4Z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',sound:'<path d="M4 10h4l5-4v12l-5-4H4Zm12-2q5 4 0 8m3-11q8 7 0 14"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M3 6h1M3 12h1M3 18h1"/>',check:'<path d="m5 12 4 4L19 6"/>',down:'<path d="m6 9 6 6 6-6"/>',moon:'<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z"/>',sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
$('#app').innerHTML=`<header><button class="wordmark" id="home" aria-label="Field atlas, return to the map">${compass}<span>Field atlas</span></button><div class="header-tools"><button id="theme" class="icon-button" aria-label="Switch to dark mode" aria-pressed="false">${icon('moon')}</button><button id="sound" class="icon-button" aria-label="Turn on ambient sound" aria-pressed="false">${icon('sound')}</button><button id="notebook" class="notebook-button">${icon('book')}<span>Notebook</span> <i id="count">${seen.size}</i></button><button id="information" class="icon-button" aria-label="About this atlas and sources">${icon('info')}</button></div></header><main id="main"><section id="atlas" aria-label="Illustrated atlas of the Mauritania iron-ore railway"><div class="atlas-title"><h1>The<br><em>Ore Train.</em></h1><p>Seven hundred kilometres of iron and sand.</p><div class="atlas-stats"><span>14 places · 56 field notes</span><span class="atlas-progress" hidden></span></div><div class="title-mark">${compass}</div></div><div class="map-wrap" id="map"></div><div class="atlas-bottom"><p id="landing-caption">Follow the iron.</p><div class="atlas-actions"><button class="secondary" id="places">${icon('list')} All places</button><button class="primary" id="begin"><span class="wide-label">Set out</span> <span class="phone-label">Go</span> ${icon('next')}</button></div></div></section><section id="journey" aria-label="Place discovery" hidden><div class="scene-viewport" id="scene-area"><div id="scene-pan"></div><button id="hotspot" aria-label="Explore the illustration"><span></span></button><svg class="sketch-ring" width="120" height="84" viewBox="0 0 120 84" aria-hidden="true"><path d="M60 6C25 6 6 22 7 42c1 21 26 36 55 35 30-1 52-16 51-36C112 20 88 5 58 7" fill="none"/></svg><button class="pan-reset" id="pan-reset" hidden>Recenter</button></div><article class="story"><button class="back-link" id="return">${icon('back')} Atlas</button><p class="country" id="country"></p><h1 id="place-title"></h1><nav class="seeds" aria-label="Discoveries" id="seeds"></nav><div class="copy-wrap"><div class="story-copy" aria-live="polite"><h2 id="discovery-title"></h2><p id="discovery-text"></p></div><button class="copy-more" id="copy-more" aria-label="More text below">${icon('down')}</button></div><div class="story-bottom"><button class="quiet" id="field-note">Field note ${icon('book')}</button><button class="primary" id="next">Next place</button></div></article></section></main><dialog id="sheet"><div class="sheet-head"><h2 id="sheet-title"></h2><button id="close-sheet" class="icon-button" aria-label="Close">${icon('close')}</button></div><div id="sheet-body"></div></dialog><div class="sr-only" role="status" id="status"></div>`;

/* map: mercator fit to the Lake District window; coast holds the west and south edges, lakes carry the middle */
const WIN=[[-17.4,20.0],[-11.8,23.6]];
const baseProj=geoMercator().fitExtent([[44,26],[712,614]],{type:'MultiPoint',coordinates:WIN});
const projection=ll=>baseProj(ll);
const dOf=pts=>pts.map((p,i)=>{const [x,y]=projection([p[1],p[0]]);return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join('');
const coastChain=geo.coast;
const seaD=(()=>{const pts=coastChain.map(p=>projection([p[1],p[0]]));const first=pts[0],last=pts[pts.length-1];return 'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+`L-40 700L-40 -40L${first[0].toFixed(1)} -40Z`})();
const coastInkD='M'+coastChain.map(p=>{const [x,y]=projection([p[1],p[0]]);return x.toFixed(1)+' '+y.toFixed(1)}).join('L');
const baysFillD=Object.values(geo.bays).map(l=>dOf(l)+'Z').join('');
const railD=dOf(geo.rail);
const borderD=dOf(geo.border);
const dunesD=Object.values(geo.dunes).map(f=>{const [x,y]=projection([f[1],f[0]]);return `M${(x-26).toFixed(1)} ${y.toFixed(1)}Q${(x-13).toFixed(1)} ${(y-10).toFixed(1)} ${(x-3).toFixed(1)} ${(y-8).toFixed(1)}Q${(x+4).toFixed(1)} ${(y-7).toFixed(1)} ${(x+10).toFixed(1)} ${(y-3).toFixed(1)}Q${(x+18).toFixed(1)} ${(y-1).toFixed(1)} ${(x+26).toFixed(1)} ${y.toFixed(1)}`}).join('');
const regionNames={wsahara:'Western Sahara',adrar:'Adrar',tiris:'Tiris Zemmour'}
const regionPts={wsahara:[-14.6,22.2],adrar:[-11.95,21.05],tiris:[-12.18,23.3]}
const fellsText=Object.entries(regionPts).map(([k,ll])=>{const [x,y]=projection(ll);return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="rn-${k}">${regionNames[k]}</text>`}).join('');
const labelOffsetSets={"A":{"capblanc":[-30,60],"nouadhibou":[52,-56],"graveyard":[110,26],"boulenouar":[32,-38],"erg":[-32,38],"train":[0,-84],"choum":[-30,60],"benamera":[34,-46],"aicha":[-130,10],"fderik":[-84,-8],"zouerate":[34,-38],"kedia":[-34,40],"chinguetti":[-30,52],"ouadane":[-96,60]}};
labelOffsetSets.B={...labelOffsetSets.A,nouadhibou:[139,-56],boulenouar:[32,-110],train:[-95,100],benamera:[-56,-25],zouerate:[-88,-38],kedia:[-85,40]};
labelOffsetSets.C={...labelOffsetSets.A,nouadhibou:[210,-56],benamera:[-60,-46],zouerate:[-145,-12],kedia:[-140,40],choum:[-70,60]};
labelOffsetSets.D={...labelOffsetSets.A,nouadhibou:[90,-56],boulenouar:[104,-98],benamera:[8,-46],zouerate:[-14,-30]};
const mqD=matchMedia('(max-width:900px) and (max-height:480px)'),mqC=matchMedia('(max-width:360px)'),mqB=matchMedia('(max-width:600px)');
let labelOffsets=labelOffsetSets.A;
const visibleSets={A:['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia','chinguetti','ouadane'],B:['nouadhibou','boulenouar','train','choum','benamera','zouerate','kedia'],C:['nouadhibou','train','choum','zouerate','kedia'],D:['nouadhibou','boulenouar','choum','benamera','zouerate']};
let visibleSet=null;
const viewBoxes={A:'0 0 760 640',B:'70 90 610 520',C:'190 170 400 360',D:'90 60 580 560'};
function pickOffsets(){const cls=mqD.matches?'D':mqC.matches?'C':mqB.matches?'B':'A';labelOffsets=labelOffsetSets[cls];visibleSet=visibleSets[cls];const svg=$('.atlas-svg');if(svg){if(svg.getAttribute('viewBox')!==viewBoxes[cls])svg.setAttribute('viewBox',viewBoxes[cls]);svg.classList.toggle('crop',cls!=='A');svg.setAttribute('preserveAspectRatio',cls==='B'?'xMidYMid meet':'xMidYMid slice')}
 $$('.map-plate').forEach(b=>{b.style.display=visibleSet&&!visibleSet.includes(b.dataset.place)?'none':''});
 $$('line.leader').forEach(l=>{l.style.display=visibleSet&&!visibleSet.includes(l.dataset.leader)?'none':''})}
[mqD,mqC,mqB].forEach(m=>m.addEventListener('change',()=>{pickOffsets();layoutPlates()}));
const anchorEnd=new Set(['ouadane']);const anchorStart=new Set([]);
let map=`<svg viewBox="0 0 760 640" class="atlas-svg" aria-label="The Mauritania railway, choose a place">${defs}<g class="land-base" aria-hidden="true"><rect x="-40" y="-40" width="880" height="740" fill="#ecdfc2"/><rect x="-40" y="-40" width="880" height="740" fill="url(#stipple)" opacity=".5"/></g><g class="sea-shapes" mask="url(#seafadem)" aria-hidden="true"><path d="${seaD}" fill="#cfe0dd"/><path d="${seaD}" fill="url(#waterg)" opacity=".35"/><path d="${baysFillD}" fill="#cfe0dd"/><path d="${baysFillD}" fill="none" stroke="#4b3626" stroke-width="1.1" opacity=".5"/></g><path class="coast-ink" d="${coastInkD}" fill="none" stroke="#4b3626" stroke-width="1.6" aria-hidden="true"/><g class="dune-layer" aria-hidden="true"><path d="${dunesD}" fill="none" stroke="#4b3626" stroke-width="1.3" opacity=".4"/><g class="fell-names" font-family="Fraunces,Georgia,serif" font-style="italic" font-size="15" fill="#4b3626" opacity="1" text-anchor="middle" letter-spacing="1.5">${fellsText}</g></g><path class="border-line" d="${borderD}" fill="none" stroke="#4b3626" stroke-width="1.2" stroke-dasharray="7 5" opacity=".5" aria-hidden="true"/><g class="rail-line" aria-hidden="true"><path d="${railD}" fill="none" stroke="#4b3626" stroke-width="2.2"/><path d="${railD}" fill="none" stroke="#f6efdd" stroke-width="1.2" stroke-dasharray="2 7"/></g><g class="map-labels">`;
map+=`<g class="map-pins" aria-hidden="true">${places.map(p=>{const [x,y]=projection(p.pos);const done=[...seen].some(k=>k.startsWith(p.id+':'));return `<circle data-pin="${p.id}" cx="${x}" cy="${y}" r="${done?3.4:2.8}" fill="${done?'#7a3a1e':''}"/>`}).join('')}</g>`;
map+=places.map(p=>{const [x,y]=projection(p.pos),[dx,dy]=labelOffsets[p.id];const d=Math.hypot(dx,dy);if(d<26)return '';return `<line class="leader" data-leader="${p.id}" aria-hidden="true" x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}"/>`}).join('');
const smallSet=[];
const geoAnchors={atlantic:[0,0],arguin:[0,0]};
{const ip=projection([-17.9,21.0]);geoAnchors.atlantic=[ip[0]-32,ip[1]+6];const mp=projection([-16.6,19.98]);geoAnchors.arguin=[mp[0],mp[1]-4]}
function layoutPlates(){const svg=$('.atlas-svg');if(!svg)return;const ctm=svg.getScreenCTM();if(!ctm)return;const wrap=$('#map').getBoundingClientRect();
 for(const b of $$('.map-plate')){const p=places.find(q=>q.id===b.dataset.place);if(!p)continue;if(b.style.display==='none')continue;const [x,y]=projection(p.pos),[dx,dy]=labelOffsets[p.id];const pt=new DOMPoint(x+dx,y+dy).matrixTransform(ctm);
  const lx=anchorEnd.has(p.id)?pt.x-wrap.left-b.offsetWidth:anchorStart.has(p.id)?pt.x-wrap.left:pt.x-wrap.left-b.offsetWidth/2;
  b.style.left=`${Math.max(4-wrap.left,Math.min(lx,innerWidth-4-wrap.left-b.offsetWidth))}px`;b.style.top=`${pt.y-wrap.top-b.offsetHeight/2}px`;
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
  out.visible=[...document.querySelectorAll('.map-plate')].filter(b=>b.style.display!=='none').map(b=>b.dataset.place);for(const p of places){const [x,y]=projection(p.pos);const pt=new DOMPoint(x,y).matrixTransform(ctm);out.pins[p.id]=[pt.x,pt.y];
   const b=document.querySelector(`.map-plate[data-place="${p.id}"]`);const sp=b.querySelector('span');out.plates[p.id]=[b.offsetWidth,b.offsetHeight,anchorEnd.has(p.id)?'end':anchorStart.has(p.id)?'start':'center',sp.offsetWidth,sp.offsetHeight];}
  return out;
 },
 land(){
  const svg=$('.atlas-svg');const paths=[...document.querySelectorAll('.land-shapes path')];
  const rows=[];const cell=4;
  for(let vy=0;vy<640;vy+=cell){let row='';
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
 },
 geo(){const out={};for(const k in geoAnchors)out[k]=geoAnchors[k];return out}
};

map+=`</g><g class="ocean-ink" fill="none" stroke="#4e7d78" stroke-width="1.4" opacity=".65"><path d="M70 200q10 9 20 0t20 0M56 330q10 9 20 0t20 0M90 430q10 9 20 0t20 0M480 610q14-12 28 0q14-12 28 0M600 624q14-12 28 0q14-12 28 0"/></g></svg>`;
$('#journey').prepend($('#return'));
$('#map').innerHTML=map;
$('#map').insertAdjacentHTML('beforeend',`<div class="plate-layer">${places.map(p=>`<button class="map-plate ${smallSet.includes(p.id)?'small':''} ${anchorEnd.has(p.id)?'end':''} ${anchorStart.has(p.id)?'start':''}" data-place="${p.id}" aria-label="Explore ${p.place}"><span>${p.place}</span></button>`).join('')}<span class="map-geo" data-geo="atlantic">Atlantic Ocean</span><span class="map-geo" data-geo="arguin">Banc d’Arguin</span></div><p class="map-note">Follow the iron. <b>14 places · 56 field notes</b> <span class="atlas-progress" id="map-progress" hidden></span></p>`);
pickOffsets();layoutPlates();document.fonts?.ready.then(()=>{pickOffsets();layoutPlates()});let rsz;addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(layoutPlates,180)});
/* arrival: the map settles in from the sea, then places surface in journey order and the trek draws itself */
{const atlas=$('#atlas');const still=()=>{atlas.classList.add('surfaced','traced')};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){still()}
 else{atlas.classList.add('arriving');
  const order=route.flatMap(id=>[$(`.map-plate[data-place="${id}"]`)]).filter(Boolean);
  order.forEach((b,i)=>{b.style.transitionDelay=(i*45)+'ms'});
  $$('.trek-seg').forEach(seg=>{seg.style.transitionDelay=(Number(seg.dataset.seg)*90)+'ms'});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{atlas.classList.remove('arriving');
   setTimeout(()=>atlas.classList.add('surfaced'),1000);
   setTimeout(()=>{atlas.classList.add('traced');
    setTimeout(()=>{order.forEach(b=>{b.style.transitionDelay=''});$$('.trek-seg').forEach(seg=>{seg.style.transitionDelay=''})},2600)},1500);
  }));
  atlas.addEventListener('pointerdown',still,{once:true});
 }}
updateTrek();
function updateTrek(){$$('.trek-seg').forEach(seg=>{const i=Number(seg.dataset.seg);const walked=[...seen].some(k=>k.startsWith(route[i]+':'));seg.classList.toggle('walked',walked)})}
function $$(s){return [...document.querySelectorAll(s)]}

/* day-drift: light phases shared by every scene */
const phases=[
 {t:0,sky0:'#f0b98a',sky1:'#f7e3c2',sun:'#f7d9a8',sunx:96,suny:318,shade:'#8a5a7a',shadeop:.14,starop:.18,duskop:0,rock:'#a85438',water:'#8fb5ac',shell:'#f2e4cc',glow:.18},
 {t:.14,sky0:'#a8ccd4',sky1:'#efe6c8',sun:'#f2e3b3',sunx:210,suny:180,shade:'#7a5a4a',shadeop:.05,starop:0,duskop:0,rock:'#c05f33',water:'#7fb0a8',shell:'#f4ecd6',glow:0},
 {t:.38,sky0:'#8fc3cf',sky1:'#f2ecd2',sun:'#f6ecc4',sunx:430,suny:106,shade:'#6a5a4a',shadeop:0,starop:0,duskop:0,rock:'#b85a30',water:'#6faeab',shell:'#f6f0dd',glow:0},
 {t:.58,sky0:'#e8a86b',sky1:'#f6d9a4',sun:'#f0b25e',sunx:640,suny:196,shade:'#b06030',shadeop:.10,starop:0,duskop:.15,rock:'#c63d1e',water:'#9d9683',shell:'#f6e2bc',glow:.5},
 {t:.76,sky0:'#7a5a72',sky1:'#e8b083',sun:'#e8945a',sunx:726,suny:322,shade:'#4a4468',shadeop:.22,starop:.35,duskop:1,rock:'#7e3a4a',water:'#5d7a80',shell:'#d9c2ae',glow:.26},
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
 {const sy=a.suny+(b.suny-a.suny)*k;svg.style.setProperty('--suny',(matchMedia('(max-width:600px)').matches?Math.max(sy,300):sy)+'px')}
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
function tuneAmbience(){if(ambienceFilter&&audio){const hz={mole:800,boats:560,beach:620,roundhouse:520,westend:420,prison:300,markets:480,strip:440,artscentre:500,monument:700,wrecks:850,quay:540,chinguetti:520,ouadane:500}[current?.type]||450;ambienceFilter.frequency.setTargetAtTime(hz,audio.currentTime,.6)}}
function openPlace(id,s=0){current=places.find(p=>p.id===id);tuneAmbience();step=Math.min(3,Math.max(0,s));revealed=false;$('#atlas').hidden=true;$('#journey').hidden=false;document.body.classList.add('on-journey');plxT=0;plyT=0;lastMove=performance.now();const sp=$('#scene-pan');sp.innerHTML=scene(current);sp.classList.remove('scene-in');void sp.offsetWidth;sp.classList.add('scene-in');pan=0;updatePan();renderStep(false);location.hash=`${id}/${step+1}`;write();startDay();$('#place-title').setAttribute('tabindex','-1');$('#place-title').focus({preventScroll:true})}
function renderStep(animate=true){revealed=false;const entry=current.steps[step];$('#country').textContent=current.name;$('#place-title').textContent=current.place;$('#discovery-title').textContent=entry[0];$('#discovery-text').textContent=entry[2].split('. ')[0]+'.';$('#seeds').innerHTML=current.steps.map((s,i)=>`<button aria-label="Discovery ${i+1}: ${s[0]}" aria-current="${i===step?'step':'false'}" data-step="${i}" class="seed ${seen.has(`${current.id}:${i}`)?'read':''}"><span></span></button>`).join('');$('#next').innerHTML=`<span class="wide-label">${entry[1]}</span><span class="phone-label" aria-hidden="true">Explore</span> ${icon('next')}`;$('#next').setAttribute('aria-label',entry[1]);$('#hotspot').setAttribute('aria-label',entry[1]);$('#scene-area').dataset.type=current.type;$('#scene-area').dataset.sceneStep=step;requestAnimationFrame(positionHotspot);$('#scene-area').classList.remove('awakened');$('.sketch-ring').classList.remove('on');const sc=$('.story-copy');sc.classList.remove('step-in');if(animate){void sc.offsetWidth;sc.classList.add('step-in')}const hs=$('#hotspot');hs.classList.add('glide');setTimeout(()=>hs.classList.remove('glide'),650);$('#status').textContent=`${current.place}. ${entry[0]}. ${step+1} of 4 discoveries.`;updateCopyMore();$('#field-note').textContent='Field note';$('#field-note').insertAdjacentHTML('beforeend',icon('book'));$('#field-note').hidden=false;updateHash();reveal(true)}
function updateHash(){history.replaceState(null,'',`#${current.id}/${step+1}`)}
function updateCopyMore(){const sc=$('.story-copy'),st=$('.story'),cm=$('#copy-more');if(!sc||!cm)return;const inner=sc.scrollHeight>sc.clientHeight+4&&sc.scrollTop<sc.scrollHeight-sc.clientHeight-4;const outer=!!st&&st.scrollHeight>st.clientHeight+4&&st.scrollTop<st.scrollHeight-st.clientHeight-4;cm.classList.toggle('on',inner||outer)}
function chime(){if(!sound||!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=740;o.frequency.setTargetAtTime(988,audio.currentTime+.07,.12);g.gain.setValueAtTime(.0001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.05,audio.currentTime+.03);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+1.1);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+1.2)}
function reveal(quiet){revealed=true;seen.add(`${current.id}:${step}`);write();chime();$('#scene-area').classList.add('awakened');const ring=$('.sketch-ring');ring.classList.remove('on');const lit=()=>{void ring.offsetWidth;ring.classList.add('on')};if(quiet)requestAnimationFrame(()=>requestAnimationFrame(lit));else lit();$('#discovery-text').textContent=current.steps[step][2];const fin=step>=3&&route.indexOf(current.id)===route.length-1;$('#next').innerHTML=`<span class="wide-label">${step<3?'Next discovery':fin?'See your notebook':'Next place'}</span><span class="phone-label" aria-hidden="true">${fin?'Notebook':step<3?'Next':'Next place'}</span> ${icon('next')}`;$('#next').setAttribute('aria-label',step<3?'Next discovery':fin?'See your notebook':'Next place');$('#count').textContent=seen.size;const seed=$(`.seed[data-step="${step}"]`);seed?.classList.add('read');const pin=$(`circle[data-pin="${current.id}"]`);if(pin){pin.setAttribute('r','3.4');pin.setAttribute('fill','#7a3a1e')}updateTrek();$('#field-note').hidden=true;if(!quiet)$('#status').textContent='Field note opened. Saved in your notebook.';updateCopyMore()}
function next(){if(!revealed){reveal();return}if(step<3){step++;renderStep();write()}else{const at=route.indexOf(current.id);if(at===route.length-1){showNotebook(true)}else openPlace(route[at+1])}}
function home(){stopDay();cancelAnimationFrame(frame);current=null;$('#journey').hidden=true;const at=$('#atlas');at.hidden=false;at.classList.remove('returning');void at.offsetWidth;at.classList.add('returning');document.body.classList.remove('on-journey');history.replaceState(null,'',location.pathname);$('#begin').focus({preventScroll:true})}
function openSheet(title,body){restoreFocus=document.activeElement;$('#sheet-title').innerHTML=title;$('#sheet-body').innerHTML=body;$('#sheet').showModal();$('#sheet').scrollTop=0}
function showPlaces(){openSheet('Choose a place',`<div class="places-grid">${route.map((id,i)=>{const p=places.find(p=>p.id===id);const n=[...seen].filter(k=>k.startsWith(id+':')).length;return `<button class="place-row" data-open="${p.id}"><span class="place-number">${String(i+1).padStart(2,'0')}</span><span><b>${p.place}</b><small>${p.name}</small></span><span class="row-progress">${n}/4</span>${icon('next')}</button>`}).join('')}</div>`)}
function showNotebook(done=false){openSheet(done?'An iron road, more closely seen.':'Your field notebook',`<p class="sheet-intro">${seen.size} of 56 discoveries. ${storageOK?'Kept on this device.':'Your browser is blocking storage. Notes last only for this visit.'}</p>${seen.size?`<div class="notebook-list">${places.filter(p=>[...seen].some(k=>k.startsWith(p.id+':'))).map(p=>`<section><h3>${p.place}</h3>${p.steps.map((s,i)=>seen.has(`${p.id}:${i}`)?`<button class="note-row" data-open="${p.id}" data-index="${i}"><span class="ink-check">${icon('check')}</span>${s[0]}${icon('next')}</button>`:'').join('')}</section>`).join('')}</div>`:'<div class="empty-notebook">'+compass+'<p>No discoveries yet.<br>Start with a place that calls to you.</p><button class="primary" data-start="true">Set out '+icon('next')+'</button></div>'}`)}
const agencyNotes={'UNESCO':'The World Heritage record: the ancient ksour, inscribed 1996, with criteria and condition.','Wikipedia':'The crowd-sourced record, cross-checked against the press references below.','Wikip\u00e9dia (fr)':'The French-language record, strong on the colonial history of the line.','Atlas Obscura':'First-hand accounts of the tunnel, the monoliths and the graveyard of ships.','BBC Travel':'A ridden account of the journey, coast to mine, in the passenger season.','Railway Gazette':'The industry\u2019s own record of the line and its loads.'};
function showInfo(){if(current){const[lon,lat]=current.pos;openSheet('<small class="sheet-eyebrow">Reference</small>'+current.place,`<p class="sheet-intro">${current.intro}</p><p class="sources-line"><span>Sources</span><a href="${current.source}" target="_blank" rel="noopener noreferrer">${current.agency}</a></p><p>The illustration is an original interpretation, not a photograph or a survey. The stories are field notes, compressed.</p><p class="ref-coord">${lat.toFixed(4)}\u00b0 N &middot; ${Math.abs(lon).toFixed(4)}\u00b0 W</p><p class="reference-footer">Ambient sound is a quiet, synthetic wind texture, not a field recording.</p>`)}else{const groups=[...new Set(places.map(p=>p.agency))].map(a=>({agency:a,note:agencyNotes[a]||'',items:places.filter(p=>p.agency===a)}));openSheet('About the atlas',`<p class="sheet-intro">One railway across the Sahara, fourteen places, fifty-six small ways to look more closely.</p><p>Choose a place, touch its illustration, then follow the next discovery. You can leave the track at any time. Your notebook stays on this device.</p><p>The line runs some seven hundred kilometres from the iron mines around Zouerate to the ore quay at Nouadhibou, and its trains, up to two kilometres of wagons, are among the longest and heaviest in the world. Sources differ on the 1991 rerouting that replaced the Choum tunnel: histories of the tunnel describe five kilometres of new track through the Free Zone, general railway histories a fourteen-kilometre diversion. This atlas follows the tunnel histories.</p><h3>The pictures</h3><p>Original, interpretive vector illustrations. Light in each scene drifts through a desert day; nothing here is a photograph. Coastline, border and railway geometry are stylized, drawn from published maps.</p><h3>Reading the map</h3><p>The map bends scale around the railway, the way memory does. Places sit where they feel, not only where they survey.</p><h3>Field references</h3>${groups.map(g=>{const single=g.items.length===1&&g.items[0].place===g.agency;return `<div class="ref-group">${single?'':`<h4 class="ref-kicker">${g.agency}</h4>${g.note?`<p class="ref-note">${g.note}</p>`:''}`}${g.items.map(p=>`<a class="reference-row" href="${p.source}" target="_blank" rel="noopener noreferrer"><span class="rr-main"><b>${p.place}</b><span>${p.intro}</span>${single&&g.note?`<span class="ref-note">${g.note}</span>`:''}</span>${icon('next')}</a>`).join('')}</div>`}).join('')}<p class="reference-footer">Ambient sound is a quiet, synthetic wind texture, not a field recording. No voices. No analytics or account.</p>`)}}
$('#app').addEventListener('click',e=>{const target=e.target.closest('[data-place],.seed[data-step],[data-open],[data-start]');if(!target)return;if(target.dataset.place)openPlace(target.dataset.place);if(target.matches('.seed[data-step]')){step=Number(target.dataset.step);renderStep();write()}if(target.dataset.open){$('#sheet').close();openPlace(target.dataset.open,Number(target.dataset.index)||0)}if(target.dataset.start){$('#sheet').close();openPlace(route[0])}});
$('#app').addEventListener('keydown',e=>{const t=e.target.closest('[data-place]');if(t&&t.tagName!=='BUTTON'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPlace(t.dataset.place)}});
$('#copy-more').onclick=()=>{const sc=$('.story-copy');if(sc)sc.scrollBy({top:sc.clientHeight*.8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};$('#app').addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('story-copy'))updateCopyMore()},true);window.addEventListener('load',updateCopyMore);
$('#begin').onclick=()=>{const id=saved.last&&places.some(p=>p.id===saved.last)?saved.last:route[0];openPlace(id,Number(saved.step)||0)};
$('#places').onclick=()=>showPlaces();$('#notebook').onclick=()=>showNotebook();$('#information').onclick=showInfo;$('#home').onclick=home;$('#return').onclick=home;$('#next').onclick=next;$('#hotspot').onclick=reveal;$('#field-note').onclick=()=>{if(!revealed)reveal();else showInfo()};$('#close-sheet').onclick=()=>$('#sheet').close();$('#sheet').addEventListener('close',()=>restoreFocus?.isConnected&&restoreFocus.getClientRects().length&&restoreFocus.focus({preventScroll:true}));$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet')&&e.clientX<$('#sheet').getBoundingClientRect().left)$('#sheet').close()});
const focalPoints={capblanc:[[318,300],[560,480],[180,470],[620,505]],nouadhibou:[[200,490],[700,400],[640,420],[140,560]],graveyard:[[250,470],[560,430],[760,470],[420,560]],boulenouar:[[720,480],[425,520],[610,540],[200,540]],erg:[[640,560],[250,600],[500,440],[320,500]],train:[[500,520],[150,520],[300,480],[600,230]],choum:[[425,520],[300,430],[425,570],[760,520]],benamera:[[560,300],[430,400],[700,500],[550,420]],aicha:[[180,430],[430,460],[460,560],[600,540]],fderik:[[300,520],[640,420],[200,570],[650,380]],zouerate:[[200,540],[330,520],[640,330],[450,560]],kedia:[[420,360],[340,540],[780,430],[300,590]],chinguetti:[[425,430],[300,520],[560,500],[700,460]],ouadane:[[380,460],[560,500],[240,540],[700,470]],windermere:[[425,500],[430,545],[255,508],[180,440]],hilltop:[[400,498],[430,468],[200,598],[640,520]],coniston:[[640,340],[150,505],[520,552],[150,470]],hardknott:[[430,488],[430,478],[300,430],[760,565]],wastwater:[[300,470],[250,580],[200,350],[120,610]],pike:[[425,505],[560,508],[200,580],[330,600]],buttermere:[[180,548],[425,375],[425,525],[740,430]],derwent:[[600,558],[410,512],[300,398],[425,430]],castlerigg:[[425,545],[425,415],[290,554],[150,543]],ullswater:[[520,540],[300,545],[170,598],[640,290]],aira:[[420,480],[300,425],[420,650],[620,445]],grasmere:[[290,498],[255,486],[660,558],[525,520]]};
const depth={'.lyr-sky':.35,'.lyr-mid':.7,'.lyr-fore':1};
/* depth layers: cursor parallax + idle sway */
let plx=0,ply=0,plxT=0,plyT=0,plxRAF=0,lastMove=0;
const fine=matchMedia('(pointer:fine)');
function plxTick(t){plx+=(plxT-plx)*.06;ply+=(plyT-ply)*.06;
 const sway=(t-lastMove>3200)?Math.sin(t/2400)*3:0;
 for(const sel in depth){const lyr=$(sel);if(!lyr)continue;const d=depth[sel];lyr.style.transform=`translate3d(${pan*d+plx*d*18+sway*d}px,${ply*d*10}px,0)`}
 if(Math.abs(plxT-plx)>.05||Math.abs(plyT-ply)>.05||t-lastMove>3200)plxRAF=requestAnimationFrame(plxTick);else plxRAF=0}
function plxKick(){if(!plxRAF&&!reduced.matches&&fine.matches)plxRAF=requestAnimationFrame(plxTick)}
function positionHotspot(){if(!current)return;const svg=$('.scene-svg');if(!svg)return;const ctm=svg.getScreenCTM();if(!ctm)return;const p=focalPoints[current.type][step];const point=new DOMPoint(p[0],p[1]).matrixTransform(ctm),rect=$('#scene-area').getBoundingClientRect();const hx=Math.min(Math.max(point.x-rect.x+pan*depth['.lyr-mid'],28),rect.width-28),hy=Math.min(Math.max(point.y-rect.y,28),rect.height-28);$('#hotspot').style.left=hx+'px';$('#hotspot').style.top=hy+'px';const ring=$('.sketch-ring');if(ring){ring.style.left=hx+'px';ring.style.top=hy+'px'}}
function updatePan(){plxKick();plxTick(performance.now());$('#pan-reset').hidden=Math.abs(pan)<5;positionHotspot()}
let drag=null;$('#scene-area').addEventListener('pointerdown',e=>{if(e.target.closest('button')||!e.isPrimary)return;cancelAnimationFrame(frame);drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,t:performance.now(),v:0,start:pan,moved:false};$('#scene-area').setPointerCapture(e.pointerId)});
$('#scene-area').addEventListener('pointermove',e=>{if(fine.matches&&!drag){const r=$('#scene-area').getBoundingClientRect();plxT=(e.clientX-r.left)/r.width*2-1;plyT=(e.clientY-r.top)/r.height*2-1;lastMove=performance.now();plxKick()}});
$('#scene-area').addEventListener('pointerleave',()=>{plxT=0;plyT=0;lastMove=performance.now();plxKick()});
$('#scene-area').addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)<8)return;if(!drag.moved&&Math.abs(dy)>Math.abs(dx)){drag=null;return}drag.moved=true;const t=performance.now();drag.v=(e.clientX-drag.lastX)/Math.max(1,t-drag.t);drag.lastX=e.clientX;drag.t=t;pan=Math.max(-100,Math.min(100,drag.start+dx));updatePan()});
function endDrag(){if(!drag)return;const velocity=performance.now()-drag.t>85?0:drag.v;drag=null;if(reduced.matches)return;let v=Math.max(-7,Math.min(7,velocity*8));const glide=()=>{v*=.88;if(Math.abs(v)<.15)return;pan=Math.max(-100,Math.min(100,pan+v));updatePan();if(Math.abs(pan)<100)frame=requestAnimationFrame(glide)};frame=requestAnimationFrame(glide)}
$('#scene-area').addEventListener('pointerup',endDrag);$('#scene-area').addEventListener('pointercancel',()=>{drag=null;cancelAnimationFrame(frame)});$('#pan-reset').onclick=()=>{cancelAnimationFrame(frame);pan=0;updatePan()};
$('#scene-area').tabIndex=0;$('#scene-area').setAttribute('aria-label','Illustration. Drag sideways to look around, or use left and right arrow keys.');$('#scene-area').addEventListener('keydown',e=>{if(e.target!==$('#scene-area')||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();pan=e.key==='Home'?0:Math.max(-100,Math.min(100,pan+(e.key==='ArrowLeft'?25:-25)));updatePan()});
async function toggleAudio(){if(sound){await audio.suspend();sound=false}else{if(!audio){audio=new AudioContext();const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),out=buffer.getChannelData(0);let prev=0;for(let i=0;i<out.length;i++){prev=(prev+Math.random()*.04-.02)/1.02;out[i]=prev*.7}
 const water=audio.createBufferSource();water.buffer=buffer;water.loop=true;const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;ambienceFilter=filter;tuneAmbience();const wg=audio.createGain();wg.gain.value=.12;water.connect(filter).connect(wg).connect(audio.destination);water.start();
 const air=audio.createBufferSource();air.buffer=buffer;air.loop=true;air.playbackRate.value=1.7;const bp=audio.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=.6;const ag=audio.createGain();ag.gain.value=.028;air.connect(bp).connect(ag).connect(audio.destination);air.start();
 const lfo=audio.createOscillator();lfo.frequency.value=.07;const lfoG=audio.createGain();lfoG.gain.value=.016;lfo.connect(lfoG).connect(ag.gain);lfo.start()}await audio.resume();sound=true}$('#sound').setAttribute('aria-pressed',String(sound));$('#sound').setAttribute('aria-label',sound?'Turn off ambient sound':'Turn on ambient sound')}
const themeBtn=$('#theme');const setTheme=t=>{if(t==='dark')document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;try{localStorage.setItem('mauritania-atlas-theme',t)}catch(e){}themeBtn.innerHTML=icon(t==='dark'?'sun':'moon');themeBtn.setAttribute('aria-pressed',String(t==='dark'));themeBtn.setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode')};if(!new URLSearchParams(location.search).has('sound'))$('#sound').remove();
themeBtn.onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');if(document.documentElement.dataset.theme==='dark')setTheme('dark');const soundBtn=$('#sound');if(soundBtn)soundBtn.onclick=()=>toggleAudio().catch(()=>{$('#status').textContent='Sound could not start in this browser.'});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDay();if(sound)toggleAudio()}else if(current)startDay()});reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);stopDay();if(current)startDay()});
window.addEventListener('hashchange',()=>{const m=location.hash.match(/^#([a-z]+)\/([1-4])$/);if(m&&places.some(p=>p.id===m[1])){if(current?.id!==m[1]||step!==Number(m[2])-1)openPlace(m[1],Number(m[2])-1)}else if(!location.hash&&current)home()});
new ResizeObserver(()=>positionHotspot()).observe($('#scene-area'));
const match=location.hash.match(/^#([a-z]+)\/([1-4])$/);if(match&&places.some(p=>p.id===match[1]))openPlace(match[1],Number(match[2])-1);

;(()=>{const st=document.querySelector('.story'),cm=document.querySelector('#copy-more');if(st){st.addEventListener('scroll',()=>updateCopyMore(),{passive:true})}if(cm&&!cm.dataset.bound){cm.dataset.bound='1';cm.addEventListener('click',()=>{const t=document.querySelector('.story');if(t)t.scrollBy({top:Math.round(t.clientHeight*.6),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})}})();
