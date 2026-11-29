import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:5174/#/');
await page.waitForTimeout(800);
await page.click('#information');
await page.waitForTimeout(400);
for (const st of [300, 800, 1200, 1600]) {
  await page.evaluate(s => { document.querySelector('#sheet').scrollTop = s; }, st);
  await page.waitForTimeout(200);
  const els = await page.evaluate(() => document.elementsFromPoint(203, 62).map(e => e.tagName + '.' + String(e.className).slice(0, 30) + '#' + e.id));
  await page.screenshot({ path: `/tmp/dash-${st}.png`, clip: { x: 150, y: 50, width: 110, height: 26 } });
  console.log(st, JSON.stringify(els));
}
// computed styles of sheet-head
const cs = await page.evaluate(() => { const h = document.querySelector('.sheet-head'); const c = getComputedStyle(h); return { bb: c.borderBottom, bg: c.backgroundColor, h: h.getBoundingClientRect().toJSON() }; });
console.log(JSON.stringify(cs));
await browser.close();
