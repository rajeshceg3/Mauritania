import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
mkdirSync('shots',{recursive:true});
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({args:['--no-sandbox']});
const sizes=[['p320',320,740],['s320',320,568],['p360',360,800],['p390',390,844],['l568',568,320],['d1440',1440,900]];
for(const [tag,w,h] of sizes){
 const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:5173');await p.waitForTimeout(700);
 await p.screenshot({path:`shots/land-${tag}.png`});
 await p.goto('http://localhost:5173/#uluru/1');await p.waitForTimeout(700);
 await p.screenshot({path:`shots/j-${tag}.png`});
 if(errs.length)console.log('ERRORS',tag,errs);
 await p.close();
}
await b.close();server.kill();
console.log('done');
