import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type AreaTone = 'amber' | 'red' | 'blue' | 'mint' | 'grey';
export type AreaCurve = 'natural' | 'linear' | 'step';

export interface AreaSeries {
	key: string;
	label: string;
	tone?: AreaTone;
}

export type AreaDatum = Record<string, number | string>;

export interface ChartRange {
	label: string;
	points: number;
}

/** A status line in a chart header. */
export interface BarStatus {
	label: string;
	value: string;
	tone?: 'amber' | 'red' | 'mint';
}

/** Props every chart card shares. */
export interface EvaChartBaseProps extends HTMLAttributes<HTMLDivElement> {
	data: AreaDatum[];
	/** The field holding the x label. */
	xKey: string;
	series: AreaSeries[];
	legend?: boolean;
	/** Plot height, px. */
	height?: number;
	title?: string;
	titleJp?: string;
	description?: string;
	footer?: string | Snippet;
	footerNote?: string | Snippet;
	formatX?: (v: number | string) => string;
	formatY?: (v: number) => string;
}

export interface EvaAreaChartProps extends EvaChartBaseProps {
	curve?: AreaCurve;
	/** Areas sit on top of each other. */
	stacked?: boolean;
	/** Stacked and scaled to 100% at every x. */
	expanded?: boolean;
	/** Y axis with ticks; the x axis is always labelled. */
	axes?: boolean;
	/** A range toggle in the header; each keeps the last `points` rows. */
	ranges?: ChartRange[];
}
