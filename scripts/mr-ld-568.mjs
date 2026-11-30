import {chromium} from 'playwright';
const places=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia'];
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
let bad=0;
for(const p of places){
 for(let s=1;s<=4;s++){
  await pg.goto(`http://localhost:4181/#${p}/${s}`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(650);
  const r=await pg.evaluate(()=>{
   const cta=document.querySelector('.story-bottom .primary');
   const copy=document.querySelector('.story-copy');
   const bar=document.querySelector('.story-bottom');
   if(!cta||!copy||!bar)return {err:'missing'};
   const cr=cta.getBoundingClientRect(),kr=copy.getBoundingClientRect(),br=bar.getBoundingClientRect();
   return {ctaBottom:cr.bottom,vh:innerHeight,copyBottom:kr.bottom,barTop:br.top,air:+(br.top-kr.bottom).toFixed(1)};
  });
  const probs=[];
  if(r.err)probs.push(r.err);
  else{
   if(r.ctaBottom>r.vh)probs.push('CTA offscreen');
   if(r.air<10)probs.push('air '+r.air);
  }
  if(probs.length){bad++;console.log(p,s,probs.join(';'),JSON.stringify(r))}
 }
}
console.log(bad?bad+' problem steps':'ALL 48 PASS');
await b.close();
