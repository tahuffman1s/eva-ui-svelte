import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Emergency',
	jp: '非常事態',
	group: 'Alarms',
	description:
		'A full-screen alarm takeover: a flat honeycomb of Emergency Hex tiles pops on until the screen is wall. Focus is trapped and Escape or ACKNOWLEDGE closes it.',
	examples: [
		{
			file: 'Preview',
			title: 'Preview',
			text: 'EvaEmergencyTrigger renders a button that raises the takeover.'
		},
		{
			file: 'Custom',
			title: 'Custom label, message and code',
			text: 'Pass an emergency object to set the label, code and message, and to choose the sweep and pulse.'
		},
		{
			file: 'Raise',
			title: 'Raise from a handler',
			text: 'createEmergency keeps the open state for you.'
		}
	],
	api: [
		{
			component: 'EvaEmergency',
			props: [
				{
					name: 'open',
					type: 'boolean',
					default: 'false',
					text: 'Whether the takeover is showing. Bindable.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					text: 'Called on Escape or ACKNOWLEDGE (only when dismissible).'
				},
				{
					name: 'label',
					type: 'string',
					default: "'EMERGENCY'",
					text: "Word on every tile; also the dialog's accessible title."
				},
				{
					name: 'message',
					type: 'string | Snippet',
					text: "Short operator message in the bottom dock; the dialog's description."
				},
				{ name: 'code', type: 'string', text: 'Incident code shown beside the title.' },
				{
					name: 'dismissible',
					type: 'boolean',
					default: 'true',
					text: 'Escape and ACKNOWLEDGE close it. When false only the parent can close it.'
				},
				{
					name: 'onAcknowledge',
					type: '() => void',
					text: 'Called when ACKNOWLEDGE is pressed, before closing.'
				},
				{
					name: 'sound',
					type: 'boolean',
					default: 'true',
					text: 'Plays the alarm cue on open (only when page sound is on).'
				},
				{
					name: 'seed',
					type: 'number',
					default: '1995',
					text: 'Seed for the jitter in the ignition sweep.'
				},
				{
					name: 'from',
					type: "'scatter' | 'right' | 'left' | 'center'",
					default: "'scatter'",
					text: 'How the wall fills. Scatter flashes tiles on in clusters; the others sweep from a side or the centre.'
				},
				{
					name: 'igniteMs',
					type: 'number',
					default: '2800',
					text: 'How long the wall takes to fill, ms. Reduced motion shows the full wall at once.'
				},
				{
					name: 'pulse',
					type: "'strobe' | 'steady' | 'breathe' | 'blink'",
					default: "'strobe'",
					text: 'What the full wall does. Strobe cuts between lit and dark twice a second; blink runs at 1.25 per second. Both stay under three flashes a second.'
				}
			]
		}
	]
};
