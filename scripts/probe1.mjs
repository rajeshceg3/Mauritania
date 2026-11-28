import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
await pg.waitForTimeout(1800);
const m=await pg.evaluate(()=>window.__plateTest?window.__plateTest.measure():null);
console.log('console errors:',errs.slice(0,5));
if(m){console.log('scale:',m.scale);console.log('pins:',JSON.stringify(m.pins))}
await pg.screenshot({path:'/downloads/freo-v1-1440.png'});
const pg2=await b.newPage({viewport:{width:390,height:844}});
await pg2.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg2.waitForTimeout(1500);
await pg2.screenshot({path:'/downloads/freo-v1-390.png'});
// one scene check
await pg2.evaluate(()=>{document.querySelector('.map-plate')?.click()});
await pg2.waitForTimeout(1200);
await pg2.screenshot({path:'/downloads/freo-v1-scene.png'});
console.log('scene errors:',errs.length);
await b.close();
