/** How far the far edge of a tube lags its near edge, in radians. */
export const TUBE_DEPTH = 1.25;
const TRAVEL = 1.55;

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export interface PlotArea {
	top: number;
	bottom: number;
	middle: number;
	/** Wave height above the middle, in pixels. */
	amplitude: number;
}

export function plotArea(h: number, rails: boolean, axis: boolean, amplitude: number): PlotArea {
	const top = rails ? 24 : 12;
	const bottom = h - (axis ? 30 : rails ? 14 : 12);
	return {
		top,
		bottom,
		middle: (top + bottom) / 2,
		amplitude: (bottom - top) * Math.max(0, Math.min(0.5, amplitude))
	};
}

/** Wave angle at `u` (0 to 1 across the plot) after `t` seconds. */
export const waveAngle = (u: number, t: number, cycles: number, offset: number) =>
	u * Math.PI * 2 * cycles - t * TRAVEL + offset;

/** Angle between the offset tube and the signal. */
export const phaseDrift = (phase: number) => (phase / 50) * 1.15;

/** Axis values with their position across the plot, 0 to 1. */
export function axisTicks(min: number, max: number, step: number): { value: number; at: number }[] {
	if (!(step > 0) || !(max > min)) return [];
	const count = Math.min(200, Math.floor((max - min) / step + 1e-9));
	return Array.from({ length: count + 1 }, (_, i) => {
		const value = Number((min + i * step).toFixed(6));
		return { value, at: 0.06 + ((value - min) / (max - min)) * 0.88 };
	});
}
