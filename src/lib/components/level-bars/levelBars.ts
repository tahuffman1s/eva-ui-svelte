import type { EvaGaugeTone } from '../progress/types.js';
import type { EvaLevelBarsColumn } from './types.js';

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export interface ColumnState {
	max: number;
	frac: number;
	lit: number;
	below: boolean;
	bad: boolean;
	/** A tone that overrides the default lit colour. */
	custom: 'amber' | 'grey' | undefined;
	percentText: string;
}

/** Everything a column draws from its value, the scale and the threshold fraction. */
export function columnState(
	c: EvaLevelBarsColumn,
	defaultMax: number,
	segments: number,
	limit: number | undefined
): ColumnState {
	const max = c.max ?? defaultMax;
	const frac = clamp01(c.value / (max || 1));
	const below = limit !== undefined && frac < limit;
	const tone: EvaGaugeTone | undefined = c.tone;
	return {
		max,
		frac,
		lit: c.value <= 0 ? 0 : Math.max(1, Math.round(frac * segments)),
		below,
		bad: tone === 'red' || (tone === undefined && below),
		custom: tone === 'amber' || tone === 'grey' ? tone : undefined,
		percentText: `${Math.round(frac * 100)}%`
	};
}
