import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
const places=['mole','boats','beach','roundhouse','westend','prison','markets','strip','artscentre','monument','wrecks','quay'];
let rows=[],fail=0;
for(const p of places){
  await pg.goto(`http://localhost:5174/#${p}/1`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(1300);
  await pg.click('#hotspot');await pg.waitForTimeout(500);
  const m=await pg.evaluate(()=>{
    const r=s=>{const e=document.querySelector(s);const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height}};
    const ch=r('#copy-more'),txt=r('#discovery-text'),h2=r('#discovery-title'),note=r('#field-note'),cta=r('#next'),copy=r('.story-copy');
    const overlap=(a,b)=>!(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom);
    return {ch,txt,h2,note,cta,copy,
      chOn:document.querySelector('#copy-more').classList.contains('on'),
      hitText:overlap(ch,txt),hitH2:overlap(ch,h2),
      noteIcon:(document.querySelector('#field-note svg')||{}).getBoundingClientRect?.().width||0};
  });
  const bad=m.hitText||m.hitH2||Math.round(m.note.height)!==44;
  if(bad)fail++;
  rows.push(`${p} chevronOn=${m.chOn} coversText=${m.hitText} coversH2=${m.hitH2} chevron=[${m.ch.left.toFixed(0)},${m.ch.top.toFixed(0)}-${m.ch.right.toFixed(0)},${m.ch.bottom.toFixed(0)}] textRight=${m.txt.right.toFixed(0)} copyH=${m.copy.height.toFixed(0)} noteH=${m.note.height.toFixed(0)} noteIcon=${m.noteIcon.toFixed(0)}`);
}
console.log(rows.join('\n'));
console.log(fail?`FAILURES: ${fail}`:'ALL 12 PASS - chevron clear of text, note 44px');
await b.close();
