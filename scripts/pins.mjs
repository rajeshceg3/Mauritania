import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
const pins=await pg.evaluate(()=>{const o={};document.querySelectorAll('circle[data-pin]').forEach(c=>{o[c.dataset.pin]=[+c.getAttribute('cx'),+c.getAttribute('cy')]});return o});
console.log(JSON.stringify(pins));
await pg.screenshot({path:'/downloads/mole-c-check.png'});
await b.close();
