import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1600));
const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://localhost:5173');await p.waitForTimeout(700);
console.log(await p.evaluate(()=>{
 const g=document.querySelector('.state-shapes');const bb=g.getBBox();
 return JSON.stringify({x:Math.round(bb.x),y:Math.round(bb.y),w:Math.round(bb.width),h:Math.round(bb.height)});
}));
await b.close();server.kill();
