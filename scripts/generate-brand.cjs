// Render the existing portrait into browser/app icons and a website sharing card.
const fs = require('fs');
const { chromium } = require('@playwright/test');
async function main() {
  const { profile, skills } = JSON.parse(fs.readFileSync('public/data/portfolio.json','utf8'));
  const safe = value => String(value).replace(/[&<>"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[character]));
  const photo = `data:image/jpeg;base64,${fs.readFileSync(`public${profile.photo}`).toString('base64')}`;
  const candidates = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
  const browser = await chromium.launch({ executablePath:candidates.find(path=>fs.existsSync(path)) });
  try {
    const page = await browser.newPage();
    for (const [size,name] of [[64,'favicon.png'],[180,'apple-touch-icon.png'],[192,'icon-192.png'],[512,'icon-512.png']]) {
      await page.setViewportSize({width:size,height:size});
      await page.setContent(`<style>html,body{margin:0;background:transparent}img{display:block;width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;object-position:50% 32%}</style><img src="${photo}">`);
      await page.locator('img').evaluate(image=>image.decode());
      await page.screenshot({path:`public/${name}`,omitBackground:true});
    }
    await page.setViewportSize({width:1200,height:630});
    await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:radial-gradient(ellipse at 90% 40%,#c9ddff,transparent 65%),#f0f5fc;font-family:Arial,sans-serif;color:#102541;padding:60px 75px;display:flex;align-items:center;justify-content:space-between}.copy{width:655px}.brand{font-size:28px;font-weight:700;letter-spacing:-1px}.brand span{font-weight:400;color:#516782}.role{font-size:16px;color:#516782;margin:30px 0 15px}h1{font-size:57px;letter-spacing:-2.3px;line-height:1.14;margin:0 0 28px}h1 span{color:#2366eb}.name{font-size:20px;font-weight:600}.location{font-size:15px;color:#516782;margin-top:12px}img{width:310px;height:310px;border-radius:50%;object-fit:cover;object-position:50% 32%;border:8px solid #ffffffb0;box-shadow:0 20px 70px #21497720}</style><div class="copy"><div class="brand">jaafar<span>.dev</span></div><div class="role">FULL STACK ENGINEER & FOUNDER</div><h1>Software for the way<br><span>businesses work.</span></h1><div class="name">Jaafar Jaafar</div><div class="location">Tripoli, Lebanon · React / Next.js / Node.js</div></div><img src="${photo}" alt="Jaafar Jaafar">`);
    await page.locator('img').evaluate(image=>image.decode());
    await page.screenshot({path:'public/assets/social-preview.png'});
    console.log('Portrait favicon, app icons, and 1200×630 sharing image generated.');
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
