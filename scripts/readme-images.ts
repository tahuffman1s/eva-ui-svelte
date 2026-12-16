/** Captures the README images from a running preview. Run: node scripts/readme-images.ts <siteUrl> */
import { chromium, type Page } from '@playwright/test';

const site = process.argv[2];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const shot = (name: string) =>
	({ path: `.github/images/${name}.jpg`, type: 'jpeg', quality: 88 }) as const;

async function open(path: string, width = 1440, height = 900): Promise<Page> {
	const page = await browser.newPage({ viewport: { width, height } });
	await page.goto(site + path);
	await page.waitForTimeout(3000);
	return page;
}

const home = await open('/');
await home.waitForTimeout(3000);
await home.screenshot(shot('hero'));

for (const slug of ['topo-map', 'system-map', 'bar-chart', 'flow', 'waveform']) {
	const page = await open(`/components/${slug}/`, 1200, 1100);
	const stage = page.locator('[class*="site-stage"]').first();
	await stage.scrollIntoViewIfNeeded();
	await page.waitForTimeout(7000);
	await stage.screenshot(shot(slug));
}

const emergency = await open('/components/emergency/', 1200, 700);
await emergency.locator('[class*="site-stage"] .eu-btn').first().click();
await emergency.waitForTimeout(2500);
await emergency.screenshot(shot('emergency'));

for (const theme of ['original', 'modern', 'mono']) {
	const page = await open(`/components/sync-block/?theme=${theme}`, 1200, 1100);
	const stage = page.locator('[class*="site-stage"]').first();
	await stage.scrollIntoViewIfNeeded();
	await page.waitForTimeout(3000);
	await stage.screenshot(shot(`theme-${theme}`));
}
await browser.close();
