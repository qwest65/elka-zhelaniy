// Перерисовать превью и иконку: node tools/make-images.js (нужен Playwright)
const { chromium } = require('playwright');
const path = require('node:path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.join(__dirname, 'og.html')); await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(__dirname, '..', 'public', 'img', 'og.jpg'), type: 'jpeg', quality: 88 });
  const i = await b.newPage({ viewport: { width: 180, height: 180 } });
  await i.goto('file://' + path.join(__dirname, '..', 'public', 'favicon.svg'));
  await i.screenshot({ path: path.join(__dirname, '..', 'public', 'img', 'icon-180.png') });
  await b.close();
})();
