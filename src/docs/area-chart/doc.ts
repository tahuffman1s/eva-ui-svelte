import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Area Chart',
	jp: '面積図',
	group: 'Charts',
	description:
		'Area charts with curves, stacking, axes, a legend, a tooltip and a range toggle. Each theme recolours the series.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Stacked',
			title: 'Stacked',
			text: 'stacked piles the series on top of each other, with axes and a legend.'
		},
		{
			file: 'Expanded',
			title: 'Expanded',
			text: "expanded scales every x to 100%, so the chart shows each series' share of the total."
		},
		{
			file: 'Step',
			title: 'Single series, step curve',
			text: 'One series with curve="step" draws hard steps between samples instead of a smooth line.'
		}
	],
	api: [
		{
			component: 'EvaAreaChart',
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
					text: 'natural is a monotone curve that never overshoots the data.'
				},
				{
					name: 'stacked',
					type: 'boolean',
					default: 'false',
					text: 'Areas sit on top of each other.'
				},
				{
					name: 'expanded',
					type: 'boolean',
					default: 'false',
					text: 'Stacked and scaled to 100% at every x.'
				},
				{
					name: 'axes',
					type: 'boolean',
					default: 'false',
					text: 'Y axis ticks. X labels always show.'
				},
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
				{ name: 'height', type: 'number', default: '220', text: 'Plot height in px.' },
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
