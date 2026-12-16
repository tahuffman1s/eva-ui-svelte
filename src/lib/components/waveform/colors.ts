import type { HarmonicsSkin } from '../../core/theme.js';
import type { EvaWaveformColors, EvaWaveformTone } from './types.js';

const spread = (value: string | string[] | undefined, count: number): (string | undefined)[] =>
	Array.isArray(value) ? value : Array<string | undefined>(count).fill(value);

/** The `colors` prop as an inline style, so it wins over a stylesheet's variables. */
export function colorStyle(colors: EvaWaveformColors = {}): string {
	const [main1, main2, main3] = spread(colors.signal, 3);
	const [offset, offsetAlert] = spread(colors.offset, 2);
	const [ref1, ref2] = spread(colors.reference, 2);
	return Object.entries({
		bg: colors.background,
		grid: colors.grid,
		back: colors.carrier,
		rail: colors.rail,
		scale: colors.scale,
		'main-1': main1,
		'main-2': main2,
		'main-3': main3,
		offset,
		'offset-alert': offsetAlert,
		'ref-1': ref1,
		'ref-2': ref2
	})
		.filter(([, value]) => value)
		.map(([name, value]) => `--wf-${name}: ${value};`)
		.join(' ');
}

/** The colour of a legend swatch. */
export function toneColor(tone: EvaWaveformTone, skin: HarmonicsSkin, alert: boolean): string {
	switch (tone) {
		case 'offset':
			return alert
				? `var(--wf-offset-alert, ${skin.trim[1]})`
				: `var(--wf-offset, ${skin.trim[0]})`;
		case 'carrier':
			return `var(--wf-back, ${skin.back})`;
		case 'reference':
			return `var(--wf-ref-1, ${skin.dummy[0]})`;
		case 'signal':
			return `var(--wf-main-2, ${skin.main[1]})`;
	}
}

/** The theme's skin with any `--wf-*` variables set on the element applied. */
export function resolveSkin(element: HTMLElement, skin: HarmonicsSkin): HarmonicsSkin {
	const css = getComputedStyle(element);
	const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
	return {
		...skin,
		bg: read('--wf-bg', skin.bg),
		cross: read('--wf-grid', skin.cross),
		back: read('--wf-back', skin.back),
		main: [
			read('--wf-main-1', skin.main[0]),
			read('--wf-main-2', skin.main[1]),
			read('--wf-main-3', skin.main[2])
		],
		dummy: [read('--wf-ref-1', skin.dummy[0]), read('--wf-ref-2', skin.dummy[1])],
		trim: [read('--wf-offset', skin.trim[0]), read('--wf-offset-alert', skin.trim[1])],
		rail: read('--wf-rail', skin.rail),
		scale: read('--wf-scale', skin.scale),
		font: read('--wf-font', skin.font).replace('{wide}', read('--eva-wide', 'sans-serif'))
	};
}
