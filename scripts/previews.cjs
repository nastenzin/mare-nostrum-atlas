// Capture the real public UI. No game cache, external sites or saved browser state.
const assert = require('node:assert/strict');
const {mkdir} = require('node:fs/promises');
const {join} = require('node:path');
const {chromium} = require('playwright');

const scenes = [
  ['atlas-395', '?y=395&lang=zh', 1280, 720, '#labels', '西罗马帝国'],
  ['hastings-1066', '?series=1066&event=hastings', 390, 844, '.story.focused', '黑斯廷斯战役'],
  ['atlas-1913', '?y=1913&lang=en', 1280, 720, '#labels', 'Ottoman Empire']
];

(async () => {
  const base = new URL(process.env.ATLAS_URL || 'http://127.0.0.1:8080/');
  assert.ok(['127.0.0.1','localhost'].includes(base.hostname) && base.protocol === 'http:');
  const out = join(__dirname, '..', 'dist', 'previews');
  await mkdir(out, {recursive:true});
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome', headless:true});
  try {
    for (const [name, query, width, height, selector, expected] of scenes) {
      const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor:1, serviceWorkers:'block'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (!response.ok()) errors.push(response.url()); });
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin === base.origin && (url.pathname === '/' || /^\/(src|data)\//.test(url.pathname)))
          return route.continue();
        errors.push(url.pathname);
        return route.abort();
      });
      await page.goto(new URL(query,base).href);
      await page.locator('#message').waitFor({state:'hidden'});
      await page.locator(selector).filter({hasText:expected}).waitFor({state:'visible'});
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      assert.equal(await page.locator('body.ck').count(), 0);
      assert.equal(await page.locator('#ckError').isVisible(), false);
      if (width < 600) {
        const map = await page.locator('#map').boundingBox();
        const guide = await page.locator('#guide').boundingBox();
        assert.ok(map.y + map.height <= guide.y + 1 && map.height > 200);
      }
      const file = join(out, name + '.png');
      await page.screenshot({path:file, animations:'disabled'});
      assert.deepEqual(errors, []);
      console.log(file);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
