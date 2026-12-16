import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** The colour a gauge draws in. Each theme maps it (Mono to greys only). */
export type EvaGaugeTone = 'mint' | 'amber' | 'red' | 'grey';
/** Track thickness. */
export type EvaGaugeSize = 'sm' | 'md' | 'lg';

/** What `formatValue` receives after the value. */
export interface EvaGaugeValueDetails {
	min: number;
	max: number;
	/** Where the value sits between min and max, 0 to 100. */
	percent: number;
}

export interface EvaProgressProps extends HTMLAttributes<HTMLDivElement> {
	/** How far the task has come, between `min` and `max`. `null` is indeterminate. */
	value?: number | null;
	min?: number;
	max?: number;
	/** Text above the bar, left. Omit and nothing is reserved for it. */
	label?: string | Snippet;
	/** Show the value above the bar, right. */
	showValue?: boolean;
	/** Replace the default "78%" readout. Also read to screen readers. */
	formatValue?: (value: number, details: EvaGaugeValueDetails) => string;
	tone?: EvaGaugeTone;
	size?: EvaGaugeSize;
	/** Sweep an unknown-length bar (same as `value={null}`). */
	indeterminate?: boolean;
	/** Draw the framed box around the bar. */
	box?: boolean;
}
