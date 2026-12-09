// Fast story-overflow table. Usage: node scripts/story-fast.mjs [baseUrl]
// For every place x note (14x4=56) at 390x844, 320x568, 260x520, 568x320, light and dark (448 states, ~1-2 min),
// reports per state: nested inner scrollers (any overflow:auto|scroll element that overflows, outside the About/Notebook dialog),
// .story scrollHeight/clientHeight, masks over the copy, the "More text below" chip, whether the copy clears the fixed bar when the page is scrolled to its end,
// and whether #hotspot lies fully inside .scene-viewport. PASS = zero nested scrollers, zero masks, zero chips, copy clears the bar, hotspot inside.
import {chromium} from 'playwright';
const base=process.argv[2]||'http://localhost:4181/';
const ids=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia','chinguetti','ouadane'];
const views=(process.env.VIEWS||'390x844,320x568,260x520,568x320').split(',').map(v=>v.split('x').map(Number));
const b=await chromium.launch();let total=0,fail=0;const out=[];
for(const theme of (process.env.THEMES||'light,dark').split(','))for(const [w,h] of views){
 const ctx=await b.newContext({viewport:{width:w,height:h}});
 await ctx.addInitScript(t=>localStorage.setItem('mauritania-atlas-theme',t),theme);
 const pg=await ctx.newPage();await pg.goto(base,{waitUntil:'networkidle'});await pg.waitForTimeout(800);
 const res=await pg.evaluate(async(ids)=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));const rows=[];
  for(const id of ids)for(let s=0;s<4;s++){
   location.hash=`${id}/${s+1}`;window.dispatchEvent(new HashChangeEvent('hashchange'));await sleep(150);
   if(!document.querySelector('.story-copy')||!document.querySelector('#hotspot')){rows.push({id,s:s+1,err:'no story'});continue}
   const R=e=>e.getBoundingClientRect();
   const sc=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return e.getClientRects().length&&/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1&&!e.closest('dialog')}).map(e=>e.tagName+'.'+String(e.className.baseVal??e.className).slice(0,16));
   const copy=document.querySelector('.story-copy'),cs=getComputedStyle(copy),st=document.querySelector('.story');
   const mask=(cs.maskImage&&cs.maskImage!=='none')||(cs.webkitMaskImage&&cs.webkitMaskImage!=='none');
   const chip=document.querySelector('#copy-more');const chipOn=!!chip&&getComputedStyle(chip).display!=='none'&&chip.classList.contains('on');
   window.scrollTo(0,document.documentElement.scrollHeight);await sleep(40);
   const bar=document.querySelector('.story-bottom'),fixed=getComputedStyle(bar).position==='fixed';
   const clears=R(copy).bottom<=(fixed?R(bar).top:innerHeight)+1;
   const hs=R(document.querySelector('#hotspot')),sv=R(document.querySelector('.scene-viewport'));
   const inside=hs.left>=sv.left-.5&&hs.right<=sv.right+.5&&hs.top>=sv.top-.5&&hs.bottom<=sv.bottom+.5;
   window.scrollTo(0,0);
   rows.push({id,s:s+1,nested:sc.length,sc:sc.join('|'),story:`${st.scrollHeight}/${st.clientHeight}`,doc:`${document.documentElement.scrollHeight}/${innerHeight}`,mask:!!mask,chipOn,clears,inside});
  }return rows},ids);
 let f=0;for(const r of res){total++;const bad=r.err||r.nested||r.mask||r.chipOn||!r.clears||!r.inside;if(bad){f++;fail++;if(out.length<25)out.push(`${theme} ${w}x${h} ${r.id}/${r.s} ${JSON.stringify(r)}`)}}
 const maxDoc=Math.max(...res.filter(r=>r.doc).map(r=>+r.doc.split('/')[0]));
 console.log(`${theme.padEnd(5)} ${w}x${h}: states=${res.length} fail=${f} nested=${res.filter(r=>r.nested).length} mask=${res.filter(r=>r.mask).length} chip=${res.filter(r=>r.chipOn).length} copyHiddenAtEnd=${res.filter(r=>r.clears===false).length} hotspotOutside=${res.filter(r=>r.inside===false).length} maxStory=${Math.max(...res.filter(r=>r.story).map(r=>+r.story.split('/')[0]))} maxDocScrollHeight=${maxDoc}`);
 await ctx.close();
}
await b.close();console.log(`TOTAL states=${total} fail=${fail} ${fail?'FAIL':'PASS'}`);out.forEach(l=>console.log(l));
process.exit(fail?1:0);
