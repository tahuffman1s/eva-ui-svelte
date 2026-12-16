import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Alert Dialog',
	jp: '緊急確認',
	group: 'Overlays',
	description:
		'A confirmation modal for destructive actions. Unlike a dialog, clicking outside does not close it.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaAlertDialog',
			props: [
				{ name: 'open', type: 'boolean', default: 'false', text: 'Open state. Bindable.' },
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					text: 'Called when it opens or closes.'
				},
				{ name: 'title', type: 'string', text: 'Heading and accessible name.' },
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label above the title.' },
				{ name: 'description', type: 'string', text: 'Text under the title, read with it.' },
				{
					name: 'variant',
					type: "'default' | 'emergency'",
					default: "'default'",
					text: 'Emergency adds a hazard stripe and red frame.'
				},
				{
					name: 'trigger',
					type: 'Snippet<[{ props }]>',
					text: 'Element that opens the dialog. Spread props onto it.'
				},
				{ name: 'actions', type: 'Snippet<[{ close }]>', text: 'Buttons along the bottom.' }
			]
		}
	]
};
