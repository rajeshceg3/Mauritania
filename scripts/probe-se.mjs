import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['d1440',1440,900],['d1280',1280,800]]){
 const pg=await b.newPage({viewport:{width:w,height:h}});
 await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
 const r=await pg.evaluate(()=>{
  const out={pills:{},arts:[]};
  document.querySelectorAll('.map-plate').forEach(pl=>{
   if(pl.style.display==='none')return;
   const sp=pl.querySelector('span'),rc=sp.getBoundingClientRect(),cs=getComputedStyle(sp);
   out.pills[pl.dataset.place]={rect:[rc.x,rc.y,rc.right,rc.bottom],font:cs.fontFamily.split(',')[0]+' '+cs.fontWeight+' '+cs.fontSize};
  });
  document.querySelectorAll('.map-art > g').forEach((g,i)=>{
   const rc=g.getBoundingClientRect();
   out.arts.push({i,x:rc.x,y:rc.y,r:rc.right,b:rc.bottom});
  });
  const pin=document.querySelector('circle[data-pin="bluems"]');
  out.pin=pin?pin.getBoundingClientRect().toJSON():null;
  return out;
 });
 console.log('=== '+name+' ===');
 for(const id of ['bluems','sydney','reef','apostles','cradle','kangaroo']){
  const p=r.pills[id];
  if(p)console.log(id.padEnd(9),p.rect.map(v=>v.toFixed(1)).join(' '),p.font);
 }
 const bm=r.pills.bluems;
 if(bm){
  const [x0,y0,x1,y1]=bm.rect;
  console.log('-- arts overlapping bluems pill y-band, left of pill:');
  for(const a of r.arts){
   if(a.r>x0-30&&a.r<x0+40&&a.b>y0-6&&a.y<y1+6)console.log('  art#'+a.i,'right='+a.r.toFixed(1),'gapToPill='+(x0-a.r).toFixed(1),'y=['+a.y.toFixed(0)+','+a.b.toFixed(0)+']');
  }
  // gap to sydney pill
  const sy=r.pills.sydney;
  if(sy)console.log('-- gap bluems-right vs sydney-left:',(sy.rect[0]-x1).toFixed(1),'(x-overlap)','y-overlap:',(Math.min(y1,sy.rect[3])-Math.max(y0,sy.rect[1])).toFixed(1));
 }
 await pg.close();
}
await b.close();
