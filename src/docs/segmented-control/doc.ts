import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Segmented Control',
	jp: '切替盤',
	group: 'Controls',
	description:
		'A row of mutually exclusive modes. The active segment can take a mint or alert fill.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaSegmentedControl',
			props: [
				{
					name: 'items',
					type: 'EvaSegmentedItem[]',
					text: 'Segments: value, label, tone, disabled.'
				},
				{ name: 'value', type: 'string', default: "''", text: 'Active segment. Bindable.' },
				{
					name: 'onValueChange',
					type: '(value: string) => void',
					text: 'Called when the segment changes.'
				},
				{
					name: 'items[].tone',
					type: "'default' | 'mint' | 'alert'",
					default: "'default'",
					text: 'Fill colour of the segment when active.'
				}
			]
		}
	]
};
