import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Bar Chart',
	jp: '棒図',
	group: 'Charts',
	description:
		'Original draws a leaning green energy plate with amber capsule columns and tick rulers. Modern and Mono draw a bar chart card.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Highlight',
			title: 'Highlighted columns',
			text: 'highlight takes column indices to draw in amber, here with a status line in the header.'
		},
		{
			file: 'Thresholds',
			title: 'Warn and alert thresholds',
			text: 'Columns at or past warn turn amber and past alert turn red, shown with axes and a legend.'
		},
		{
			file: 'Ranges',
			title: 'Range toggle and tags',
			text: 'ranges adds a header toggle that keeps the last N columns, and tags prints labels under the plot.'
		},
		{
			file: 'Spike',
			title: 'Spike',
			text: 'spike slams the columns up, then jitters them like live data. Start with false so the scale has room.'
		}
	],
	api: [
		{
			component: 'EvaBarChart',
			props: [
				{
					name: 'data',
					type: 'Record<string, number | string>[]',
					text: 'One row per x, left to right.'
				},
				{ name: 'xKey', type: 'string', text: 'The field holding the x label.' },
				{
					name: 'series',
					type: 'AreaSeries[]',
					text: '{ key, label, tone? }. Tones: amber, red, blue, mint, grey; each theme maps them to its own palette.'
				},
				{
					name: 'highlight',
					type: 'number[]',
					text: 'Column indices drawn as amber capsule stacks (Original) or amber bars (Modern, Mono).'
				},
				{ name: 'warn', type: 'number', text: 'Column totals at or past this turn amber.' },
				{ name: 'alert', type: 'number', text: 'Column totals at or past this turn red.' },
				{
					name: 'spike',
					type: 'boolean',
					text: 'true slams the columns up left to right in about 300 ms, then jitters them like live data while alert columns flash. Pass false first so the scale has room. Reduced motion jumps to the landed state.'
				},
				{
					name: 'spikeScale',
					type: 'number',
					default: '2.8',
					text: 'Headroom for the spike: the tallest resting column sits at 1/spikeScale of the plot.'
				},
				{
					name: 'status',
					type: '{ label, value, tone? }[]',
					text: 'Status lines in the header. Tones: amber, red, mint.'
				},
				{ name: 'tags', type: 'string[]', text: 'Outlined tags under the plot.' },
				{ name: 'axes', type: 'boolean', default: 'false', text: 'Y ticks.' },
				{
					name: 'legend',
					type: 'boolean',
					default: 'false',
					text: 'Series swatches under the plot.'
				},
				{
					name: 'ranges',
					type: '{ label, points }[]',
					text: 'A range toggle in the header. Each keeps the last points rows.'
				},
				{ name: 'height', type: 'number', default: '240', text: 'Plot height in px.' },
				{ name: 'title', type: 'string', text: 'Card heading.' },
				{ name: 'titleJp', type: 'string', text: 'Japanese heading beside the title.' },
				{ name: 'description', type: 'string', text: 'Line under the heading.' },
				{ name: 'footer', type: 'string | Snippet', text: 'Line under the chart.' },
				{ name: 'footerNote', type: 'string | Snippet', text: 'Quieter line beside the footer.' },
				{
					name: 'formatX',
					type: '(v) => string',
					text: 'Formats x labels and the tooltip heading.'
				},
				{ name: 'formatY', type: '(v) => string', text: 'Formats y ticks and tooltip values.' }
			]
		}
	]
};
