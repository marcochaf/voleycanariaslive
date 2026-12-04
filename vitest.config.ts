import { defineConfig } from 'vitest/config';

// Pruebas de la lógica pura (src/**/*.test.ts), sin el Worker ni React
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
