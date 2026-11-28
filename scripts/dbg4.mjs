import {chromium} from 'playwright';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
await pg.goto('http://localhost:4173/');await pg.waitForTimeout(900);
const r=await pg.evaluate(()=>{
 const T=window.__plateTest;const out={set:T.set};
 const svg=document.querySelector('.atlas-svg');
 const m=svg.getScreenCTM();
 const toScreen=(x,y)=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x,p.y]};
 // uluru pin is (337.4,296.9) vb — known land; sea NE (720,80); reef plate current rect
 const uluru=toScreen(337.4,296.9), sea=toScreen(720,80), topend=toScreen(360,150);
 out.uluru={screen:uluru,land:T.land(uluru[0],uluru[1])};
 out.sea={screen:sea,land:T.land(sea[0],sea[1])};
 out.topend={screen:topend,land:T.land(topend[0],topend[1])};
 const rects=T.rects();
 out.plates=Object.entries(rects.plates).map(([id,r])=>[id,Math.round(r[0]),Math.round(r[1]),Math.round(r[2]),Math.round(r[3])]);
 out.ctm=[m.a,m.b,m.c,m.d,m.e,m.f];
 out.svgBox=[svg.getBoundingClientRect().x,svg.getBoundingClientRect().y,svg.getBoundingClientRect().width,svg.getBoundingClientRect().height];
 return out;
});
console.log(JSON.stringify(r,null,1));
await b.close();
