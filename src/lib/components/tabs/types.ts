import type { Snippet } from 'svelte';
import type { Tabs } from 'bits-ui';

export interface EvaTabItem {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface EvaTabsProps extends Omit<
	Tabs.RootProps,
	'value' | 'onValueChange' | 'children' | 'child'
> {
	items: EvaTabItem[];
	/** Active tab. Bindable. */
	value?: string;
	onValueChange?: (value: string) => void;
	/** Accessible name of the tab list. */
	label?: string;
	/** Content of the active panel. */
	panel: Snippet<[{ item: EvaTabItem }]>;
}
