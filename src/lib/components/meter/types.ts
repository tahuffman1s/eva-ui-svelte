import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EvaGaugeSize, EvaGaugeTone, EvaGaugeValueDetails } from '../progress/types.js';

/** Where the value falls against `low` / `high` / `optimum` (as the HTML meter reads it). */
export type EvaMeterLevel = 'optimum' | 'suboptimal' | 'critical';

export interface EvaMeterRegions {
	min?: number;
	max?: number;
	low?: number;
	high?: number;
	optimum?: number;
}

export interface EvaMeterProps extends HTMLAttributes<HTMLDivElement> {
	/** The reading. Clamped to `min`..`max` for the fill. */
	value: number;
	min?: number;
	max?: number;
	/** Upper bound of the low region. */
	low?: number;
	/** Lower bound of the high region. */
	high?: number;
	/** The preferred value. Below `low` means low is good, above `high` means high is good. */
	optimum?: number;
	/** Text above the gauge, left. Omit and nothing is reserved for it. */
	label?: string | Snippet;
	/** Show the value above the gauge, right. */
	showValue?: boolean;
	/** Replace the default "64%" readout. Also read to screen readers. */
	formatValue?: (value: number, details: EvaGaugeValueDetails) => string;
	/** Tick marks under the gauge: `true` for 10 intervals, or the interval count. */
	ticks?: boolean | number;
	/** Draw as this many cells instead of a continuous bar. */
	segments?: number;
	/** Fixed colour. Omit to derive it from low / high / optimum. */
	tone?: EvaGaugeTone;
	/** Mark `low` and `high` on the track. Defaults to on when either is given. */
	marks?: boolean;
	size?: EvaGaugeSize;
	/** Draw the framed box around the gauge. */
	box?: boolean;
}
