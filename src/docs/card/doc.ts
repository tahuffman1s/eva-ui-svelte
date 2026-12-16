import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Card',
	jp: '表示盤',
	group: 'Display',
	description:
		'Title cards in three layouts: an episode title, a monolith plate and a chamber vote that cycles on click.',
	examples: [{ file: 'Preview', title: 'Preview' }],
	api: [
		{
			component: 'EvaEpisodeCard',
			props: [
				{ name: 'kicker', type: 'string', text: 'Small line above the title.' },
				{ name: 'jp', type: 'string[]', text: 'Large Japanese title, one string per line.' },
				{ name: 'sub', type: 'string', text: 'Line under the title.' }
			]
		},
		{
			component: 'EvaMonolithCard',
			props: [
				{ name: 'top', type: 'string', text: 'Line at the top.' },
				{ name: 'num', type: 'string', text: 'Large decorative number.' },
				{ name: 'label', type: 'string', text: 'Label at the bottom.' }
			]
		},
		{
			component: 'EvaChamberCard',
			props: [
				{ name: 'code', type: 'string', text: 'Small line at the top.' },
				{ name: 'name', type: 'string', text: 'Large name.' },
				{
					name: 'verdict',
					type: 'string',
					text: 'Verdict text. Defaults to the vote in capitals.'
				},
				{
					name: 'vote',
					type: "'approved' | 'rejected' | 'deliberating'",
					default: "'approved'",
					text: 'Fill state. Bindable. Click, Enter or Space cycles it.'
				},
				{
					name: 'onVoteChange',
					type: '(vote) => void',
					text: 'Called after the vote cycles.'
				}
			]
		}
	]
};
