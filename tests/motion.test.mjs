import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { chromium } from 'playwright-core';
import axe from 'axe-core';

const base = process.env.QA_DEV_URL || 'http://127.0.0.1:4191';

test('hero, rolagem, progresso, resize, foco e redução de movimento em execução', async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  await mkdir('artifacts/motion/frames', { recursive: true });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(base);
      await page.waitForFunction(() => document.body.dataset.heroMotion === 'ready');
      await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
      assert.equal(await page.locator('.hero-line-mask').count(), 3);
      const scales = [];
      for (let frame = 0; frame < 12; frame++) {
        scales.push(await page.locator('.hero-picture img').evaluate((image) => window.getComputedStyle(image).transform));
        await page.screenshot({ path: `artifacts/motion/frames/hero-${width}-${String(frame).padStart(2, '0')}.png` });
        await page.waitForTimeout(65);
      }
      assert.equal(await page.locator('.hero-line').evaluateAll((lines) => lines.every((line) => window.getComputedStyle(line).transform === 'none')), true, 'texto do hero permanece estável');
      for (let step = 0; step < 20; step++) {
        await page.mouse.wheel(0, 340);
        await page.waitForTimeout(160);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'rolagem sem overflow');
        if (step % 2 === 0) await page.screenshot({ path: `artifacts/motion/frames/scroll-${width}-${String(step).padStart(2, '0')}.png` });
      }
      await page.waitForFunction(() => document.body.dataset.motion === 'ready');
      await page.locator('.journey-list').scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      await page.waitForFunction(() => document.querySelectorAll('.step-active').length > 0);
      const progress = await page.locator('.journey-progress-fill').evaluate((element) => window.getComputedStyle(element).transform);
      await page.mouse.wheel(0, 220);
      await page.waitForTimeout(600);
      const progressed = await page.locator('.journey-progress-fill').evaluate((element) => window.getComputedStyle(element).transform);
      assert.notEqual(progressed, progress);
      await page.locator('#nome').focus();
      assert.equal(await page.locator('#nome').evaluate((element) => element === document.activeElement), true);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForFunction(() => !document.body.hasAttribute('data-motion'));
      assert.equal(await page.locator('#hero-title > div').count(), 0);
      assert.equal(await page.locator('.hero-picture').evaluate((element) => window.getComputedStyle(element).transform), 'none');
      assert.equal(await page.locator('.intro-image').evaluate((element) => window.getComputedStyle(element).clipPath), 'none');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.waitForFunction(() => document.body.dataset.motion === 'ready');
      await page.setViewportSize({ width: width === 390 ? 1440 : 390, height: 900 });
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width === 390 ? 1440 : 390);
      await page.addScriptTag({ content: axe.source });
      const violations = await page.evaluate(async () => (await window.axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })));
      assert.deepEqual(violations, []);
      assert.deepEqual(errors, []);
      await page.close();
    }
    const delayed = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await delayed.route('**/*.woff2*', async (route) => {
      await delay(700);
      await route.continue();
    });
    await delayed.goto(base, { waitUntil: 'domcontentloaded' });
    const textTransforms = () => Array.from(document.querySelectorAll('.hero-line'), (line) => window.getComputedStyle(line).transform);
    assert.deepEqual(await delayed.evaluate(textTransforms), ['none', 'none', 'none']);
    await delayed.waitForFunction(() => document.body.dataset.heroMotion === 'ready');
    assert.deepEqual(await delayed.evaluate(textTransforms), ['none', 'none', 'none']);
    assert.equal(await delayed.locator('.hero-picture img').evaluate((image) => window.getComputedStyle(image).transform), 'none');
    await delayed.close();

    const fallback = await browser.newPage();
    await fallback.route('**/src/scripts/motion.ts*', (route) => route.abort());
    await fallback.route('**/src/scripts/hero-motion.ts*', (route) => route.abort());
    await fallback.goto(base);
    assert.equal(await fallback.locator('#hero-title').isVisible(), true);
    assert.equal(await fallback.locator('.hero .button-gold').isVisible(), true);
    assert.equal(await fallback.locator('.intro-image').evaluate((element) => window.getComputedStyle(element).clipPath), 'none');
    await fallback.close();
  } finally {
    await browser.close();
  }
});
