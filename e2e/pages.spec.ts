import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';

const slugs = readdirSync('src/docs', { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name);

for (const slug of slugs) {
	for (const theme of ['original', 'modern', 'mono']) {
		test(`${slug} (${theme}) renders without errors and passes axe`, async ({ page }) => {
			const errors: string[] = [];
			page.on('pageerror', (error) => errors.push(error.message));
			page.on('console', (message) => {
				if (message.type() === 'error') errors.push(message.text());
			});

			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.goto(`/components/${slug}/?theme=${theme}`);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			await expect(page.locator('.eu-shell').first()).toHaveAttribute(
				'data-theme',
				theme === 'original' ? 'amber' : theme
			);

			// The palette is upstream's: vermilion on black falls below 4.5:1 by design.
			const { violations } = await new AxeBuilder({ page })
				.disableRules('color-contrast')
				.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
			expect(errors).toEqual([]);
		});
	}
}
