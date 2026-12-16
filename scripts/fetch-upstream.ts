/**
 * Downloads the upstream React sources into vendor/eva (gitignored) and copies
 * the framework-neutral files into src/lib. Run: pnpm upstream
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

const BASE = 'https://www.ff.bio';
const OUT = 'vendor/eva';

const MARKUP = [
	'accordion',
	'alert',
	'alert-dialog',
	'badge',
	'button',
	'card',
	'checkbox',
	'collapsible',
	'dialog',
	'input',
	'popover',
	'radio',
	'segmented-control',
	'select',
	'slider',
	'switch',
	'table',
	'tabs',
	'toast',
	'toggle-group',
	'tooltip'
];
const SOURCE = [
	'ui',
	'post',
	'alert-flash',
	'area-chart',
	'bar-chart',
	'line-chart',
	'chart-styles',
	'hex-field',
	'connectors',
	'countdown',
	'emergency-hex',
	'emergency',
	'flow',
	'waveform',
	'progress',
	'meter',
	'level-bars',
	'stat-tile',
	'status-plate',
	'phase-plot',
	'scope',
	'offset-strips',
	'sync-block',
	'sync-model',
	'sync-styles',
	'system-map',
	'topo-map'
];
const DOCS = ['introduction', 'installation', 'theming', 'motion-and-sound'];

async function get(url: string): Promise<string> {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${res.status} ${url}`);
	return res.text();
}

async function save(path: string, text: string) {
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, text);
}

/** Drops a rule that hides elements of the upstream website, which would leak into host apps. */
function clean(text: string): string {
	return text.replace(/body:has\(\.eva-root\) > div\[aria-hidden="true"\] \{[^}]*\}\n*/, '');
}

/** Where a framework-neutral file lives in this library, or null to port it by hand. */
function neutralTarget(file: string): string | null {
	const name = basename(file);
	if (name.endsWith('.css')) return join('src/lib/styles', name);
	if (name === 'sfx.ts' || name === 'post-sync.ts') return join('src/lib/core', name);
	return null;
}

/** The page body without scripts, navigation or inline SVG noise. */
function article(html: string): string {
	const main = /<main[\s\S]*?<\/main>/.exec(html)?.[0] ?? html;
	return main
		.replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
		.replace(/<!--.*?-->/g, '')
		.replace(/></g, '>\n<');
}

for (const slug of SOURCE) {
	const item = JSON.parse(await get(`${BASE}/r/eva-${slug}.json`));
	for (const file of item.files) {
		const rel = file.path.replace(/^components\/evangelion\//, '');
		await save(join(OUT, 'src', rel), file.content);
		const target = neutralTarget(rel);
		if (target) await save(target, clean(file.content));
	}
}
for (const slug of [
	...MARKUP,
	...SOURCE.filter(
		(s) => !['ui', 'post', 'chart-styles', 'sync-model', 'sync-styles', 'sync-block'].includes(s)
	)
]) {
	await save(
		join(OUT, 'docs', `${slug}.html`),
		article(await get(`${BASE}/ui/evangelion/components/${slug}`))
	);
}
await save(
	join(OUT, 'docs', 'sync-block.html'),
	article(await get(`${BASE}/ui/evangelion/blocks/sync-block`))
);
for (const slug of DOCS) {
	await save(
		join(OUT, 'docs', `_${slug}.html`),
		article(await get(`${BASE}/ui/evangelion/docs/${slug}`))
	);
}
console.log('Upstream sources saved to', OUT);
