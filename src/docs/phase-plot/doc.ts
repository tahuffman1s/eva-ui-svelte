import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Phase Plot',
	jp: '位相収束',
	group: 'Instruments',
	description:
		'Phase convergence: one lead per channel bending down to its offset on a signed scale. In step, every line meets at ±0; out of step, they fan out past the limit band.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Bare',
			title: 'Bare: leads and axis only',
			text: 'Caption, unit, scale and labels are off.'
		},
		{
			file: 'Shared',
			title: 'Shared model',
			text: 'One createSyncModel clock drives a tile, a plate and a plot from the same reading.'
		}
	],
	api: [
		{
			component: 'EvaPhasePlot',
			props: [
				{
					name: 'model',
					type: 'SyncModel',
					text: 'A model from createSyncModel, shared with other parts. When set, channels and the model options below are ignored.'
				},
				{
					name: 'channels',
					type: 'SyncChannel[]',
					text: 'Without a model the part runs its own: { id, label, frequency?, amplitude?, phase?, noise?, target?, drift? }.'
				},
				{
					name: 'scenario, duration, offsets, threshold, range, frequency, history, paused, spread, onStateChange',
					type: 'SyncModelOptions',
					text: "Options for the part's own model; see createSyncModel under Sync Block."
				},
				{
					name: 'caption, captionJp',
					type: 'string | null',
					default: '"PHASE CONVERGENCE" / "位相収束"',
					text: 'Caption at the top left. null or an empty string hides it.'
				},
				{
					name: 'unit',
					type: 'string | null',
					default: '"OFFSET Δφ °"',
					text: 'Unit at the top right. null hides it.'
				},
				{
					name: 'showLabels',
					type: 'boolean',
					default: 'true',
					text: 'Channel labels at the left of each lead.'
				},
				{
					name: 'showScale',
					type: 'boolean',
					default: 'true',
					text: 'Ticks and numbers under the axis.'
				},
				{
					name: 'showLimit',
					type: 'boolean',
					default: 'true',
					text: 'The limit band and its edges.'
				},
				{
					name: 'ariaLabel',
					type: 'string',
					text: 'Accessible name; defaults to a sentence from the caption and limit.'
				}
			]
		}
	]
};
