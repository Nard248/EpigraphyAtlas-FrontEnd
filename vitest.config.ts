import { defineConfig } from 'vitest/config';

// Unit tests for pure logic (XML round-trip, mappers, etc.).
// Playwright e2e specs live under tests/ and are excluded here.
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.ts', 'scripts/**/*.test.mjs'],
  },
});
