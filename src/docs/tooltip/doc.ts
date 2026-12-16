import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Tooltip',
	jp: '注釈標',
	group: 'Overlays',
	description: 'A short label for an element, shown on hover and keyboard focus.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaTooltip',
			props: [
				{
					name: 'sideOffset',
					type: 'number',
					default: '8',
					text: 'Distance in px from the trigger.'
				},
				{ name: 'delay', type: 'number', default: '300', text: 'Hover open delay in ms.' },
				{
					name: 'trigger',
					type: 'Snippet<[{ props }]>',
					text: 'Element that gets the tooltip. Spread props onto it.'
				},
				{ name: 'children', type: 'Snippet', text: 'The label.' }
			]
		}
	]
};
