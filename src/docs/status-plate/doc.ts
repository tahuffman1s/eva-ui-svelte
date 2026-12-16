import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Status Plate',
	jp: '状態',
	group: 'Display',
	description:
		'A state badge: an outlined plate whose colour follows its tone, filled on alert. It announces changes politely, so it can sit in a header and say what the system is doing.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Labelled',
			title: 'Labelled',
			text: 'label and labelJp set the wording. live off makes a static badge.'
		}
	],
	api: [
		{
			component: 'EvaStatusPlate',
			props: [
				{
					name: 'tone',
					type: "'neutral' | 'ok' | 'warn' | 'alert'",
					default: "'neutral'",
					text: 'Colour. Alert fills the plate.'
				},
				{
					name: 'label',
					type: 'string | Snippet | null',
					default: "'STANDBY' / 'NOMINAL' / 'WARNING' / 'ALERT'",
					text: 'Main text; defaults to a word for the tone. null hides it.'
				},
				{ name: 'labelJp', type: 'string | Snippet', text: 'Secondary text after the label.' },
				{
					name: 'live',
					type: 'boolean',
					default: 'true',
					text: 'role="status" and aria-live="polite", so a change is announced. false for a static badge.'
				}
			]
		}
	]
};
