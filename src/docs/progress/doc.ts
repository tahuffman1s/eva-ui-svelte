import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Progress',
	jp: '進捗棒',
	group: 'Gauges',
	description:
		'How far a task has come: an upload, a migration, a build. Determinate or indeterminate.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaProgress',
			props: [
				{
					name: 'value',
					type: 'number | null',
					default: 'null',
					text: 'Progress between min and max. null is indeterminate.'
				},
				{ name: 'min', type: 'number', default: '0', text: 'Start of the range.' },
				{ name: 'max', type: 'number', default: '100', text: 'End of the range.' },
				{ name: 'label', type: 'string | Snippet', text: 'Text above the bar.' },
				{
					name: 'showValue',
					type: 'boolean',
					default: 'false',
					text: 'Shows the value above the bar.'
				},
				{
					name: 'formatValue',
					type: '(value, { min, max, percent }) => string',
					text: 'Replaces the percentage readout.'
				},
				{
					name: 'tone',
					type: "'mint' | 'amber' | 'red' | 'grey'",
					default: "'mint'",
					text: 'Colour.'
				},
				{ name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", text: 'Track thickness.' },
				{
					name: 'indeterminate',
					type: 'boolean',
					default: 'false',
					text: 'Sweeps, for work of unknown length.'
				},
				{ name: 'box', type: 'boolean', default: 'false', text: 'Draws a frame around the bar.' }
			]
		}
	]
};
