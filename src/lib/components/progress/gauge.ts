import type { EvaGaugeValueDetails } from './types.js';

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Position of `value` between `min` and `max`, 0 to 100. */
export const percentOf = (value: number, min: number, max: number) =>
	clamp((value - min) / (max - min || 1), 0, 1) * 100;

export function gaugeText(
	value: number,
	min: number,
	max: number,
	format?: (value: number, details: EvaGaugeValueDetails) => string
): string {
	const percent = percentOf(value, min, max);
	return format ? format(value, { min, max, percent }) : `${Math.round(percent)}%`;
}
