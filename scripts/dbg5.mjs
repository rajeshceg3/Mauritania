import {chromium} from 'playwright';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
await pg.goto('http://localhost:5173/');await pg.waitForTimeout(900);
const r=await pg.evaluate(()=>{
 const T=window.__plateTest;const svg=document.querySelector('.atlas-svg');const m=svg.getScreenCTM();
 const bm=T.land();const cell=bm.cell;const rows=bm.rows;
 const landAt=(vx,vy)=>rows[Math.floor(vy/cell)][Math.floor(vx/cell)];
 const out={bm:[rows[0].length,rows.length],uluru:landAt(337,297),seaNE:landAt(720,80),gulf:landAt(640,90),south:landAt(400,670),west:landAt(30,400),topend:landAt(360,150)};
 const rects=T.rects();out.plates=Object.entries(rects.plates).map(([id,r])=>({id,x:Math.round(r[0]),y:Math.round(r[1]),w:Math.round(r[2]),h:Math.round(r[3])}));
 out.origin=[m.e,m.f];out.scale=[m.a,m.d];
 out.svgBox=(()=>{const b=svg.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})();
 // land cells under each plate rect (screen px -> vb)
 out.under={};
 for(const p of out.plates){let c=0;for(let sy=p.y;sy<p.y+p.h;sy+=3)for(let sx=p.x;sx<p.x+p.w;sx+=3){const vx=(sx-m.e)/m.a,vy=(sy-m.f)/m.d;if(vx>=0&&vx<760&&vy>=0&&vy<700&&landAt(vx,vy)==='1')c++;}out.under[p.id]=c;}
 return out;
});
console.log(JSON.stringify(r));
await b.close();
