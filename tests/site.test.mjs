import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { URL, fileURLToPath } from 'node:url';
import axe from 'axe-core';
import { chromium } from 'playwright-core';

const base = process.env.QA_URL || 'http://127.0.0.1:4173';
const configured = process.env.QA_CONFIGURED_URL;
const screenshots = new URL('../artifacts/screenshots/', import.meta.url);
const widths = [320, 360, 375, 390, 768, 1024, 1440, 1920];
let browser;

before(async () => {
  const options = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'msedge' };
  const spki = process.env.QA_TLS_SPKI;
  if (spki) {
    const urls = [base, configured].filter(Boolean);
    if (urls.some((url) => !/^https:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(url)) || !/^[A-Za-z0-9+/]{43}=$/.test(spki)) {
      throw new Error('QA_TLS_SPKI aceita a impressão SHA-256 de um certificado de teste para origens HTTPS locais.');
    }
    options.args = [`--ignore-certificate-errors-spki-list=${spki}`];
  }
  browser = await chromium.launch(options);
  await mkdir(screenshots, { recursive: true });
});

after(async () => { await browser?.close(); });

for (const width of widths) {
  test(`layout de ${width}px sem rolagem horizontal, imagens válidas e CTAs visíveis`, async () => {
    const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 }, reducedMotion: 'reduce' });
    try {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      assert.equal((await page.goto(base)).status(), 200);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('.hero .button-gold').isVisible(), true);
      assert.equal(await page.locator('.menu-button').isVisible(), width < 1100);
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const image of document.images) image.loading = 'eager';
        await Promise.all(Array.from(document.images, (image) => image.decode()));
      });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.equal(await page.locator('img').evaluateAll((images) => images.every((image) => image.naturalWidth > 0)), true);
      const selected = await page.locator('.hero-picture img').evaluate((image) => image.currentSrc);
      assert.equal(selected.includes('hero-mobile-'), width < 768);
      assert.deepEqual(errors, []);
      if (width === 390 || width === 1440) {
        const variant = width === 390 ? 'mobile' : 'desktop';
        await page.screenshot({ path: fileURLToPath(new URL(`${variant}-hero.png`, screenshots)), animations: 'disabled' });
        await page.screenshot({ path: fileURLToPath(new URL(`${variant}-completo.png`, screenshots)), fullPage: true, animations: 'disabled' });
      }
    } finally {
      await page.close();
    }
  });
}

test('menu e FAQ funcionam por teclado e as âncoras apontam para seções reais', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    await page.goto(base);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Pular para o conteúdo');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo');

    const disclosure = page.locator('[data-mobile-menu]');
    const menu = disclosure.locator('summary');
    await menu.focus();
    await page.keyboard.press('Enter');
    assert.equal(await disclosure.getAttribute('open'), '');
    const navigation = page.getByRole('navigation', { name: 'Navegação principal' });
    await navigation.getByRole('link', { name: 'Produtos', exact: true }).focus();
    await page.keyboard.press('Escape');
    assert.equal(await disclosure.getAttribute('open'), null);
    assert.equal(await menu.evaluate((element) => element === document.activeElement), true);
    await page.keyboard.press('Enter');
    await navigation.getByRole('link', { name: 'Produtos', exact: true }).click();
    assert.equal(await disclosure.getAttribute('open'), null);
    assert.equal(await page.evaluate(() => location.hash), '#produtos');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'produtos');

    const first = page.locator('[data-faq="preco"] summary');
    await first.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('[data-faq="preco"]').getAttribute('open'), '');
    await page.getByText('O que é franquia?', { exact: true }).click();
    assert.equal(await page.locator('[data-faq="preco"]').getAttribute('open'), null);
    assert.equal(await page.locator('[data-faq="franquia"]').getAttribute('open'), '');
    assert.equal(await page.locator('a[href^="#"], a[href^="/#"]').evaluateAll((links) => links.every((link) => document.getElementById(link.hash.slice(1)))), true);
    await page.getByRole('link', { name: 'Política de privacidade', exact: true }).last().click();
    assert.equal(await page.locator('h1').textContent(), 'Política de privacidade');
  } finally {
    await page.close();
  }
});

async function fillQuote(page) {
  await page.locator('#nome').fill('Pessoa de Teste');
  await page.locator('#telefone').fill('+55 (11) 91234-5678');
  await page.locator('#veiculo').fill('Fiat Argo');
  await page.locator('#ano').fill('2023');
  await page.locator('#tipo').selectOption('renovacao');
}

