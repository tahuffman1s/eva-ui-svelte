import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const lib = (path: string) => fileURLToPath(new URL(`src/lib/${path}`, import.meta.url));

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ fallback: '404.html' }),
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
		})
	],
	resolve: {
		// The docs import the package by name, so example code can be copied as is.
		alias: [
			{ find: /^eva-ui-svelte$/, replacement: lib('index.ts') },
			{ find: /^eva-ui-svelte\/sfx$/, replacement: lib('core/sfx.ts') },
			{ find: /^eva-ui-svelte\/([a-z-]+)$/, replacement: lib('components/$1/index.ts') }
		]
	},
	server: { watch: { ignored: ['**/build/**', '**/dist/**', '**/vendor/**'] } },
	test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'] }
});
