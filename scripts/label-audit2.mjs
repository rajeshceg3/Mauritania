import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({args:['--no-sandbox']});
const sizes=[['p320',320,740],['s320',320,568],['p360',360,800],['p390',390,844],['l568',568,320],['d1440',1440,900]];
for(const [tag,w,h] of sizes){
 const p=await b.newPage({viewport:{width:w,height:h}});
 await p.goto('http://localhost:5173');await p.waitForTimeout(800);
 const data=await p.evaluate(()=>{
  const out=[];
  for(const g of document.querySelectorAll('.map-plate span,.map-geo')){
   const r=g.getBoundingClientRect();
   if(r.width===0&&r.height===0)continue;
   const p=g.closest('[data-place]');
   out.push({id:p?p.dataset.place:g.textContent.trim().slice(0,18),x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),fs:getComputedStyle(g).fontSize});
  }
  return out;
 });
 console.log(`\n== ${tag} ${w}x${h}`);
 let bad=0;
 for(const it of data){
  const issues=[];
  if(it.x<8)issues.push(`L${it.x}`);
  if(it.x+it.w>w-8)issues.push(`R${(it.x+it.w).toFixed(0)}>${w-8}`);
  if(it.y<0)issues.push(`T${it.y}`);
  if(issues.length){bad++;console.log(' MARGIN',it.id,issues.join(','),'fs='+it.fs)}
 }
 for(let i=0;i<data.length;i++)for(let j=i+1;j<data.length;j++){
  const a=data[i],c=data[j];
  const ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
  if(ox>1&&oy>1){bad++;console.log(' OVERLAP',a.id,'x',c.id,`(${ox.toFixed(0)}x${oy.toFixed(0)})`)}
 }
 if(!bad)console.log(' clean');
 await p.close();
}
// journey fit check at l568: every place, reveal all 4 steps, story must not scroll
const p=await b.newPage({viewport:{width:568,height:320}});
const ids=await p.evaluate(()=>[]);
await p.goto('http://localhost:5173');await p.waitForTimeout(400);
const places=await p.evaluate(()=>[...document.querySelectorAll('.map-label')].map(g=>g.dataset.place));
console.log('\n== rendered-size probe (CSS px)');
{
 const q=await b.newPage();
 for(const [tag,w,h] of [['320',320,740],['320x568',320,568],['360',360,800],['390',390,844]]){
  await q.setViewportSize({width:w,height:h});
  await q.goto('http://localhost:5173');await q.waitForTimeout(700);
  const r=await q.evaluate(()=>{
   const sizes={};
   const majors=[...document.querySelectorAll('.map-plate:not(.small) span')].map(e=>+getComputedStyle(e).fontSize.replace('px',''));
   const smalls=[...document.querySelectorAll('.map-plate.small span')].map(e=>+getComputedStyle(e).fontSize.replace('px',''));
   const geos=[...document.querySelectorAll('.map-geo')].filter(e=>getComputedStyle(e).display!=='none').map(e=>+getComputedStyle(e).fontSize.replace('px',''));
   sizes.majorPlate=Math.min(...majors);sizes.smallPlate=Math.min(...smalls);sizes.geo=geos.length?Math.min(...geos):'hidden';
   sizes.goCta=+getComputedStyle(document.querySelector('#begin')).fontSize.replace('px','');
   sizes.allPlaces=+getComputedStyle(document.querySelector('#places')).fontSize.replace('px','');
   sizes.nextExplore=+getComputedStyle(document.querySelector('#next')).fontSize.replace('px','');
   sizes.fieldNote=+getComputedStyle(document.querySelector('#field-note')).fontSize.replace('px','');
   return sizes;
  });
  console.log(' ',tag,JSON.stringify(r));
 }
 await q.close();
}
console.log('\n== journey-fit l568');
for(const id of places){
 await p.goto(`http://localhost:5173/#${id}/1`);await p.waitForTimeout(350);
 for(let s=1;s<=4;s++){
  await p.evaluate(()=>{document.querySelector('#next').click()});await p.waitForTimeout(120);
  const m=await p.evaluate(()=>{const st=document.querySelector('.story');return {id:location.hash,scroll:st.scrollHeight,client:st.clientHeight}});
  if(m.scroll>m.client+1)console.log(' OVERFLOW',m.id,'scroll',m.scroll,'client',m.client);
 }
}
console.log(' journey-fit done');
await b.close();server.kill();
