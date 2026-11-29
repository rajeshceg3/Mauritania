import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [w,h,name] of [[390,844,'390'],[1280,800,'1280'],[568,320,'568']]){
 const pg=await b.newPage({viewport:{width:w,height:h}});
 await pg.goto('http://localhost:5174/#mole/1',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
 const r=await pg.evaluate(()=>[...document.querySelectorAll('.seed')].map(e=>{const q=e.getBoundingClientRect();return (q.width|0)+'x'+(q.height|0)}));
 console.log('seeds@'+name, r.join(','));
 if(name==='390')await pg.screenshot({path:'/downloads/seeds-390.png'});
 await pg.close();
}
await b.close();
