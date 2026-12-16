import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Meter',
	jp: '計器',
	group: 'Gauges',
	description:
		'A reading in a known range, like load, disk or battery. low, high and optimum colour it the way an HTML meter does. Ticks and segments are optional.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Bare',
			title: 'Bare',
			text: 'A value and an accessible name, with the default thresholds.'
		},
		{
			file: 'Segmented',
			title: 'Segmented, high is good',
			text: 'segments draws cells. An optimum above high makes a low reading read as bad.'
		},
		{
			file: 'Units',
			title: 'Units and ticks',
			text: 'formatValue prints units, ticks adds interval marks, and tone fixes the colour.'
		},
		{
			file: 'Dressed',
			title: 'Fully dressed',
			text: 'Low, high and optimum set the regions, with a label, ticks, a large size and the box.'
		}
	],
	api: [
		{
			component: 'EvaMeter',
			props: [
				{ name: 'value', type: 'number', text: 'The reading. The fill is clamped to min..max.' },
				{ name: 'min', type: 'number', default: '0', text: 'Start of the scale.' },
				{ name: 'max', type: 'number', default: '100', text: 'End of the scale.' },
				{ name: 'low', type: 'number', text: 'Upper bound of the low region.' },
				{ name: 'high', type: 'number', text: 'Lower bound of the high region.' },
				{
					name: 'optimum',
					type: 'number',
					default: '(min + max) / 2',
					text: 'Preferred value. Its region reads mint, the next amber, the far one red.'
				},
				{ name: 'label', type: 'string | Snippet', text: 'Text above the bar, left.' },
				{
					name: 'showValue',
					type: 'boolean',
					default: 'false',
					text: 'Shows the value above the bar, right.'
				},
				{
					name: 'formatValue',
					type: '(value, { min, max, percent }) => string',
					text: 'Replaces the percentage readout. Also what screen readers hear.'
				},
				{
					name: 'ticks',
					type: 'boolean | number',
					default: 'false',
					text: 'Tick marks under the gauge: true for 10 intervals, or the interval count.'
				},
				{
					name: 'segments',
					type: 'number',
					text: 'Draws this many cells instead of a continuous bar.'
				},
				{
					name: 'tone',
					type: "'mint' | 'amber' | 'red' | 'grey'",
					text: 'Fixed colour, overriding low, high and optimum.'
				},
				{
					name: 'marks',
					type: 'boolean',
					default: 'low or high given',
					text: 'Marks low and high on the track.'
				},
				{ name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", text: 'Track thickness.' },
				{ name: 'box', type: 'boolean', default: 'false', text: 'Draws a frame around it.' },
				{ name: 'aria-label', type: 'string', text: 'Accessible name when there is no text label.' }
			]
		}
	]
};
