import { labelEvery, linePath, niceMax, ticksTo, type Pt } from '../area-chart/chart.js';
import type { AreaCurve, AreaDatum, AreaSeries } from '../area-chart/types.js';

export interface LineGeoInput {
	data: AreaDatum[];
	series: AreaSeries[];
	width: number;
	height: number;
	limit?: number;
	ticks: number;
	max?: number;
	curve: AreaCurve;
}

export function lineGeometry(o: LineGeoInput) {
	const { data, series, width: W, height: H, limit, ticks } = o;
	const padL = 46;
	const padR = 10;
	const padT = 10;
	const padB = 26;
	const iw = W - padL - padR;
	const ih = H - padT - padB;
	const base = padT + ih;
	const n = data.length;
	const xs = data.map((_, i) => padL + (n > 1 ? (i * iw) / (n - 1) : iw / 2));
	const vals = data.map((r) => series.map((s) => Number(r[s.key]) || 0));
	const top = o.max ?? niceMax(Math.max(1, limit ?? 0, ...vals.flat()) * 1.05);
	const y = (v: number) => base - (Math.min(v, top) / top) * ih;
	const lines = series.map((_, k) => vals.map((v, i) => [xs[i], y(v[k])] as Pt));
	return {
		W,
		H,
		padL,
		padT,
		iw,
		ih,
		base,
		xs,
		y,
		lines,
		paths: lines.map((p) => linePath(p, o.curve)),
		yTicks: ticksTo(top, ticks),
		minor: Array.from({ length: ticks * 4 + 1 }, (_, i) => base - (i * ih) / (ticks * 4)),
		// column rules every quarter, + marks on the eighths
		cols: Array.from({ length: 5 }, (_, i) => padL + (i * iw) / 4),
		crossX: Array.from({ length: 8 }, (_, i) => padL + ((i + 0.5) * iw) / 8),
		every: labelEvery(n, iw, 64),
		vals,
		tripped: limit != null && vals.some((v) => v.some((q) => q >= limit))
	};
}
