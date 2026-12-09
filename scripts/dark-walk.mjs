// Dark-theme walk: every place x 4 steps + map + sheets, contrast of every text node on rendered pixels.
import {chromium} from 'playwright';
import {PNG} from 'pngjs';
const URL=process.env.URL||'http://localhost:4181/';
const THEME=process.env.THEME||'dark';
const ids=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia','chinguetti','ouadane'];
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const parse=s=>{const m=s.match(/[\d.]+/g).map(Number);return [m[0],m[1],m[2],m[3]??1]};
const b=await chromium.launch();
const fails=[];let states=0,nodes=0,errs=[];
async function audit(pg,tag){
  states++;
  const els=await pg.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
    while(n=w.nextNode()){const t=n.textContent.trim();if(!t)continue;const e=n.parentElement;const cs=getComputedStyle(e);
      if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;let o=1,p=e;while(p){o*=+getComputedStyle(p).opacity;p=p.parentElement}
      if(o<.05)continue;
      const r=document.createRange();r.selectNodeContents(n);const rc=r.getBoundingClientRect();if(rc.width<2||rc.height<2)continue;
      if(rc.right<0||rc.bottom<0||rc.left>innerWidth||rc.top>innerHeight)continue;
      const top=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,rc.left+rc.width/2)),Math.min(innerHeight-1,Math.max(0,rc.top+rc.height/2)));if(!top||!(top===e||e.contains(top)||top.contains(e)&&top!==document.body&&!top.matches('main,#app,#atlas,#scene-area,section,body,html')))continue;const fill=e instanceof SVGElement?cs.fill:cs.color;
      out.push({t:t.slice(0,24),c:fill,o,fs:parseFloat(cs.fontSize),big:parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&+cs.fontWeight>=700),x:rc.left,y:rc.top,w:rc.width,h:rc.height,cls:(e.className.baseVal??e.className)+''})}
    return out});
  await pg.addStyleTag({content:'*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}svg text{fill:transparent!important;stroke:none!important}',}).then(h=>h.evaluate(e=>e.id='_hide'));
  const png=PNG.sync.read(await pg.screenshot());
  await pg.evaluate(()=>document.getElementById('_hide').remove());
  for(const e of els){
    const fg=parse(e.c);if(fg[3]===0)continue;
    const ratios=[];
    const x0=Math.max(0,Math.floor(e.x)),x1=Math.min(png.width-1,Math.ceil(e.x+e.w)),y0=Math.max(0,Math.floor(e.y)),y1=Math.min(png.height-1,Math.ceil(e.y+e.h));
    for(let y=y0;y<=y1;y+=2)for(let x=x0;x<=x1;x+=2){const i=(y*png.width+x)*4;const bg=[png.data[i],png.data[i+1],png.data[i+2]];
      const a=fg[3]*e.o;const f=[0,1,2].map(k=>fg[k]*a+bg[k]*(1-a));ratios.push(cr(f,bg))}
    if(!ratios.length)continue;nodes++;
    ratios.sort((p,q)=>p-q);const worst=ratios[Math.floor(ratios.length*.05)];
    const need=e.big?3:4.5;
    if(worst<need)fails.push(`${tag} "${e.t}" .${e.cls.slice(0,24)} ${e.fs}px ratio=${worst.toFixed(2)} need=${need}`);
  }
}
for(const [w,h] of (process.env.VIEW||'1280x720,390x844').split(',').map(v=>v.split('x').map(Number))){
  const ctx=await b.newContext({viewport:{width:w,height:h}});
  await ctx.addInitScript(t=>{localStorage.setItem('mauritania-atlas-theme',t)},THEME);
  const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(URL,{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
  const th=await pg.evaluate(()=>document.documentElement.dataset.theme);
  console.log(w+'x'+h,'theme attr:',th);
  await audit(pg,`${w}x${h} map`);
  if(w===1280)await pg.screenshot({path:`/tmp/mr4-dark-map-${w}.png`});
  for(const id of (process.env.MAPONLY?[]:ids)){
    await pg.evaluate(id=>document.querySelector(`.map-plate[data-place="${id}"]`)?.click(),id);await pg.waitForTimeout(1300);
    for(let s=0;s<4;s++){
      await audit(pg,`${w}x${h} ${id}/${s+1}`);
      if(w===1280&&s===0&&(id==='graveyard'||id==='ouadane'))await pg.screenshot({path:`/tmp/mr4-dark-${id}-${w}.png`});
      if(s<3){await pg.evaluate(()=>document.querySelector('#next')?.click());await pg.waitForTimeout(1700)}
    }
    await pg.evaluate(()=>document.querySelector('#home')?.click());await pg.waitForTimeout(900);
  }
  await pg.evaluate(()=>document.querySelector('#information')?.click());await pg.waitForTimeout(700);await audit(pg,`${w}x${h} about`);
  if(w===1280)await pg.screenshot({path:'/tmp/mr4-dark-about-1280.png'});
  await pg.evaluate(()=>document.querySelector('#close-sheet')?.click());await pg.waitForTimeout(400);
  await pg.evaluate(()=>document.querySelector('#notebook')?.click());await pg.waitForTimeout(700);await audit(pg,`${w}x${h} notebook`);
  await ctx.close();
}
await b.close();
console.log(`states=${states} textNodes=${nodes} fails=${fails.length} errors=${errs.length}`);
console.log([...new Set(fails)].slice(0,60).join('\n'));
if(errs.length)console.log('ERR',[...new Set(errs)].slice(0,5).join(' | '));
