import { expect, test } from '@playwright/test';

test('persists difficulty, shows it during a match and falls back on invalid values', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#difficultySelect').selectOption('hard');
  await page.reload();
  await expect(page.locator('#difficultySelect')).toHaveValue('hard');
  await page.getByRole('button', { name: 'НАЧАТЬ МАТЧ' }).click();
  await expect(page.locator('#aiLabel')).toHaveText('Компьютер · Эксперт');
  await page.evaluate(() => {
    localStorage.setItem(
      'ponc:match-presets:v1',
      JSON.stringify({ difficultySelect: 'invalid' }),
    );
  });
  await page.reload();
  await expect(page.locator('#difficultySelect')).toHaveValue('normal');
  await expect(page.locator('#fatalError')).toBeHidden();
});
