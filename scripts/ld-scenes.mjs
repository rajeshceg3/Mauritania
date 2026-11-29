import {chromium} from 'playwright';
const places=['windermere','hilltop','coniston','hardknott','wastwater','pike','buttermere','derwent','castlerigg','ullswater','aira','grasmere'];
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
for(const p of places){
  await pg.goto('http://localhost:5174/#'+p+'/1',{waitUntil:'networkidle'});
  await pg.waitForTimeout(900);
  await pg.screenshot({path:'/tmp/ld-scene-'+p+'.png'});
}
console.log('errors:',errs.length?errs.join('|'):'none');
await b.close();
