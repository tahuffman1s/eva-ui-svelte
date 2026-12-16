import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: true,
	retries: process.env.CI ? 2 : 0,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? 'github' : 'line',
	use: { baseURL: 'http://localhost:4173', ...devices['Desktop Chrome'] },
	webServer: {
		command: 'pnpm build && pnpm preview',
		port: 4173,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
