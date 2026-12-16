import type { Snippet } from 'svelte';
import type { Popover } from 'bits-ui';

export interface EvaPopoverProps extends Omit<
	Popover.ContentProps,
	'title' | 'children' | 'child'
> {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	/** Heading. Optional. */
	title?: string;
	/** Japanese label above the title. Decorative. */
	jp?: string;
	description?: string;
	/** The element that opens the popover. Spread `props` onto it. */
	trigger: Snippet<[{ props: Record<string, unknown> }]>;
	/** Extra content below the description. */
	children?: Snippet;
}
