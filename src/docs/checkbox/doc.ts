import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Checkbox',
	jp: '検査項目',
	group: 'Controls',
	description: 'A checklist where several rows can be ticked at once.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaCheckboxGroup',
			props: [
				{ name: 'items', type: 'EvaCheckboxItem[]', text: 'Rows: value, label, jp, disabled.' },
				{ name: 'value', type: 'string[]', default: '[]', text: 'Checked values. Bindable.' },
				{
					name: 'onValueChange',
					type: '(value: string[]) => void',
					text: 'Called when the selection changes.'
				},
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Disables every row.' }
			]
		},
		{
			component: 'EvaCheckbox',
			props: [
				{ name: 'label', type: 'string', text: 'Row text.' },
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label.' },
				{ name: 'checked', type: 'boolean', default: 'false', text: 'Checked state. Bindable.' },
				{
					name: 'onCheckedChange',
					type: '(checked: boolean) => void',
					text: 'Called when toggled.'
				},
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Blocks interaction.' }
			]
		}
	]
};
