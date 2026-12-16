import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Toggle Group',
	jp: '回路群',
	group: 'Controls',
	description: 'A set of buttons that switch on and off. By default one is pressed at a time.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaToggleGroup',
			props: [
				{ name: 'items', type: 'EvaToggleItem[]', text: 'Toggles: value, label, disabled.' },
				{ name: 'value', type: 'string[]', default: '[]', text: 'Pressed values. Bindable.' },
				{
					name: 'multiple',
					type: 'boolean',
					default: 'false',
					text: 'Allow several toggles pressed at once.'
				},
				{
					name: 'onValueChange',
					type: '(value: string[]) => void',
					text: 'Called when the pressed set changes.'
				}
			]
		}
	]
};
