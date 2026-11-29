import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:5174/#/');
await page.waitForTimeout(800);
await page.click('#information');
await page.waitForTimeout(500);
// scroll sheet body to refs
await page.evaluate(() => { const d = document.querySelector('#sheet'); d.scrollTop = 1200; });
await page.waitForTimeout(300);
const hit = await page.evaluate(() => {
  const el = document.elementFromPoint(203, 62);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return { tag: el.tagName, cls: el.className, id: el.id, rect: [r.x, r.y, r.width, r.height], borderBottom: cs.borderBottom, pos: cs.position };
});
console.log('element at dash point:', JSON.stringify(hit));
// also inspect all elements overlapping y 55..70
const stack = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('#sheet *')) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 50 && r.top < 75 && r.height > 0) {
      const cs = getComputedStyle(el);
      out.push({ tag: el.tagName, cls: String(el.className).slice(0, 40), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], bb: cs.borderBottomWidth + ' ' + cs.borderBottomColor, pos: cs.position });
    }
  }
  return out;
});
console.log('stack:', JSON.stringify(stack, null, 1));
// rhythm: measure rows, kickers, notes
const rhythm = await page.evaluate(() => {
  const items = [...document.querySelectorAll('#sheet-body .ref-group, #sheet-body .ref-kicker, #sheet-body .ref-note, #sheet-body .reference-row')];
  return items.map(el => { const r = el.getBoundingClientRect(); return { cls: String(el.className).slice(0, 20), text: el.textContent.slice(0, 22), top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
});
console.log('rhythm:', JSON.stringify(rhythm));
await browser.close();
