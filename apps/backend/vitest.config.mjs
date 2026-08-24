import { defineConfig } from 'vitest/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    setupFiles: ['dotenv/config'],
    env: {
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/lastmile_test',
      JWT_ACCESS_SECRET: 'test_access_secret_12345678901234567890',
      JWT_REFRESH_SECRET: 'test_refresh_secret_12345678901234567890',
      NODE_ENV: 'test',
    },
  },
});
