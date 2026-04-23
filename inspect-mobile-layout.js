const { chromium, devices } = require('playwright');
(async() => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['Pixel 5'] });
  const page = await context.newPage();
  await page.goto('http://localhost:3001');
  const elems = ['[data-testid="login-btn"]','[data-testid="register-btn"]','#footerAdmin','#footerPublish'];
  for (const sel of elems) {
    const handle = await page.$(sel);
    if (!handle) { console.log(sel, 'MISSING'); continue; }
    const box = await handle.boundingBox();
    const z = await page.evaluate(el => {
      const style = window.getComputedStyle(el);
      return { zIndex: style.zIndex, pointerEvents: style.pointerEvents, position: style.position };
    }, handle);
    console.log(sel, JSON.stringify(box), JSON.stringify(z));
  }
  console.log('body z-index', await page.evaluate(() => window.getComputedStyle(document.body).zIndex));
  const overlap = await page.evaluate(() => {
    const reg = document.querySelector('[data-testid="register-btn"]');
    const login = document.querySelector('[data-testid="login-btn"]');
    if (!reg || !login) return null;
    const r = reg.getBoundingClientRect();
    const l = login.getBoundingClientRect();
    return { reg: r, login: l, intersects: !(r.right < l.left || r.left > l.right || r.bottom < l.top || r.top > l.bottom) };
  });
  console.log('overlap', JSON.stringify(overlap));
  const registerPoint = await page.$('[data-testid="register-btn"]');
  if (registerPoint) {
    const hit = await page.evaluate(el => {
      const rect = el.getBoundingClientRect();
      const points = [0.2, 0.5, 0.8].map(fraction => {
        const x = rect.left + rect.width * fraction;
        const y = rect.top + rect.height / 2;
        const hitEl = document.elementFromPoint(x, y);
        return { fraction, x, y, tag: hitEl?.tagName, id: hitEl?.id, className: hitEl?.className };
      });
      return { rect, points };
    }, registerPoint);
    console.log('register hit test', JSON.stringify(hit));
    try {
      await page.click('[data-testid="register-btn"]');
      console.log('page.click register succeeded');
    } catch (err) {
      console.log('page.click register failed', err.message);
    }
  }
  await browser.close();
})();
