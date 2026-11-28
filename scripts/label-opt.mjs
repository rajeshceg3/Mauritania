import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1600));
const sizes=[['p320',320,740],['s320',320,568],['p360',360,800],['p390',390,844],['l568',568,320],['d1440',1440,900]];
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:320,height:740},deviceScaleFactor:1});
const M={};let LAND=null;
for(const [name,w,h] of sizes){
 const page=await ctx.newPage();await page.setViewportSize({width:w,height:h});
 await page.goto('http://localhost:5173',{waitUntil:'load'});
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(250);
 M[name]=await page.evaluate(()=>{const r=window.__plateTest.rects(),m=window.__plateTest.measure();return {...r,...m};});
 if(!LAND)LAND=await page.evaluate(()=>window.__plateTest.land());
 await page.close();
}
await browser.close();server.kill();
const ids=Object.keys(M.p320.plates);
const rect=(S,id,dx,dy,span)=>{const [px,py]=M[S].pins[id],P=M[S].plates[id],[sx,sy]=M[S].scale;
 const w=span?P[3]:P[0],h=span?P[4]:P[1],al=P[2];
 const ax=px+sx*dx,ay=py+sy*dy;
 const x=al==='end'?ax-w:al==='start'?ax:ax-w/2, y=ay-h/2;
 return [x,y,x+w,y+h];};
const ov=(a,b)=>{const x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return (x>1&&y>1)?x*y:0;};
const cell=LAND.cell, rows=LAND.rows;
const W=190,H=175;const SAT=Array.from({length:H+1},()=>new Float64Array(W+1));
for(let y=0;y<H;y++){let run=0;for(let x=0;x<W;x++){run+=rows[y][x]==='1'?1:0;SAT[y+1][x+1]=SAT[y][x+1]+run;}}
function landCells(S,r){const [sx,sy]=M[S].scale,[ex,ey]=M[S].origin;
 const x0=Math.max(0,Math.ceil((r[0]-ex)/sx/cell)),x1=Math.min(189,Math.floor((r[2]-ex)/sx/cell));
 const y0=Math.max(0,Math.ceil((r[1]-ey)/sy/cell)),y1=Math.min(174,Math.floor((r[3]-ey)/sy/cell));
 if(x1<x0||y1<y0)return 0;
 return SAT[y1+1][x1+1]-SAT[y0][x1+1]-SAT[y1+1][x0]+SAT[y0][x0];}
function parts(off){let hard=0,soft=0;const softDetail={};const hd=[];
 for(const [name] of sizes){const S=M[name];
  const R={};for(const id of ids)R[id]=rect(name,id,...off[id],true);
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const v=ov(R[ids[i]],R[ids[j]]);hard+=v;if(v)hd.push([name,'PAIR',ids[i],ids[j],Math.round(v)]);}
  for(const id of ids){const r=R[id];
   const mm=Math.max(0,8-r[0])+Math.max(0,r[2]-(S.vw-8))+Math.max(0,8-r[1])+Math.max(0,r[3]-(S.vh-8));hard+=mm*20;if(mm)hd.push([name,'MARGIN',id,Math.round(mm)]);
   if(S.tag){const v=ov(r,[S.tag[0],S.tag[1],S.tag[0]+S.tag[2],S.tag[1]+S.tag[3]]);hard+=v*5;if(v)hd.push([name,'TAG',id,Math.round(v)]);}
   if(S.h1){const v=ov(r,[S.h1[0],S.h1[1],S.h1[0]+S.h1[2],S.h1[1]+S.h1[3]]);hard+=v*5;if(v)hd.push([name,'H1',id,Math.round(v)]);}
   if(S.bar){const v=ov(r,[S.bar[0],S.bar[1],S.bar[0]+S.bar[2],S.bar[1]+S.bar[3]]);hard+=v*3;if(v)hd.push([name,'BAR',id,Math.round(v)]);}
   if(S.note){const v=ov(r,[S.note[0],S.note[1],S.note[0]+S.note[2],S.note[1]+S.note[3]]);hard+=v*3;if(v)hd.push([name,'NOTE',id,Math.round(v)]);}
   if(stage==='B'){const lc=landCells(name,rect(name,id,...off[id],true));if(lc){hard+=lc*40;softDetail[name+':'+id]=lc;}}}}
 for(const id of ids){const d=Math.hypot(...off[id]);if(d>460)hard+=(d-460)*100;soft+=d*1.2;}
 return [hard,soft,softDetail,hd];}
