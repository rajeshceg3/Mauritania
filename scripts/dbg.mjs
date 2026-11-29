import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
const r=await pg.evaluate(()=>{
 const land=document.querySelector('.land-shapes path');
 const bb=land.getBBox();
 const svg=document.querySelector('.atlas-svg');
 const pt=svg.createSVGPoint();
 const probe=(x,y)=>{pt.x=x;pt.y=y;return land.isPointInFill(pt)};
 // scan a vertical line at x=700 from top
 const col=[];for(let y=0;y<=200;y+=20)col.push([y,probe(700,y)]);
 return {bbox:bb, col, d0: land.getAttribute('d').slice(0,120), dEnd: land.getAttribute('d').slice(-80)};
});
console.log(JSON.stringify(r,null,1));
await b.close();
