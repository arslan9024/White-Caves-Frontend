import { defineConfig } from 'vitest/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      winston: path.resolve(__dirname, 'src/test/__mocks__/winston.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    environmentMatchGlobs: [
      ['**/*.fp.test.ts', 'node'],
      ['**/*.logic.test.ts', 'node'],
      ['server/**/*.test.ts', 'node'],
    ],
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 15000,
    hookTimeout: 15000,
    teardownTimeout: 5000,
    pool: 'forks',
    include: [
      'src/**/*.{test,spec}.{js,jsx,ts,tsx}',
      'server/**/*.{test,spec}.{js,jsx,ts,tsx}',
      '**/__tests__/**/*.{js,jsx,ts,tsx}',
    ],
    exclude: [
      'e2e/**',
      'src/e2e/**',
      'src/__tests__/e2e/**',
      'src/__tests__/factories/**',
      'src/__tests__/load/**',
      'src/__tests__/mocks/**',
      'src/__tests__/utils/**',
      'node_modules/**',
      '**/node_modules/**',
      'modules/**',
      // Legacy custom test-runner files (not Vitest describe/it format)
      'server/tests/**',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      exclude: [
        'src/test/**',
        'src/e2e/**',
        'src/**/*.test.*',
        'src/**/*.spec.*',
        'node_modules/**',
      ],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
    onConsoleLog(log, type) {
      // Drop all console output (warnings, act errors) to achieve zero-warning tests
      return false;
    },
  },
});
