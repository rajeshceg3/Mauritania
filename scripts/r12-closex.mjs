import {chromium} from 'playwright';
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1280,height:800}});
await pg.goto('http://localhost:5174/',{waitUntil:'networkidle'});await pg.waitForTimeout(2000);
await pg.click('#information');await pg.waitForTimeout(500);
const m=await pg.evaluate(()=>{const e=document.querySelector('#sheet .sheet-close, #sheet [aria-label*=Close], #sheet button');const b=e.getBoundingClientRect();const svg=e.querySelector('svg');const sb=svg?svg.getBoundingClientRect():null;return {w:b.width,h:b.height,svgW:sb?sb.width:0};});
console.log(`close-X hit ${m.w}x${m.h}, glyph ${m.svgW}px`);
await b.close();
