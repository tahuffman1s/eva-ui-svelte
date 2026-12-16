import type { Checkbox } from 'bits-ui';

export interface EvaCheckboxItem {
	value: string;
	label: string;
	/** Decorative Japanese label at the row end. */
	jp?: string;
	disabled?: boolean;
}

export interface EvaCheckboxGroupProps extends Omit<
	Checkbox.GroupProps,
	'value' | 'onValueChange' | 'children' | 'child'
> {
	items: EvaCheckboxItem[];
	/** Checked values. Bindable. */
	value?: string[];
	onValueChange?: (value: string[]) => void;
}

export interface EvaCheckboxProps extends Omit<
	Checkbox.RootProps,
	'checked' | 'onCheckedChange' | 'children' | 'child'
> {
	label: string;
	jp?: string;
	/** Bindable. */
	checked?: boolean;
	onCheckedChange?: (checked: boolean) => void;
}
