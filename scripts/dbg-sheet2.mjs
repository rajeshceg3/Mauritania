import {chromium} from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
const pg=await ctx.newPage();
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
await pg.tap('#places');await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('.place-row')];
  return {tints:rows.map((el,i)=>getComputedStyle(el).backgroundColor).filter(c=>c!=='rgba(0, 0, 0, 0)').length,
          nameX:rows.slice(0,4).map(el=>Math.round(el.querySelector('span:nth-child(2)').getBoundingClientRect().x)),
          close:(()=>{const x=document.querySelector('#close-sheet').getBoundingClientRect();return [x.width,x.height]})()};
});
console.log(JSON.stringify(r));
await pg.screenshot({path:'shots/s320-sheet-touch.png'});
await b.close();
