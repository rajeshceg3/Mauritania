import {chromium} from 'playwright';
const b=await chromium.launch();
for(const vp of [{width:320,height:568},{width:568,height:320}]){
  const pg=await b.newPage({viewport:vp});
  await pg.goto('http://localhost:5174/#mole/1',{waitUntil:'networkidle'});
  await pg.waitForTimeout(1400);
  const m=await pg.evaluate(()=>{
    const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {t:Math.round(b.top),b:Math.round(b.bottom),h:Math.round(b.height)}};
    return {country:r('.country'),title:r('#place-title'),seeds:r('.seeds'),wrap:r('.copy-wrap'),copy:r('.story-copy'),h2:r('#discovery-title'),bar:r('.story-bottom'),story:r('.story')};
  });
  console.log(vp.width+'x'+vp.height, JSON.stringify(m));
  await pg.close();
}
await b.close();
