import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [w,h,tag] of [[320,568,'320'],[1280,800,'1280']]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  // home about sheet
  await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
  await pg.waitForTimeout(1500);
  await pg.click('#information');
  await pg.waitForTimeout(600);
  await pg.screenshot({path:'/downloads/i7-'+tag+'-about.png'});
  // scroll sheet to references
  await pg.evaluate(()=>{const d=document.querySelector('#sheet');d.scrollTop=d.scrollHeight});
  await pg.waitForTimeout(400);
  await pg.screenshot({path:'/downloads/i7-'+tag+'-about-end.png'});
  await pg.keyboard.press('Escape');
  // journey reference sheet
  await pg.goto('http://localhost:5174/#wrecks/1',{waitUntil:'networkidle'});
  await pg.waitForTimeout(2000);
  await pg.click('#information');
  await pg.waitForTimeout(600);
  await pg.screenshot({path:'/downloads/i7-'+tag+'-ref.png'});
  console.log(tag,'errs:',errs.length?errs.join('|'):'none');
  await pg.close();
}
await b.close();
