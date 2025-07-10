import swc from 'unplugin-swc';
import tsConfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    env: {
      NODE_ENV: 'test',
    },
    coverage: {
      exclude: [
        '**/*.d.ts',
        '**/index.ts',
        'dist/**',
        '**/*.spec.ts',
        '**/*.e2e-spec.ts',
        '**/*.integration-spec.ts',
        'test/**',
        'src/infra/main.ts',
      ],
      include: ['src/*'],
      reporter: ['lcov', 'json', 'html'],
      reportsDirectory: './coverage',
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['**/*.spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          setupFiles: ['./test/setup-test.ts'],
          include: ['**/*.integration-spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'e2e',
          setupFiles: ['./test/setup-test.ts'],
          include: ['**/*.e2e-spec.ts'],
        },
      },
    ],
  },
  plugins: [
    tsConfigPaths(),
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
