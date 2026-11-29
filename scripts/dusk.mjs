import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
await pg.click('text=All places');await pg.waitForTimeout(600);
await pg.click('.place-row:nth-child(1)');await pg.waitForTimeout(1500);
// drive day cycle to dusk (t=.76) and night (t=.9)
await pg.evaluate(()=>{const s=document.querySelector('.scene-svg');const set=(p)=>{for(const[k,v]of Object.entries(p))s.style.setProperty(k,v)};});
await pg.evaluate(()=>{window.__setT&&window.__setT(.76)});
await pg.evaluate(()=>{const ev=new WheelEvent('wheel',{deltaY:400});});
await pg.waitForTimeout(300);
// fallback: directly set dusk vars like the app does at t=.76
await pg.evaluate(()=>{const s=document.querySelector('.scene-svg');s.style.setProperty('--sky0','#7a5a72');s.style.setProperty('--sky1','#e8b083');s.style.setProperty('--sun','#e8945a');s.style.setProperty('--sunx','726px');s.style.setProperty('--suny','322px');s.style.setProperty('--shadeop','.22');s.style.setProperty('--starop','.35');s.style.setProperty('--glow','.26');});
await pg.waitForTimeout(400);
await pg.screenshot({path:'/downloads/dusk-mole.png'});
console.log('dusk errs:',errs.length?errs.join('|'):'none');
await b.close();
