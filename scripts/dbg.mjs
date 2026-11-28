import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch();const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR:',e.message.split('\n')[0]));
await p.goto('http://localhost:5173');await p.waitForTimeout(600);
console.log('hook:',await p.evaluate(()=>typeof window.__plateTest));
await b.close();server.kill();
