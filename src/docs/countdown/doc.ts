import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Countdown',
	jp: '活動限界',
	group: 'Instruments',
	description:
		'A 7-segment timer with power and tempo controls, after the Active Time Remaining display. EvaCountdownDigits draws the digits alone.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Internal',
			title: 'Internal reserve',
			text: 'Pass mins, secs and centis as strings. The internal chassis is crimson.'
		},
		{
			file: 'External',
			title: 'External power',
			text: 'Setting data-power to external shifts the chassis to acid yellow and green.'
		},
		{
			file: 'Final',
			title: 'Final seconds',
			text: 'With minutes at 0 and seconds low, the digits show the last stretch before zero.'
		}
	],
	api: [
		{
			component: 'EvaCountdownDigits',
			props: [
				{ name: 'mins', type: 'string', text: 'Single-digit minutes string.' },
				{ name: 'secs', type: 'string', text: 'Two-digit zero-padded seconds.' },
				{ name: 'centis', type: 'string', text: 'Two-digit zero-padded centiseconds.' }
			]
		},
		{
			component: 'EvaCountdown',
			props: [
				{
					name: 'seconds',
					type: 'number',
					default: '294.07',
					text: 'Time on the clock at the start.'
				},
				{
					name: 'power',
					type: "'internal' | 'external'",
					default: "'internal'",
					text: 'Chassis colour and the lit power box. Bindable.'
				},
				{
					name: 'tempo',
					type: "'stop' | 'slow' | 'normal' | 'racing' | 'danger'",
					default: "'racing'",
					text: 'How fast the clock drains. Bindable.'
				},
				{ name: 'onfinish', type: '() => void', text: 'Called when the clock reaches zero.' }
			]
		}
	]
};
