import type { Slider } from 'bits-ui';

export interface EvaSliderProps extends Omit<
	Extract<Slider.RootProps, { type: 'single' }>,
	'type' | 'value' | 'onValueChange' | 'children' | 'child'
> {
	/** Bindable. */
	value?: number;
	onValueChange?: (value: number) => void;
}
