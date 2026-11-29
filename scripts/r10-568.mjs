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
    const seeds=[...document.querySelectorAll('.seed')].map(e=>{const b=e.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)});
    return {pill:r('#return'),title:r('#place-title'),copy:r('.story-copy'),bar:r('.story-bottom'),cta:r('#next'),note:r('#field-note'),seeds,vh:innerHeight,
      scrollable:document.querySelector('.story-copy').scrollHeight>document.querySelector('.story-copy').clientHeight+1,
      lines:(document.querySelector('.story-copy').clientHeight/ (13.5*1.45)).toFixed(1)};
  });
  const checks={
    overlap:(m.bar.top-m.copy.bottom).toFixed(1),
    copyH:m.copy.height.toFixed(0),
    lines:m.lines,
    pillAir:(m.title.top-m.pill.bottom).toFixed(1),
    ctaBottom:(m.vh-m.cta.bottom).toFixed(1),
    seed0:m.seeds[0]
  };
  if(+checks.overlap<0||+checks.pillAir<12||+checks.ctaBottom<12||checks.seed0!=='44x44')fail++;
  rows.push(`${p} copyH=${checks.copyH}px lines=${checks.lines} gapCopyBar=${checks.overlap} pillAir=${checks.pillAir} ctaBottomClear=${checks.ctaBottom} seed=${checks.seed0} scroll=${m.scrollable}`);
}
console.log(rows.join('\n'));
console.log(fail?`FAILURES: ${fail}`:'ALL 12 PASS');
await b.close();
