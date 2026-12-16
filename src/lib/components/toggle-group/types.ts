import type { ToggleGroup } from 'bits-ui';

export interface EvaToggleItem {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface EvaToggleGroupProps extends Omit<
	ToggleGroup.RootProps,
	'type' | 'value' | 'onValueChange' | 'children' | 'child'
> {
	items: EvaToggleItem[];
	/** Pressed values. Bindable. */
	value?: string[];
	/** Allow several toggles pressed at once. */
	multiple?: boolean;
	onValueChange?: (value: string[]) => void;
}
