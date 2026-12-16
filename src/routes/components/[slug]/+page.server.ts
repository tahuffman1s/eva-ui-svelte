import { error } from '@sveltejs/kit';
import { loadSource, pages } from '../../../docs/index.js';
import { peerDependencies } from '../../../../package.json';
import { highlight } from '../../../site/highlight.server.js';

export const entries = () => pages.map(({ slug }) => ({ slug }));

/** `vgpu` is pinned, so its version belongs in the command. */
function installable(peer: string) {
	const range = (peerDependencies as Record<string, string>)[peer];
	return range && /^\d/.test(range) ? `${peer}@${range}` : peer;
}

export async function load({ params: { slug } }) {
	const doc = pages.find((page) => page.slug === slug)?.doc;
	if (!doc) error(404, 'No such component');

	const names = doc.api.map(({ component }) => component).filter((name) => /^\w+$/.test(name));
	return {
		slug,
		doc,
		peerInstall: doc.peers?.map(installable).join(' '),
		importLine: highlight(`import { ${names.join(', ')} } from 'eva-ui-svelte/${slug}';`, 'ts'),
		sources: await Promise.all(
			doc.examples.map(async ({ file }) => highlight(await loadSource(slug, file), 'svelte'))
		)
	};
}
