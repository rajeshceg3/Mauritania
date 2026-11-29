import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [n,w,h] of [['A',1280,800],['B',390,844],['D',568,320]]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1800);
  await pg.screenshot({path:`/tmp/ld-map-${n}.png`});
  await pg.close();
}
await b.close();console.log('done');
