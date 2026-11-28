import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('http://localhost:5173');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{
 const l=document.querySelector('line.leader[data-leader="reef"]');
 const cs=l?getComputedStyle(l):null;
 const r=l?l.getBoundingClientRect():null;
 return JSON.stringify({attrs:l?[l.getAttribute('x1'),l.getAttribute('y1'),l.getAttribute('x2'),l.getAttribute('y2')]:null,
  stroke:cs?.stroke,opacity:cs?.opacity,rect:r?[r.x,r.y,r.width,r.height]:null,display:cs?.display});
}));
await b.close();server.kill();
