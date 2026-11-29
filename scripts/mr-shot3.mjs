import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [w,h,name] of [[390,844,'390'],[568,320,'568'],[360,740,'360'],[320,568,'320']]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  await pg.goto('http://localhost:5175/',{waitUntil:'networkidle'}); await pg.waitForTimeout(2200);
  const m=await pg.evaluate(()=>window.__plateTest?window.__plateTest.rects():null);
  const plates=m?.plates||m||{};
  const bad=Object.entries(plates).filter(([k,r])=>r[0]<2||r[1]<2||r[0]+r[2]>w-2||r[1]+r[3]>h-2);
  console.log(name, w+'x'+h, 'BAD:', JSON.stringify(bad));
  await pg.screenshot({path:'/tmp/mr-'+name+'.png'});
  await pg.close();
}
await b.close();
