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

   const ov=(skipBar)=>{const ctl=[...document.querySelectorAll('button,a[href],[role=button],header,.story-bottom')].filter(e=>{if(skipBar&&e.closest('.story-bottom'))return false;const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'&&!(e.id==='copy-more')&&!e.closest('dialog')&&(+c.opacity>0.05)});
    const isCtl=n=>{for(let p=n.parentElement;p;p=p.parentElement){if(p.matches&&p.matches('button,a[href],[role=button],header,.story-bottom'))return true}return false};
    const w=document.createTreeWalker(document.querySelector('#journey')||document.body,NodeFilter.SHOW_TEXT);let n;const hits=[];
    while(n=w.nextNode()){if(!n.textContent.trim()||isCtl(n))continue;const pe=n.parentElement;const cs=getComputedStyle(pe);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<.05||pe.closest('.sr-only,svg'))continue;
     const rg=document.createRange();rg.selectNodeContents(n);for(const t of rg.getClientRects()){if(t.width<2||t.height<2)continue;
      for(const c of ctl){const r=c.getBoundingClientRect();const iw=Math.min(t.right,r.right)-Math.max(t.left,r.left),ih=Math.min(t.bottom,r.bottom)-Math.max(t.top,r.top);if(iw>1&&ih>1)hits.push((c.id||c.className||c.tagName.toLowerCase())+' x "'+n.textContent.trim().slice(0,14)+'" '+Math.round(iw)+'x'+Math.round(ih))}}}
    return hits};
   const R=e=>e.getBoundingClientRect();
   const ovRest=ov(true);const cutByBar=(()=>{const b=document.querySelector('.story-bottom');const c=document.querySelector('.story-copy');return getComputedStyle(b).position==='fixed'&&c.getBoundingClientRect().bottom>b.getBoundingClientRect().top+1})();const barOpaque=(()=>{const b=document.querySelector('.story-bottom');const m=getComputedStyle(b).backgroundColor.match(/[\d.]+/g);return getComputedStyle(b).position!=='fixed'||m.length<4||+m[3]===1})();
   const sc=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return e.getClientRects().length&&/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1&&!e.closest('dialog')}).map(e=>e.tagName+'.'+String(e.className.baseVal??e.className).slice(0,16));
   const copy=document.querySelector('.story-copy'),cs=getComputedStyle(copy),st=document.querySelector('.story');
   const mask=(cs.maskImage&&cs.maskImage!=='none')||(cs.webkitMaskImage&&cs.webkitMaskImage!=='none');
   const chip=document.querySelector('#copy-more');const chipOn=!!chip&&getComputedStyle(chip).display!=='none'&&chip.classList.contains('on');
   window.scrollTo(0,document.documentElement.scrollHeight);await sleep(60);const ovEnd=ov(false);
   const bar=document.querySelector('.story-bottom'),fixed=getComputedStyle(bar).position==='fixed';
   const clears=R(copy).bottom<=(fixed?R(bar).top:innerHeight)+1;
   const hs=R(document.querySelector('#hotspot')),sv=R(document.querySelector('.scene-viewport'));
   const inside=hs.left>=sv.left-.5&&hs.right<=sv.right+.5&&hs.top>=sv.top-.5&&hs.bottom<=sv.bottom+.5;
   window.scrollTo(0,0);
   rows.push({id,s:s+1,nested:sc.length,sc:sc.join('|'),story:`${st.scrollHeight}/${st.clientHeight}`,doc:`${document.documentElement.scrollHeight}/${innerHeight}`,mask:!!mask,chipOn,clears,inside,cutByBar,barOpaque,ovRest:[...new Set(ovRest)].join('; '),ovEnd:[...new Set(ovEnd)].join('; ')});
  }return rows},ids);
 let f=0;for(const r of res){total++;const bad=r.err||r.nested||r.mask||r.chipOn||!r.clears||!r.inside||r.ovRest||r.ovEnd||!r.barOpaque;if(bad){f++;fail++;if(out.length<25)out.push(`${theme} ${w}x${h} ${r.id}/${r.s} ${JSON.stringify(r)}`)}}
 const maxDoc=Math.max(...res.filter(r=>r.doc).map(r=>+r.doc.split('/')[0]));
 console.log(`${theme.padEnd(5)} ${w}x${h}: states=${res.length} fail=${f} nested=${res.filter(r=>r.nested).length} mask=${res.filter(r=>r.mask).length} chip=${res.filter(r=>r.chipOn).length} copyHiddenAtEnd=${res.filter(r=>r.clears===false).length} hotspotOutside=${res.filter(r=>r.inside===false).length} textCutByOpaqueBarAtRest=${res.filter(r=>r.cutByBar).length} nonOpaqueBar=${res.filter(r=>r.barOpaque===false).length} overlapRest=${res.filter(r=>r.ovRest).length} overlapEnd=${res.filter(r=>r.ovEnd).length} maxStory=${Math.max(...res.filter(r=>r.story).map(r=>+r.story.split('/')[0]))} maxDocScrollHeight=${maxDoc}`);
 await ctx.close();
}
await b.close();console.log(`TOTAL states=${total} fail=${fail} ${fail?'FAIL':'PASS'}`);out.forEach(l=>console.log(l));
process.exit(fail?1:0);
