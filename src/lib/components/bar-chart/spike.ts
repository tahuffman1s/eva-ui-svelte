/** Spike timing, ms: each column's straight rise, the spread of the left-to-right cascade,
 *  the white strike on impact, and how often a landed column moves. */
export const SPIKE_RISE = 150;
export const SPIKE_SPREAD = 150;
export const SPIKE_STRIKE = 40;
export const SPIKE_JITTER_MS = 83;

export type SpikePhase = 'rest' | 'rise' | 'live';
export interface SpikeClock {
	phase: SpikePhase;
	t: number;
	tick: number;
}
export const REST: SpikeClock = { phase: 'rest', t: 0, tick: 0 };
export const LIVE: SpikeClock = { phase: 'live', t: Infinity, tick: 0 };

/** A repeatable 0..1 per column per tick; tick 0 is the landing itself. */
export const jitter = (i: number, tick: number) => {
	if (!tick) return 0.5;
	const x = Math.sin(i * 12.9898 + tick * 78.233) * 43758.5453;
	return x - Math.floor(x);
};

/** Delay between neighbouring columns' starts. */
export const staggerOf = (cols: number) => Math.min(26, SPIKE_SPREAD / Math.max(1, cols - 1));

/** When the rise is over and the columns go live. */
export const riseEnd = (cols: number) => (cols - 1) * staggerOf(cols) + SPIKE_RISE + SPIKE_STRIKE;

/** Where column `i` lands, as a share of the plot: 94% to 106%. */
export const reach = (i: number) => 0.94 + ((i * 37) % 11) / 80;
