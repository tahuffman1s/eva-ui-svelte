import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Radio',
	jp: '選択器',
	group: 'Controls',
	description: 'A set of rows where exactly one can be chosen. Arrow keys move the choice.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaRadioGroup',
			props: [
				{ name: 'items', type: 'EvaRadioItem[]', text: 'Rows: value, label, jp, disabled.' },
				{ name: 'value', type: 'string', default: "''", text: 'Selected value. Bindable.' },
				{
					name: 'onValueChange',
					type: '(value: string) => void',
					text: 'Called when the choice changes.'
				},
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Disables every row.' }
			]
		}
	]
};
