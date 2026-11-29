import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [w,h,cls] of [[390,844,'B'],[360,740,'C'],[320,568,'C'],[568,320,'D']]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  await pg.goto('http://localhost:5175/',{waitUntil:'networkidle'}); await pg.waitForTimeout(1800);
  const out=await pg.evaluate(()=>{
    const svg=document.querySelector('.atlas-svg');const ctm=svg.getScreenCTM();
    const scale=ctm.a;const res=[];
    document.querySelectorAll('.map-plate').forEach(pl=>{
      if(pl.style.display==='none')return;
      const r=pl.getBoundingClientRect();
      let dx=0,dy=0;const m=6;
      if(r.left<m)dx=m-r.left; else if(r.right>innerWidth-m)dx=innerWidth-m-r.right;
      if(r.top<m)dy=m-r.top; else if(r.bottom>innerHeight-m)dy=innerHeight-m-r.bottom;
      if(dx||dy)res.push({id:pl.dataset.place,dxVB:+(dx/scale).toFixed(1),dyVB:+(dy/scale).toFixed(1),rect:[+r.left.toFixed(0),+r.top.toFixed(0),+r.width.toFixed(0),+r.height.toFixed(0)]});
    });
    return {scale:+scale.toFixed(3),fix:res};
  });
  console.log(cls,w+'x'+h,JSON.stringify(out));
  await pg.close();
}
await b.close();
