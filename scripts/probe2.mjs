import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
await pg.goto('http://localhost:5174/#mole/1',{waitUntil:'networkidle'});
await pg.waitForTimeout(1200);
const m=await pg.evaluate(()=>{
  const w=getComputedStyle(document.querySelector('.copy-wrap'));
  const c=getComputedStyle(document.querySelector('.story-copy'));
  const cm=getComputedStyle(document.querySelector('.copy-more'));
  return {wrap:{display:w.display,flexDirection:w.flexDirection,justifyContent:w.justifyContent,alignItems:w.alignItems,minHeight:w.minHeight,marginTop:w.marginTop,gridRow:w.gridRow},
          copy:{minHeight:c.minHeight,marginTop:c.marginTop,flex:c.flex,alignSelf:c.alignSelf},
          more:{position:cm.position,height:cm.height,display:cm.display}};
});
console.log(JSON.stringify(m,null,1));
await b.close();
