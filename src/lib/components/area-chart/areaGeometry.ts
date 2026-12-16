import { bandPath, linePath, niceMax, labelEvery, ticksTo, type Pt } from './chart.js';
import type { AreaCurve, AreaDatum, AreaSeries } from './types.js';

export interface AreaGeoInput {
	rows: AreaDatum[];
	series: AreaSeries[];
	width: number;
	height: number;
	axes: boolean;
	stacked: boolean;
	expanded: boolean;
	curve: AreaCurve;
}

export function areaGeometry(o: AreaGeoInput) {
	const { rows, series, width: W, height: H, expanded } = o;
	const stack = o.stacked || expanded;
	const padL = o.axes ? 40 : 8;
	const padR = 8;
	const padT = 10;
	const padB = 26;
	const iw = W - padL - padR;
	const ih = H - padT - padB;
	const n = rows.length;
	const xs = rows.map((_, i) => padL + (n > 1 ? (i * iw) / (n - 1) : iw / 2));
	const vals = rows.map((r) => series.map((s) => Number(r[s.key]) || 0));
	const tot = vals.map((v) => v.reduce((a, b) => a + b, 0));
	let max = 0;
	vals.forEach((v, i) => {
		max = Math.max(max, stack ? tot[i] : Math.max(...v));
	});
	const ymax = expanded ? 1 : niceMax(max * 1.05);
	const y = (v: number) => padT + ih - (v / ymax) * ih;
	const bands = series.map((_, k) => {
		const top: Pt[] = [];
		const base: Pt[] = [];
		vals.forEach((v, i) => {
			const scale = expanded ? 1 / (tot[i] || 1) : 1;
			const below = stack ? v.slice(0, k).reduce((a, b) => a + b, 0) * scale : 0;
			top.push([xs[i], y(below + v[k] * scale)]);
			base.push([xs[i], y(below)]);
		});
		return { top, base, area: bandPath(top, base, o.curve), line: linePath(top, o.curve) };
	});
	return {
		W,
		H,
		padL,
		padT,
		ih,
		iw,
		xs,
		y,
		ticks: ticksTo(ymax, 4),
		bands,
		vals,
		tot,
		every: labelEvery(n, iw, 72)
	};
}
