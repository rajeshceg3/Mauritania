import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:390,height:844}});
const errs=[];pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1400);
// click every plate on the map via All places sheet instead (390 culls plates): open sheet
await pg.click('text=All places');await pg.waitForTimeout(700);
await pg.screenshot({path:'/downloads/walk-sheet.png'});
const rows=await pg.$$('.place-row');
console.log('sheet rows:',rows.length);
await pg.keyboard.press('Escape');await pg.waitForTimeout(400);
// walk the journey with Next from stop 1
await pg.click('.atlas-actions .primary'); // Set out / Go
await pg.waitForTimeout(1200);
for(let i=1;i<=12;i++){
 await pg.screenshot({path:`/downloads/walk-stop${String(i).padStart(2,'0')}.png`});
 const next=await pg.$('.story-bottom .primary');
 if(!next)break;
 await next.click();await pg.waitForTimeout(1000);
}
await pg.screenshot({path:'/downloads/walk-final.png'});
// dark mode back on map
await pg.click('.story .back-link').catch(()=>{});await pg.waitForTimeout(900);
await pg.click('.header-tools .icon-button');await pg.waitForTimeout(700);
await pg.screenshot({path:'/downloads/walk-dark.png'});
console.log('errors:',errs.length?errs.slice(0,5):'none');
await b.close();
