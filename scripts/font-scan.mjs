import {chromium} from 'playwright';
const b=await chromium.launch();
const V=[[320,568],[360,800],[390,844],[568,320],[844,390],[1280,800],[1440,900]];
const scan=()=>{
 const out=[];
 const walk=(root,svgScale)=>{
  for(const el of root.querySelectorAll('*')){
   if(el.closest('.sr-only'))continue;
   const cs=getComputedStyle(el);
   if(cs.display==='none'||cs.visibility==='hidden')continue;
   const r=el.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   const isSvg=el instanceof SVGTextElement;
   const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
   if(!own&&!isSvg)continue;
   const txt=(el.textContent||'').trim();if(!txt)continue;
   let fs=parseFloat(cs.fontSize);
   if(isSvg){const m=el.getScreenCTM();if(m)fs*=Math.abs(m.a);}
   if(fs<12.95)out.push([el.tagName+'.'+(el.getAttribute('class')||el.id||''),Math.round(fs*10)/10,txt.slice(0,28)]);
  }
 };
 walk(document,1);
 return out;
};
for(const [w,h] of V){
 const ctx=await b.newContext({viewport:{width:w,height:h}});
 const pg=await ctx.newPage();
 await pg.goto('http://localhost:5173/');await pg.waitForTimeout(700);
 const screens={landing:await pg.evaluate(scan)};
 await pg.click('#begin');await pg.waitForTimeout(500);
 screens.journey=await pg.evaluate(scan);
 await pg.click('#return');await pg.waitForTimeout(300);
 await pg.click('#places');await pg.waitForTimeout(300);
 screens.placesSheet=await pg.evaluate(scan);
 await pg.click('#close-sheet');await pg.waitForTimeout(200);
 await pg.click('#notebook');await pg.waitForTimeout(300);
 screens.notebookSheet=await pg.evaluate(scan);
 await pg.click('#close-sheet');await pg.waitForTimeout(200);
 await pg.click('#information');await pg.waitForTimeout(300);
 screens.infoSheet=await pg.evaluate(scan);
 const bad={};
 for(const [scr,items] of Object.entries(screens))for(const it of items){const k=it[0]+' @'+it[1]+'px';(bad[k]=bad[k]||new Set()).add(scr+': '+it[2]);}
 console.log(`${w}x${h}`, Object.keys(bad).length?JSON.stringify(Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,[...v].slice(0,2)]))):'ALL >=13px');
 if(w===390){
  // arrow keys on scene pan
  await pg.click('#close-sheet').catch(()=>{});await pg.click('#begin');await pg.waitForTimeout(400);
  await pg.focus('#scene-area');const t0=await pg.evaluate(()=>getComputedStyle(document.querySelector('.lyr-fore')).transform);
  await pg.keyboard.press('ArrowRight');await pg.waitForTimeout(250);
  const t1=await pg.evaluate(()=>getComputedStyle(document.querySelector('.lyr-fore')).transform);
  console.log('arrowKeys', t0!==t1?'PAN MOVES':'NO EFFECT');
 }
 if(w===844){
  const wx=await pg.evaluate(()=>document.querySelector('.wordmark').getBoundingClientRect().x);
  console.log('wordmark x',wx);
 }
 await ctx.close();
}
// OS-dark first paint
const ctx=await b.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
const pg=await ctx.newPage();await pg.goto('http://localhost:5173/');
const bg=await pg.evaluate(()=>getComputedStyle(document.body).backgroundColor);
console.log('OS-dark first paint body bg:',bg);
await b.close();
