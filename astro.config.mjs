import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import process from 'node:process';
import { URL } from 'node:url';

const mode = process.argv.includes('dev') ? 'development' : 'production';
const configuredSite = mode === 'development' || process.env.VERCEL_ENV === 'preview'
  ? undefined
  : loadEnv(mode, process.cwd(), 'PUBLIC_').PUBLIC_SITE_URL?.trim();
const site = configuredSite ? new URL(configuredSite) : undefined;

if (site && (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash || site.username || site.password)) {
  throw new Error('PUBLIC_SITE_URL deve ser a origem HTTPS do domínio oficial.');
}

export default defineConfig({ site: site?.origin, output: 'static', trailingSlash: 'always' });
