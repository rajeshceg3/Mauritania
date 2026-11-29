import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
for(const s of [1,2,3,4]){
  await pg.goto(`http://localhost:5174/#prison/${s}`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(1200);await pg.click('#hotspot');await pg.waitForTimeout(500);
  await pg.screenshot({path:`/downloads/r14-568-prison-s${s}.png`});
}
const p2=await b.newPage({viewport:{width:1280,height:800}});
for(const s of [1,2,3,4]){
  await p2.goto(`http://localhost:5174/#prison/${s}`,{waitUntil:'networkidle'});await p2.waitForTimeout(1300);
  await p2.click('#hotspot');await p2.waitForTimeout(600);
  await p2.screenshot({path:`/downloads/r14-1280-prison-s${s}.png`});
}
await p2.goto('http://localhost:5174/',{waitUntil:'networkidle'});await p2.waitForTimeout(2200);
await p2.click('#information');await p2.waitForTimeout(600);
await p2.evaluate(()=>{document.querySelector('#sheet').scrollTop=99999});
await p2.waitForTimeout(400);
await p2.screenshot({path:'/downloads/r14-1280-colophon-refs.png'});
await b.close();console.log('done');
