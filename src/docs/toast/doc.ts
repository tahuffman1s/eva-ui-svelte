import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Toast',
	jp: '速報通知',
	group: 'Alarms',
	description:
		'Dismissible notification banners. Place one EvaToaster in your layout and call toast() from anywhere. Toasts pause their timer while hovered or focused.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{ file: 'Static', title: 'Static', text: 'EvaToast alone, for your own stacking.' }
	],
	api: [
		{
			component: 'toast(message, options)',
			props: [
				{
					name: 'variant',
					type: "'amber' | 'mint' | 'emergency'",
					default: "'amber'",
					text: 'Border and kanji tone.'
				},
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label.' },
				{
					name: 'duration',
					type: 'number',
					default: '5000',
					text: 'Milliseconds before it dismisses. 0 keeps it.'
				},
				{ name: 'role', type: "'status' | 'alert'", text: 'Status, or alert for emergency.' }
			]
		},
		{
			component: 'EvaToaster',
			props: [{ name: 'class', type: 'string', text: 'Class for the fixed stack in the corner.' }]
		},
		{
			component: 'EvaToast',
			props: [
				{
					name: 'variant',
					type: "'amber' | 'mint' | 'emergency'",
					default: "'amber'",
					text: 'Border and kanji tone.'
				},
				{
					name: 'role',
					type: "'status' | 'alert'",
					default: "'status'",
					text: 'Live region role.'
				},
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label.' },
				{ name: 'onDismiss', type: '() => void', text: 'Shows a dismiss button that calls this.' }
			]
		}
	]
};
