import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [w,h,cls] of [[390,844,'B'],[320,568,'C']]){
 const pg=await b.newPage({viewport:{width:w,height:h}});
 await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
 const r=await pg.evaluate(()=>{
  const T=window.__plateTest;const bm=T.land();const cell=bm.cell,rows=bm.rows;
  const m=document.querySelector('.atlas-svg').getScreenCTM();
  const out={origin:[m.e,m.f],scale:[m.a,m.d],plates:{}};
  document.querySelectorAll('.map-plate').forEach(pl=>{
   if(pl.style.display==='none')return;
   const sp=pl.querySelector('span').getBoundingClientRect();
   const x0=Math.max(0,Math.ceil((sp.x+1-m.e)/m.a/cell)),x1=Math.min(189,Math.floor((sp.right-1-m.e)/m.a/cell));
   const y0=Math.max(0,Math.ceil((sp.y+1-m.f)/m.d/cell)),y1=Math.min(174,Math.floor((sp.bottom-1-m.f)/m.d/cell));
   let c=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(rows[y][x]==='1')c++;
   out.plates[pl.dataset.place]={rect:[Math.round(sp.x),Math.round(sp.y),Math.round(sp.width),Math.round(sp.height)],land:c};
  });
  return out;
 });
 console.log(cls,JSON.stringify(r));
 await pg.close();
}
await b.close();
