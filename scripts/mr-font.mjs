import {chromium} from 'playwright';
const places=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia'];
const b=await chromium.launch();let bad=0,n=0;const seen=new Set();
for(const [w,h] of [[1280,800],[390,844],[568,320],[320,568]]){
 const pg=await b.newPage({viewport:{width:w,height:h}});
 for(const hash of ['',...places.map(p=>'#'+p+'/1')]){
  await pg.goto('http://localhost:4181/'+hash,{waitUntil:'networkidle'});await pg.waitForTimeout(450);
  const r=await pg.evaluate(()=>{const out=[];for(const el of document.querySelectorAll('body *')){if(!el.childNodes.length)continue;const own=[...el.childNodes].filter(c=>c.nodeType===3&&c.textContent.trim()).map(c=>c.textContent.trim()).join(' ');if(!own)continue;const r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;let fs=parseFloat(cs.fontSize);if(el instanceof SVGElement){const m=el.getScreenCTM();if(m)fs=fs*Math.hypot(m.a,m.b)}out.push({t:own.slice(0,28),fs:+fs.toFixed(1),svg:el instanceof SVGElement})}return out});
  for(const x of r){n++;if(x.fs<13){const k=w+x.t+x.fs;if(!seen.has(k)){seen.add(k);bad++;console.log(w+'x'+h,hash||'home',x.svg?'SVG':'HTML',JSON.stringify(x.t),x.fs+'px')}}}
 }
 await pg.close();
}
console.log('text nodes checked',n,'distinct under 13px',bad);await b.close();
