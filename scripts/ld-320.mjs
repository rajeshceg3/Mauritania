import {chromium} from 'playwright';
const places=['windermere','hilltop','coniston','hardknott','wastwater','pike','buttermere','derwent','castlerigg','ullswater','aira','grasmere'];
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
let bad=0;
for(const p of places){
 for(let s=1;s<=4;s++){
  await pg.goto(`http://localhost:5174/#${p}/${s}`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(650);
  const r=await pg.evaluate(()=>{
   const cta=document.querySelector('.story-bottom .primary');
   const copy=document.querySelector('.story-copy');
   const bar=document.querySelector('.story-bottom');
   if(!cta||!copy)return {err:'missing'};
   const cr=cta.getBoundingClientRect();
   const lh=parseFloat(getComputedStyle(copy).lineHeight);
   const lines=copy.getBoundingClientRect().height/lh;
   return {ctaTop:cr.top,ctaBottom:cr.bottom,vh:innerHeight,lines:+lines.toFixed(2),clear:+(innerHeight-cr.bottom).toFixed(1)};
  });
  const probs=[];
  if(r.err)probs.push(r.err);
  else{
   if(r.ctaTop>=r.vh||r.ctaBottom>r.vh)probs.push('CTA offscreen');
   if(r.lines<3)probs.push('lines '+r.lines);
   if(r.clear<13)probs.push('clear '+r.clear);
  }
  if(probs.length){bad++;console.log(p,s,probs.join(';'),JSON.stringify(r))}
 }
}
console.log(bad?bad+' problem steps':'ALL 48 PASS');
await b.close();
