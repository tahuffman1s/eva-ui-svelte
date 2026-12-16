import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type EvaHexFieldMode = 'operation' | 'breach' | 'spread';

/** How the spread front advances over time. A function maps 0..1 time to 0..1 reach. */
export type EvaHexFieldCurve =
	'linear' | 'exponential' | 'logistic' | 'ease-out' | ((t: number) => number);

/** A callout tag drawn at the top left of the field. */
export interface EvaHexFieldTag {
	code: string;
	label: string;
}

/** An alarm plate drawn at the top right of the field. */
export interface EvaHexFieldAlarm {
	line?: string | Snippet;
	word: string | Snippet;
}

export interface EvaHexFieldProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'title' | 'children'
> {
	/**
	 * operation: a calm ember cluster. breach: a fixed crimson body.
	 * spread: a front that grows from a seed until it covers a dense mesh.
	 */
	mode?: EvaHexFieldMode;
	/** 0 to 100: how strong the field reads. */
	intensity?: number;
	/** Show the labels (plate, tags, alarm). */
	label?: boolean;
	/** Small line above the title. */
	eyebrow?: string | Snippet | null;
	/** The plate's main line. `null` drops it. */
	title?: string | Snippet | null;
	/** The line under the rule. */
	subtitle?: string | Snippet | null;
	/** Plate at the centre of the top band. */
	nameplate?: string | Snippet | null;
	/** Caution bands: both, none, or just one. */
	bands?: boolean | 'top' | 'bottom';
	/** The outer frame line. */
	frame?: boolean;
	/** Pointer glow and click ripples. */
	interactive?: boolean;
	tags?: EvaHexFieldTag[];
	alarm?: EvaHexFieldAlarm | null;
	/** Spread mode: seconds for the front to cover the whole field. */
	spreadDuration?: number;
	spreadCurve?: EvaHexFieldCurve;
	/** Spread mode: start again from the seed once the field is covered. */
	spreadLoop?: boolean;
	/** Spread mode: drive the front yourself, 0 to 1. Overrides the clock. */
	spreadProgress?: number;
	/** Accessible name of the canvas. */
	ariaLabel?: string;
}
