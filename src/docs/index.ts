import type { ComponentDoc } from './types.js';

const docs = import.meta.glob<ComponentDoc>('./*/doc.ts', { import: 'doc', eager: true });
const sources = import.meta.glob<string>('./*/*.svelte', { import: 'default', query: '?raw' });

/**
 * Every component page. Import this from server files only: it holds all the API tables.
 * In the browser, use src/site/demos.ts for examples and the layout's `nav` for links.
 */
export const pages = Object.entries(docs)
	.map(([path, doc]) => ({ slug: path.split('/')[1], doc }))
	.sort((a, b) => a.doc.title.localeCompare(b.doc.title));

export const loadSource = async (slug: string, file: string) =>
	(await sources[`./${slug}/${file}.svelte`]()).trim();
