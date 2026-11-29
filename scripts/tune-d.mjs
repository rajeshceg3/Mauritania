import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:568,height:320}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>{
  const T=window.__plateTest;
  const rects=()=>{const o={};document.querySelectorAll('.map-plate').forEach(b=>{if(b.style.display==='none')return;const r=b.getBoundingClientRect();o[b.dataset.place]={left:r.left,top:r.top,right:r.right,bottom:r.bottom}});return o};
  const m0=T.measure();
  const ids=Object.keys(rects());
  const cand=[];
  for(const dx of [-128,-112,-96,-80,-64,-48,-32,-16,0,16,32,48,64,80,96,112,128])
    for(const dy of [-96,-80,-64,-48,-32,-16,0,16,32,48,64,80,96]) cand.push([dx,dy]);
  const PAD=8;const overlap=(a,b)=>{const x=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)+PAD);const y=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)+PAD);return x*y};
  const W=innerWidth,H=innerHeight;
  // try several plate orders, keep the order with zero overlaps
  const orders=[ids,[...ids].sort((a,b)=>m0.pins[a][0]-m0.pins[b][0]),[...ids].sort((a,b)=>m0.pins[a][1]-m0.pins[b][1])];
  let bestAll=null;
  for(const order of orders){
    const placed=[];const chosen={};let totalBad=0;
    for(const id of order){
      let best=null,bestScore=Infinity;
      for(const [dx,dy] of cand){
        T.set({[id]:[dx,dy]});
        const r=rects()[id];if(!r)continue;
        let score=0;
        if(r.left<2||r.top<34||r.right>W-2||r.bottom>H-44)score+=10000;
        for(const p of placed)score+=overlap(r,p.rect)*10;
        const pin=m0.pins[id];if(pin){const d=Math.hypot((r.left+r.right)/2-pin[0],(r.top+r.bottom)/2-pin[1]);score+=d*0.02}
        if(score<bestScore){bestScore=score;best=[dx,dy,r]}
      }
      if(!best)continue;
      T.set({[id]:best.slice(0,2)});chosen[id]=best.slice(0,2);placed.push({id,rect:best[2]});
    }
    const fin=rects();const rr=Object.entries(fin);
    for(let i=0;i<rr.length;i++)for(let j=i+1;j<rr.length;j++)totalBad+=overlap(rr[i][1],rr[j][1]);
    if(!bestAll||totalBad<bestAll.totalBad)bestAll={chosen,totalBad};
    if(totalBad===0)break;
  }
  return bestAll;
});
console.log(JSON.stringify(r));
await b.close();
