import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Badge',
	jp: '識別標章',
	group: 'Display',
	description:
		'A short status label. Six variants cover priority, pattern, nominal, critical and refused.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaBadge',
			props: [
				{
					name: 'variant',
					type: "'amber' | 'blue' | 'mint' | 'emergency' | 'red-plate' | 'monolith'",
					default: "'amber'",
					text: 'Visual status variant.'
				}
			]
		}
	]
};
