import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
await pg.click('#places');await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{
  const x=document.querySelector('#close-sheet').getBoundingClientRect();
  return {close:[Math.round(x.width),Math.round(x.height)]};
});
await pg.mouse.move(160,200);await pg.waitForTimeout(300);
const r2=await pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('.place-row')];
  return rows.slice(5,6).map(el=>getComputedStyle(el).backgroundColor);
});
console.log(JSON.stringify({...r,row6bgAfterMove:r2}));
await pg.screenshot({path:'shots/s320-sheet-probe.png'});
await b.close();
