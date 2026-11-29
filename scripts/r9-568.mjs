import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
const places=['mole','boats','beach','roundhouse','westend','prison','markets','strip','artscentre','monument','wrecks','quay'];
let worst=1e9,rows=[];
for(const p of places){
  for(let st=1;st<=4;st++){
    await pg.goto(`http://localhost:5174/#${p}/${st}`,{waitUntil:'networkidle'});
    await pg.waitForTimeout(1400);
    await pg.click('#hotspot');await pg.waitForTimeout(500); // revealed = longest copy
    const m=await pg.evaluate(()=>{
      const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right}};
      return {copy:r('.story-copy'),bottom:r('.story-bottom'),cta:r('#next'),note:r('#field-note'),story:r('.story'),scrollable:document.querySelector('.story-copy').scrollHeight>document.querySelector('.story-copy').clientHeight+1};
    });
    const gapCopy=Math.min(m.bottom.top-m.copy.bottom);
    const gapCTA=m.cta.top-m.copy.bottom, gapNote=m.note.top-m.copy.bottom;
    const gap=Math.min(gapCTA,gapNote);
    worst=Math.min(worst,gap);
    rows.push(`${p}/${st} copyBottom=${m.copy.bottom.toFixed(1)} barTop=${m.bottom.top.toFixed(1)} gap=${gap.toFixed(1)} scroll=${m.scrollable}`);
  }
}
console.log(rows.join('\n'));
console.log('WORST GAP:',worst.toFixed(1));
await b.close();
