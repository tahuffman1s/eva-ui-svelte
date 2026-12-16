import { json } from '@sveltejs/kit';
import { pages } from '../../docs/index.js';
import { inOrder } from '../../site/nav.js';

export const prerender = true;

export const GET = () =>
	json(inOrder(pages.map(({ slug, doc: { title, jp, group } }) => ({ slug, title, jp, group }))));
