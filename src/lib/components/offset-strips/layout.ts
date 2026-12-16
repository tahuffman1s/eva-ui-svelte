import { clamp } from '../sync-block/model.js';

export const STRIP0 = 24;
export const ROW = 46;
export const SH = 36;
export const WIDE = { W: 1000, LABEL_W: 98, VAL_W: 76, TAG_W: 174, TAG_GAP: 14 };
/** Under this rendered width the 1000-unit drawing would shrink its type below
 * 7 px, so the strips are laid out again at one unit per pixel instead. */
export const COMPACT_BELOW = 560;

export const COMPACT = (boxW: number) => ({
	W: Math.max(boxW, 300),
	LABEL_W: 58,
	VAL_W: 58,
	TAG_W: 58,
	TAG_GAP: 8
});

/** Seconds ticks on the time axis. */
export function timeTickList(history: number, compact: boolean) {
	const step =
		history <= 6 ? (compact ? 2 : 1) : history <= 15 ? (compact ? 6 : 3) : compact ? 10 : 5;
	const out: number[] = [];
	for (let s = 0; s <= history + 1e-9; s += step) out.push(s);
	return out;
}

/** One strip's history as a path; a jump past 180 degrees lifts the pen. */
export function historyPath(h: Float32Array, k: number, x0: number, x1: number, range: number) {
	const N = h.length;
	const yc = STRIP0 + k * ROW + SH / 2;
	let d = '';
	let prev = 0;
	for (let j = 0; j < N; j++) {
		const v = h[j];
		const x = x0 + (j / (N - 1)) * (x1 - x0);
		const y = yc - (clamp(v, -range, range) / range) * (SH / 2);
		d += `${j === 0 || Math.abs(v - prev) > 180 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
		prev = v;
	}
	return d;
}
