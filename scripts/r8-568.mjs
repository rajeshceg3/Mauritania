import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
for(const p of ['mole','monument']){
  await pg.goto('http://localhost:5174/#'+p+'/1',{waitUntil:'networkidle'});
  await pg.waitForTimeout(2500);
  await pg.screenshot({path:'/downloads/r8-568-'+p+'.png'});
}
console.log('errs:',errs.length?errs.join('|'):'none');
await b.close();
