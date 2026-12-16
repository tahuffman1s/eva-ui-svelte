import { error } from '@sveltejs/kit';
import { loadExamples, pages } from '../../../docs/index.js';

export const entries = () => pages.map(({ slug }) => ({ slug }));

export async function load({ params }) {
	const page = pages.find((p) => p.slug === params.slug);
	if (!page) error(404, 'No such component');
	return { ...page, examples: await loadExamples(page.slug, page.doc) };
}
