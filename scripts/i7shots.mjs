import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
const ids=['mole','boats','beach','roundhouse','westend','prison','markets','strip','artscentre','monument','wrecks','quay'];
for(const id of ids){
  await pg.goto('http://localhost:5174/#'+id+'/1',{waitUntil:'networkidle'});
  await pg.waitForTimeout(2200);
  await pg.screenshot({path:'/downloads/i7-320-'+id+'.png'});
}
const pg2=await b.newPage({viewport:{width:568,height:320}});
for(const id of ['monument','mole']){
  await pg2.goto('http://localhost:5174/#'+id+'/1',{waitUntil:'networkidle'});
  await pg2.waitForTimeout(2200);
  await pg2.screenshot({path:'/downloads/i7-568-'+id+'.png'});
}
console.log('errs:',errs.length?errs.join('|'):'none');
await b.close();
