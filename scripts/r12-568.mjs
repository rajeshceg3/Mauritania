import {chromium} from 'playwright';
const slice=process.argv[2]?process.argv[2].split(','):null;
const ALL=['mole','boats','beach','roundhouse','westend','prison','markets','strip','artscentre','monument','wrecks','quay'];
const places=slice?ALL.filter(p=>slice.includes(p)):ALL;
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push(String(e)));
let rows=[],fail=0;
for(const p of places){
  for(const step of [1,2,3,4]){
    await pg.goto(`http://localhost:5174/#${p}/${step}`,{waitUntil:'networkidle'});
    await pg.waitForTimeout(700);
    if(step===1){await pg.click('#hotspot');await pg.waitForTimeout(400);}
    const m=await pg.evaluate(()=>{
      const r=s=>{const e=document.querySelector(s);const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height}};
      const copy=r('.story-copy'),bar=r('.story-bottom'),ch=r('#copy-more'),txt=r('#discovery-text');
      const seeds=[...document.querySelectorAll('.seed')].map(e=>{const b=e.getBoundingClientRect();return{left:b.left,right:b.right}});
      let seedGap=null;for(let i=1;i<seeds.length;i++){const g=seeds[i].left-seeds[i-1].right;if(seedGap===null||g<seedGap)seedGap=g;}
      const lh=parseFloat(getComputedStyle(document.querySelector('#discovery-text')).lineHeight);
      const overlap=(a,b)=>!(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom);
      return {copyH:copy.height,copyBarGap:bar.top-copy.bottom,seedGap,lines:copy.height/lh,
        chOn:document.querySelector('#copy-more').classList.contains('on'),hitText:overlap(ch,txt),
        noteH:bar.height?r('#field-note').height:0};
    });
    const bad=m.hitText||m.copyBarGap<8||(m.seedGap!==null&&m.seedGap<8)||m.lines<6||Math.round(m.noteH)!==44;
    if(bad)fail++;
    rows.push(`${p}/${step} copyH=${m.copyH.toFixed(1)} lines=${m.lines.toFixed(2)} copyBottom->barTop=${m.copyBarGap.toFixed(1)} seedRight->seedLeft=${m.seedGap===null?'n/a':m.seedGap.toFixed(1)} noteH=${m.noteH.toFixed(0)} chevronOn=${m.chOn} coversText=${m.hitText}${bad?' **BAD**':''}`);
  }
}
console.log(rows.join('\n'));
console.log('console errors:',errs.length?errs.join(' | '):'none');
console.log(fail?`FAILURES: ${fail}`:'ALL PASS - copy->bar>=8px, seed->seed>=8px, >=6 lines, note 44px, chevron clear');
await b.close();
