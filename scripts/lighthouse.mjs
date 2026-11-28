import { mkdir, writeFile } from 'node:fs/promises';
import console from 'node:console';
import process from 'node:process';
import { URL } from 'node:url';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const url = process.env.QA_URL || 'http://127.0.0.1:4173/';
const output = new URL('../artifacts/lighthouse/', import.meta.url);
const chromeFlags = ['--headless', '--disable-extensions', '--disable-background-networking'];
const spki = process.env.QA_TLS_SPKI;
if (spki) {
  if (!/^https:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(url) || !/^[A-Za-z0-9+/]{43}=$/.test(spki)) {
    throw new Error('QA_TLS_SPKI aceita a impressão SHA-256 de um certificado de teste para a origem HTTPS local.');
  }
  chromeFlags.push(`--ignore-certificate-errors-spki-list=${spki}`);
}
const browser = await launch({
  chromePath: process.env.CHROME_PATH,
  chromeFlags,
  logLevel: 'silent',
});

try {
  await mkdir(output, { recursive: true });
  const results = [];
  for (const [profile, config] of [['mobile', undefined], ['desktop', desktopConfig]]) {
    const result = await lighthouse(url, { port: browser.port, output: ['html', 'json'], logLevel: 'error' }, config);
    if (!result || result.lhr.runtimeError) throw new Error(result?.lhr.runtimeError?.message || 'Lighthouse não retornou resultados.');
    const { categories, audits, lighthouseVersion, environment } = result.lhr;
    results.push({
      profile,
      lighthouse: lighthouseVersion,
      browser: environment.hostUserAgent,
      performance: Math.round(categories.performance.score * 100),
      accessibility: Math.round(categories.accessibility.score * 100),
      bestPractices: Math.round(categories['best-practices'].score * 100),
      seo: Math.round(categories.seo.score * 100),
      lcpMs: Math.round(audits['largest-contentful-paint'].numericValue),
      cls: Number(audits['cumulative-layout-shift'].numericValue.toFixed(4)),
      tbtMs: Math.round(audits['total-blocking-time'].numericValue),
    });
    await writeFile(new URL(`${profile}.html`, output), result.report[0]);
    await writeFile(new URL(`${profile}.json`, output), result.report[1]);
  }
  await writeFile(new URL('resumo.json', output), JSON.stringify(results, null, 2) + '\n');
  console.table(results.map(({ profile, performance, accessibility, bestPractices, seo, lcpMs, cls, tbtMs }) =>
    ({ profile, performance, accessibility, bestPractices, seo, lcpMs, cls, tbtMs })));
} finally {
  await browser.kill();
}
