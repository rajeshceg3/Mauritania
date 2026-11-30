import {chromium} from 'playwright';
const b=await chromium.launch();
let bad=0;
for(const [w,h,name] of [[1280,800,'A1280'],[390,844,'B390'],[320,568,'C320'],[568,320,'D568']]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  await pg.goto('http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
  const r=await pg.evaluate(()=>{
    const sub=getComputedStyle(document.querySelector('.atlas-title p')).fontSize;
    const fells=[...document.querySelectorAll('.fell-names text')].filter(t=>t.getBoundingClientRect().width>0).map(t=>({n:t.textContent,h:+t.getBoundingClientRect().height.toFixed(1)}));
    return {sub,fells};
  });
  const probs=[];
  if(parseFloat(r.sub)<13)probs.push('subtitle '+r.sub);
  for(const f of r.fells)if(f.h<13)probs.push('fell '+f.n+' '+f.h+'px');
  console.log(name, r.sub, JSON.stringify(r.fells), probs.length?'FAIL '+probs.join(';'):'PASS');
  bad+=probs.length;
  await pg.close();
}
console.log(bad?'FONTGATE FAIL':'FONTGATE ALL PASS');
await b.close();
