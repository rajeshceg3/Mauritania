import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
await pg.goto('http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>{
 const plates=[...document.querySelectorAll('.map-plate')].map(p=>({id:p.dataset.place,r:p.getBoundingClientRect()})).filter(p=>p.r.width>0);
 const texts=[...document.querySelectorAll('.fell-names text')].map(t=>({id:t.textContent,r:t.getBoundingClientRect()})).filter(t=>t.r.width>0);
 const leaders=[...document.querySelectorAll('line.leader')].map(l=>({id:l.dataset.leader,x1:+l.x1.baseVal.value,y1:+l.y1.baseVal.value,x2:+l.x2.baseVal.value,y2:+l.y2.baseVal.value}));
 // project leader lines into px space: they live in the svg; get screen coords via ctm
 const svg=document.querySelector('.atlas-svg');const m=svg.getScreenCTM();
 const leaderPx=leaders.map(l=>{const a=new DOMPoint(l.x1,l.y1).matrixTransform(m),c=new DOMPoint(l.x2,l.y2).matrixTransform(m);return {id:l.id,x1:a.x,y1:a.y,x2:c.x,y2:c.y}});
 const hits=[];
 const over=(a,b,pad=0)=>!(a.r.right+pad<b.r.left||b.r.right+pad<a.r.left||a.r.bottom+pad<b.r.top||b.r.bottom+pad<a.r.top);
 for(const p of plates)for(const t of texts)if(over(p,t))hits.push(`plate ${p.id} x text ${t.id}`);
 for(const t1 of texts)for(const t2 of texts)if(t1.id<t2.id&&over(t1,t2))hits.push(`text ${t1.id} x text ${t2.id}`);
 const distSeg=(rx,ry,seg)=>{const dx=seg.x2-seg.x1,dy=seg.y2-seg.y1;const L2=dx*dx+dy*dy||1;let t=((rx-seg.x1)*dx+(ry-seg.y1)*dy)/L2;t=Math.max(0,Math.min(1,t));const px=seg.x1+t*dx,py=seg.y1+t*dy;return Math.hypot(rx-px,ry-py)};
 for(const l of leaderPx)for(const t of texts){const cx=(t.r.left+t.r.right)/2,cy=(t.r.top+t.r.bottom)/2;const rad=t.r.height/2+2;if(distSeg(cx,cy,l)<rad)hits.push(`leader ${l.id} through text ${t.id}`)}
 return hits;
});
console.log(r.length?r.join('\n'):'MAP AUDIT CLEAN');
await b.close();
