import { defineConfig, globalIgnores } from 'eslint/config';
import next from 'eslint-config-next';

// The same rules as before the move to ESLint 9 (`extends: ["next"]`).
export default defineConfig([
  ...next,
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'import/order': ['warn', { groups: ['builtin', 'external', 'internal'] }],
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
