import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Connectors',
	jp: '神経接続',
	group: 'Instruments',
	description:
		'A wall of 95 connectors for showing many links at once. Each is seated or severed, and the wall scrolls sideways when narrow.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'NoBorderLines',
			title: 'No border lines',
			text: 'Without the plate and the red leads. The amber wiring stays.'
		},
		{
			file: 'AbsoluteOnly',
			title: 'Absolute lines only',
			text: 'Only the red leads run behind the bars, with row numbers and codes.'
		},
		{
			file: 'NoText',
			title: 'No text',
			text: 'Just the connectors, for a backdrop or small card.'
		},
		{
			file: 'Coupling',
			title: 'Coupling',
			text: 'Each connector is a plug and a socket that latch together.'
		},
		{
			file: 'Autoplay',
			title: 'Autoplay',
			text: 'Severs in order, rests, seats in order, and loops.'
		}
	],
	api: [
		{
			component: 'EvaConnectors',
			props: [
				{
					name: 'value',
					type: 'string[]',
					text: 'Ids of the seated connectors. Supports bind:value.'
				},
				{
					name: 'defaultValue',
					type: 'string[]',
					default: "connectorsPreset('critical')",
					text: 'Seated ids to start from when value is not set.'
				},
				{
					name: 'onValueChange',
					type: '(ids: string[]) => void',
					text: 'Called when a click seats or severs a connector.'
				},
				{
					name: 'sweepKey',
					type: 'string | number',
					default: '0',
					text: 'Change it to replay the sweep, which seats the columns from left to right.'
				},
				{
					name: 'sweepOnMount',
					type: 'boolean',
					default: 'false',
					text: 'Also plays the sweep on mount.'
				},
				{
					name: 'interactive',
					type: 'boolean',
					default: 'true',
					text: 'Lets a click seat or sever one connector.'
				},
				{
					name: 'variant',
					type: "'slab' | 'coupling'",
					default: "'slab'",
					text: 'One bar that changes colour, or a plug and a socket.'
				},
				{ name: 'traces', type: 'boolean', default: 'true', text: 'The amber wiring.' },
				{ name: 'borderLine', type: 'boolean', default: 'true', text: 'The BORDER-LINE plate.' },
				{
					name: 'absoluteLines',
					type: 'boolean',
					default: 'true',
					text: 'The red leads and their captions.'
				},
				{
					name: 'labels',
					type: "'all' | 'codes' | 'none'",
					default: "'all'",
					text: 'Every label, only row numbers and codes, or no text.'
				}
			]
		},
		{
			component: 'useConnectorsAutoplay(target, options)',
			props: [
				{
					name: 'target',
					type: '() => string[]',
					text: 'Ids seated at rest. Pass the returned current to EvaConnectors as value.'
				},
				{
					name: 'options',
					type: '() => { … }',
					text: 'A function that returns the options below.'
				},
				{ name: 'running', type: 'boolean', default: 'true', text: 'false stops the loop.' },
				{
					name: 'stepMs',
					type: 'number',
					default: '60',
					text: 'Milliseconds between two connectors.'
				},
				{ name: 'holdMs', type: 'number', default: '2600', text: 'Rest while seated.' },
				{ name: 'severedHoldMs', type: 'number', default: '900', text: 'Rest while severed.' }
			]
		},
		{
			component: 'Helpers',
			props: [
				{
					name: 'connectorsPreset(level)',
					type: "'standby' | 'contact' | 'critical' | 'berserk'",
					text: 'Seated ids for an alert level, from all seated to mostly severed.'
				},
				{ name: 'CONNECTORS_TOTAL', type: 'number', text: 'How many connectors the wall has.' },
				{
					name: 'CONNECTORS_ORDER',
					type: 'readonly string[]',
					text: 'Every id in wall order: by column from the left, then top to bottom.'
				}
			]
		}
	]
};
