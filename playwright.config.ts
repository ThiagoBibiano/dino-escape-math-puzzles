import { defineConfig, devices } from '@playwright/test';

const PORT = 5173;
const isCI = Boolean(process.env.CI);
// O Firefox do Playwright exige NSS/libstdc++ recentes, que nem toda distro tem. Ele roda sempre no CI
// e, localmente, só com E2E_FIREFOX=1.
const runFirefox = isCI || process.env.E2E_FIREFOX === '1';

// Projetos espelham as plataformas-alvo (docs/ARQUITETURA.md §10).
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'android-tablet', use: { ...devices['Galaxy Tab S4 landscape'] } },
    {
      name: 'notebook',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } },
    },
    ...(runFirefox
      ? [{ name: 'firefox', use: { ...devices['Desktop Firefox'] }, grep: /@smoke/ }]
      : []),
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
  },
});
