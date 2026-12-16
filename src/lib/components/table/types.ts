import type { HTMLTableAttributes } from 'svelte/elements';

/** Renders the scrolling wrapper and the table. Put `thead` and `tbody` inside. Other attributes go on the table. */
export interface EvaTableProps extends HTMLTableAttributes {
	ref?: HTMLTableElement | null;
}
