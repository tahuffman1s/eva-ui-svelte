import { loadDemo } from '../../../site/demos.js';

export async function load({ data }) {
	return {
		...data,
		demos: await Promise.all(data.doc.examples.map(({ file }) => loadDemo(data.slug, file)))
	};
}
