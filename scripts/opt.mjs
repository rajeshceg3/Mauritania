import {chromium} from 'playwright';
import fs from 'fs';
// Auto-place map pills per breakpoint set. Usage: node scripts/opt.mjs
const SETS={
 A:{vp:[1280,800],visible:['mole','boats','beach','roundhouse','westend','prison','markets','strip','artscentre','monument','wrecks','quay'],crop:[8,8,752,624],geo:true},
 B:{vp:[390,844],visible:['mole','roundhouse','prison','strip','quay'],crop:[292,33,400,612]},
 C:{vp:[320,568],visible:['roundhouse','prison','quay'],crop:[296,140,376,396]},
 D:{vp:[568,320],visible:['mole','roundhouse','prison','strip','quay'],crop:[269,138,430,402]},
};
const b=await chromium.launch();
const out={};
for(const name of Object.keys(SETS)){
 const S=SETS[name];
 const pg=await b.newPage({viewport:{width:S.vp[0],height:S.vp[1]}});
 await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});
 await pg.waitForTimeout(1500);
 const data=await pg.evaluate((vis)=>{
  const svg=document.querySelector('.atlas-svg');const ctm=svg.getScreenCTM();
  const pins={};document.querySelectorAll('circle[data-pin]').forEach(c=>{pins[c.dataset.pin]=[+c.getAttribute('cx'),+c.getAttribute('cy')]});
  const size={};document.querySelectorAll('.map-plate').forEach(bt=>{const sp=bt.querySelector('span');size[bt.dataset.place]=[sp.offsetWidth,sp.offsetHeight]});
  const geo=[];document.querySelectorAll('.map-geo').forEach(g=>{const r=g.getBoundingClientRect();const wrap=document.querySelector('#map').getBoundingClientRect();
   // to svg coords
   const x1=(r.left-wrap.left)/ctm.a* (760/svg.getBoundingClientRect().width), y1=0; geo.push(null);});
  return {pins,size,scale:[ctm.a,ctm.d]};
 },S.visible);
 const {pins,size,scale}=data;
 const sx=scale[0],sy=scale[1];
 const [cx0,cy0,cw,ch]=S.crop;const M=12; // margin inside crop
 const boxes={}; // placed pill bboxes in svg units
 const geoBoxes=[];
 const g=await pg.evaluate(()=>{const out=[];const svg=document.querySelector('.atlas-svg');const sr=svg.getBoundingClientRect();const sx=760/sr.width,sy=640/sr.height;
  document.querySelectorAll('.map-geo').forEach(el=>{if(!el.offsetParent)return;const r=el.getBoundingClientRect();out.push([(r.left-sr.left)*sx,(r.top-sr.top)*sy,(r.right-sr.left)*sx,(r.bottom-sr.top)*sy])});
  document.querySelectorAll('.ocean-names text,.tropic-label').forEach(el=>{const r=el.getBoundingClientRect();if(!r.width)return;out.push([(r.left-sr.left)*sx,(r.top-sr.top)*sy,(r.right-sr.left)*sx,(r.bottom-sr.top)*sy])});
  return out});
 geoBoxes.push(...g)
 const overlaps=(a,b)=>a[0]<b[2]+10&&a[2]>b[0]-10&&a[1]<b[3]+10&&a[3]>b[1]-10;
 const anchorEnd=new Set(['mole','beach','roundhouse','wrecks','monument']);
 const anchorStart=new Set(['boats','westend','prison','strip','artscentre','quay']);
 function bbox(id,dx,dy){
  const [px,py]=pins[id];const w=size[id][0]/sx,h=size[id][1]/sy;
  const ex=px+dx,ey=py+dy;
  let x0=anchorEnd.has(id)?ex-w:anchorStart.has(id)?ex:ex-w/2;
  return [x0,ey-h/2,x0+w,ey+h/2];
 }
 const segcross=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]];const den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return false;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>0.08&&t<0.92&&u>0.08&&u<0.92};
 const leaders={};
 function cost(id,dx,dy){
  const bb=bbox(id,dx,dy);
  let c=0;
  // out of crop
  c+=Math.max(0,cx0+M-bb[0])*4+Math.max(0,bb[2]-(cx0+cw-M))*4+Math.max(0,cy0+M-bb[1])*4+Math.max(0,bb[3]-(cy0+ch-M))*4;
  for(const k in boxes){if(overlaps(bb,boxes[k]))c+=900}
  for(const g of geoBoxes){if(overlaps(bb,g))c+=700}
  const d=Math.hypot(dx,dy);
  if(d<56)c+=(56-d)*8;
  if(d>150)c+=(d-150)*2;
  c+=d*0.4;
  // leader crossing another placed pill
  const [px,py]=pins[id];const ex=px+dx,ey=py+dy;
  for(const k in boxes){const g=boxes[k];
   // segment vs rect sampling
   for(let t=0.15;t<0.9;t+=0.12){const lx=px+(ex-px)*t,ly=py+(ey-py)*t;
    if(lx>g[0]-3&&lx<g[2]+3&&ly>g[1]-3&&ly<g[3]+3){c+=320;break}}}
  // leader crossing another leader
  for(const k in leaders){if(segcross([px,py],[ex,ey],leaders[k][0],leaders[k][1]))c+=450}
  // pill covering another pin
  for(const k in pins){if(k===id)continue;const q=pins[k];
   if(q[0]>bb[0]&&q[0]<bb[2]&&q[1]>bb[1]&&q[1]<bb[3])c+=120}
  return c;
 }
 // order: most constrained first (east cluster), then the rest
 const order=[...S.visible].sort((a,b2)=>pins[b2][0]-pins[a][0]);
 const placed={};
 for(const id of order){
  let best=null,bc=1e18;
  for(let ang=0;ang<360;ang+=8){for(let r=52;r<=190;r+=7){
   const dx=Math.round(r*Math.cos(ang*Math.PI/180)),dy=Math.round(r*Math.sin(ang*Math.PI/180));
   const c=cost(id,dx,dy);
   if(c<bc-0.01){bc=c;best=[dx,dy]}
  }}
  placed[id]=best;boxes[id]=bbox(id,best[0],best[1]);leaders[id]=[[pins[id][0],pins[id][1]],[pins[id][0]+best[0],pins[id][1]+best[1]]];
 }
 // local jitter passes
 for(let pass=0;pass<3;pass++){
  for(const id of order){
   const cur=placed[id];delete boxes[id];
   let best=cur,bc=cost(id,cur[0],cur[1]);
   for(let jx=-10;jx<=10;jx+=5)for(let jy=-10;jy<=10;jy+=5){
    const c=cost(id,cur[0]+jx,cur[1]+jy);
    if(c<bc-0.01){bc=c;best=[cur[0]+jx,cur[1]+jy]}
   }
   placed[id]=best;boxes[id]=bbox(id,best[0],best[1]);
  }
 }
 // verify in page
 await pg.evaluate((m)=>{window.__plateTest.set(m)},placed);
 await pg.waitForTimeout(200);
 const rects=await pg.evaluate(()=>{const r={};document.querySelectorAll('.map-plate').forEach(bt=>{if(bt.style.display==='none')return;const q=bt.querySelector('span').getBoundingClientRect();r[bt.dataset.place]=[q.x,q.y,q.x+q.width,q.y+q.height]});return r});
 const geos=await pg.evaluate(()=>{const out=[];document.querySelectorAll('.map-geo').forEach(el=>{if(!el.offsetParent)return;const r=el.getBoundingClientRect();out.push([r.x,r.y,r.x+r.width,r.y+r.height,el.dataset.geo])});return out});
 let bad=0;const keys=Object.keys(rects);
 for(let i=0;i<keys.length;i++){const a=rects[keys[i]];
  if(a[0]<4||a[1]<4||a[2]>S.vp[0]-4||a[3]>S.vp[1]-4){bad++;console.log(name,'OUT',keys[i],a.map(v=>v|0).join(','))}
  for(let j=i+1;j<keys.length;j++){const bb=rects[keys[j]];
   if(a[0]<bb[2]+1&&a[2]+1>bb[0]&&a[1]<bb[3]+1&&a[3]+1>bb[1]){bad++;console.log(name,'OVERLAP',keys[i],keys[j])}}
  for(const gg of geos){if(a[0]<gg[2]&&a[2]>gg[0]&&a[1]<gg[3]&&a[3]>gg[1]){bad++;console.log(name,'ONLABEL',keys[i],gg[4])}}
 }
 console.log(name,'done, issues:',bad,JSON.stringify(placed));
 out[name]=placed;
 await pg.screenshot({path:`/downloads/opt-${name}.png`});
 await pg.close();
}
fs.writeFileSync('/tmp/opt-offsets.json',JSON.stringify(out,null,1));
await b.close();
