import {chromium} from 'playwright';
const ids=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia','chinguetti','ouadane'];
const b=await chromium.launch();let bad=[],n=0;
for(const [w,h] of (process.env.VIEWS||'390x844').split(',').map(v=>v.split('x').map(Number))){
const pg=await b.newPage({viewport:{width:w,height:h}});
await pg.goto(process.env.URL||'http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(1800);
for(const id of ids){
 await pg.evaluate(id=>document.querySelector(`.map-plate[data-place="${id}"]`).click(),id);await pg.waitForTimeout(1200);
 for(let s=0;s<4;s++){
  const r=await pg.evaluate(()=>{const e=document.querySelector('#hotspot').getBoundingClientRect();const v=document.querySelector('.scene-viewport').getBoundingClientRect();return [e.left,e.top,e.right,e.bottom,v.left,v.top,v.right,v.bottom]});
  n++;const vis=Math.max(0,Math.min(r[2],r[6])-Math.max(r[0],r[4]))*Math.max(0,Math.min(r[3],r[7])-Math.max(r[1],r[5]))/((r[2]-r[0])*(r[3]-r[1]));
  if(vis<.999)bad.push(`${w}x${h} ${id}/${s+1} visible=${(vis*100).toFixed(0)}% hotspot=[${r.slice(0,4).map(Math.round)}] viewport=[${r.slice(4).map(Math.round)}]`);
  if(s<3){await pg.evaluate(()=>document.querySelector('#next').click());await pg.waitForTimeout(800)}
 }
 await pg.evaluate(()=>document.querySelector('#home').click());await pg.waitForTimeout(700);
}
await pg.close()}
await b.close();console.log('checked',n,'states; not fully inside viewport:',bad.length);console.log(bad.join('\n'));
