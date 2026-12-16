import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Tabs',
	jp: '画面切替',
	group: 'Controls',
	description: 'Switches between views. Arrow keys move between tabs.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaTabs',
			props: [
				{ name: 'items', type: 'EvaTabItem[]', text: 'Tabs: value, label, disabled.' },
				{ name: 'value', type: 'string', text: 'Active tab. Bindable. Defaults to the first.' },
				{
					name: 'onValueChange',
					type: '(value: string) => void',
					text: 'Called when the tab changes.'
				},
				{ name: 'label', type: 'string', text: 'Accessible name of the tab list.' },
				{ name: 'panel', type: 'Snippet<[{ item }]>', text: 'Content of the active panel.' }
			]
		}
	]
};
