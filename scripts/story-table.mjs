// For each of 14 places x 4 notes at one viewport+theme: nested scrollers, copy fit, copy vs fixed bar at end of scroll, hotspot inside scene.
import {chromium} from 'playwright';
const [w,h]=process.argv[2].split('x').map(Number);const theme=process.argv[3]||'light';
const ids=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia','chinguetti','ouadane'];
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:w,height:h}});
await ctx.addInitScript(t=>localStorage.setItem('mauritania-atlas-theme',t),theme);
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto('http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const rows=[];
const measure=()=>pg.evaluate(()=>{
 const R=e=>e.getBoundingClientRect();
 const scrollers=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return e.getClientRects().length&&/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1&&!e.closest('dialog')&&e.id!=='sheet'}).map(e=>(e.tagName+'.'+e.className).slice(0,24));
 const copy=document.querySelector('.story-copy'),cr=R(copy),vh=innerHeight;
 const bar=document.querySelector('.story-bottom'),br=R(bar);const fixed=getComputedStyle(bar).position==='fixed';
 const masked=getComputedStyle(copy).maskImage!=='none'||getComputedStyle(copy).webkitMaskImage!=='none';
 const chip=document.querySelector('#copy-more');const chipOn=chip&&getComputedStyle(chip).display!=='none'&&chip.classList.contains('on');
 const hs=R(document.querySelector('#hotspot')),sv=R(document.querySelector('.scene-viewport'));
 const vis=Math.max(0,Math.min(hs.right,sv.right)-Math.max(hs.left,sv.left))*Math.max(0,Math.min(hs.bottom,sv.bottom)-Math.max(hs.top,sv.top))/(hs.width*hs.height);
 // the scroll region that holds the copy: document or .story
 const st=document.querySelector('.story');const stScroll=/auto|scroll/.test(getComputedStyle(st).overflowY);
 return {scrollers,masked,chipOn,fixed,copyTop:cr.top,copyBottom:cr.bottom+scrollY,barTop:br.top,vh,docH:document.documentElement.scrollHeight,stScroll,stSH:st.scrollHeight,stCH:st.clientHeight,vis}});
for(const id of ids){
 await pg.evaluate(id=>document.querySelector(`.map-plate[data-place="${id}"]`).click(),id);await pg.waitForTimeout(1100);
 for(let s=0;s<4;s++){
  await pg.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.story')?.scrollTo(0,0)});await pg.waitForTimeout(150);
  const m=await measure();
  // at rest: is copy fully above the viewport bottom / fixed bar?
  const limit=m.fixed?m.barTop:m.vh;const fitsAtRest=m.copyBottom<=limit+1;
  // scroll to end and re-check the copy clears the bar
  await pg.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight);const st=document.querySelector('.story');if(st)st.scrollTo(0,st.scrollHeight)});await pg.waitForTimeout(200);
  const e=await pg.evaluate(()=>{const c=document.querySelector('.story-copy').getBoundingClientRect(),bar=document.querySelector('.story-bottom').getBoundingClientRect();const fixed=getComputedStyle(document.querySelector('.story-bottom')).position==='fixed';return {copyBottom:c.bottom,lim:fixed?bar.top:innerHeight,barTop:bar.top,barBottom:bar.bottom,copyTop:c.top}});
  const clearsAtEnd=e.copyBottom<=e.lim+1;
  rows.push({id,s:s+1,nested:m.scrollers.length,scrollers:m.scrollers.join('|'),masked:m.masked,chipOn:m.chipOn,fitsAtRest,clearsAtEnd,docRatio:`${m.docH}/${m.vh}`,stRatio:m.stScroll?`${m.stSH}/${m.stCH}`:'-',hotspotVis:+(m.vis*100).toFixed(0)});
  if(s<3){await pg.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.story')?.scrollTo(0,0);document.querySelector('#next').click()});await pg.waitForTimeout(800)}
 }
 await pg.evaluate(()=>document.querySelector('#home').click());await pg.waitForTimeout(600);
}
await b.close();
const sum={view:`${w}x${h}`,theme,states:rows.length,nestedScrollStates:rows.filter(r=>r.nested).length,masked:rows.filter(r=>r.masked).length,chip:rows.filter(r=>r.chipOn).length,notFitAtRest:rows.filter(r=>!r.fitsAtRest).length,hiddenAtEnd:rows.filter(r=>!r.clearsAtEnd).length,hotspotNotFullyInside:rows.filter(r=>r.hotspotVis<100).length,maxDoc:rows.reduce((a,r)=>Math.max(a,+r.docRatio.split('/')[0]),0),maxStory:rows.reduce((a,r)=>r.stRatio==='-'?a:Math.max(a,+r.stRatio.split('/')[0]),0),errors:errs.length};
console.log(JSON.stringify(sum));
const bad=rows.filter(r=>r.nested||r.masked||r.chipOn||!r.clearsAtEnd||r.hotspotVis<100);
console.log('exceptions:',bad.length);bad.slice(0,12).forEach(r=>console.log(JSON.stringify(r)));
import('fs').then(fs=>fs.writeFileSync(`/tmp/story-${w}x${h}-${theme}.json`,JSON.stringify({sum,rows})));
