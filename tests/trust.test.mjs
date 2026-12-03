import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import process from 'node:process';
import { test } from 'node:test';
import { chromium } from 'playwright-core';
import axe from 'axe-core';

const development = process.env.QA_DEV_URL || 'http://127.0.0.1:4191';
const production = process.env.QA_URL || 'http://127.0.0.1:4190';

test('build identifica exemplos e mantém a demonstração fora do índice', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.doesNotMatch(html, /demo-insurer|Demonstração local|AggregateRating|"Review"/);
  assert.match(html, /data-testimonials-demo/);
  assert.match(html, /Exemplos fictícios para revisão do layout\./);
  assert.match(html, /name="robots" content="noindex"/);
  assert.equal((html.match(/class="review-card"/g) ?? []).length, 6);
  assert.match(html, /Seguradoras no Brasil/);
  assert.match(html, /<section[^>]+data-insurers/);
  assert.equal((html.match(/data-insurer="/g) ?? []).length, 8);
  for (const id of ['porto', 'allianz', 'tokio', 'hdi', 'bradesco', 'mapfre', 'zurich', 'yelum']) {
    const extension = id === 'tokio' ? 'png' : 'svg';
    assert.ok(html.includes(`/brand/insurers/${id}.${extension}`));
    if (extension === 'png') continue;
    const logo = await readFile(`public/brand/insurers/${id}.svg`, 'utf8');
    assert.match(logo, /<svg\b/);
    assert.doesNotMatch(logo, /<script\b|<foreignObject\b|\bonload\s*=|<image\b/i);
  }
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(graph['@graph'].map((entry) => entry['@type']), ['InsuranceAgency', 'WebSite', 'WebPage']);
  for (const file of await readdir('dist/_astro')) {
    if (file.endsWith('.js')) {
      assert.doesNotMatch(await readFile('dist/_astro/' + file, 'utf8'), /Marina Almeida|Consegui entender a diferença|demo-review/);
    }
  }
});

test('demo responsiva, carrossel, pausa, loop e movimento reduzido', async () => {
  const spki = process.env.QA_TLS_SPKI;
  if (spki && (!/^https:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(production) || !/^[A-Za-z0-9+/]{43}=$/.test(spki))) {
    throw new Error('O certificado de teste deve corresponder ao HTTPS local.');
  }
  const browser = await chromium.launch({ channel: 'msedge', args: spki ? [`--ignore-certificate-errors-spki-list=${spki}`] : [] });
  try {
    for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(development, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
      assert.equal(await page.locator('[data-testimonials] .review-card').count(), 6);
      assert.equal(await page.locator('[data-marquee-group] li').count(), 8);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.equal(await page.locator('[data-clone]').count(), 0);
      if (width === 320) {
        const textSize = await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        assert.equal(await page.locator('[data-review-next]').evaluate((e) => e.getBoundingClientRect().right <= window.innerWidth), true);
        await textSize.evaluate((element) => element.remove());
      }
      const reviews = page.locator('[data-review-track]');
      const first = await reviews.evaluate((element) => element.scrollLeft);
      await reviews.focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => document.querySelector('[data-review-track]').scrollLeft > 1);
      assert.ok(await reviews.evaluate((element) => element.scrollLeft) > first);
      await page.locator('[data-review-prev]').click();
      await page.waitForFunction(() => document.querySelector('[data-review-track]').scrollLeft < 2);
      if (width === 390 || width === 1440) {
        await page.evaluate(async () => {
          for (const image of document.images) image.loading = 'eager';
          await Promise.all(Array.from(document.images, (image) => image.decode()));
        });
        await page.addScriptTag({ content: axe.source });
        const violations = await page.evaluate(async () => (await window.axe.run({
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })));
        assert.deepEqual(violations, []);
        await page.locator('#inicio').scrollIntoViewIfNeeded();
        await page.screenshot({ path: 'artifacts/screenshots/etapa2-demo-' + width + '.png', fullPage: true });
      }
      await page.close();
    }

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(development);
    await page.locator('[data-insurers]').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('[data-insurers]').hasAttribute('data-animated'));
    assert.ok(await page.locator('[data-clone][aria-hidden="true"][inert]').count() > 0);
    const cycleWidth = await page.locator('[data-marquee-group]').evaluate((element) => element.getBoundingClientRect().width);
    const copyWidth = await page.locator('[data-clone]').first().evaluate((element) => element.getBoundingClientRect().width);
    assert.ok(Math.abs(copyWidth - cycleWidth) < 0.5);
    const track = page.locator('[data-marquee-track]');
    const before = await track.getAttribute('style');
    await page.waitForTimeout(200);
    assert.notEqual(await track.getAttribute('style'), before);
    await page.locator('[data-marquee-window]').focus();
    const paused = await track.getAttribute('style');
    await page.waitForTimeout(200);
    assert.equal(await track.getAttribute('style'), paused);
    await page.locator('[data-marquee-pause]').click();
    assert.equal(await page.locator('[data-marquee-pause]').getAttribute('aria-pressed'), 'true');
    await page.locator('#hero-title').click();
    const manual = await track.getAttribute('style');
    await page.waitForTimeout(200);
    assert.equal(await track.getAttribute('style'), manual);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !document.querySelector('[data-insurers]').hasAttribute('data-animated'));
    assert.equal(await page.locator('[data-clone]').count(), 0);
    await page.close();

    const live = await browser.newPage({ reducedMotion: 'reduce' });
    await live.goto(production);
    assert.equal(await live.locator('[data-testimonials-demo] .review-card').count(), 6);
    assert.equal(await live.locator('#testimonials-demo-note').isVisible(), true);
    assert.equal(await live.locator('[data-marquee-group] img').count(), 8);
    assert.equal(await live.locator('#insurers-title').textContent(), 'Seguradoras no Brasil');
    await live.locator('.hero .button-gold').click();
    const events = await live.evaluate(() => window.dataLayer);
    assert.equal(events.filter(({ event }) => event === 'quote_cta_click').length, 1);
    assert.equal(events.filter(({ event }) => event === 'contact_click').length, 0);
    await live.close();
  } finally {
    await browser.close();
  }
});
