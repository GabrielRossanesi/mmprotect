import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['.astro/**', 'dist/**', '.qa-configured/**', 'artifacts/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs['flat/recommended'],
  {
    files: ['tests/**/*.mjs'],
    languageOptions: { globals: { document: 'readonly', window: 'readonly', location: 'readonly', sessionStorage: 'readonly' } },
  },
);
