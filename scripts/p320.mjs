import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
await pg.screenshot({path:'/downloads/probe-320.png'});
console.log('errs:',errs.length?errs.join('|'):'none');
await b.close();
