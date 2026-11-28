import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
mkdirSync('shots',{recursive:true});
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({args:['--no-sandbox']});
const targets=process.argv[2]?process.argv[2].split(','):['landing','uluru','reef','sails','domes'];
for(const [w,h] of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 for(const t of targets){
  await p.goto(t==='landing'?'http://localhost:5173':`http://localhost:5173/#${t}/1`);await p.waitForTimeout(700);
  await p.screenshot({path:`shots/${t}-${w}.png`});
 }
 if(errs.length)console.log('ERRORS',w,errs);
 await p.close();
}
await b.close();server.kill();
