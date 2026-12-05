import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    // Testes de unidade ficam ao lado do código; os E2E (Playwright) ficam em tests/e2e.
    include: ['src/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'],
    environment: 'node',
    // O Vitest entrega CSS vazio; tokens.css passa, para o teste de contraste ler as cores.
    css: { include: [/tokens\.css/] },
  },
});
