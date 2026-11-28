import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({args:['--no-sandbox']});
const sizes=[['p320',320,740],['p360',360,800],['p390',390,844],['l568',568,320],['d1440',1440,900]];
for(const [tag,w,h] of sizes){
 const p=await b.newPage({viewport:{width:w,height:h}});
 await p.goto('http://localhost:5173');await p.waitForTimeout(600);
 const data=await p.evaluate(()=>{
  const svg=document.querySelector('.atlas-svg');
  const items=[...document.querySelectorAll('.map-label,.ocean-side,.tropic text')].map(el=>{
   const r=el.getBoundingClientRect();
   return {id:el.dataset.place||el.textContent.trim().slice(0,18),x:r.x,y:r.y,w:r.width,h:r.height,fs:getComputedStyle(el.querySelector('text')||el).fontSize};
  });
  return {vb:svg.getAttribute('viewBox'),items};
 });
 console.log(`\n== ${tag} ${w}x${h} viewBox="${data.vb}"`);
 for(const it of data.items){
  const issues=[];
  if(it.x<8)issues.push(`left ${it.x.toFixed(1)}<8`);
  if(it.x+it.w>w-8)issues.push(`right ${(it.x+it.w).toFixed(1)}>${w-8}`);
  if(issues.length)console.log(' MARGIN',it.id,issues.join(', '));
 }
 for(let i=0;i<data.items.length;i++)for(let j=i+1;j<data.items.length;j++){
  const a=data.items[i],c=data.items[j];
  const ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
  if(ox>2&&oy>2)console.log(' OVERLAP',a.id,'x',c.id,`(${ox.toFixed(0)}x${oy.toFixed(0)})`);
 }
 await p.close();
}
await b.close();server.kill();
