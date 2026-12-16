import { labelEvery, niceMax, ticksTo } from '../area-chart/chart.js';
import type { AreaSeries } from '../area-chart/types.js';
import { SPIKE_RISE, SPIKE_STRIKE, jitter, reach, staggerOf, type SpikeClock } from './spike.js';
import type { AreaDatum } from '../area-chart/types.js';

export interface BarGeoInput {
	rows: AreaDatum[];
	series: AreaSeries[];
	width: number;
	height: number;
	axes: boolean;
	highlight: Set<number>;
	warn?: number;
	alert?: number;
	spike?: boolean;
	spikeScale: number;
	clock: SpikeClock;
}

export type BarLevel = 'warn' | 'alert' | undefined;
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

export function barGeometry(o: BarGeoInput) {
	const { rows, series, width: W, height: H, clock, spike, highlight: hi } = o;
	const padL = o.axes ? 40 : 6;
	const padR = 6;
	const padT = 6;
	const padB = 40;
	const iw = W - padL - padR;
	const ih = H - padT - padB;
	const base = padT + ih;
	const n = rows.length;
	const band = iw / Math.max(1, n);
	const stagger = staggerOf(n);
	const base0 = rows.map((r) => series.map((s) => Number(r[s.key]) || 0));
	const baseTot = base0.map(sum);
	// spike mode (spike is set, true or false): a calm scale with room above the tallest column
	const spiking = spike !== undefined;
	const ymax = spiking
		? Math.max(1, ...baseTot) * Math.max(1.2, o.spikeScale)
		: niceMax(Math.max(1, ...baseTot) * 1.08);
	const goal = baseTot.map((_, i) => reach(i) * ymax);
	const progress = (i: number) =>
		clock.phase === 'live'
			? 1
			: clock.phase === 'rise'
				? Math.min(1, Math.max(0, (clock.t - i * stagger) / SPIKE_RISE))
				: 0;
	const now = baseTot.map((b, i) => {
		if (!spike || clock.phase === 'rest') return b;
		if (clock.phase === 'rise') return b + (goal[i] - b) * progress(i);
		return goal[i] * (1 + (jitter(i, clock.tick) - 0.5) * 0.07);
	});
	const vals = base0.map((v, i) =>
		now[i] === baseTot[i]
			? v
			: v.map((q) => (baseTot[i] ? (q * now[i]) / baseTot[i] : now[i] / v.length))
	);
	const tot = vals.map(sum);
	// live columns keep their landed level, so the jitter never restarts the flash
	const shown = spike && clock.phase === 'live' ? goal : tot;
	const level = (i: number): BarLevel =>
		o.alert != null && shown[i] >= o.alert
			? 'alert'
			: o.warn != null && shown[i] >= o.warn
				? 'warn'
				: undefined;
	const strike = (i: number) => {
		const since = clock.t - (i * stagger + SPIKE_RISE);
		return !!spike && clock.phase === 'rise' && since >= 0 && since < SPIKE_STRIKE;
	};
	const y = (v: number) => base - (v / ymax) * ih;
	const x0 = (i: number) => padL + i * band;

	// shadcn bars: one rect per series per column, stacked
	const bars = vals.map((v, i) => {
		let acc = 0;
		return v.map((val) => {
			const r = {
				x: x0(i) + band * 0.16,
				w: band * 0.68,
				y: y(acc + val),
				h: y(acc) - y(acc + val)
			};
			acc += val;
			return r;
		});
	});

	// the energy plate: columns that touch; highlighted columns are left empty for the capsules
	const plate = vals.flatMap((v, i) => {
		if (hi.has(i)) return [];
		let acc = 0;
		return v.map((val, k) => {
			const r = { i, k, x: x0(i) - 0.3, w: band + 0.6, y: y(acc + val), h: y(acc) - y(acc + val) };
			acc += val;
			return r;
		});
	});

	const CAP = 15;
	const caps = [...hi]
		.filter((i) => i >= 0 && i < n)
		.map((i) => {
			const count = Math.max(1, Math.round((tot[i] / ymax) * (ih / CAP)));
			return {
				i,
				pills: Array.from({ length: count }, (_, j) => ({
					x: x0(i) + band * 0.06,
					w: band * 0.88,
					y: base - (j + 1) * CAP + 2,
					h: CAP - 4
				}))
			};
		});

	const topTicks = Array.from({ length: Math.floor(iw / 9) }, (_, j) => ({
		x: padL + 4 + j * 9,
		major: j % 6 === 0,
		skip: j % 12 === 11
	}));
	const axisTicks = Array.from({ length: Math.floor(iw / 6) + 1 }, (_, j) => ({
		x: padL + j * 6,
		major: j % 5 === 0
	}));
	const guides = Array.from({ length: Math.ceil(iw / 36) + 2 }, (_, j) => padL + j * 36);
	const impacts = tot.map((_, i) => i).filter(strike);

	return {
		W,
		H,
		padL,
		padT,
		iw,
		ih,
		base,
		band,
		x0,
		y,
		bars,
		plate,
		level,
		impacts,
		ceilingHit: impacts.length > 0,
		caps,
		topTicks,
		axisTicks,
		guides,
		yTicks: ticksTo(ymax, 4),
		every: labelEvery(n, iw, 56),
		vals,
		n,
		strikeWindow: SPIKE_STRIKE
	};
}
