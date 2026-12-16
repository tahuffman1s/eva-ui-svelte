import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Collapsible',
	jp: '機密開示',
	group: 'Controls',
	description: 'A panel that shows or hides its details from a button.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaCollapsible',
			props: [
				{ name: 'title', type: 'string', text: 'Heading beside the button.' },
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label above the title.' },
				{ name: 'open', type: 'boolean', default: 'false', text: 'Open state. Bindable.' },
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					text: 'Called when it opens or closes.'
				},
				{
					name: 'trigger',
					type: 'Snippet<[{ open }]>',
					text: 'Button content. Defaults to CONCEAL or REVEAL.'
				}
			]
		}
	]
};
