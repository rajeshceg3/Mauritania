import {chromium} from 'playwright';
const views=[[1440,900,'A1440'],[1280,800,'A1280'],[390,844,'B390'],[320,568,'C320'],[568,320,'D568']];
const b=await chromium.launch();
let fail=0;
for(const [w,h,name] of views){
 const pg=await b.newPage({viewport:{width:w,height:h}});
 await pg.goto('http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
 const d=await pg.evaluate(()=>{
  const R=el=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
  const pills=[...document.querySelectorAll('.map-plate')].filter(e=>e.offsetParent).map(e=>({id:e.dataset.place,r:R(e.querySelector('span'))}));
  const labels=[...document.querySelectorAll('.map-geo')].filter(e=>e.offsetParent).map(e=>({id:'geo:'+e.dataset.geo,r:R(e)}));
  labels.push(...[...document.querySelectorAll('.ocean-names text,.tropic-label')].map(e=>({id:'svg:'+(e.textContent||'').slice(0,12),r:R(e)})));
  const seeds=[...document.querySelectorAll('.seed')].map(e=>R(e));
  return {pills,labels,seeds,vw:innerWidth,vh:innerHeight};
 });
 const issues=[];
 const ov=(a,b)=>a[0]<b[2]-1&&a[2]>b[0]+1&&a[1]<b[3]-1&&a[3]>b[1]+1;
 for(const p of d.pills){
  if(p.r[0]<4||p.r[1]<4||p.r[2]>d.vw-4||p.r[3]>d.vh-4)issues.push('OFFSCREEN '+p.id+' '+p.r.map(v=>v|0));
 }
 for(let i=0;i<d.pills.length;i++)for(let j=i+1;j<d.pills.length;j++)
  if(ov(d.pills[i].r,d.pills[j].r))issues.push('PILL-PILL '+d.pills[i].id+' x '+d.pills[j].id);
  else{const gx=Math.max(d.pills[j].r[0]-d.pills[i].r[2],d.pills[i].r[0]-d.pills[j].r[2]),gy=Math.max(d.pills[j].r[1]-d.pills[i].r[3],d.pills[i].r[1]-d.pills[j].r[3]);const gap=Math.max(gx,gy);if(gap<8&&gap>-99)issues.push('GAP<8 '+d.pills[i].id+' x '+d.pills[j].id+' '+gap.toFixed(1))}
 for(const p of d.pills)for(const l of d.labels)
  if(ov(p.r,l.r))issues.push('PILL-LABEL '+p.id+' x '+l.id);
 const seedInfo=d.seeds.length?d.seeds.map(s=>(s[2]-s[0])|0+'x'+(s[3]-s[1])|0).join(','):'none';
 console.log(name, issues.length?('FAIL '+issues.join(' | ')):'PASS', 'seeds:',seedInfo);
 fail+=issues.length;
 await pg.close();
}
console.log(fail?('TOTAL ISSUES: '+fail):'ALL CLEAN');
await b.close();
process.exit(fail?1:0);
