/**
 * Screenshots component pages from a running dev server, for visual checks.
 * Run: node scripts/shot.ts <outDir> <theme> <slug>... (PORT defaults to 5173)
 */
import { chromium } from '@playwright/test';

const [out, theme, ...slugs] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
page.on('pageerror', (error) => console.error('pageerror', error.message));
page.on('console', (message) => {
	if (message.type() === 'error') console.error('console', message.text());
});
for (const slug of slugs) {
	await page.goto(
		`http://localhost:${process.env.PORT ?? 5173}/components/${slug}/?theme=${theme}`,
		{ waitUntil: 'networkidle' }
	);
	await page.waitForTimeout(1500);
	await page.screenshot({ path: `${out}/${slug}-${theme}.png`, fullPage: true });
}
await browser.close();
