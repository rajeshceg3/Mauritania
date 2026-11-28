import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {spawn} from 'node:child_process';
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs';
import {places,route} from '../data.js';
mkdirSync('evidence/frames',{recursive:true});
const copy=[readFileSync('data.js','utf8'),readFileSync('main.js','utf8'),readFileSync('index.html','utf8'),readFileSync('art.js','utf8')].join('\n');
const banned=/\b(picture this|imagine |think of|let me|let's |analogy|for example|coach|we show|breakdown|notice the|try explaining)/i;
const hit=copy.match(banned);if(hit)throw Error('Meta-teaching phrase in copy: '+hit[0]);
const mode=process.argv[2]; // '320' | '390' | '1440' | 'drag'
const server=spawn('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{cwd:process.cwd(),stdio:'pipe'});await new Promise(r=>setTimeout(r,1500));
const results={start:new Date().toISOString(),console:[],external:[],routes:[],violations:[],drag:[],light:[]};
try{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
if(mode!=='drag'){
 const width=Number(mode),height=width===1440?1000:width===390?844:740;
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});const page=await ctx.newPage();page.on('pageerror',e=>results.console.push(e.message));page.on('console',m=>{if(m.type()==='error')results.console.push(m.text())});page.on('request',r=>{if(!r.url().startsWith('http://localhost')&&!r.url().startsWith('data:'))results.external.push(r.url())});await page.goto('http://localhost:5173');await page.waitForTimeout(400);
 results.light.push({width,bg:await page.evaluate(()=>getComputedStyle(document.body).backgroundColor||getComputedStyle(document.querySelector('#atlas')).backgroundColor)});
 const landing=await new AxeBuilder({page}).analyze();results.violations.push({width,state:'landing',items:landing.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
 await page.screenshot({path:`evidence/frames/atlas-${width}-landing.png`});await page.locator('#begin').click();
 const start=Date.now();let checks=0,maxHeight=0;
 for(const id of route){const p=places.find(x=>x.id===id);for(let s=0;s<4;s++){
 if((await page.locator('#place-title').textContent())!==p.place)throw Error('Wrong place '+id);
 if((await page.locator('#discovery-title').textContent())!==p.steps[s][0])throw Error('Wrong step '+id+':'+s);
 await page.locator('#next').click();
 const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,height:document.documentElement.scrollHeight,text:document.querySelector('#discovery-text').getBoundingClientRect().toJSON(),next:document.querySelector('#next').getBoundingClientRect().toJSON()}));if(layout.overflow)throw Error('Overflow '+width+' '+id);if(layout.text.bottom>layout.next.top)throw Error('Text overlaps dock '+id+' '+s);maxHeight=Math.max(maxHeight,layout.height);checks++;
 if(width!==320){await page.screenshot({path:`evidence/frames/atlas-${width}-${id}-${s+1}.jpg`,fullPage:true,quality:80,animations:'disabled'})}
 if(id==='uluru'&&s===1){await page.waitForTimeout(300);const a=await new AxeBuilder({page}).analyze();results.violations.push({width,state:'note',items:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))})}
 await page.locator('#next').click();
 }}
 await page.waitForTimeout(400);await page.screenshot({path:`evidence/frames/atlas-${width}-complete.png`,fullPage:true});const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('australia-atlas-v1')));if(saved.seen.length!==56)throw Error('Progress missing');results.routes.push({width,checks,elapsedSeconds:(Date.now()-start)/1000,maxHeight,savedCount:saved.seen.length});await page.reload();await page.waitForTimeout(150);const count=await page.locator('#count').textContent();if(count!=='56')throw Error('Reload lost notes');await page.close();
}else{
 for(const motion of ['no-preference','reduce']){const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:motion});await page.goto('http://localhost:5173/#uluru/1');await page.waitForTimeout(250);const box=await page.locator('#scene-area').boundingBox();await page.mouse.move(190,box.y+180);await page.mouse.down();await page.mouse.move(245,box.y+180);const heldStart=await page.locator('.lyr-fore').evaluate(e=>getComputedStyle(e).transform);await page.waitForTimeout(180);const heldEnd=await page.locator('.lyr-fore').evaluate(e=>getComputedStyle(e).transform);await page.mouse.up();await page.waitForTimeout(180);const after=await page.locator('.lyr-fore').evaluate(e=>getComputedStyle(e).transform);results.drag.push({motion,heldStart,heldEnd,after,heldStable:heldStart===heldEnd,reducedNoGlide:motion==='reduce'?heldEnd===after:null});await page.close()}
}
await browser.close();results.end=new Date().toISOString();writeFileSync(`evidence/checks-${mode}.json`,JSON.stringify(results,null,2));console.log(JSON.stringify({mode,console:results.console,external:results.external,violations:results.violations.map(v=>({w:v.width,state:v.state,n:v.items.length,ids:v.items.map(i=>i.id)})),routes:results.routes,drag:results.drag,light:results.light},null,2));
}finally{server.kill()}
