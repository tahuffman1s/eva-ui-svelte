import type { Snippet } from 'svelte';
import type { Accordion } from 'bits-ui';

export interface EvaAccordionItem {
	value: string;
	title: string;
	/** Decorative Japanese label beside the title. */
	jp?: string;
	/** Plain panel text. Use the `panel` snippet for richer content. */
	content?: string;
	disabled?: boolean;
}

export interface EvaAccordionProps extends Omit<
	Accordion.RootProps,
	'type' | 'value' | 'onValueChange' | 'children' | 'child'
> {
	items: EvaAccordionItem[];
	/** Open item values. Bindable. */
	value?: string[];
	/** Allow several panels open at once. */
	multiple?: boolean;
	onValueChange?: (value: string[]) => void;
	/** Custom panel content for one item. */
	panel?: Snippet<[{ item: EvaAccordionItem }]>;
}
