import type { Snippet } from 'svelte';
import type { Collapsible } from 'bits-ui';

export interface EvaCollapsibleProps extends Omit<Collapsible.RootProps, 'children' | 'child'> {
	title: string;
	/** Decorative Japanese label above the title. */
	jp?: string;
	/** Text of the toggle button. Defaults to CONCEAL when open and REVEAL when closed. */
	trigger?: Snippet<[{ open: boolean }]>;
	children?: Snippet;
}
