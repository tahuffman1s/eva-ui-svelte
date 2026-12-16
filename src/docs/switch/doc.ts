import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Switch',
	jp: '開閉器',
	group: 'Controls',
	description: 'An on/off control for one setting.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaSwitch',
			props: [
				{ name: 'checked', type: 'boolean', default: 'false', text: 'On/off state. Bindable.' },
				{
					name: 'onCheckedChange',
					type: '(checked: boolean) => void',
					text: 'Called when toggled.'
				},
				{ name: 'label', type: 'string', text: 'Row text. Without it only the switch renders.' },
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label under the text.' },
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Blocks interaction.' }
			]
		}
	]
};
