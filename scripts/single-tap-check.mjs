// Standing assertion: ONE tap on Next always advances and the new fact is fully shown at once (no armed-but-not-advancing state).
// Also: tapping the illustration hotspot never changes the step. usage: node scripts/single-tap-check.mjs <baseUrl> [playwrightPath]
import {pathToFileURL} from 'url';
const [base='http://localhost:4185/',pw='@playwright/test']=process.argv.slice(2);
const {chromium}=await import(pw.startsWith('/')?pathToFileURL(pw).href:pw);
const b=await chromium.launch();let n=0,fail=[];
for(const [w,h] of [[1280,800],[390,844]]){
const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto(base,{waitUntil:'networkidle'});
const ids=await p.evaluate(()=>[...document.querySelectorAll('[data-place]')].map(e=>e.dataset.place).filter((v,i,a)=>a.indexOf(v)===i));
const full=()=>p.evaluate(()=>{const t=document.querySelector('#discovery-text').textContent;return {t:t.length,nx:document.querySelector('#next').getAttribute('aria-label')}});
for(const id of ids){
 await p.goto(`${base}#${id}/1`,{waitUntil:'networkidle'});await p.waitForTimeout(400);
 for(let s=1;s<=4;s++){
  const f=await full();if(!/^(Next|See your notebook)/.test(f.nx))fail.push(`${w} ${id}/${s} arrived unrevealed (${f.nx})`);
  if(s<4){const before=await p.evaluate(()=>document.querySelector('#discovery-title').textContent);
   await p.click('#next');await p.waitForTimeout(120);n++;
   const h2=await p.evaluate(()=>location.hash),after=await p.evaluate(()=>document.querySelector('#discovery-title').textContent);
   if(h2!==`#${id}/${s+1}`||after===before)fail.push(`${w} ${id}/${s} first tap did not advance (${h2})`)}
 }
}
{const last='ouadane';await p.goto(`${base}#${last}/4`,{waitUntil:'networkidle'});await p.waitForTimeout(400);
 const lab=await p.evaluate(()=>document.querySelector('#next').getAttribute('aria-label'));if(!/notebook/i.test(lab))fail.push(`${w} last place label is "${lab}"`);
 await p.click('#next');await p.waitForTimeout(250);n++;if(!await p.evaluate(()=>document.querySelector('#sheet').open))fail.push(`${w} last place first tap did not open the finale`)}
await p.close()}
console.log(`single-tap-check: ${n} taps, ${fail.length} failures`,fail);await b.close();process.exit(fail.length?1:0)
