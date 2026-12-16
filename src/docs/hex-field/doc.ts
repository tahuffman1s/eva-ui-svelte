import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Hex Field',
	jp: '六角場',
	group: 'Instruments',
	description:
		'A live hexagonal field for anything that holds, breaks or spreads: a quota, a breached zone, an incident across a fleet.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{ file: 'Bare', title: 'Bare', text: 'Only the hex pattern, with no labels, bands or frame.' },
		{
			file: 'TitleOnly',
			title: 'Title only, plain bands',
			text: 'A title and an intensity between the default caution bands.'
		},
		{
			file: 'Breach',
			title: 'Breach, fully labelled',
			text: 'Breach mode at high intensity, with every label.'
		},
		{
			file: 'Spread',
			title: 'Spread, exponential',
			text: 'The front starts slowly, covers the field in 6 seconds, then starts again.'
		},
		{
			file: 'Progress',
			title: 'Spread from real progress',
			text: 'spreadProgress ties the front to your own data, here the share of hosts affected.'
		}
	],
	api: [
		{
			component: 'EvaHexField',
			props: [
				{
					name: 'mode',
					type: "'operation' | 'breach' | 'spread'",
					default: "'operation'",
					text: 'A calm cluster, a fixed breached body, or a front that grows until it covers the field.'
				},
				{
					name: 'intensity',
					type: 'number',
					default: '74',
					text: 'Field strength, 0 to 100, in operation and breach.'
				},
				{
					name: 'label',
					type: 'boolean',
					default: 'true',
					text: 'Shows the plate, tags and alarm.'
				},
				{ name: 'eyebrow', type: 'string | Snippet | null', text: 'Small line above the title.' },
				{
					name: 'title',
					type: 'string | Snippet | null',
					default: "'FIELD ACTIVE'",
					text: 'Main line of the plate. null drops it.'
				},
				{
					name: 'subtitle',
					type: 'string | Snippet | null',
					text: 'Line under the title, below a rule.'
				},
				{
					name: 'nameplate',
					type: 'string | Snippet | null',
					text: 'Plate in the middle of the top band.'
				},
				{
					name: 'bands',
					type: "boolean | 'top' | 'bottom'",
					default: 'true',
					text: 'Caution bands above and below the field.'
				},
				{ name: 'frame', type: 'boolean', default: 'true', text: 'The outer frame line.' },
				{
					name: 'tags',
					type: '{ code: string; label: string }[]',
					default: '[]',
					text: 'Callout tags at the top left.'
				},
				{
					name: 'alarm',
					type: '{ line?: string | Snippet; word: string | Snippet } | null',
					default: 'null',
					text: 'Alarm plate at the top right.'
				},
				{
					name: 'spreadDuration',
					type: 'number',
					default: '8',
					text: 'Seconds for the front to cover the field.'
				},
				{
					name: 'spreadCurve',
					type: "'linear' | 'exponential' | 'logistic' | 'ease-out' | (t: number) => number",
					default: "'linear'",
					text: 'How the front advances. A function maps time (0 to 1) to reach (0 to 1).'
				},
				{
					name: 'spreadLoop',
					type: 'boolean',
					default: 'false',
					text: 'Starts again from the seed once the field is covered.'
				},
				{
					name: 'spreadProgress',
					type: 'number',
					text: 'Drives the front yourself, 0 to 1. Overrides the clock.'
				},
				{
					name: 'interactive',
					type: 'boolean',
					default: 'true',
					text: 'Pointer glow and click ripples.'
				},
				{
					name: 'ariaLabel',
					type: 'string',
					default: "'Hex field, {mode}, {intensity}%'",
					text: 'Accessible name of the canvas.'
				}
			]
		}
	]
};
