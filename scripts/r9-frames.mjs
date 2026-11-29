import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
const named=['boats','roundhouse','strip','prison','monument','wrecks','quay'];
for(const p of named){
  await pg.goto(`http://localhost:5174/#${p}/1`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(1500);
  await pg.click('#hotspot');await pg.waitForTimeout(600);
  await pg.screenshot({path:`/downloads/r9-568-${p}.png`});
}
// unrevealed initial state (prison, the gate's frame) + scrolled copy proof
await pg.goto('http://localhost:5174/#prison/1',{waitUntil:'networkidle'});
await pg.waitForTimeout(1500);
await pg.screenshot({path:'/downloads/r9-568-prison-initial.png'});
await pg.click('#hotspot');await pg.waitForTimeout(500);
await pg.evaluate(()=>{document.querySelector('.story-copy').scrollTop=999});
await pg.waitForTimeout(300);
await pg.screenshot({path:'/downloads/r9-568-prison-scrolled.png'});
await b.close();console.log('done');
