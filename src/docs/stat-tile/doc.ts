import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Stat Tile',
	jp: '数値',
	group: 'Display',
	description:
		'One labelled readout: a key, a large value with its unit and a caption under it. The tone colours the value. Every piece is optional.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Bare',
			title: 'Bare',
			text: 'A value and unit alone, or a key and a value.'
		}
	],
	api: [
		{
			component: 'EvaStatTile',
			props: [
				{ name: 'label', type: 'string | Snippet', text: 'Key line. Omit to drop it.' },
				{
					name: 'labelJp',
					type: 'string | Snippet',
					text: 'Secondary key text after the label, smaller and muted.'
				},
				{
					name: 'value',
					type: 'string | Snippet',
					text: 'The value, already formatted. Set in the display face with tabular figures.'
				},
				{ name: 'unit', type: 'string | Snippet', text: 'Unit after the value.' },
				{
					name: 'caption',
					type: 'string | Snippet',
					text: 'Small line under the value. An empty string keeps its height with no text, so a row of tiles stays aligned.'
				},
				{
					name: 'tone',
					type: "'default' | 'ok' | 'warn' | 'alert'",
					default: "'default'",
					text: 'Colours the value.'
				}
			]
		}
	]
};
