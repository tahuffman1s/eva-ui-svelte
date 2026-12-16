import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Emergency Hex',
	jp: '警告板',
	group: 'Alarms',
	description:
		'One emergency tile: a flat-top hexagon with a triangle up, the word level across the middle, and a triangle down. The Emergency wall is built from it.',
	examples: [
		{ file: 'Preview', title: 'Default' },
		{
			file: 'Custom',
			title: 'Custom word, size and tone',
			text: 'word sets the text, size sets the width, and tone picks amber or grey.'
		},
		{
			file: 'Lit',
			title: 'Lit, without grain',
			text: 'lit fills the tile in Modern and Mono, and grain false removes the film texture.'
		}
	],
	api: [
		{
			component: 'EvaEmergencyHex',
			props: [
				{
					name: 'word',
					type: 'string',
					default: "'EMERGENCY'",
					text: "Runs level across the middle; also the tile's accessible name."
				},
				{
					name: 'size',
					type: 'number',
					default: '200',
					text: 'Width in px; the height is sqrt(3)/2 of it.'
				},
				{
					name: 'tone',
					type: "'red' | 'amber' | 'grey'",
					default: "'red'",
					text: 'Plate colour in Original. Modern and Mono draw every tone from their own palette.'
				},
				{
					name: 'lit',
					type: 'boolean',
					default: 'false',
					text: 'Modern and Mono fill the tile instead of drawing it in outline.'
				},
				{
					name: 'ignite',
					type: 'boolean',
					default: 'false',
					text: 'Strikes once on mount: the plate pops near-white and settles in about 220 ms.'
				},
				{
					name: 'grain',
					type: 'boolean | number',
					default: 'true',
					text: 'Film grain over the plate and ink. true is 0.26; pass 0 to 1 for the amount, or false for none.'
				},
				{
					name: 'decorative',
					type: 'boolean',
					default: 'false',
					text: 'Hides the tile from assistive technology. Use for walls and patterns.'
				}
			]
		}
	]
};
