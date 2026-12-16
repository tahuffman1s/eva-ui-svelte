import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Accordion',
	jp: '折畳隔壁',
	group: 'Controls',
	description: 'Stacked sections that expand one at a time, or several together.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaAccordion',
			props: [
				{
					name: 'items',
					type: 'EvaAccordionItem[]',
					text: 'Sections: value, title, jp, content, disabled.'
				},
				{ name: 'value', type: 'string[]', default: '[]', text: 'Open item values. Bindable.' },
				{
					name: 'multiple',
					type: 'boolean',
					default: 'false',
					text: 'Allow several panels open at once.'
				},
				{
					name: 'onValueChange',
					type: '(value: string[]) => void',
					text: 'Called when open items change.'
				},
				{ name: 'panel', type: 'Snippet<[{ item }]>', text: 'Custom panel content for an item.' }
			]
		}
	]
};
