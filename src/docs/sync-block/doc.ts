import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Sync Block',
	jp: '同期',
	group: 'Blocks',
	description:
		'A synchronization dashboard: whether several repeating or streaming signals stay in step with a reference, and when one drifts past the limit. Replicas against a primary, clocks across a fleet, audio against video, workers in a training run. Built from the parts on one clock.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{
			file: 'Minimal',
			title: 'Minimal: plate and strips',
			text: 'With the header, readouts, plot and scope off, only the plate and strips remain.'
		},
		{
			file: 'Controlled',
			title: 'Controlled: replication lag as phase',
			text: 'offsets reads replica lag as phase, where 360 degrees is one four-second checkpoint cycle.'
		},
		{
			file: 'Lost',
			title: 'Lost: every channel slipping',
			text: 'The lost scenario over three seconds lets every channel drift off the reference.'
		}
	],
	api: [
		{
			component: 'EvaSyncBlock',
			props: [
				{
					name: 'channels',
					type: 'SyncChannel[]',
					text: 'One row per channel: { id, label, frequency?, amplitude?, phase?, noise?, target?, drift? }. frequency (Hz) shapes the scope trace and the ms readout; amplitude 0..1; phase is a fixed offset in degrees; noise is jitter in degrees; target is the offset it eases to when drifting or lost; drift is its slip rate in °/s once lost.'
				},
				{
					name: 'scenario',
					type: "'locked' | 'drifting' | 'lost'",
					default: "'locked'",
					text: 'Where the channels are heading. A change eases from the current state.'
				},
				{
					name: 'duration',
					type: 'number',
					default: '6000',
					text: 'How long a scenario change takes, in ms. Under prefers-reduced-motion it is 0.'
				},
				{
					name: 'offsets',
					type: 'Record<string, number>',
					text: 'Controlled mode: the exact offset of each channel in degrees. Overrides scenario and noise; the history still scrolls.'
				},
				{
					name: 'threshold',
					type: 'number',
					default: '30',
					text: 'The limit in degrees. Past it a channel is out; past half of it, drifting.'
				},
				{
					name: 'range',
					type: 'number',
					default: '90',
					text: 'The ± scale of the plot axis and the strips, in degrees.'
				},
				{
					name: 'frequency',
					type: 'number',
					default: '1',
					text: 'Reference frequency in Hz, for converting degrees to ms.'
				},
				{
					name: 'history',
					type: 'number',
					default: '12',
					text: 'Seconds of offset history in each strip.'
				},
				{ name: 'paused', type: 'boolean', default: 'false', text: 'Holds the current frame.' },
				{
					name: 'spread',
					type: 'number',
					default: '1',
					text: 'Scales how far the channels fan apart when drifting or lost. Around 2.5 the scope traces separate into distinct waves. Read live.'
				},
				{
					name: 'title, titleJp, source, meta',
					type: 'string | null',
					default:
						"'SYNCHRONIZATION' / '同期' / 'KESTREL-04 · PHASE MONITOR' / '{n} CH · REF {f} Hz · LIMIT ±{t}°'",
					text: 'The head. null hides each one.'
				},
				{
					name: 'showHeader, showReadouts, showPlot, showScope, showStrips',
					type: 'boolean',
					default: 'true',
					text: 'Drop whole sections.'
				},
				{
					name: 'showStatus',
					type: 'boolean',
					default: 'true',
					text: 'The IN PHASE / PHASE DRIFT / OUT OF PHASE plate in the header.'
				},
				{
					name: 'scopeAlarm, scopeAlarmJp',
					type: 'string | null',
					default: "'OUT OF PHASE' / '位相逸脱'",
					text: "The scope's alarm plate. null hides it."
				},
				{
					name: 'onStateChange',
					type: '(reading: SyncReading) => void',
					text: "Called when any channel's stepped state or the aggregate changes."
				}
			]
		},
		{
			component: 'createSyncModel(channels, options)',
			props: [
				{
					name: 'channels',
					type: '() => SyncChannel[]',
					text: 'A getter, so the channels stay reactive.'
				},
				{
					name: 'options',
					type: '() => SyncModelOptions',
					text: 'A getter for scenario, duration, offsets, threshold, range, frequency, history, paused, spread and onStateChange.'
				},
				{
					name: 'returns',
					type: 'SyncModel',
					text: '{ channels, threshold, range, frequency, history, controlled, reading, subscribe, observe }. reading is reactive, refreshed about 8 times a second and at once on a state change. subscribe(fn) gets every frame, for drawing. Nothing runs offscreen or in a hidden tab. Call it while a component initialises.'
				}
			]
		},
		{
			component: 'syncPreset(level)',
			props: [
				{
					name: 'level',
					type: "'standby' | 'contact' | 'critical' | 'berserk'",
					text: 'Returns { channels, scenario, threshold, duration }: six links and a scenario per level. Spread it into the block.'
				}
			]
		}
	]
};
