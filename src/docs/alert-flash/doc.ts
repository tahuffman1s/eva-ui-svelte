import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Alert Flash',
	jp: '警報閃光',
	group: 'Alarms',
	description:
		'A full-screen alarm card: a huge word scrolls through a band while chevron tapes, kanji plates and tags blink. Three looks: emergency, danger and alert. Blinking is capped at 3 per second and stops under reduced motion.',
	examples: [
		{
			file: 'Preview',
			title: 'Preview',
			text: 'The card drawn inside its parent. Set contained to false to cover the screen.'
		},
		{
			file: 'Danger',
			title: 'Danger with a tag',
			text: 'The danger variant takes a custom word, kanji and corner tag.'
		},
		{
			file: 'Centred',
			title: 'Alert, slow and centred',
			text: 'align center sets the word once, with a slow blink rate.'
		}
	],
	api: [
		{
			component: 'EvaAlertFlash',
			props: [
				{
					name: 'variant',
					type: "'emergency' | 'danger' | 'alert'",
					default: "'emergency'",
					text: 'Emergency: black field, red chevron tapes that blink, an orange word band. Danger: flat red field, a black band with the word in red. Alert: orange-red field, a black word that fades while a caution bar takes its place.'
				},
				{
					name: 'open',
					type: 'boolean',
					default: 'true',
					text: 'Shown or not. A change to true restarts the card.'
				},
				{
					name: 'word',
					type: 'string',
					text: 'The big word. Defaults to the variant name in capitals.'
				},
				{
					name: 'jp',
					type: 'string',
					text: 'Kanji on the plates. Defaults to 非常事態, 危険 or 警報.'
				},
				{
					name: 'tag',
					type: 'string',
					text: 'Small label: the danger corner tags and the alert caution bar.'
				},
				{
					name: 'speed',
					type: 'number',
					text: 'Word band scroll speed in word lengths per second; 0 holds it still. Defaults 0.55, 0.18, 0.3.'
				},
				{
					name: 'align',
					type: "'marquee' | 'center'",
					default: "'marquee'",
					text: 'Marquee repeats the word across the band; center sets it once, centred and still. It still blinks at rate.'
				},
				{
					name: 'rate',
					type: 'number',
					text: 'Blinks per second, clamped to 3. Defaults 2, 2 and 1.'
				},
				{
					name: 'duration',
					type: 'number',
					text: 'Milliseconds before onDone fires. Omit to stay up until open is false.'
				},
				{
					name: 'onDone',
					type: '() => void',
					text: 'Called after duration, or when Escape dismisses a full-screen flash early.'
				},
				{
					name: 'contained',
					type: 'boolean',
					default: 'false',
					text: 'Draws inside the nearest positioned parent instead of over the whole screen.'
				}
			]
		}
	]
};
