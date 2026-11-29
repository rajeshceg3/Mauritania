import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
for(const p of ['prison','boats','monument','strip']){
  await pg.goto(`http://localhost:5174/#${p}/1`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(1400);
  await pg.click('#hotspot');await pg.waitForTimeout(600);
  await pg.screenshot({path:`/downloads/r10-568-${p}.png`});
}
await pg.goto('http://localhost:5174/#prison/1',{waitUntil:'networkidle'});
await pg.waitForTimeout(1400);
await pg.screenshot({path:'/downloads/r10-568-prison-initial.png'});
await pg.click('#hotspot');await pg.waitForTimeout(400);
await pg.evaluate(()=>{document.querySelector('.story-copy').scrollTop=999});
await pg.waitForTimeout(300);
await pg.screenshot({path:'/downloads/r10-568-prison-scrolled.png'});
await b.close();console.log('done');
