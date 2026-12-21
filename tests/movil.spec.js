// Pruebas en celular (390 px de ancho): la agenda abre como lista y nada se sale de la pantalla.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T08:00:00-05:00') });
});

for (const ancho of [360, 390]) {
  test(`a ${ancho} px no hay desplazamiento horizontal`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto('/');
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(sobra).toBeLessThanOrEqual(0);
    await page.goto('/#paciente');
    await expect(page.locator('#d-pat')).toBeVisible();
    const box = await page.locator('#d-pat').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(ancho);
  });
}

test('en celular la agenda abre en modo lista', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#list-mode')).toBeVisible();
  await expect(page.locator('#calendar')).toBeHidden();
  await expect(page.locator('#rows')).toHaveAttribute('aria-pressed', 'true');
});

test('en celular se puede reservar de principio a fin', async ({ page }) => {
  await page.goto('/#paciente');
  await page.locator('#p-tr label', { hasText: /^Curación$/ }).click();
  await page.locator('#p-day label').filter({ has: page.locator('input[value="2"]') }).click();
  await page.getByRole('button', { name: 'Usar ejemplo' }).last().click();
  await page.getByRole('button', { name: 'Reservar', exact: true }).click();
  await expect(page.locator('#p-done-txt')).toContainText('Alex Luna · Curación');
  await page.getByRole('button', { name: 'Ver en la agenda' }).click();
  await expect(page.locator('#matches li', { hasText: 'Alex Luna' })).toBeVisible();
});
