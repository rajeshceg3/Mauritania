import {chromium} from 'playwright';
const viewports={A:[1280,800],B:[390,844],C:[350,844],D:[568,320]};
const b=await chromium.launch();
const result={};
for(const [cls,[w,h]] of Object.entries(viewports)){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
  await pg.waitForTimeout(1500);
  const r=await pg.evaluate(()=>{
    const T=window.__plateTest;
    const rects=()=>{const o={};document.querySelectorAll('.map-plate').forEach(b=>{if(b.style.display==='none')return;const r=b.getBoundingClientRect();o[b.dataset.place]={left:r.left,top:r.top,right:r.right,bottom:r.bottom}});return o};
    const m0=T.measure();
    const ids=Object.keys(rects());
    const cand=[];
    for(const dx of [-104,-88,-72,-56,-40,-24,-8,8,24,40,56,72,88,104])
      for(const dy of [-72,-56,-40,-24,-8,8,24,40,56,72]) cand.push([dx,dy]);
    const PAD=8;const overlap=(a,b)=>{const x=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)+PAD);const y=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)+PAD);return x*y};
    const placed=[];
    const chosen={};
    const W=innerWidth,H=innerHeight;
    for(const id of ids){
      let best=null,bestScore=Infinity;
      for(const [dx,dy] of cand){
        T.set({[id]:[dx,dy]});
        const r=rects()[id];
        if(!r)continue;
        let score=0;
        if(r.left<2||r.top<40||r.right>W-2||r.bottom>H-60)score+=10000;
        for(const p of placed)score+=overlap(r,p.rect)*10;
        const pin=m0.pins[id];
        if(pin){const d=Math.hypot((r.left+r.right)/2-pin[0],(r.top+r.bottom)/2-pin[1]);score+=d*0.02}
        if(score<bestScore){bestScore=score;best=[dx,dy,r]}
      }
      if(!best)continue;
      T.set({[id]:best.slice(0,2)});
      chosen[id]=best.slice(0,2);
      placed.push({id,rect:best[2]});
    }
    const fin=rects();let bad=[];
    const rr=Object.entries(fin);
    for(let i=0;i<rr.length;i++)for(let j=i+1;j<rr.length;j++){const o=overlap(rr[i][1],rr[j][1]);if(o>4)bad.push(rr[i][0]+'/'+rr[j][0]+':'+Math.round(o))}
    return {chosen,bad};
  });
  result[cls]=r;
  await pg.close();
}
console.log(JSON.stringify(result));
await b.close();
