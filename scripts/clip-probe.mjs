import {chromium} from 'playwright';
const [w,h]=(process.argv[2]||'390x844').split('x').map(Number);const id=process.argv[3]||'capblanc';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:w,height:h}});
await pg.goto('http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
await pg.evaluate(id=>document.querySelector(`.map-plate[data-place="${id}"]`).click(),id);await pg.waitForTimeout(1500);
console.log(JSON.stringify(await pg.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('body *')){const c=getComputedStyle(e);if(!e.getClientRects().length)continue;
 if((c.overflowY!=='visible')||e.scrollHeight>e.clientHeight+2&&e.clientHeight>0){const r=e.getBoundingClientRect();o.push([e.tagName+'#'+e.id+'.'+(e.className.baseVal??e.className),c.overflowY,c.position,e.scrollHeight,e.clientHeight,Math.round(r.top),Math.round(r.bottom)])}}
 return {doc:[document.documentElement.scrollHeight,innerHeight],o:o.filter(x=>!/svg|path|g#|circle/.test(x[0].toLowerCase())).slice(0,25)}}),null,0));
await b.close();
