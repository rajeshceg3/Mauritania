import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'pipe'});await new Promise(r=>setTimeout(r,1600));
const classes={A:[['d1440',1440,900]],B:[['p390',390,844]],C:[['p320',320,740],['p360',360,800],['s320',320,568]],D:[['l568',568,320]]};
const browser=await chromium.launch();
let allIds=null;
const seed=[0,0];
let rnd=(()=>{let s=42;return()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff);})();
const out={};
for(const [cls,sizes] of Object.entries(classes)){
 const ctx=await browser.newContext({viewport:{width:320,height:740},deviceScaleFactor:1});
 const M={};let LAND=null;
 for(const [name,w,h] of sizes){
  const page=await ctx.newPage();await page.setViewportSize({width:w,height:h});
  await page.goto('http://localhost:5173',{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(250);
  M[name]=await page.evaluate(()=>{const r=window.__plateTest.rects(),m=window.__plateTest.measure();return {...r,...m};});
  if(!LAND)LAND=await page.evaluate(()=>window.__plateTest.land());
  await page.close();
 }
 await ctx.close();
 const ids=M[sizes[0][0]].visible||Object.keys(M[sizes[0][0]].plates);
 const cell=LAND.cell,rows=LAND.rows,W=190,H=175;
 const SAT=Array.from({length:H+1},()=>new Float64Array(W+1));
 for(let y=0;y<H;y++){let run=0;for(let x=0;x<W;x++){run+=rows[y][x]==='1'?1:0;SAT[y+1][x+1]=SAT[y][x+1]+run;}}
 const rect=(S,id,dx,dy,span)=>{const [px,py]=M[S].pins[id],P=M[S].plates[id],[sx,sy]=M[S].scale;
  const w=span?P[3]:P[0],h=span?P[4]:P[1],al=P[2];
  const ax=px+sx*dx,ay=py+sy*dy;
  const x=al==='end'?ax-w:al==='start'?ax:ax-w/2,y=ay-h/2;
  return [x,y,x+w,y+h];};
 const ov=(a,b)=>{const x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return (x>1&&y>1)?x*y:0;};
 function landCells(S,r){const [sx,sy]=M[S].scale,[ex,ey]=M[S].origin;
  const x0=Math.max(0,Math.ceil((r[0]-ex)/sx/cell)),x1=Math.min(189,Math.floor((r[2]-ex)/sx/cell));
  const y0=Math.max(0,Math.ceil((r[1]-ey)/sy/cell)),y1=Math.min(174,Math.floor((r[3]-ey)/sy/cell));
  if(x1<x0||y1<y0)return 0;
  return SAT[y1+1][x1+1]-SAT[y0][x1+1]-SAT[y1+1][x0]+SAT[y0][x0];}
 const DIR={sydney:[0.4,0.9],apostles:[0,1],cradle:[0,1],kakadu:[0,-1],kangaroo:[0,1]};
 const infl=(r,n)=>[r[0]-n,r[1]-n,r[2]+n,r[3]+n];
 let stage='A';
 function score(off){let hard=0,soft=0;
  for(const [name] of sizes){const S=M[name];
   const R={};for(const id of ids)R[id]=rect(name,id,...off[id],true);
   for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)hard+=ov(infl(R[ids[i]],3),infl(R[ids[j]],3));
   for(const id of ids){const r=R[id];
    if(DIR[id]){const d=off[id][0]*DIR[id][0]+off[id][1]*DIR[id][1];if(d<-24)hard+=(-24-d)*40;}
    if(S.minis)for(const mid of Object.keys(S.minis)){const [mx,my]=S.minis[mid];const [sx2,sy2]=M[name].scale;const mz=[mx-(cls==='D'?23:28)*sx2-(cls==='D'?2:4),my-(cls==='D'?15:18)*sy2-(cls==='D'?2:4),mx+(cls==='D'?23:28)*sx2+(cls==='D'?2:4),my+(cls==='D'?15:18)*sy2+(cls==='D'?2:4)];hard+=ov(r,mz)*6;}
    hard+=Math.max(0,8-r[0])*20+Math.max(0,r[2]-(S.vw-8))*20+Math.max(0,8-r[1])*20+Math.max(0,r[3]-(S.vh-8))*20;
    if(S.tag)hard+=ov(r,[S.tag[0],S.tag[1],S.tag[0]+S.tag[2],S.tag[1]+S.tag[3]])*5;
    if(S.h1)hard+=ov(r,[S.h1[0],S.h1[1],S.h1[0]+S.h1[2],S.h1[1]+S.h1[3]])*5;
    if(S.tools)hard+=ov(r,[S.tools[0]-(cls==='D'?60:6),S.tools[1]-6,S.tools[0]+S.tools[2]+6,S.tools[1]+S.tools[3]+6])*5;
    if(S.bar)hard+=ov(r,[S.bar[0],S.bar[1],S.bar[0]+S.bar[2],S.bar[1]+S.bar[3]])*3;
    if(S.note)hard+=ov(r,[S.note[0],S.note[1],S.note[0]+S.note[2],S.note[1]+S.note[3]])*3;
    if(stage==='B'&&(id!=='uluru'||cls==='A'))hard+=landCells(name,[R[id][0]+1,R[id][1]+1,R[id][2]-1,R[id][3]-1])*40;
    if(id==='sydney'&&(cls==='B'||cls==='D')){const [sx4,sy4]=M[name].scale;const cx2=(r[0]+r[2])/2,cy2=(r[1]+r[3])/2;const tx2=M[name].pins.sydney[0]+sx4*(650-648.8),ty2=M[name].pins.sydney[1]+sy4*(565-448.3);soft+=Math.hypot(cx2-tx2,cy2-ty2)*(cls==='D'?6:15);}
    if(id==='uluru'&&cls!=='A'){const [sx3,sy3]=M[name].scale;const cx=(r[0]+r[2])/2,cy=(r[1]+r[3])/2;const tx=M[name].pins.uluru[0]+sx3*(312-337.4),ty=M[name].pins.uluru[1]+sy3*(294-296.9);soft+=Math.hypot(cx-tx,cy-ty)*25;}}}
  for(const id of ids){const d=Math.hypot(...off[id]);const cap=cls==='D'?250:200;if(d>cap)hard+=(d-cap)*100;soft+=d*6+d*d*0.08;}
  const segCross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
   const o1=o(a,b,c),o2=o(a,b,d),o3=o(c,d,a),o4=o(c,d,b);
   return (o1*o2<0)&&(o3*o4<0);};
  const segRect=(a,b,r)=>{const rl=[ [r[0],r[1]],[r[0]+r[2],r[1]],[r[0]+r[2],r[1]+r[3]],[r[0],r[1]+r[3]] ];
   for(let i=0;i<4;i++)if(segCross(a,b,rl[i],rl[(i+1)%4]))return true;
   return false;};
  for(const [name] of sizes){const S=M[name];
   const segs=ids.map(id=>{const [px,py]=M[name].pins[id];const [sx,sy]=M[name].scale;return [ [px,py],[px+sx*off[id][0],py+sy*off[id][1]] ];});
   for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(segCross(segs[i][0],segs[i][1],segs[j][0],segs[j][1]))soft+=400;
   for(let i=0;i<ids.length;i++){if(S.tag&&segRect(segs[i][0],segs[i][1],S.tag))hard+=80;if(S.h1&&segRect(segs[i][0],segs[i][1],S.h1))hard+=80;}}
  return stage==='A'?hard:(hard>0?1e9+hard*100:soft);}
 function sweeps(best,n,step){for(let sw=0;sw<n;sw++){let imp=false;
   for(const id of ids){let cand=best[id];const base=score(best);let delta=0;
    for(let dx=-200;dx<=200;dx+=step)for(let dy=-200;dy<=200;dy+=step){
     if(Math.hypot(dx,dy)>205)continue;const sc=score({...best,[id]:[dx,dy]});if(sc-base<delta){delta=sc-base;cand=[dx,dy];}}
    if(delta<0){best={...best,[id]:cand};imp=true;}}
   if(!imp)break;}
  return best;}
 const cur={};for(const id of ids)cur[id]=[0,0];
 let best=sweeps(cur,20,20);let bs=score(best);
 for(let r=0;r<6&&bs>0;r++){const bp=JSON.parse(JSON.stringify(best));
  for(let k=0;k<5;k++){const id=ids[Math.floor(rnd()*ids.length)];bp[id]=[Math.round((rnd()*400-200)/10)*10,Math.round((rnd()*400-200)/10)*10];}
  const b2=sweeps(bp,8,20);const s2=score(b2);if(s2<bs){best=b2;bs=s2;}}
 stage='B';best=sweeps(best,20,10);bs=score(best);
 for(let r=0;r<16&&bs>1e9;r++){const bp=JSON.parse(JSON.stringify(best));
  for(let k=0;k<5;k++){const id=ids[Math.floor(rnd()*ids.length)];bp[id]=[Math.round((rnd()*400-200)/10)*10,Math.round((rnd()*400-200)/10)*10];}
  const b2=sweeps(bp,8,10);const s2=score(b2);if(s2<bs){best=b2;bs=s2;}}
 // fine pass step 4
 for(let sw=0;sw<8;sw++){let imp=false;
  for(const id of ids){let cand=best[id];const base=score(best);let delta=0;
   for(let dx=best[id][0]-12;dx<=best[id][0]+12;dx+=4)for(let dy=best[id][1]-12;dy<=best[id][1]+12;dy+=4){
    if(Math.hypot(dx,dy)>205)continue;const sc=score({...best,[id]:[dx,dy]});if(sc-base<delta){delta=sc-base;cand=[dx,dy];}}
   if(delta<0){best={...best,[id]:cand};imp=true;}}
  if(!imp)break;}
 // diagnostics
 stage='A';const ha=score(best);stage='B';
 let landTot=0;for(const [name] of sizes){const S=M[name];for(const id of ids){if(id==='uluru'&&cls!=='A')continue;landTot+=landCells(name,(()=>{const r=rect(name,id,...best[id],true);return [r[0]+1,r[1]+1,r[2]-1,r[3]-1];})());}}
 const perPlace={};for(const [name] of sizes){const S=M[name];for(const id of ids){if(id==='uluru'&&cls!=='A')continue;const lc=landCells(name,(()=>{const r=rect(name,id,...best[id],true);return [r[0]+1,r[1]+1,r[2]-1,r[3]-1];})());if(lc)perPlace[name+':'+id]=lc;}}
 // hard breakdown
 const br={gap:0,mini:0,zone:0,margin:0,dir:0,cap:0,leadtag:0};
 for(const [name] of sizes){const S=M[name];
  const R={};for(const id of ids)R[id]=rect(name,id,...best[id],true);
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)br.gap+=ov(infl(R[ids[i]],3),infl(R[ids[j]],3));
  for(const id of ids){const r=R[id];
   if(DIR[id]){const d=best[id][0]*DIR[id][0]+best[id][1]*DIR[id][1];if(d<-24)br.dir+=(-24-d)*40;}
   if(S.minis)for(const mid of Object.keys(S.minis)){const [mx,my]=S.minis[mid];const [sx2,sy2]=M[name].scale;const mz=[mx-28*sx2,my-18*sy2,mx+28*sx2,my+18*sy2];br.mini+=ov(r,mz)*6;}
   const mm=Math.max(0,8-r[0])+Math.max(0,r[2]-(S.vw-8))+Math.max(0,8-r[1])+Math.max(0,r[3]-(S.vh-8));if(mm>0)console.log('  margin',name,id,mm,Math.round(r[0]),Math.round(r[1]),Math.round(r[2]),Math.round(r[3]),'vw',S.vw,'vh',S.vh);br.margin+=mm*20;
   for(const z of ['tag','h1','tools','bar','note'])if(S[z])br.zone+=ov(r,[S[z][0],S[z][1],S[z][0]+S[z][2],S[z][1]+S[z][3]]);
   const dd=Math.hypot(...best[id]);if(dd>200)br.cap+=(dd-200)*100;}}
 console.log(cls,'score',Math.round(score(best)),'collHard',Math.round(ha),'landCells',landTot,JSON.stringify(perPlace),JSON.stringify(br));
 out[cls]=best;
}
await browser.close();server.kill();
console.log(JSON.stringify(out));
