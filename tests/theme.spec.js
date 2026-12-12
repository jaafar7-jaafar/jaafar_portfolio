const {test,expect}=require('@playwright/test');

for(const width of [320,1440]) {
  test(`theme switching and persistence at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    const toggle=page.getByRole('button',{name:'Switch to light theme'});
    await expect(toggle).toBeVisible();
    const size=await toggle.boundingBox();
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`test-results/dark-${width}.png`});
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#ffffff');
    await page.reload();
    await expect(page.getByRole('button',{name:'Switch to dark theme'})).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    await page.screenshot({path:`test-results/light-${width}.png`});
    await page.getByRole('link',{name:'View digital CV'}).click();
    await expect(page.getByRole('heading',{level:1,name:'Jaafar Jaafar'})).toBeVisible();
    await page.getByRole('button',{name:'Switch to dark theme'}).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#0a1222');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`test-results/dark-cv-${width}.png`});
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(page.getByRole('button',{name:'Switch to light theme'})).toBeVisible();
  });
}

test('theme works when browser storage is blocked',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage unavailable');}}));
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button',{name:'Switch to light theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  expect(errors).toEqual([]);
});

test('saved theme is applied during initial loading',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('jaafar-theme','light'));
  let release;const wait=new Promise(resolve=>{release=resolve;});
  await page.route('**/data/portfolio.json',async route=>{await wait;await route.continue();});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.portfolio-loading')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  release();
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await expect(page.getByRole('button',{name:'Switch to light theme'})).toBeVisible();
});
