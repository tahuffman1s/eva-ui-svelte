import type { Component } from 'svelte';
import type { ComponentDoc } from './types.js';

const docs = import.meta.glob<ComponentDoc>('./*/doc.ts', { import: 'doc', eager: true });
const demos = import.meta.glob<Component>('./*/*.svelte', { import: 'default' });
const sources = import.meta.glob<string>('./*/*.svelte', { import: 'default', query: '?raw' });

export const pages = Object.entries(docs)
	.map(([path, doc]) => ({ slug: path.split('/')[1], doc }))
	.sort((a, b) => a.doc.title.localeCompare(b.doc.title));

export async function loadExamples(slug: string, doc: ComponentDoc) {
	return Promise.all(
		doc.examples.map(async (example) => {
			const key = `./${slug}/${example.file}.svelte`;
			const [Demo, source] = await Promise.all([demos[key](), sources[key]()]);
			return { ...example, Demo, source: source.trim() };
		})
	);
}
