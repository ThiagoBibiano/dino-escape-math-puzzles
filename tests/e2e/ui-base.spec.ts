import { expect, type Page, test } from '@playwright/test';

// Telas do M0-5. Os PNGs ficam em test-results/ para conferência visual (CLAUDE.md):
// npm run e2e -- --grep inicio   ·   npm run e2e -- --grep girar

const STAGE = { width: 1280, height: 800 };

async function openHome(page: Page) {
  await page.goto('/');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

test('inicio: palco 16:10 escalado, fonte Andika e alvos de 64 px', async ({ page }, testInfo) => {
  await openHome(page);
  const viewport = page.viewportSize();
  if (!viewport) throw new Error('sem viewport');
  const scale = Math.min(viewport.width / STAGE.width, viewport.height / STAGE.height);

  const frame = await page.getByTestId('stage-frame').boundingBox();
  expect(frame?.width).toBeCloseTo(STAGE.width * scale, 0);
  expect(frame?.height).toBeCloseTo(STAGE.height * scale, 0);

  const andikaLoaded = await page.evaluate(() =>
    [...document.fonts].some((face) => face.family.includes('Andika') && face.status === 'loaded'),
  );
  expect(andikaLoaded).toBe(true);

  const buttons = await page.getByRole('button').all();
  expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    const box = await button.boundingBox();
    expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(64 * scale - 0.5);
  }

  await page.screenshot({ path: testInfo.outputPath('inicio.png') });
});

test('inicio: o foco do teclado aparece e o movimento reduzido zera as animações', async ({
  page,
}) => {
  await openHome(page);
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() =>
    document.activeElement ? getComputedStyle(document.activeElement).outlineWidth : '',
  );
  expect(outline).toBe('4px');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const motion = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--motion-slow').trim(),
  );
  expect(motion).toBe('0ms');
});

test('girar: tablet na vertical pede para girar o aparelho', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'android-tablet', 'só em aparelho de toque');
  await page.setViewportSize({ width: 712, height: 1138 });
  await openHome(page);
  await expect(page.getByTestId('rotate-notice')).toBeVisible();
  await expect(page.getByTestId('stage')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('girar.png') });

  await page.setViewportSize({ width: 1138, height: 712 });
  await expect(page.getByTestId('stage')).toBeVisible();
});

test('girar: notebook com janela estreita só diminui o palco', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'notebook', 'só com mouse');
  await page.setViewportSize({ width: 700, height: 1000 });
  await openHome(page);
  await expect(page.getByTestId('stage')).toBeVisible();
  await expect(page.getByTestId('rotate-notice')).toHaveCount(0);
});
