import { chromium } from 'playwright';
import path from 'path';

const URL = 'http://localhost:3000';
const DIR = '/home/ubuntu/nounrich-v2/public';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ deviceScaleFactor: 2 });

  // Desktop (1440x900)
  const desktop = await context.newPage();
  await desktop.setViewportSize({ width: 1440, height: 900 });
  await desktop.goto(URL, { waitUntil: 'networkidle' });
  await desktop.waitForTimeout(2000); // wait for animations
  await desktop.screenshot({ path: path.join(DIR, 'desktop-hero.png'), fullPage: false });
  await desktop.screenshot({ path: path.join(DIR, 'desktop-full.png'), fullPage: true });
  await desktop.close();

  // Mobile (390x844)
  const mobile = await context.newPage();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(URL, { waitUntil: 'networkidle' });
  await mobile.waitForTimeout(2000);
  await mobile.screenshot({ path: path.join(DIR, 'mobile-hero.png'), fullPage: false });
  await mobile.screenshot({ path: path.join(DIR, 'mobile-full.png'), fullPage: true });
  await mobile.close();

  await browser.close();
  console.log('✅ All screenshots captured');
}

main().catch(console.error);
