import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Button',
	jp: '操作釦',
	group: 'Controls',
	description: 'Triggers an action, or links somewhere when given an href.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{ file: 'Variants', title: 'Variants', text: 'Five treatments, from primary to monolith.' }
	],
	api: [
		{
			component: 'EvaButton',
			props: [
				{
					name: 'variant',
					type: "'primary' | 'secondary' | 'nominal' | 'emergency' | 'monolith'",
					default: "'secondary'",
					text: 'Visual treatment.'
				},
				{ name: 'href', type: 'string', text: 'Renders an anchor instead of a button.' },
				{ name: 'disabled', type: 'boolean', default: 'false', text: 'Blocks interaction.' }
			]
		}
	]
};
