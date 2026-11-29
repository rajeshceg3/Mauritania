import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:320,height:568}});
const ids=['mole','boats','beach','roundhouse','westend','prison','markets','strip','artscentre','monument','wrecks','quay'];
for(const id of ids){
  await pg.goto('http://localhost:5174/#'+id+'/1',{waitUntil:'networkidle'});
  await pg.waitForTimeout(1800);
  const m=await pg.evaluate(()=>{
    const body=document.querySelector('#discovery-text').getBoundingClientRect();
    const bar=document.querySelector('.story-bottom').getBoundingClientRect();
    const cta=document.querySelector('.story-bottom .primary').getBoundingClientRect();
    const sc=document.querySelector('.scene-viewport').getBoundingClientRect();
    const lh=parseFloat(getComputedStyle(document.querySelector('#discovery-text')).lineHeight);
    const fadeStart=bar.top-22;
    return {scene:Math.round(sc.height),bodyTop:Math.round(body.top),lines:((fadeStart-body.top)/lh).toFixed(1),ctaTop:Math.round(cta.top),ctaBot:Math.round(cta.bottom),clear:Math.round(568-cta.bottom)};
  });
  console.log(id,JSON.stringify(m));
}
await b.close();
