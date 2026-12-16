import type { Switch } from 'bits-ui';

export interface EvaSwitchProps extends Omit<
	Switch.RootProps,
	'checked' | 'onCheckedChange' | 'children' | 'child'
> {
	/** Bindable. */
	checked?: boolean;
	onCheckedChange?: (checked: boolean) => void;
	/** Text of the row. Without it only the bare switch renders, so give it an aria-label. */
	label?: string;
	/** Decorative Japanese label under the text. */
	jp?: string;
}
