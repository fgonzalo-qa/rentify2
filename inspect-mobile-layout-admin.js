const { chromium, devices } = require('playwright');
(async() => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['Pixel 5'] });
  const page = await context.newPage();
  await page.goto('http://localhost:3001');
  await page.click('[data-testid="login-btn"]');
  await page.fill('[data-testid="login-email"]', 'admin@rentify.com');
  await page.fill('[data-testid="login-password"]', '123456');
  await page.click('[data-testid="login-submit"]');
  await page.waitForTimeout(1500);
  const footerSelectors = ['#footerAdmin', '#footerPublish'];
  for (const sel of footerSelectors) {
    const handle = await page.$(sel);
    if (!handle) { console.log(sel, 'MISSING'); continue; }
    const box = await handle.boundingBox();
    const style = await page.evaluate(el => {
      const s = window.getComputedStyle(el);
      return { zIndex: s.zIndex, pointerEvents: s.pointerEvents, position: s.position, visibility: s.visibility, display: s.display };
    }, handle);
    console.log(sel, JSON.stringify(box), JSON.stringify(style));
  }
  const anchor = await page.$('#footerAdmin');
  if (anchor) {
    const result = await page.evaluate(el => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const elAtPoint = document.elementFromPoint(centerX, centerY);
      return { elTag: elAtPoint?.tagName, id: elAtPoint?.id, className: elAtPoint?.className };
    }, anchor);
    console.log('elementFromPoint for footerAdmin center:', result);
  }
  await browser.close();
})();
