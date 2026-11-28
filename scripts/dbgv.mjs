import {chromium} from 'playwright';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:568,height:320}});
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
const r=await pg.evaluate(()=>{const m=window.__plateTest.measure();return {visible:m.visible, plates:Object.keys(m.plates).length}});
console.log(JSON.stringify(r));await b.close();
