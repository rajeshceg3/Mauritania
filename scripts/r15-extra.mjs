import {chromium} from 'playwright';
const b=await chromium.launch();
// places sheet + notebook + per-place reference (new light hairlines), 390
const pg=await b.newPage({viewport:{width:390,height:844}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(2000);
await pg.click('#places');await pg.waitForTimeout(600);
await pg.screenshot({path:'/tmp/r15-390-places.png'});
await pg.click('#close-sheet');await pg.waitForTimeout(300);
// per-place reference sheet (after reveal)
await pg.goto('http://localhost:5174/#prison/1',{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
await pg.click('#hotspot');await pg.waitForTimeout(500);
await pg.click('#field-note');await pg.waitForTimeout(600);
await pg.screenshot({path:'/tmp/r15-390-reference.png'});
// dark colophon refs spot (should be unchanged)
await pg.click('#close-sheet');await pg.waitForTimeout(200);
await pg.evaluate(()=>{document.documentElement.dataset.theme='dark'});
await pg.click('#information');await pg.waitForTimeout(500);
await pg.evaluate(()=>{document.querySelector('#sheet').scrollTop=99999});await pg.waitForTimeout(400);
await pg.screenshot({path:'/tmp/r15-390-dark-refs.png'});
await b.close();console.log('done');
