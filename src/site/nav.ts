import { resolve } from '$app/paths';
import type { ComponentDoc } from '../docs/types.js';

export type Group = ComponentDoc['group'];

/** A component as the navigation needs it. Served by /nav.json. */
export interface NavItem {
	slug: string;
	title: string;
	jp: string;
	group: Group;
}

export interface Link {
	href: string;
	title: string;
	jp: string;
}

export const GROUPS: { id: Group; jp: string }[] = [
	{ id: 'Controls', jp: '操作' },
	{ id: 'Overlays', jp: '窓' },
	{ id: 'Display', jp: '表示' },
	{ id: 'Gauges', jp: '計量' },
	{ id: 'Charts', jp: '図表' },
	{ id: 'Alarms', jp: '警報' },
	{ id: 'Instruments', jp: '計測' },
	{ id: 'Maps', jp: '地図' },
	{ id: 'Blocks', jp: '区画' },
	{ id: 'Effects', jp: '効果' }
];

/** A function because links are relative to the page being rendered. */
export const guides = (): (Link & { route: string })[] => [
	{
		href: resolve('docs/installation/'),
		route: '/docs/installation',
		title: 'Installation',
		jp: '導入'
	},
	{ href: resolve('docs/theming/'), route: '/docs/theming', title: 'Theming', jp: '配色' },
	{
		href: resolve('docs/motion-and-sound/'),
		route: '/docs/motion-and-sound',
		title: 'Motion and Sound',
		jp: '動作と音'
	}
];

export const componentHref = (slug: string) => resolve(`components/${slug}/`);

/** Components in group order. Their position here is their number everywhere. */
export function inOrder<T extends { group: Group; title: string }>(items: T[]): T[] {
	const rank = (group: Group) => GROUPS.findIndex(({ id }) => id === group);
	return items.toSorted(
		(a, b) => rank(a.group) - rank(b.group) || a.title.localeCompare(b.title, 'en')
	);
}

/** Non-empty groups, each item with its number. Expects items from inOrder. */
export function grouped<T extends { group: Group }>(items: T[]) {
	const numbered = items.map((item, i) => ({ ...item, no: String(i + 1).padStart(2, '0') }));
	return GROUPS.map((group) => ({
		...group,
		items: numbered.filter((item) => item.group === group.id)
	})).filter(({ items }) => items.length);
}

/** Every page in reading order, for the previous and next links. */
export const trail = (items: NavItem[]): Link[] => [
	...guides(),
	...items.map(({ slug, title, jp }) => ({ href: componentHref(slug), title, jp }))
];
