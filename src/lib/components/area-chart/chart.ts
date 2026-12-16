import type { AreaCurve, AreaDatum, AreaSeries, AreaTone } from './types.js';

export type Pt = [number, number];

const f = (n: number) => n.toFixed(1);

/** Monotone cubic (Fritsch-Carlson): smooth, never overshoots the data. */
export function monotonePath(p: Pt[]): string {
	const n = p.length;
	if (n < 2) return '';
	if (n === 2) return `M${p[0][0]},${p[0][1]}L${p[1][0]},${p[1][1]}`;
	const dx: number[] = [];
	const m: number[] = [];
	for (let i = 0; i < n - 1; i++) {
		dx.push(p[i + 1][0] - p[i][0]);
		m.push((p[i + 1][1] - p[i][1]) / (dx[i] || 1));
	}
	const t: number[] = [m[0]];
	for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
	t.push(m[n - 2]);
	for (let i = 0; i < n - 1; i++) {
		if (m[i] === 0) {
			t[i] = 0;
			t[i + 1] = 0;
			continue;
		}
		const a = t[i] / m[i];
		const b = t[i + 1] / m[i];
		const h = a * a + b * b;
		if (h > 9) {
			const k = 3 / Math.sqrt(h);
			t[i] = k * a * m[i];
			t[i + 1] = k * b * m[i];
		}
	}
	let d = `M${f(p[0][0])},${f(p[0][1])}`;
	for (let i = 0; i < n - 1; i++) {
		const h = dx[i] / 3;
		d += `C${f(p[i][0] + h)},${f(p[i][1] + t[i] * h)} ${f(p[i + 1][0] - h)},${f(p[i + 1][1] - t[i + 1] * h)} ${f(p[i + 1][0])},${f(p[i + 1][1])}`;
	}
	return d;
}

export function linePath(p: Pt[], curve: AreaCurve): string {
	if (!p.length) return '';
	if (curve === 'natural') return monotonePath(p);
	if (curve === 'step') {
		let d = `M${f(p[0][0])},${f(p[0][1])}`;
		for (let i = 1; i < p.length; i++) {
			const mx = (p[i - 1][0] + p[i][0]) / 2;
			d += `H${f(mx)}V${f(p[i][1])}`;
		}
		return d + `H${f(p[p.length - 1][0])}`;
	}
	return p.map((q, i) => `${i ? 'L' : 'M'}${f(q[0])},${f(q[1])}`).join('');
}

/** The area between an upper line and a lower line, both left to right. */
export function bandPath(top: Pt[], base: Pt[], curve: AreaCurve): string {
	const up = linePath(top, curve);
	const back = linePath([...base].reverse(), curve).replace(/^M/, 'L');
	return `${up}${back}Z`;
}

/** Round a maximum up to 1, 2, 2.5, 5 or 10 times a power of ten. */
export const niceMax = (v: number) => {
	if (v <= 0) return 1;
	const e = Math.pow(10, Math.floor(Math.log10(v)));
	const r = v / e;
	return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * e;
};

/** Index of the x closest to `x`. */
export function nearestIndex(xs: number[], x: number): number {
	let best = 0;
	let bd = Infinity;
	xs.forEach((gx, i) => {
		const d = Math.abs(gx - x);
		if (d < bd) {
			bd = d;
			best = i;
		}
	});
	return best;
}

export const defaultFormatX = (v: number | string) => String(v);
export const defaultFormatY = (v: number) =>
	Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v));

/** The series colour: its own tone, else the next in the chart's cycle. */
export const toneOf = (s: AreaSeries, k: number, cycle: AreaTone[]): AreaTone =>
	s.tone ?? cycle[k % cycle.length];

/** Tick values from 0 to `max`, `count` intervals. */
export const ticksTo = (max: number, count: number) =>
	Array.from({ length: count + 1 }, (_, i) => (max * i) / count);

/** Label every n-th x so labels keep `gap` px apart. */
export const labelEvery = (n: number, width: number, gap: number) =>
	Math.max(1, Math.ceil(n / Math.max(2, Math.floor(width / gap))));

/** Rows kept by a range toggle (`0` keeps everything). */
export const sliceRange = (data: AreaDatum[], points: number) =>
	points ? data.slice(-points) : data;
