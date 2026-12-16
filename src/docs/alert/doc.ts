import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Alert',
	jp: '警戒通達',
	group: 'Alarms',
	description:
		'Status and emergency banners. Nominal reports quietly; warning and emergency interrupt.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaAlert',
			props: [
				{
					name: 'variant',
					type: "'nominal' | 'warning' | 'emergency'",
					default: "'warning'",
					text: 'Colour and rail. Emergency swaps the rail for a hazard stripe.'
				},
				{
					name: 'role',
					type: "'status' | 'alert'",
					text: 'Live region role. Status for nominal, alert otherwise.'
				},
				{ name: 'title', type: 'string', text: 'Headline.' },
				{ name: 'jp', type: 'string', text: 'Decorative Japanese label before the title.' },
				{ name: 'children', type: 'Snippet', text: 'Description under the title.' }
			]
		}
	]
};
