import { expect, test } from '@playwright/test';

test('abre a tela inicial em português', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Dino Fuga');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dino Fuga');
});
