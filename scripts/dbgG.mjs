import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['d1440',1440,900],['d1280',1280,800],['l844',844,390],['p390',390,844],['p320',320,568],['l568',568,320]]){
 const pg=await b.newPage({viewport:{width:w,height:h}});
 await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
 const r=await pg.evaluate(()=>{
  const out={pills:{},ui:[]};
  document.querySelectorAll('.map-plate').forEach(pl=>{
   if(pl.style.display==='none')return;
   const sp=pl.querySelector('span').getBoundingClientRect();
   out.pills[pl.dataset.place]=[sp.x,sp.y,sp.right,sp.bottom];
  });
  document.querySelectorAll('.atlas-actions .primary,.atlas-actions .secondary,.map-note,.atlas-stats,.notebook-button').forEach(el=>{
   const rc=el.getBoundingClientRect();
   if(rc.width&&rc.height&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden')out.ui.push([el.className,rc.x,rc.y,rc.right,rc.bottom]);
  });
  return out;
 });
 const ids=Object.keys(r.pills);let bad=0;
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=r.pills[ids[i]],c=r.pills[ids[j]];
  const ox=Math.min(a[2],c[2])-Math.max(a[0],c[0]),oy=Math.min(a[3],c[3])-Math.max(a[1],c[1]);
  if(ox>-12&&oy>-12){console.log(name,'PILL-PILL<12px:',ids[i],ids[j],ox.toFixed(1),oy.toFixed(1));bad++;}
 }
 for(const id of ids){const a=r.pills[id];
  for(const u of r.ui){const ox=Math.min(a[2],u[3])-Math.max(a[0],u[1]),oy=Math.min(a[3],u[4])-Math.max(a[1],u[2]);
   if(ox>-12&&oy>-12){console.log(name,'PILL-UI<12px:',id,'vs',u[0],ox.toFixed(1),oy.toFixed(1));bad++;}}
  if(a[0]<8||a[1]<8){console.log(name,'EDGE<8px:',id,a.map(v=>v.toFixed(0)).join(','));bad++;}
 }
 const W=pg.viewportSize().width,H=pg.viewportSize().height;
 for(const id of ids){const a=r.pills[id];if(a[2]>W-8||a[3]>H-8){console.log(name,'EDGE-R/B<8px:',id,a.map(v=>v.toFixed(0)).join(','));bad++;}}
 console.log(name,bad?bad+' problems':'ALL CLEAR ('+ids.length+' pills, '+r.ui.length+' ui)');
 await pg.close();
}
await b.close();
