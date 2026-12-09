// Home screen overflow/overlap check. THEMES=light,dark  BASE=http://localhost:4181/
import {chromium} from 'playwright';
const base=process.env.BASE||'http://localhost:4181/';const themes=(process.env.THEMES||'light,dark').split(',');
const views=[[240,480],[260,520],[320,568],[390,844],[568,320],[844,390],[1280,720]];
const b=await chromium.launch();let bad=0;
for(const th of themes)for(const [w,h] of views){
 const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:th});const p=await ctx.newPage();
 await p.addInitScript(t=>{try{localStorage.setItem('mauritania-atlas-theme',t)}catch{}},th);
 await p.goto(base,{waitUntil:'networkidle'});await p.waitForTimeout(2500);
 const r=await p.evaluate(()=>{const o={sw:document.documentElement.scrollWidth,iw:innerWidth,past:[],ov:[]};
  const ctl=[...document.querySelectorAll('#atlas button:not(.map-plate),#atlas a[href],header,header button,.atlas-bottom *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'});
  const isC=n=>{for(let q=n.parentElement;q;q=q.parentElement)if(q.matches('button,a[href],header,.atlas-bottom,svg,dialog'))return true;return false};
  const wk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=wk.nextNode()){const t=n.textContent.trim();if(!t)continue;const pe=n.parentElement;const cs=getComputedStyle(pe);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05||pe.closest('dialog,.sr-only,svg,[hidden],script,style'))continue;
   const rg=document.createRange();rg.selectNodeContents(n);for(const q of rg.getClientRects()){if(q.width<2)continue;
    if(q.right>innerWidth+.5||q.left<-.5||q.bottom>innerHeight+.5&&false)o.past.push(t.slice(0,18)+' '+Math.round(q.left)+'-'+Math.round(q.right));
    if(!isC(n))for(const c of ctl){const r=c.getBoundingClientRect();if(Math.min(q.right,r.right)-Math.max(q.left,r.left)>1&&Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>1)o.ov.push(t.slice(0,14)+' x '+(c.id||c.className||c.tagName))}}}
  return o});
 const f=r.sw!==r.iw||r.past.length||r.ov.length;if(f)bad++;
 console.log(`${th} ${w}x${h} scrollWidth=${r.sw} innerWidth=${r.iw} textPastViewport=${r.past.length} textOverControl=${r.ov.length} ${f?'FAIL '+JSON.stringify([...new Set(r.past)].slice(0,4))+JSON.stringify([...new Set(r.ov)].slice(0,4)):'ok'}`);
 await p.screenshot({path:`/tmp/home-${th}-${w}x${h}.png`});await ctx.close();}
await b.close();console.log(bad?'FAIL':'PASS');process.exit(bad?1:0);
