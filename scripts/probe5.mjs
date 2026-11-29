import {chromium} from 'playwright';
import fs from 'fs';
const tag=process.argv[2]||'probe';
const b=await chromium.launch();
const views=[[1440,900,'1440'],[1280,800,'1280'],[390,844,'390'],[320,568,'320'],[568,320,'568x320']];
const errs=[];
for(const [w,h,name] of views){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  pg.on('console',m=>{if(m.type()==='error')errs.push(name+': '+m.text())});
  pg.on('pageerror',e=>errs.push(name+': '+String(e)));
  await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
  await pg.waitForTimeout(1600);
  const m=await pg.evaluate(()=>window.__plateTest?{measure:window.__plateTest.measure(),rects:window.__plateTest.rects()}:null);
  fs.writeFileSync(`/tmp/${tag}-${name}.json`,JSON.stringify(m,null,1));
  await pg.screenshot({path:`/downloads/${tag}-${name}.png`});
  await pg.close();
}
console.log('console errors:',errs.length?errs.slice(0,8):'none');
await b.close();
