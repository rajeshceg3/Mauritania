import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('http://localhost:5173');await p.waitForTimeout(600);
const L=await p.evaluate(()=>window.__plateTest.land());
let n=0;for(const row of L.rows)for(const ch of row)if(ch==='1')n++;
console.log('land cells total:',n,'of',L.rows.length*L.rows[0].length);
// sample a known land point (sydney pin vb 648,448 -> cell)
const cy=Math.floor(448/4),cx=Math.floor(648/4);
console.log('cell at sydney pin:',L.rows[cy][cx]);
await b.close();server.kill();
