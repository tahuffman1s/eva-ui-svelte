import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Line Chart',
	jp: '線図',
	group: 'Charts',
	description:
		'Original draws a monitor trace on a signed amber ruler, with red alarm boxes at the limit. Modern and Mono draw a line chart card.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Limit',
			title: 'Limit and alarm',
			text: 'limit draws a dashed line, and the alarm boxes show while any value reaches it.'
		},
		{
			file: 'Dots',
			title: 'Two series with dots',
			text: 'Two series share one plot, with dots on every point and a legend under it.'
		},
		{
			file: 'Step',
			title: 'Step curve with status',
			text: 'curve="step" holds each value until the next sample, and status adds a line to the header.'
		}
	],
	api: [
		{
			component: 'EvaLineChart',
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
					name: 'curve',
					type: "'natural' | 'linear' | 'step'",
					default: "'natural'",
					text: 'natural is a monotone curve that never overshoots.'
				},
				{
					name: 'limit',
					type: 'number',
					text: 'A dashed value line. While any value reaches it the alarm boxes show, announced politely to screen readers.'
				},
				{
					name: 'alarm',
					type: 'string[]',
					default: "['NEAR LIMIT', 'DANGER']",
					text: 'Alarm box words. Original blinks them once a second.'
				},
				{
					name: 'status',
					type: '{ label, value, tone? }[]',
					text: 'Status lines in the header.'
				},
				{
					name: 'ticks',
					type: 'number',
					default: '6',
					text: 'Labelled y marks. Original adds four minor ruler ticks between each.'
				},
				{
					name: 'max',
					type: 'number',
					text: 'Fixed y maximum. Otherwise a round number over the data.'
				},
				{ name: 'dots', type: 'boolean', default: 'false', text: 'Point markers.' },
				{
					name: 'legend',
					type: 'boolean',
					default: 'false',
					text: 'Series swatches under the plot.'
				},
				{ name: 'height', type: 'number', default: '260', text: 'Plot height in px.' },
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
