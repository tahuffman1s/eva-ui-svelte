import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Level Bars',
	jp: '水位柱',
	group: 'Gauges',
	description:
		'Several levels side by side as segmented columns, with an optional threshold line. Columns below the threshold turn red.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{ file: 'Bare', title: 'Bare', text: 'Four columns with only values and an accessible name.' },
		{
			file: 'Tones',
			title: 'Threshold without the line, custom tones',
			text: 'threshold turns low columns red without a line, and tone overrides a single column.'
		},
		{
			file: 'Dressed',
			title: 'Fully dressed',
			text: 'A heading, a threshold line with its label, and the frame box around five disks.'
		}
	],
	api: [
		{
			component: 'EvaLevelBars',
			props: [
				{
					name: 'columns',
					type: '{ key: string; label?: string | Snippet; value: number; max?: number; tone?: EvaGaugeTone }[]',
					text: "One per column. A string label is also the column's accessible name, else the key."
				},
				{ name: 'segments', type: 'number', default: '8', text: 'Cells per column.' },
				{
					name: 'max',
					type: 'number',
					default: '100',
					text: 'Scale for columns without their own max.'
				},
				{
					name: 'threshold',
					type: 'number',
					text: 'Level in max units. Columns below it turn red and a line marks it.'
				},
				{
					name: 'thresholdLine',
					type: 'boolean',
					default: 'true',
					text: 'Draws the threshold line. false keeps the red columns only.'
				},
				{
					name: 'thresholdLabel',
					type: 'string | Snippet',
					text: 'Text at the right of the heading row.'
				},
				{ name: 'label', type: 'string | Snippet', text: 'Heading at the top left.' },
				{
					name: 'labels',
					type: 'boolean',
					default: 'true',
					text: 'Shows the column labels row, if any column has a label.'
				},
				{ name: 'box', type: 'boolean', default: 'false', text: 'Draws a frame around it.' },
				{ name: 'aria-label', type: 'string', text: 'Group name when there is no text label.' }
			]
		}
	]
};
