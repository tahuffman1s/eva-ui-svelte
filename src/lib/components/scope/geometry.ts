import { clamp, vnoise } from '../sync-block/model.js';
import type { ResolvedSyncChannel } from '../sync-block/types.js';

/* Geometry, viewBox units. */
export const SCOPE_W = 480;
export const SCOPE_H = 266;
export const SX0 = 0;
export const SX1 = 480;
export const SY0 = 30;
export const SY1 = 226;
export const NUM_Y = 248;
export const SCOPE_N = 240;

const MID = (SY0 + SY1) / 2;
const HALF = ((SY1 - SY0) / 2) * 0.74;
const sx = (j: number) => SX0 + (j / (SCOPE_N - 1)) * (SX1 - SX0);
export const phaseAt = (j: number) => -2 * Math.PI * 2 + (j / (SCOPE_N - 1)) * 4 * Math.PI * 2;

/** The reference never moves. */
export const REF_PATH = (() => {
	let d = '';
	for (let j = 0; j < SCOPE_N; j++)
		d += `${j ? 'L' : 'M'}${sx(j).toFixed(1)} ${(MID - Math.sin(phaseAt(j)) * HALF).toFixed(1)}`;
	return d;
})();

/** The path of one channel's trace at one frame. */
export function tracePath(
	c: ResolvedSyncChannel,
	k: number,
	frequency: number,
	offset: number,
	loss: number,
	t: number,
	controlled: boolean
) {
	const ratio = c.frequency / frequency;
	const ph = (offset * Math.PI) / 180;
	const jit = controlled ? 0 : Math.min(0.06, c.noise * 0.01);
	let d = '';
	for (let j = 0; j < SCOPE_N; j++) {
		const th = phaseAt(j);
		let y = c.amplitude * Math.sin(th * ratio + ph);
		if (loss > 0) y += loss * 0.34 * Math.sin(3 * th * ratio + t * (1.1 + k * 0.37) + k);
		if (jit) y += jit * vnoise(j * 0.9 + t * 24, k + 31);
		d += `${j ? 'L' : 'M'}${sx(j).toFixed(1)} ${(MID - clamp(y, -1.25, 1.25) * HALF).toFixed(1)}`;
	}
	return d;
}
