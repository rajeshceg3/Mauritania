import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
const r=await pg.evaluate(()=>{
 const out={};
 document.querySelectorAll('.map-plate').forEach(pl=>{
  if(pl.style.display==='none')return;
  const id=pl.dataset.place;
  const sp=pl.querySelector('span').getBoundingClientRect();
  const line=document.querySelector(`line.leader[data-leader="${id}"]`);
  const pin=document.querySelector(`circle[data-pin="${id}"]`);
  const pr=pin?pin.getBoundingClientRect():null;
  out[id]={pill:[Math.round(sp.x),Math.round(sp.y),Math.round(sp.right),Math.round(sp.bottom)],
           pin:pr?[Math.round(pr.x+pr.width/2),Math.round(pr.y+pr.height/2)]:null,
           leader:line?['x1','y1','x2','y2'].map(k=>Math.round(+line.getAttribute(k))):null};
 });
 return out;
});
console.log(JSON.stringify(r,null,1));
await b.close();
