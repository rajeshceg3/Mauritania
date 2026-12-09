import {chromium} from 'playwright';import {PNG} from 'pngjs';
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const b=await chromium.launch();
for(const theme of ['dark','light']){
const ctx=await b.newContext({viewport:{width:1280,height:720}});
await ctx.addInitScript(t=>localStorage.setItem('mauritania-atlas-theme',t),theme);
const pg=await ctx.newPage();await pg.goto('http://localhost:4181/',{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
const boxes=await pg.evaluate(()=>[...document.querySelectorAll('.fell-names text')].map(e=>{const r=e.getBoundingClientRect();return [e.textContent,r.left,r.top,r.width,r.height]}));
const A=PNG.sync.read(await pg.screenshot());
await pg.addStyleTag({content:'.fell-names{visibility:hidden!important}'});
const B=PNG.sync.read(await pg.screenshot());
for(const [t,x,y,w,h] of boxes){let best=0,n=0;const rs=[];
 for(let yy=Math.floor(y);yy<y+h;yy++)for(let xx=Math.floor(x);xx<x+w;xx++){const i=(yy*A.width+xx)*4;const a=[A.data[i],A.data[i+1],A.data[i+2]],bg=[B.data[i],B.data[i+1],B.data[i+2]];
  if(Math.abs(a[0]-bg[0])+Math.abs(a[1]-bg[1])+Math.abs(a[2]-bg[2])>40)rs.push(cr(a,bg))}
 rs.sort((p,q)=>q-p);const core=rs.slice(0,Math.max(1,Math.floor(rs.length*.5)));
 console.log(theme,t,'text-core contrast median=',core[Math.floor(core.length/2)]?.toFixed(2),'px=',rs.length)}
await ctx.close()}
await b.close();
