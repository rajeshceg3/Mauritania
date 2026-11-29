import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [w,h,name] of [[568,320,'568'],[1280,800,'1280'],[390,844,'390']]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  await pg.goto('http://localhost:5174/#prison/3',{waitUntil:'networkidle'});await pg.waitForTimeout(1300);
  await pg.click('#hotspot');await pg.waitForTimeout(500);
  await pg.screenshot({path:`/downloads/r14-${name}-prison-s3.png`});
  await pg.close();
}
await b.close();console.log('done');
