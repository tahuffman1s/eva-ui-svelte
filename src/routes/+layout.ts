import { resolve } from '$app/paths';
import type { NavItem } from '../site/nav.js';

export const prerender = true;
export const trailingSlash = 'always';

// A fetch, not a server load: 404.html has no data file of its own to read from.
export async function load({ fetch }) {
	const nav: NavItem[] = await (await fetch(resolve('/nav.json'))).json();
	return { nav };
}
