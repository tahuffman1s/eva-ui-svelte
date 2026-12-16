import type { EvaHexFieldCurve } from './types.js';

/** How long a covered field holds before a looping spread starts again. */
const HOLD_SECONDS = 1.6;
const SEED = { x: 0.62, y: 0.34 };

export const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);

/** A stable pseudo-random number from 0 to 1 for a lattice point. */
export function hash2(x: number, y: number): number {
	let h = (x * 374761393 + y * 668265263) | 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x: number, y: number): number {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const xf = x - xi;
	const yf = y - yi;
	const u = xf * xf * (3 - 2 * xf);
	const v = yf * yf * (3 - 2 * yf);
	const a = hash2(xi, yi);
	const b = hash2(xi + 1, yi);
	const c = hash2(xi, yi + 1);
	const d = hash2(xi + 1, yi + 1);
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const fbm = (x: number, y: number) =>
	0.55 * valueNoise(x, y) +
	0.3 * valueNoise(x * 2.1 + 7.3, y * 2.1 - 3.1) +
	0.15 * valueNoise(x * 4.3 - 1.7, y * 4.3 + 5.9);

const sigmoid = (x: number) => 1 / (1 + Math.exp(-10 * (x - 0.5)));

const CURVES: Record<Exclude<EvaHexFieldCurve, (t: number) => number>, (t: number) => number> = {
	linear: (t) => t,
	exponential: (t) => (Math.pow(2, 6 * t) - 1) / 63,
	logistic: (t) => (sigmoid(t) - sigmoid(0)) / (sigmoid(1) - sigmoid(0)),
	'ease-out': (t) => 1 - Math.pow(1 - t, 3)
};

/** Share of the field covered after `t` (0 to 1) of the duration. */
export const reachAt = (curve: EvaHexFieldCurve, t: number) =>
	clamp01((typeof curve === 'function' ? curve : CURVES[curve])(t));

/** The reach at which the front takes a cell. Fixed, so a lit cell stays lit. */
export function cellThreshold(nx: number, ny: number): number {
	const distance = Math.hypot((nx - SEED.x) * 1.2, (ny - SEED.y) * 0.9);
	return distance * 1.35 - (fbm(nx * 5, ny * 4) - 0.5) * 0.9;
}

/**
 * Turns covered share into front reach. Ranking the thresholds of the visible
 * cells makes a share of 0.4 cover 40% of them, whatever the field's shape.
 */
export function frontReach(sorted: Float32Array, share: number): number {
	// A small cluster is lit at 0. Near 1 the whole body deepens to full heat.
	const cover = 0.006 + 0.994 * share;
	const rank = Math.min(sorted.length - 1, Math.floor(cover * (sorted.length - 1)));
	return sorted[rank] + 1e-4 + 0.3 * share ** 4;
}

export interface SpreadClock {
	/** Position along the duration, 0 to 1. */
	t: number;
	/** Seconds spent fully covered. */
	hold: number;
}

/** Moves the clock on by `dt` seconds. A loop holds when covered, then restarts. */
export function advance(
	clock: SpreadClock,
	dt: number,
	duration: number,
	loop: boolean
): SpreadClock {
	if (clock.t < 1) {
		return { t: Math.min(1, clock.t + dt / Math.max(0.1, duration)), hold: clock.hold };
	}
	if (!loop) return clock;
	const hold = clock.hold + dt;
	return hold >= HOLD_SECONDS ? { t: 0, hold: 0 } : { t: 1, hold };
}
