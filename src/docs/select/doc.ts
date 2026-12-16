import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Select',
	jp: '割当選択',
	group: 'Controls',
	description: 'Picks one option from a list. Works with the keyboard, including type-ahead.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaSelect',
			props: [
				{
					name: 'items',
					type: '{ value: string; label: string; jp?: string; disabled?: boolean }[]',
					text: 'The options.'
				},
				{ name: 'value', type: 'string', default: "''", text: 'Selected value. Bindable.' },
				{
					name: 'onValueChange',
					type: '(value: string) => void',
					text: 'Called when the selection changes.'
				},
				{
					name: 'placeholder',
					type: 'string',
					default: "'SELECT'",
					text: 'Shown when nothing is selected.'
				},
				{ name: 'aria-label', type: 'string', text: 'Accessible name of the trigger.' },
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Blocks interaction.' },
				{ name: 'name', type: 'string', text: 'Form field name.' }
			]
		}
	]
};
