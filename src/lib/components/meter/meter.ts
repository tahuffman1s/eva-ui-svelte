import { clamp } from '../progress/gauge.js';
import type { EvaGaugeTone } from '../progress/types.js';
import type { EvaMeterLevel, EvaMeterRegions } from './types.js';

/** The HTML `<meter>` region algorithm. */
export function meterLevel(
	value: number,
	{ min = 0, max = 100, low, high, optimum }: EvaMeterRegions
): EvaMeterLevel {
	const v = clamp(value, min, max);
	const lo = clamp(low ?? min, min, max);
	const hi = clamp(high ?? max, lo, max);
	const opt = clamp(optimum ?? (min + max) / 2, min, max);
	if (opt < lo) return v <= lo ? 'optimum' : v <= hi ? 'suboptimal' : 'critical';
	if (opt > hi) return v >= hi ? 'optimum' : v >= lo ? 'suboptimal' : 'critical';
	return v >= lo && v <= hi ? 'optimum' : 'suboptimal';
}

export const LEVEL_TONE: Record<EvaMeterLevel, EvaGaugeTone> = {
	optimum: 'mint',
	suboptimal: 'amber',
	critical: 'red'
};

/** Interval count for the `ticks` prop. */
export const tickCount = (ticks: boolean | number): number =>
	ticks === true ? 10 : typeof ticks === 'number' ? Math.max(1, Math.round(ticks)) : 0;

/** Lit cells for a segmented meter. */
export function litCells(value: number, min: number, max: number, cells: number): number {
	return cells ? Math.round(clamp((value - min) / (max - min || 1), 0, 1) * cells) : 0;
}
