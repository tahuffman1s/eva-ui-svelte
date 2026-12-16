import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Scope',
	jp: '基準波形',
	group: 'Instruments',
	description:
		'A reference scope, triggered on the reference: a channel that keeps phase stands still on top of it, a drifting one slides sideways, a lost one tangles. An alarm plate shows while any channel is past the limit.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Bare',
			title: 'Bare: traces only',
			text: 'Caption, unit, scale, grid and alarm are off.'
		},
		{
			file: 'Lost',
			title: 'Lost, with the alarm',
			text: 'The lost scenario lets the channels slip and raises the alarm.'
		}
	],
	api: [
		{
			component: 'EvaScope',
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
					default: '"REFERENCE SCOPE" / "基準波形"',
					text: 'Caption at the top left. null or an empty string hides it.'
				},
				{
					name: 'unit',
					type: 'string | null',
					default: '"REF PHASE °"',
					text: 'Unit at the top right. null hides it.'
				},
				{
					name: 'showReference',
					type: 'boolean',
					default: 'true',
					text: 'The still reference trace under the channels.'
				},
				{ name: 'showGrid', type: 'boolean', default: 'true', text: 'The 8 × 4 division grid.' },
				{
					name: 'showScale',
					type: 'boolean',
					default: 'true',
					text: 'Reference phase numbers under the screen.'
				},
				{
					name: 'alarm, alarmJp',
					type: 'string | null',
					default: '"OUT OF PHASE" / "位相逸脱"',
					text: 'Plate shown, blinking in steps, while any channel is past the limit. null hides it.'
				},
				{ name: 'ariaLabel', type: 'string', text: 'Accessible name.' }
			]
		}
	]
};
