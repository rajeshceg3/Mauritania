import {chromium} from 'playwright';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:320,height:568}});
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
await pg.click('#places');await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{
 const rows=[...document.querySelectorAll('.place-row')];
 const ok=/All places/i.test(document.querySelector('#sheet-title')?.textContent||'');
 return {title:document.querySelector('#sheet-title')?.textContent,count:rows.length,names:rows.map(x=>x.querySelector('b')?.textContent)};
});
console.log(JSON.stringify(r));
await pg.screenshot({path:'shots/s320-allplaces.png'});
await b.close();
