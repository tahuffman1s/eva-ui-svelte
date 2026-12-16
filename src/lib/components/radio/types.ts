import type { RadioGroup } from 'bits-ui';

export interface EvaRadioItem {
	value: string;
	label: string;
	/** Decorative Japanese label at the row end. */
	jp?: string;
	disabled?: boolean;
}

export interface EvaRadioGroupProps extends Omit<
	RadioGroup.RootProps,
	'value' | 'onValueChange' | 'children' | 'child'
> {
	items: EvaRadioItem[];
	/** Selected value. Bindable. */
	value?: string;
	onValueChange?: (value: string) => void;
}
