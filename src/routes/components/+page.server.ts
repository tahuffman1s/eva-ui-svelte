import { pages } from '../../docs/index.js';
import { inOrder } from '../../site/nav.js';

export const load = () => ({
	items: inOrder(
		pages.map(({ slug, doc: { title, jp, group, description, peers } }) => ({
			slug,
			title,
			jp,
			group,
			description,
			peers
		}))
	)
});
