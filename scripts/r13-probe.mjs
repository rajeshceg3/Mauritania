import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
await pg.goto('http://localhost:5174/#prison/1',{waitUntil:'networkidle'});
await pg.waitForTimeout(1300);await pg.click('#hotspot');await pg.waitForTimeout(400);
const m=await pg.evaluate(()=>{
  const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {t:+b.top.toFixed(1),b:+b.bottom.toFixed(1),l:+b.left.toFixed(1),h:+b.height.toFixed(1)}};
  return {ret:r('#return'),title:r('h1'),seeds:r('.seeds'),copy:r('.story-copy'),bar:r('.story-bottom'),cta:r('#next'),note:r('#field-note'),story:r('.story')};
});
console.log(JSON.stringify(m,null,1));
await b.close();
