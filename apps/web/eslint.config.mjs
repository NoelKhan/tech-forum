import { defineConfig, globalIgnores } from 'eslint/config';
import next from 'eslint-config-next';
import nextTypescript from 'eslint-config-next/typescript';

// Next's rules plus its TypeScript set (typescript-eslint's recommended rules).
export default defineConfig([
  ...next,
  ...nextTypescript,
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'import/order': ['warn', { groups: ['builtin', 'external', 'internal'] }],
    },
  },
  {
    // Tailwind loads its config as CommonJS.
    files: ['*.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
