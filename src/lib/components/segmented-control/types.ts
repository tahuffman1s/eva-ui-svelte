import type { RadioGroup } from 'bits-ui';

export interface EvaSegmentedItem {
	value: string;
	label: string;
	/** Colour of the active fill. */
	tone?: 'default' | 'mint' | 'alert';
	disabled?: boolean;
}

export interface EvaSegmentedControlProps extends Omit<
	RadioGroup.RootProps,
	'value' | 'onValueChange' | 'children' | 'child'
> {
	items: EvaSegmentedItem[];
	/** Active segment. Bindable. */
	value?: string;
	onValueChange?: (value: string) => void;
}
