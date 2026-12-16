import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Waveform',
	jp: '波形',
	group: 'Instruments',
	description:
		'A live waveform that shows how far one signal has drifted from another: a clock offset, a replica, a phase.',
	examples: [
		{ file: 'Preview', title: 'Preview' },
		{ file: 'Bare', title: 'Bare', text: 'Only the plot, with no axis or grid.' },
		{
			file: 'Card',
			title: 'Header, readout and legend',
			text: 'Any header content or a legend turns the plot into a card.'
		},
		{
			file: 'Colours',
			title: 'Custom colours and axis',
			text: 'colors takes theme tokens, and ticks sets the axis.'
		}
	],
	api: [
		{
			component: 'EvaWaveform',
			props: [
				{
					name: 'phase',
					type: 'number',
					default: '12',
					text: 'Offset of the second tube from the signal, -50 to +50.'
				},
				{
					name: 'tolerance',
					type: 'number',
					default: '22',
					text: 'A phase beyond this, either way, turns the offset tube and readout to the alert colour.'
				},
				{
					name: 'reference',
					type: 'boolean',
					default: 'false',
					text: 'Shows one steady tube instead of the signal and offset.'
				},
				{
					name: 'amplitude',
					type: 'number',
					default: '0.36',
					text: 'Wave height as a share of the plot, 0 to 0.5.'
				},
				{
					name: 'speed',
					type: 'number',
					default: '1',
					text: 'Animation speed multiplier. 0 freezes the wave.'
				},
				{ name: 'cycles', type: 'number', default: '1.25', text: 'Wave periods across the width.' },
				{ name: 'paused', type: 'boolean', default: 'false', text: 'Stops the animation.' },
				{
					name: 'axis',
					type: 'boolean',
					default: 'true',
					text: 'Tick marks and numbers along the bottom.'
				},
				{
					name: 'ticks',
					type: '{ min?, max?, step?, format? }',
					default: '{ min: -5, max: 5, step: 1 }',
					text: 'Axis range, step and number format.'
				},
				{
					name: 'grid',
					type: 'boolean',
					default: 'true',
					text: 'Crosshair marks over the plot.'
				},
				{ name: 'rails', type: 'boolean', default: 'true', text: 'Top and bottom rails.' },
				{ name: 'title', type: 'string | Snippet', text: 'Header title.' },
				{ name: 'subtitle', type: 'string | Snippet', text: 'Line under the title.' },
				{
					name: 'readout',
					type: 'boolean | { label?, value?, unit? }',
					text: 'Value box in the header. true shows the signed phase.'
				},
				{
					name: 'legend',
					type: 'boolean | { label, tone?, color? }[]',
					text: "Swatches under the plot. true lists the visible tubes. tone is 'signal', 'offset', 'carrier' or 'reference'."
				},
				{
					name: 'header',
					type: 'boolean',
					default: 'true',
					text: 'false hides the header even when it has content.'
				},
				{
					name: 'colors',
					type: 'EvaWaveformColors',
					text: 'background, grid, carrier, signal, offset, reference, rail and scale. Each also reads a --wf-* CSS variable.'
				},
				{
					name: 'height',
					type: 'number | string',
					text: 'Plot height. By default the bare plot fills its parent, and a card is 200px.'
				},
				{
					name: 'ariaLabel',
					type: 'string',
					text: 'Accessible name of the canvas. Defaults to the title.'
				}
			]
		}
	]
};
