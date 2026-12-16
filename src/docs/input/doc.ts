import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Input & Textarea',
	jp: '入力欄',
	group: 'Controls',
	description: 'Text fields for short and long entries. The input can show a clear button.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaInput',
			props: [
				{ name: 'value', type: 'string', default: "''", text: 'Field value. Bindable.' },
				{ name: 'onValueChange', type: '(value: string) => void', text: 'Called on text input.' },
				{
					name: 'clearable',
					type: 'boolean',
					default: 'false',
					text: 'Shows a button that empties the field.'
				},
				{ name: 'clearLabel', type: 'string', default: "'CLR'", text: 'Text of the clear button.' },
				{ name: 'placeholder', type: 'string', text: 'Placeholder text.' },
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Disables the field.' }
			]
		},
		{
			component: 'EvaTextarea',
			props: [
				{ name: 'value', type: 'string', default: "''", text: 'Field value. Bindable.' },
				{ name: 'onValueChange', type: '(value: string) => void', text: 'Called on text input.' },
				{ name: 'rows', type: 'number', text: 'Visible lines.' },
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Disables the field.' }
			]
		}
	]
};
