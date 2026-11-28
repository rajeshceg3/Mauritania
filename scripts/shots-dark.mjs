import {chromium} from 'playwright';
const b=await chromium.launch();
for(const [name,w,h] of [['p390',390,844],['d1280',1280,800]]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});
 await ctx.addInitScript(()=>{localStorage.setItem('australia-atlas-theme','dark');});
 const p=await ctx.newPage();
 await p.goto('http://localhost:5173/');await p.waitForTimeout(900);
 await p.screenshot({path:`shots/land-${name}-dark.png`});
 if(name==='p390'){
  await p.click('#begin');await p.waitForTimeout(1200);
  await p.screenshot({path:'shots/j-p390-dark.png'});
 }
 await ctx.close();
}
{
 const p=await b.newPage({viewport:{width:1280,height:800}});
 await p.goto('http://localhost:5173/');await p.waitForTimeout(600);
 const t0=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
 await p.click('#theme');await p.waitForTimeout(300);
 const t1=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
 const stored=await p.evaluate(()=>localStorage.getItem('australia-atlas-theme'));
 await p.reload();await p.waitForTimeout(600);
 const t2=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
 await p.click('#theme');await p.waitForTimeout(300);
 const t3=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
 await p.reload();await p.waitForTimeout(600);
 const t4=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
 console.log('toggle probe:',JSON.stringify({t0,t1,stored,t2,t3,t4}));
 await p.close();
}
{
 const ctx=await b.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
 const p=await ctx.newPage();
 await p.goto('http://localhost:5173/');
 const bg=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);
 const theme=await p.evaluate(()=>document.documentElement.dataset.theme||'light');
 console.log('OS-dark first paint:',JSON.stringify({theme,bg}));
 await ctx.close();
}
await b.close();console.log('dark done');
