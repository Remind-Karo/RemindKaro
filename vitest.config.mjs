import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // Next.js lets .js files contain JSX; tell Vite's transformer to allow it.
  oxc: {
    include: /\.(js|jsx)$/,
    exclude: /node_modules/,
    lang: 'jsx',
    jsx: { runtime: 'automatic' },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    include: ['**/*.test.{js,jsx}'],
    exclude: ['node_modules/**', '.next/**'],
  },
});
