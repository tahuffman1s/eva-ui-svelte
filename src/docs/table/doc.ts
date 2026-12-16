import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Table',
	jp: '戦術一覧',
	group: 'Display',
	description:
		'Tabular telemetry in a hairline grid. Add the eu-td-mono class to numeric cells for tabular figures.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaTable',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					text: 'The thead and tbody. Wrapped in a scrolling container.'
				}
			]
		}
	]
};
