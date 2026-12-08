import { expect, test } from '@playwright/test';

test('la aplicación principal carga correctamente', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
