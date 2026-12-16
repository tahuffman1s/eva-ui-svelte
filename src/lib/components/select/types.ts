import type { Select } from 'bits-ui';

export interface EvaSelectItem {
	value: string;
	label: string;
	/** Japanese label at the right of the row. Decorative. */
	jp?: string;
	disabled?: boolean;
}

export interface EvaSelectProps extends Omit<
	Select.ContentProps,
	'children' | 'child' | 'onValueChange'
> {
	items: EvaSelectItem[];
	value?: string;
	onValueChange?: (value: string) => void;
	open?: boolean;
	placeholder?: string;
	disabled?: boolean;
	name?: string;
	/** Accessible name for the trigger. */
	'aria-label'?: string;
	/** Class for the trigger. `class` goes on the list box. */
	triggerClass?: string;
}
