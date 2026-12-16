import type { HTMLAttributes, SVGAttributes } from 'svelte/elements';
import type { EvaCountdownTempo } from './sevenSeg.js';

export type { EvaCountdownTempo };
export type EvaCountdownPower = 'internal' | 'external';

export interface EvaCountdownDigitsProps extends SVGAttributes<SVGSVGElement> {
	/** Single-digit minutes string. */
	mins: string;
	/** Two-digit zero-padded seconds. */
	secs: string;
	/** Two-digit zero-padded centiseconds. */
	centis: string;
}

export interface EvaCountdownProps extends HTMLAttributes<HTMLDivElement> {
	/** Time on the clock when it starts or resets, in seconds. */
	seconds?: number;
	/** Chassis colour shift, and which power box is lit. Bindable. */
	power?: EvaCountdownPower;
	/** How fast the clock drains. Bindable. */
	tempo?: EvaCountdownTempo;
	/** Called when the clock reaches zero. */
	onfinish?: () => void;
}
