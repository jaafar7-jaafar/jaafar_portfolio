const { test, expect } = require('@playwright/test');

for (const hash of ['', '#cv']) {
  test(`real content loading skeleton ${hash || 'home'}`, async ({ page }) => {
    let release;
    const ready = new Promise((resolve) => { release = resolve; });
    await page.route('**/data/portfolio.json', async (route) => { await ready; await route.continue(); });
    await page.goto(`/${hash}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.portfolio-loading')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('.portfolio-loading [role="status"]')).toHaveText(hash ? 'Loading digital CV' : 'Loading portfolio');
    await expect(page.locator('.skeleton-grid')).toBeAttached();
    release();
    await page.getByRole('button', { name: 'Skip intro' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.portfolio-loading')).toHaveCount(0);
  });
}

test('portrait shows initials when the photo fails', async ({ page }) => {
  await page.route('**/assets/jaafar.jpeg', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.locator('.who').getByRole('img', { name: 'Portrait of Jaafar Jaafar' })).toHaveText('JJ');
});

test('brand icons and sharing image are served', async ({ page }) => {
  for (const file of ['/favicon.png', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/assets/social-preview.png']) {
    const response = await page.request.get(file);
    expect(response.ok(), file).toBe(true);
    expect(response.headers()['content-type']).toContain('image/png');
  }
});
