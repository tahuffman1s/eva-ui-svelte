import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Popover',
	jp: '詳細照会',
	group: 'Overlays',
	description: 'A floating panel anchored to its trigger. Escape or a click outside closes it.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaPopover',
			props: [
				{ name: 'open', type: 'boolean', default: 'false', text: 'Open state. Bindable.' },
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					text: 'Called when it opens or closes.'
				},
				{ name: 'title', type: 'string', text: 'Heading.' },
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label above the title.' },
				{ name: 'description', type: 'string', text: 'Text under the title.' },
				{
					name: 'sideOffset',
					type: 'number',
					default: '8',
					text: 'Distance in px from the trigger.'
				},
				{
					name: 'trigger',
					type: 'Snippet<[{ props }]>',
					text: 'Element that opens the popover. Spread props onto it.'
				}
			]
		}
	]
};
