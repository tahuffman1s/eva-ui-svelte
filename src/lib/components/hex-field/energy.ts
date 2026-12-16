/** Energy of a cell, 0 to 1. `nx` and `ny` are its position as a share of the field. */

export interface Ripple {
	x: number;
	y: number;
	/** Start time in milliseconds. */
	t: number;
}

export const RIPPLE_MS = 1100;

/** A tight, slowly pulsing cluster near the centre. */
export function operationEnergy(nx: number, ny: number, t: number, strength: number): number {
	const distance = Math.hypot((nx - 0.5) * 1.05, (ny - 0.43) * 1.05);
	const pulse = 0.012 * Math.sin(t * 2.6 + nx * 6 + ny * 5);
	return Math.max(0, 1 - distance / (0.08 + strength * 0.065 + pulse));
}

/** A swaying three-lobed body with a satellite at the lower right and scatter at the left. */
export function breachEnergy(nx: number, ny: number, t: number, strength: number): number {
	const swayX = 0.018 * Math.sin(t * 1.4);
	const swayY = 0.015 * Math.cos(t * 1.1);
	const d1 = Math.hypot((nx - (0.43 + swayX)) * 1.15, (ny - (0.48 + swayY)) * 0.92);
	const d2 = Math.hypot((nx - (0.37 - swayX * 0.6)) * 1.35, (ny - 0.3) * 1.15);
	const d3 = Math.hypot((nx - (0.55 + swayX * 0.5)) * 1.15, (ny - 0.56) * 1.2);
	const satellite = Math.hypot((nx - 0.77) * 1.25, (ny - 0.73) * 1.25);
	const scatter = Math.hypot((nx - 0.16) * 1.5, (ny - 0.36) * 1.1);
	const warp = 0.032 * Math.sin(nx * 14 + t * 1.8) * Math.cos(ny * 12 - t * 1.3);
	const s = 0.68 + strength * 0.56;
	return Math.max(
		0,
		1 - (d1 + warp) / (0.29 * s),
		1 - (d2 + warp) / (0.22 * s),
		1 - (d3 + warp) / (0.22 * s),
		(1 - satellite / (0.125 * s)) * 0.94,
		(1 - scatter / (0.12 * s)) * 0.38
	);
}

/** Glow around the pointer. */
export function pointerEnergy(nx: number, ny: number, x: number, y: number, peak: number): number {
	return Math.max(0, 1 - Math.hypot(nx - x, ny - y) / 0.15) * peak;
}

/** A ring that widens and fades over `RIPPLE_MS`. */
export function rippleEnergy(nx: number, ny: number, ripple: Ripple, now: number): number {
	const age = (now - ripple.t) / RIPPLE_MS;
	const offset = Math.abs(Math.hypot(nx - ripple.x, ny - ripple.y) - age * 0.42);
	return Math.max(0, 1 - offset / 0.065) * (1 - age) * 0.92;
}
