const { test, expect } = require('@playwright/test');

const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const skipIntro = async (page) => { await page.getByRole('button', { name: 'Skip intro' }).click(); };

for (const width of [320, 390, 768, 1440]) {
  test(`portfolio works at ${width}px`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await skipIntro(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Software for the way businesses work.');
    await expect(page.getByAltText('Portrait of Jaafar Jaafar')).toBeVisible();
    expect(await page.locator('.who .avatar').evaluate((el) => { const r = el.getBoundingClientRect(); return Math.abs(r.width - r.height) < 1 && getComputedStyle(el).borderRadius === '50%'; })).toBe(true);
    expect(await noSideScroll(page)).toBe(true);

    await page.getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'AURION POS', level: 3 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Kinora', level: 3 })).toBeAttached();
    await page.getByRole('button', { name: 'View CoachyLB project details', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Visit project' })).toHaveAttribute('href', 'https://coachylb.com');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'View CoachyLB project details', exact: true })).toBeFocused();

    await page.getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Let’s build something' })).toHaveAttribute('href', 'mailto:jaafarjaafar380@gmail.com');
    const content = await page.request.get('/data/portfolio.json');
    expect(content.ok()).toBe(true);
    const json = await content.json();
    expect(json.projects).toHaveLength(7);
    expect(json.products.map((product) => product.id)).toEqual(['kinora', 'aurion']);
    await expect(page.locator('a[download]')).toHaveCount(0);
    expect(errors).toEqual([]);
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await page.screenshot({ path: `test-results/portfolio-${width}.png`, fullPage: true });
  });
}

test('product screens load and open full size', async ({ page }) => {
  await page.goto('/#work');
  await skipIntro(page);
  const aurion = page.locator('#aurion');
  const shots = (await (await page.request.get('/data/portfolio.json')).json()).products.flatMap((product) => product.shots.map((shot) => shot.src));
  for (const src of [...shots, '/assets/work/anatomy-front.webp', '/assets/work/anatomy-back.webp']) expect((await page.request.get(src)).ok(), src).toBe(true);
  await aurion.getByRole('button', { name: 'Split payment', exact: true }).click();
  await expect(aurion.getByRole('button', { name: 'Split payment', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(aurion.locator('.stage img')).toHaveAttribute('src', /aurion-pay\.webp$/);
  await aurion.getByRole('button', { name: 'View Split payment full size' }).click();
  const viewer = page.getByRole('dialog', { name: 'AURION POS: Split payment' });
  await expect(viewer).toBeVisible();
  await viewer.getByRole('button', { name: 'Next screen' }).click();
  await expect(page.getByRole('dialog', { name: 'AURION POS: Daily close' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await aurion.locator('.stage img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
});

test('body map marks areas and keeps the licence credit', async ({ page }) => {
  await page.goto('/#kinora');
  await skipIntro(page);
  const map = page.locator('.bodymap');
  await expect(map.getByRole('link', { name: /BodyParts3D.*CC BY 4\.0/ })).toHaveAttribute('href', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html');
  const neck = map.getByRole('button', { name: 'Neck: not treated. Change' });
  await neck.click();
  await expect(map.getByRole('button', { name: 'Neck: pain 2 of 10. Change' })).toBeVisible();
  await expect(map.locator('.treated')).toContainText('Neck');
  await map.getByRole('button', { name: 'Neck: pain 2 of 10. Change' }).click();
  await map.getByRole('button', { name: 'Neck: pain 5 of 10. Change' }).click();
  await map.getByRole('button', { name: 'Neck: pain 8 of 10. Change' }).click();
  await expect(map.getByRole('button', { name: 'Neck: not treated. Change' })).toBeVisible();
  await expect(map.locator('.treated')).not.toContainText('Neck');
});

test('email copy and keyboard navigation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await skipIntro(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('button', { name: 'Copy email address' })).toContainText('Email copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('jaafarjaafar380@gmail.com');
});

for (const width of [320, 1440]) {
  test(`digital CV navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await skipIntro(page);
    await page.getByRole('link', { name: 'View digital CV' }).click();
    await expect(page).toHaveURL(/#cv$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Jaafar Jaafar' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'CV', exact: true })).toHaveAttribute('aria-current', 'location');
    await expect(page.getByRole('heading', { name: 'Professional experience', exact: true })).toBeVisible();
    await expect(page.locator('.cv').getByRole('heading', { name: 'AURION POS', level: 3 })).toBeAttached();
    await expect(page.locator('a[download]')).toHaveCount(0);
    expect(await noSideScroll(page)).toBe(true);
    await page.screenshot({ path: `test-results/digital-cv-${width}.png` });
    await page.reload();
    await skipIntro(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Jaafar Jaafar' })).toBeVisible();
    await page.getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Two products I build and license' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Jaafar Jaafar' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to portfolio' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Software for the way');
  });
}

test('phone navigation is a dock at the bottom of the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await skipIntro(page);
  const dock = await page.getByRole('navigation', { name: 'Main navigation' }).boundingBox();
  expect(dock.y + dock.height).toBeGreaterThan(844 - 40);
  for (const link of await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link').all()) {
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

test('motion plays when the visitor allows it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/motion/);
  await skipIntro(page);
  await expect(page.locator('.hero h1 .word > span').first()).toHaveCSS('animation-name', 'word-up');
  const graphic = page.locator('#kinora .product-graphic');
  await graphic.scrollIntoViewIfNeeded();
  await expect(graphic).toHaveClass(/in/);
  const gallery = page.locator('#kinora .gallery');
  await gallery.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expect(page.locator('#kinora').getByRole('button', { name: 'Calendar', exact: true })).toHaveAttribute('aria-pressed', 'true', { timeout: 9000 });
  await page.locator('#kinora').getByRole('button', { name: 'Pause slideshow' }).click();
  await expect(page.locator('#kinora').getByRole('button', { name: 'Play slideshow' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('reduced motion shows every section in its final state', async ({ page }) => {
  await page.goto('/');
  await skipIntro(page);
  await expect(page.locator('html')).not.toHaveClass(/motion/);
  await expect(page.locator('#kinora').getByRole('button', { name: 'Play slideshow' })).toBeVisible();
  for (const selector of ['#kinora .product-graphic', '.about-photo-wrap', '.contact h2']) {
    expect(await page.locator(selector).evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  }
  await expect(page.locator('.metrics dt').first()).toContainText('2');
});
