import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
await pg.waitForTimeout(1400);
for(const pt of [[250,200],[100,200],[250,215]]){
 const r=await pg.evaluate((p)=>{
  const x=p[0],y=p[1];
  return document.elementsFromPoint(x,y).map(e=>({
   t:e.tagName,
   c:e.getAttribute?e.getAttribute('class'):null,
   f:e.getAttribute?e.getAttribute('fill'):null,
   d:(e.getAttribute&&e.getAttribute('d')||'').slice(0,50)
  })).slice(0,3);
 },pt);
 console.log(pt[0],pt[1],JSON.stringify(r));
}
await b.close();
