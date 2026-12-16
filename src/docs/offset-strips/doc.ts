import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Offset Strips',
	jp: '偏差履歴',
	group: 'Instruments',
	description:
		'Offset history: one strip per channel, its offset over the last seconds against the limit band, the current value and a stepped state tag. Ink past the limit turns to the alarm colour.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Bare',
			title: 'Bare: sparkline rows',
			text: 'Tags, values and the time axis are off.'
		},
		{
			file: 'Controlled',
			title: 'Controlled, custom tags',
			text: 'offsets sets exact lag per replica, and tags renames the states.'
		}
	],
	api: [
		{
			component: 'EvaOffsetStrips',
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
					default: '"OFFSET HISTORY" / "位相偏差履歴"',
					text: 'Caption at the top left. null or an empty string hides it.'
				},
				{
					name: 'unit',
					type: 'string | null',
					default: '"±{range}° · LAST {history} s"',
					text: 'Scale note at the top right. null hides it.'
				},
				{
					name: 'showLabels',
					type: 'boolean',
					default: 'true',
					text: 'Channel labels at the left; off, the strips start at the left edge.'
				},
				{
					name: 'showValues',
					type: 'boolean',
					default: 'true',
					text: 'The current offset at the right of each strip.'
				},
				{
					name: 'showTags',
					type: 'boolean',
					default: 'true',
					text: 'The stepped state tag at the far right.'
				},
				{
					name: 'showTimeAxis',
					type: 'boolean',
					default: 'true',
					text: 'Seconds under the last strip.'
				},
				{
					name: 'tags',
					type: 'Partial<Record<SyncState, { label: string; jp?: string }>>',
					default: 'LOCK 同期 / DRIFT 偏差 / OUT OF PHASE 位相逸脱',
					text: 'Tag wording per state.'
				},
				{ name: 'ariaLabel', type: 'string', text: 'Accessible name.' }
			]
		}
	]
};
