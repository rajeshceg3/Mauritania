import {chromium} from 'playwright';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
const r=await pg.evaluate(()=>{
 const T=window.__plateTest;const bm=T.land();const cell=bm.cell,rows=bm.rows;
 const W=190,H=175;const SAT=Array.from({length:H+1},()=>new Float64Array(W+1));
 for(let y=0;y<H;y++){let run=0;for(let x=0;x<W;x++){run+=rows[y][x]==='1'?1:0;SAT[y+1][x+1]=SAT[y][x+1]+run;}}
 const q=(x0,y0,x1,y1)=>SAT[y1+1][x1+1]-SAT[y0][x1+1]-SAT[y1+1][x0]+SAT[y0][x0];
 const sp=document.querySelector('.map-plate[data-place="reef"] span').getBoundingClientRect();
 const m=document.querySelector('.atlas-svg').getScreenCTM();
 const x0=Math.max(0,Math.ceil((sp.x+3-m.e)/m.a/cell)),x1=Math.min(189,Math.floor((sp.right-3-m.e)/m.a/cell));
 const y0=Math.max(0,Math.ceil((sp.y+3-m.f)/m.d/cell)),y1=Math.min(174,Math.floor((sp.bottom-3-m.f)/m.d/cell));
 const out={spanRect:[sp.x,sp.y,sp.width,sp.height],grid:[x0,y0,x1,y1],satCount:q(x0,y0,x1,y1)};
 out.strip=rows.slice(4,19).map(rw=>rw.slice(58,135));
 return out;
});
console.log(JSON.stringify(r,null,1));
await b.close();
