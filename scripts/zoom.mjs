import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const el=await pg.$('.map-wrap');
await el.screenshot({path:'/downloads/zoom-320-map.png'});
await b.close();
