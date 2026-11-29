import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.goto('http://localhost:5174/#boats/1',{waitUntil:'networkidle'});await pg.waitForTimeout(1800);
await pg.screenshot({path:'/downloads/boats-1280.png'});
console.log('errs:',errs.length?errs.join('|'):'none');
await b.close();
