import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
await pg.goto('http://localhost:4173/',{waitUntil:'networkidle'});await pg.waitForTimeout(1400);
await pg.evaluate(()=>{document.querySelector('#information').click()});
await pg.waitForTimeout(900);
await pg.screenshot({path:'/tmp/frames/f8-colophon.png'});
await b.close();console.log('done');
