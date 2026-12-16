import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/**
 * Colour overrides. Each also reads from the CSS custom property in brackets.
 * The prop wins, then the CSS variable, then the theme.
 */
export interface EvaWaveformColors {
	/** Canvas fill, or "transparent" (--wf-bg). */
	background?: string;
	/** Crosshair marks (--wf-grid). */
	grid?: string;
	/** The dim tube behind the signal (--wf-back). */
	carrier?: string;
	/** The signal tube: one colour, or three bands front to back (--wf-main-1/2/3). */
	signal?: string | [string, string, string];
	/** The offset tube, in and out of tolerance (--wf-offset, --wf-offset-alert). */
	offset?: string | [string, string];
	/** The tube shown when `reference` is on (--wf-ref-1/2). */
	reference?: string | [string, string];
	/** Top and bottom rails (--wf-rail). */
	rail?: string;
	/** Tick marks and numbers (--wf-scale). */
	scale?: string;
}

export type EvaWaveformTone = 'signal' | 'offset' | 'carrier' | 'reference';

export interface EvaWaveformLegendItem {
	label: string | Snippet;
	/** The tube the swatch takes its colour from. Defaults to "signal". */
	tone?: EvaWaveformTone;
	/** An explicit swatch colour, overriding `tone`. */
	color?: string;
}

export interface EvaWaveformTicks {
	/** Defaults to -5. */
	min?: number;
	/** Defaults to 5. */
	max?: number;
	/** Defaults to 1. */
	step?: number;
	/** Defaults to signed numbers: "-5", "0", "+5". */
	format?: (n: number) => string;
}

export interface EvaWaveformReadout {
	label?: string | Snippet;
	/** Defaults to the signed `phase`. */
	value?: string | number | Snippet;
	unit?: string | Snippet;
}

export interface EvaWaveformProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'title' | 'children'
> {
	/** Separation of the offset tube from the signal, -50 to +50. */
	phase?: number;
	/** A phase beyond this, either way, paints the offset tube in its alert colour. */
	tolerance?: number;
	/** Replace the signal and offset with one steady reference tube. */
	reference?: boolean;
	/** Wave height as a share of the plot, 0 to 0.5. */
	amplitude?: number;
	/** Animation speed multiplier. 0 freezes the wave. */
	speed?: number;
	/** Wave periods across the width. */
	cycles?: number;
	/** Stop animating and keep the last frame. */
	paused?: boolean;
	/** Tick marks and numbers along the bottom. */
	axis?: boolean;
	ticks?: EvaWaveformTicks;
	/** Crosshair marks over the plot. */
	grid?: boolean;
	/** The top and bottom rails. */
	rails?: boolean;
	title?: string | Snippet;
	subtitle?: string | Snippet;
	/** A value box in the header. `true` shows the signed phase. */
	readout?: boolean | EvaWaveformReadout;
	/** Swatches under the plot. `true` lists the visible tubes. */
	legend?: boolean | EvaWaveformLegendItem[];
	/** Set false to drop the header even when it has content. */
	header?: boolean;
	colors?: EvaWaveformColors;
	/** Plot height. A number is pixels. */
	height?: number | string;
	/** Accessible name of the canvas. */
	ariaLabel?: string;
}
