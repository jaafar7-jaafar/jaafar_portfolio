const {test,expect}=require('@playwright/test');

test('splash reveals the ready portfolio after 2.5 seconds',async({page})=>{
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+1000));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.getByTestId('entry-splash')).toBeVisible();
  await expect(page.locator('.entry-content')).toHaveAttribute('inert','');
  await expect(page.locator('body')).toHaveCSS('overflow','hidden');
  await page.clock.runFor(2000);
  await expect(page.getByTestId('entry-splash')).toBeVisible();
  await page.clock.runFor(500);
  await expect(page.getByTestId('entry-splash')).toHaveCount(0);
  await expect(page.locator('.entry-content')).not.toHaveAttribute('inert','');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await expect(page.locator('body')).not.toHaveCSS('overflow','hidden');
  await page.getByRole('link',{name:'View digital CV'}).click();
  await expect(page.getByRole('heading',{name:'Jaafar Jaafar',level:1})).toBeVisible();
  await expect(page.getByTestId('entry-splash')).toHaveCount(0);
});

for(const theme of ['dark','light']) {
  test(`splash matches ${theme} theme and can be skipped`,async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.addInitScript(theme=>localStorage.setItem('jaafar-theme',theme),theme);
    await page.goto('/',{waitUntil:'domcontentloaded'});
    await expect(page.getByTestId('entry-splash')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`test-results/splash-${theme}.png`});
    await page.getByRole('button',{name:'Skip intro'}).click();
    await expect(page.getByTestId('entry-splash')).toHaveCount(0);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
  });
}

test('reduced motion gives a steady splash while slow content continues loading',async({page})=>{
  let release;const ready=new Promise(resolve=>{release=resolve;});
  await page.route('**/data/portfolio.json',async route=>{await ready;await route.continue();});
  await page.goto('/#cv',{waitUntil:'domcontentloaded'});
  await expect(page.getByTestId('entry-splash')).toBeVisible();
  await expect(page.locator('.splash-card')).toHaveCSS('animation-name','none');
  await expect(page.getByTestId('entry-splash')).toHaveCount(0,{timeout:4500});
  await expect(page.locator('.portfolio-loading')).toBeVisible();
  release();
  await expect(page.getByRole('heading',{name:'Jaafar Jaafar',level:1})).toBeVisible();
});
