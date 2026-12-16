import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Slider',
	jp: '調整器',
	group: 'Controls',
	description: 'A draggable control for a number in a range. Arrow keys change it by one step.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaSlider',
			props: [
				{ name: 'value', type: 'number', default: '0', text: 'Current value. Bindable.' },
				{ name: 'min', type: 'number', default: '0', text: 'Minimum value.' },
				{ name: 'max', type: 'number', default: '100', text: 'Maximum value.' },
				{ name: 'step', type: 'number', default: '1', text: 'Step increment.' },
				{ name: 'onValueChange', type: '(value: number) => void', text: 'Called while dragging.' }
			]
		}
	]
};
