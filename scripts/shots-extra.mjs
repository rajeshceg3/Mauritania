import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['l844',844,390],['d1280',1280,800]]){
 const p=await b.newPage({viewport:{width:w,height:h}});
 await p.goto('http://localhost:5173/');await p.waitForTimeout(900);
 await p.screenshot({path:`shots/land-${name}.png`});
 await p.close();
}
await b.close();console.log('extra done');