test('cotação valida campos e prepara o WhatsApp oficial sem envio automático', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const outgoing = [];
  await page.route('https://wa.me/**', (route) => {
    outgoing.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Destino interceptado no teste.</p>' });
  });
  try {
    await page.goto(base + '/#cotacao');
    const submit = page.getByRole('button', { name: 'Continuar no WhatsApp', exact: true });
    await submit.click();
    assert.equal(await page.locator('[aria-invalid="true"]').count(), 5);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'nome');
    assert.deepEqual(outgoing, []);
    await fillQuote(page);
    await page.locator('#ano').fill('1800');
    await submit.click();
    assert.match(await page.locator('#ano-error').textContent(), /1900/);
    await page.locator('#ano').fill('2023');
    assert.deepEqual(outgoing, []);
    await page.evaluate(() => window.addEventListener('pagehide', () => sessionStorage.setItem('qa-events', JSON.stringify(window.dataLayer))));
    const request = page.waitForRequest('https://wa.me/**');
    await submit.click();
    const destination = new URL((await request).url());
    assert.equal(destination.pathname, '/5511954454911');
    assert.match(destination.searchParams.get('text'), /Nome: Pessoa de Teste\nWhatsApp: \(11\) 91234-5678\nVeículo: Fiat Argo\nAno: 2023\nTipo de contratação: Renovação/);
    await page.goto(base);
    const events = await page.evaluate(() => sessionStorage.getItem('qa-events'));
    assert.match(events, /quote_form_submit/);
    assert.doesNotMatch(events, /Pessoa de Teste|91234|Fiat Argo/);
  } finally { await page.close(); }
});

test('texto ampliado mantém conteúdo e menu acessíveis em 320, 390 e 1440px', async () => {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    try {
      await page.goto(base);
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.equal(await page.locator('.hero-line').evaluateAll((lines) => lines.every((line) => {
        const range = document.createRange(); range.selectNodeContents(line);
        return range.getBoundingClientRect().right <= window.innerWidth + 1;
      })), true);
      if (width < 1100) {
        const menu = page.locator('[data-mobile-menu] summary');
        assert.equal(await menu.evaluate((e) => e.getBoundingClientRect().right <= window.innerWidth), true);
        await menu.click();
        assert.equal(await page.getByRole('navigation', { name: 'Navegação principal' }).isVisible(), true);
        await page.keyboard.press('Escape');
      }
    } finally { await page.close(); }
  }
});

test('axe WCAG 2.1 AA em desktop, mobile, formulário inválido e política', async () => {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    try {
      for (const path of ['/', '/privacidade/']) {
        await page.goto(base + path);
        if (path === '/' && width === 390) await page.getByRole('button', { name: 'Continuar no WhatsApp' }).click();
        await page.addScriptTag({ content: axe.source });
        const findings = await page.evaluate(async () => {
          const result = await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
          return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
        });
        assert.deepEqual(findings, [], `${width}px ${path}`);
      }
    } finally {
      await page.close();
    }
  }
});

test('conteúdo e FAQ funcionam sem JavaScript e indexação protege a demonstração', async () => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    await page.goto(base);
    const nav = page.getByRole('navigation', { name: 'Navegação principal' });
    const menu = page.locator('[data-mobile-menu] summary');
    assert.equal(await nav.isVisible(), false);
    await menu.click();
    assert.equal(await nav.isVisible(), true);
    await menu.click();
    await page.getByText('O que é franquia?', { exact: true }).click();
    assert.equal(await page.locator('[data-faq="franquia"]').getAttribute('open'), '');
    assert.equal(await page.getByRole('button', { name: 'Continuar no WhatsApp' }).isEnabled(), false);
    assert.match(await (await page.request.get(base + '/robots.txt')).text(), /Disallow: \//);
    assert.doesNotMatch(await (await page.request.get(base + '/sitemap.xml')).text(), /localhost|127\.0\.0\.1/);
    assert.equal((await page.request.get(base + '/llms.txt')).status(), 200);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex');
    assert.doesNotMatch(await (await page.request.get(base + '/sitemap.xml')).text(), /<loc>/);
  } finally {
    await page.close();
  }
});

test('GSAP carrega com movimento habilitado e é dispensado com redução de movimento', async () => {
  for (const preference of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: preference });
    try {
      const requests = [];
      const errors = [];
      page.on('request', (request) => requests.push(request.url()));
      page.on('pageerror', (error) => errors.push(error.message));
      const motion = preference === 'no-preference' ? page.waitForResponse(/\/motion\.[\w-]+\.js/) : undefined;
      await page.goto(base, { waitUntil: 'networkidle' });
      if (preference === 'reduce') assert.equal(requests.some((url) => /\/motion\.[\w-]+\.js/.test(url)), false);
      await page.evaluate(() => window.scrollTo({ top: 440, behavior: 'instant' }));
      await motion;
      if (preference === 'reduce') {
        await page.evaluate(() => new Promise((respond) => window.requestAnimationFrame(() => window.requestAnimationFrame(respond))));
      }
      assert.equal(requests.some((url) => /\/motion\.[\w-]+\.js/.test(url)), preference === 'no-preference');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }
});

