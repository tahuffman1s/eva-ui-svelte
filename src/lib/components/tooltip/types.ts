import type { Snippet } from 'svelte';
import type { Tooltip } from 'bits-ui';

export interface EvaTooltipProps extends Omit<Tooltip.ContentProps, 'children' | 'child'> {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	/** Hover open delay in ms. */
	delay?: number;
	/** The element that gets the tooltip. Spread `props` onto it. */
	trigger: Snippet<[{ props: Record<string, unknown> }]>;
	/** The label. */
	children: Snippet;
}
