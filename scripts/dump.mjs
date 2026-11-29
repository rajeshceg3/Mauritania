import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const d=await pg.evaluate(()=>{
 const svg=document.querySelector('.atlas-svg');const sr=svg.getBoundingClientRect();
 const sx=760/sr.width, sy=640/sr.height;
 const toSvg=r=>[((r.left-sr.left)*sx)|0,((r.top-sr.top)*sy)|0,((r.right-sr.left)*sx)|0,((r.bottom-sr.top)*sy)|0];
 const out={pins:{},pills:{},geo:{}};
 document.querySelectorAll('circle[data-pin]').forEach(c=>{out.pins[c.dataset.pin]=[+c.getAttribute('cx')|0,+c.getAttribute('cy')|0]});
 document.querySelectorAll('.map-plate').forEach(e=>{if(e.offsetParent)out.pills[e.dataset.place]=toSvg(e.querySelector('span').getBoundingClientRect())});
 document.querySelectorAll('.map-geo').forEach(e=>{if(e.offsetParent)out.geo[e.dataset.geo]=toSvg(e.getBoundingClientRect())});
 return out;
});
console.log(JSON.stringify(d));
await b.close();