test('produção simulada abre WhatsApp correto, respeita consentimento e preserva UTMs sem dados do formulário', { skip: !configured }, async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const testOrigin = 'https://example.org';
  const testNumber = '5511999990000';
  const blocked = [];
  try {
    await page.route((url) => url.protocol === 'https:' && url.origin !== new URL(configured).origin, (route) => {
      blocked.push(route.request().url());
      const type = route.request().isNavigationRequest() ? 'text/html' : 'application/javascript';
      return route.fulfill({ status: 200, contentType: type, body: '' });
    });
    await page.goto(`${configured}/?utm_source=google&utm_medium=cpc&utm_campaign=seguro_auto&utm_content=11912345678&desconhecido=omitido`);
    await page.getByRole('button', { name: 'Recusar opcionais' }).click();
    assert.deepEqual(blocked, []);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), testOrigin + '/');
    assert.match(await (await page.request.get(configured + '/sitemap.xml')).text(), /https:\/\/example\.org\/privacidade\//);
    await page.getByRole('button', { name: 'Preferências de cookies', exact: true }).click();
    const consent = page.getByRole('dialog', { name: 'Preferências de cookies' });
    await consent.getByRole('checkbox', { name: /Análise de navegação/ }).check();
    const tag = page.waitForRequest('https://www.googletagmanager.com/gtag/js?*');
    await consent.getByRole('button', { name: 'Salvar preferências' }).click();
    await tag;
    assert.equal(blocked.length, 1);
    assert.match(blocked[0], /gtag\/js\?id=G-/);
    assert.equal(await page.evaluate(() => location.search), '');
    await page.goto(configured + '/privacidade/');
    assert.match(await page.evaluate(() => sessionStorage.getItem('mmprotect-campanha-v1')), /utm_campaign=seguro_auto/);
    await page.goto(configured + '/#cotacao');
    const float = page.getByRole('link', { name: 'Falar com a MM Protect pelo WhatsApp', exact: true });
    assert.match(await float.getAttribute('href'), new RegExp(`^https://wa.me/${testNumber}\\?`));
    await fillQuote(page);
    await page.evaluate(() => {
      window.addEventListener('pagehide', () => sessionStorage.setItem('qa-events', JSON.stringify(window.dataLayer)));
    });
    const outgoing = page.waitForRequest('https://wa.me/**');
    await page.getByRole('button', { name: 'Continuar no WhatsApp' }).click();
    const target = new URL((await outgoing).url());
    assert.equal(target.pathname, '/' + testNumber);
    assert.match(target.searchParams.get('text'), /Pessoa de Teste[\s\S]*Tipo de contratação: Renovação/);
    await page.goto(configured + '/');
    const events = await page.evaluate(() => sessionStorage.getItem('qa-events'));
    assert.match(events, /quote_form_submit.*lead_type.*renovacao/);
    assert.match(events, /whatsapp_click/);
    assert.match(events, /utm_campaign.*seguro_auto/);
    assert.doesNotMatch(events, /Pessoa de Teste|91234|Argo|utm_content|desconhecido/);
    await page.getByRole('button', { name: 'Preferências de cookies', exact: true }).click();
    await consent.getByRole('checkbox', { name: /Análise de navegação/ }).uncheck();
    await Promise.all([
      page.waitForNavigation(),
      consent.getByRole('button', { name: 'Salvar preferências' }).click(),
    ]);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mmprotect-campanha-v1')), null);
    assert.equal(await page.locator('script[src*="googletagmanager"]').count(), 0);
    await page.getByRole('button', { name: 'Preferências de cookies', exact: true }).click();
    await consent.getByRole('checkbox', { name: 'Publicidade' }).check();
    const adsTag = page.waitForRequest('https://www.googletagmanager.com/gtag/js?id=AW-*');
    const metaTag = page.waitForRequest('https://connect.facebook.net/pt_BR/fbevents.js');
    await consent.getByRole('button', { name: 'Salvar preferências' }).click();
    await Promise.all([adsTag, metaTag]);
    await page.getByRole('button', { name: 'Preferências de cookies', exact: true }).click();
    await consent.getByRole('checkbox', { name: /Análise de navegação/ }).check();
    await Promise.all([
      page.waitForRequest('https://www.googletagmanager.com/gtm.js?id=*'),
      consent.getByRole('button', { name: 'Salvar preferências' }).click(),
    ]);
    assert.equal(await page.locator('script[src*="fbevents.js"]').count(), 0);
  } finally {
    await page.close();
  }
});