let stage='A';
const score=off=>{const [h,s]=parts(off);if(stage==='A')return h;return h>0?1e9+h*100:s;};
const cur={uluru:[32,-146],kakadu:[-120,-90],purnululu:[-140,-50],daintree:[120,0],reef:[50,-140],sydney:[-182,24],bluems:[100,-70],apostles:[80,-60],kangaroo:[-90,-120],flinders:[0,-140],waverock:[-90,154],pinnacles:[-30,-130],cradle:[-20,34],bayoffires:[80,-26]};
let rnd=(()=>{let s=42;return()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff);})();
function greedy(start,step){let b=JSON.parse(JSON.stringify(start)),bsc=score(b);
 for(let round=0;round<40;round++){let improved=false;
  for(const id of ids){let cand=b[id],delta=0;
   for(let dx=-460;dx<=460;dx+=step)for(let dy=-300;dy<=380;dy+=step){
    if(Math.hypot(dx,dy)>465)continue;
    const sc=score({...b,[id]:[dx,dy]});
    if(sc-bsc<delta){delta=sc-bsc;cand=[dx,dy];}}
   if(delta<0){b={...b,[id]:cand};bsc+=delta;improved=true;}}
  if(!improved)break;}
 return [b,bsc];}
const [hc,sc0,dc0,hdc]=parts(cur);console.log('CUR hard',Math.round(hc),JSON.stringify(hdc));
let [bestA,bh]=greedy(cur,10);
for(let r=0;r<3&&bh>0;r++){const rand={};for(const id of ids){rand[id]=[Math.round((rnd()*430-260)/10)*10,Math.round((rnd()*310-140)/10)*10];}
 const [b2,s2]=greedy(rand,10);if(s2<bh){bestA=b2;bh=s2;}
 const bp=JSON.parse(JSON.stringify(bestA));for(let k=0;k<4;k++){const id=ids[Math.floor(rnd()*ids.length)];bp[id]=[Math.max(-260,Math.min(170,bp[id][0]+Math.round((rnd()*160-80)/10)*10)),Math.max(-140,Math.min(170,bp[id][1]+Math.round((rnd()*160-80)/10)*10))];}
 const [b3,s3]=greedy(bp,10);if(s3<bh){bestA=b3;bh=s3;}}
for(let rr=0;rr<8&&bh>0;rr++){let imp=false;
 for(const id of ids){let cand=bestA[id],delta=0;const base=score(bestA);
  for(let dx=bestA[id][0]-15;dx<=bestA[id][0]+15;dx+=5)for(let dy=bestA[id][1]-15;dy<=bestA[id][1]+15;dy+=5){
   if(Math.hypot(dx,dy)>265)continue;const sc=score({...bestA,[id]:[dx,dy]});if(sc-base<delta){delta=sc-base;cand=[dx,dy];}}
  if(delta<0){bestA={...bestA,[id]:cand};bh+=delta;imp=true;}}
 if(!imp)break;}
console.log('stageA hard',Math.round(bh));const [ha0,sa0,sd0,hd0]=parts(bestA);console.log('A-DETAIL',JSON.stringify(hd0));
stage='B';let best=bestA,bs=score(bestA);
function sweeps(best,n){for(let sweep=0;sweep<n;sweep++){let imp=false;
  for(const id of ids){let cand=best[id];const base=score(best);let delta=0;
   for(let dx=-380;dx<=380;dx+=10)for(let dy=-300;dy<=300;dy+=10){
    if(Math.hypot(dx,dy)>465)continue;const sc=score({...best,[id]:[dx,dy]});if(sc-base<delta){delta=sc-base;cand=[dx,dy];}}
   if(delta<0){best={...best,[id]:cand};imp=true;}}
  if(!imp)break;}
 return best;}
if(bh===0){
 best=sweeps(best,12);bs=score(best);
 for(let r=0;r<10&&bs>0;r++){
  const bp=JSON.parse(JSON.stringify(best));
  for(let k=0;k<5;k++){const id=ids[Math.floor(rnd()*ids.length)];bp[id]=[Math.round((rnd()*760-380)/10)*10,Math.round((rnd()*600-300)/10)*10];}
  let b2=sweeps(bp,8);const s2=score(b2);
  if(s2<bs){best=b2;bs=s2;console.log('kick',r,'->',Math.round(bs));}
 }
}
if(false){
 for(let sweep=0;sweep<12;sweep++){let imp=false;
  for(const id of ids){let cand=best[id];const base=score(best);let delta=0;
   for(let dx=-460;dx<=460;dx+=10)for(let dy=-300;dy<=380;dy+=10){
    if(Math.hypot(dx,dy)>465)continue;const sc=score({...best,[id]:[dx,dy]});if(sc-base<delta){delta=sc-base;cand=[dx,dy];}}
   if(delta<0){best={...best,[id]:cand};imp=true;}}
  console.log('sweep',sweep,'score',Math.round(score(best)));
  if(!imp)break;}
 bs=score(best);}
const [h,s2,detail,hd]=parts(best);console.log('HARDETAIL',JSON.stringify(hd));
console.log('HARD',Math.round(h),'SOFT',Math.round(s2));
console.log(JSON.stringify(detail));
console.log(JSON.stringify(best));
