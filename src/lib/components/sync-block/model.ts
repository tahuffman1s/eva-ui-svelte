/**
 * The pure maths behind the sync parts: presets, phase wrapping, easing,
 * noise, formatting and the per-channel simulation. No framework code here;
 * the clock that drives it is in sync-model.svelte.ts.
 */
import type {
	ResolvedSyncChannel,
	SyncAlert,
	SyncChannel,
	SyncReading,
	SyncScenario,
	SyncState
} from './types.js';

const LINKS = ['LINK 01', 'LINK 02', 'LINK 03', 'LINK 04', 'LINK 05', 'LINK 06'];

/** Per alert: target offsets, slip rates, noise. */
const PRESET_TABLE: Record<
	SyncAlert,
	{ target: number[]; drift: number[]; noise: number; scenario: SyncScenario }
> = {
	standby: {
		target: [6, -9, 14, -7, 11, 8],
		drift: [6, -9, 14, -5, 11, -8],
		noise: 0.9,
		scenario: 'locked'
	},
	contact: {
		target: [5, -9, 21, -12, 17, 7],
		drift: [6, -9, 14, -5, 11, -8],
		noise: 1.2,
		scenario: 'drifting'
	},
	critical: {
		target: [9, -17, 47, -24, 36, 13],
		drift: [8, -12, 18, -7, 15, -10],
		noise: 1.6,
		scenario: 'drifting'
	},
	berserk: {
		target: [58, -84, 126, -42, 104, -146],
		drift: [14, -22, 31, -9, 26, -18],
		noise: 3,
		scenario: 'lost'
	}
};

const AMPS = [1, 0.94, 0.97, 0.9, 0.96, 0.92];
const FREQ_SKEW = [0, 0.01, -0.015, 0.02, -0.01, 0.015];

/**
 * Channels, scenario and limit for an alert level: all locked; slightly
 * drifting, every channel inside the limit; drifting with two channels past
 * the limit; lost, every channel slipping.
 */
export function syncPreset(alert: SyncAlert): {
	channels: SyncChannel[];
	scenario: SyncScenario;
	threshold: number;
	duration: number;
} {
	const row = PRESET_TABLE[alert];
	return {
		channels: LINKS.map((label, i) => ({
			id: `l${i + 1}`,
			label,
			frequency: 1 + FREQ_SKEW[i],
			amplitude: AMPS[i],
			noise: row.noise,
			target: row.target[i],
			drift: row.drift[i]
		})),
		scenario: row.scenario,
		threshold: 30,
		duration: alert === 'berserk' ? 3000 : 6000
	};
}

/* ---- maths ---- */
/** History sample period, s. */
export const SYNC_STEP = 0.05;
/** Readings update rate, s. */
export const TEXT_EVERY = 0.12;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const wrapDeg = (d: number) => {
	const r = ((((d + 180) % 360) + 360) % 360) - 180;
	return r === -180 ? 180 : r;
};
export const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/** Integral of ease from 0 to u. */
export const easeInt = (u: number) => {
	const x = clamp(u, 0, 1);
	return x * x * x - (x * x * x * x) / 2;
};
const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** Smooth value noise in -1..1. */
export const vnoise = (t: number, seed: number) => {
	const i = Math.floor(t);
	const f = t - i;
	const a = hash(i + seed * 57.3);
	const b = hash(i + 1 + seed * 57.3);
	return (a + (b - a) * f * f * (3 - 2 * f)) * 2 - 1;
};

/* ---- formatting ---- */
/** "+1.2", "−3.4", "0.0" (true minus sign). */
export const signed = (v: number, digits = 1) => {
	const r = v.toFixed(digits);
	if (Number(r) === 0) return (0).toFixed(digits);
	return v > 0 ? `+${r}` : r.replace('-', '−');
};
/** "±0", "+30", "−30". */
export const tickLabel = (v: number) => (v === 0 ? '±0' : v > 0 ? `+${v}` : `−${-v}`);

/* ---- simulation ---- */
export const LEVEL: Record<SyncScenario, { s: number; l: number }> = {
	locked: { s: 0, l: 0 },
	drifting: { s: 1, l: 0 },
	lost: { s: 1, l: 1 }
};

export type Seg = {
	t0: number;
	T: number;
	s0: number;
	s1: number;
	l0: number;
	l1: number;
	w0: number[];
};

export const levels = (seg: Seg, t: number) => {
	const e = seg.T > 0 ? ease((t - seg.t0) / seg.T) : t >= seg.t0 ? 1 : 0;
	return { s: seg.s0 + (seg.s1 - seg.s0) * e, l: seg.l0 + (seg.l1 - seg.l0) * e, e };
};
const lossInt = (seg: Seg, t: number) => {
	const d = Math.max(0, t - seg.t0);
	const tail = seg.T > 0 ? seg.T * easeInt(d / seg.T) + Math.max(0, d - seg.T) : d;
	return seg.l0 * d + (seg.l1 - seg.l0) * tail;
};
/** Accumulated slip of channel k (unwrapped degrees). */
export const slipAt = (seg: Seg, ch: ResolvedSyncChannel, k: number, t: number, e: number) =>
	seg.l1 > 0 ? (seg.w0[k] ?? 0) + ch.drift * lossInt(seg, t) : (seg.w0[k] ?? 0) * (1 - e);

export type Sim = {
	ch: ResolvedSyncChannel[];
	seg: Seg;
	scenario: SyncScenario;
	hist: Float32Array[];
	/** Time of the newest history sample, s. */
	lastT: number;
	st: SyncState[];
	agg: SyncState;
	lastText: number;
};

export function offsetAt(
	sim: Sim,
	k: number,
	t: number,
	controlled: Record<string, number> | undefined,
	spread = 1
) {
	const ch = sim.ch[k];
	if (controlled) return wrapDeg(controlled[ch.id] ?? 0);
	const { s, l, e } = levels(sim.seg, t);
	const jitter =
		ch.noise * (1 + 3 * l) * (0.65 * vnoise(t * 0.7, k + 1) + 0.35 * vnoise(t * 5, k + 11));
	return wrapDeg(ch.phase + spread * (s * ch.target + slipAt(sim.seg, ch, k, t, e)) + jitter);
}

export const resolve = (list: SyncChannel[], frequency: number): ResolvedSyncChannel[] =>
	list.map((c) => ({
		id: c.id,
		label: c.label,
		frequency: c.frequency ?? frequency,
		amplitude: c.amplitude ?? 1,
		phase: c.phase ?? 0,
		noise: c.noise ?? 1.2,
		target: c.target ?? 0,
		drift: c.drift ?? 0
	}));

export function initialReading(
	ch: ResolvedSyncChannel[],
	offsets?: Record<string, number>
): SyncReading {
	const off = ch.map((c) => (offsets ? wrapDeg(offsets[c.id] ?? 0) : 0));
	let worst = 0;
	let sum = 0;
	off.forEach((o, k) => {
		sum += Math.max(0, Math.cos((o * Math.PI) / 180));
		if (Math.abs(o) > Math.abs(off[worst])) worst = k;
	});
	const wc = ch[worst];
	return {
		ratio: ch.length ? (sum / ch.length) * 100 : 100,
		worst: {
			id: wc?.id ?? '',
			label: wc?.label ?? '',
			offset: off[worst] ?? 0,
			ms: wc ? ((off[worst] ?? 0) / 360 / wc.frequency) * 1000 : 0
		},
		drift: 0,
		fastest: { id: ch[0]?.id ?? '', label: ch[0]?.label ?? '' },
		out: [],
		state: 'lock',
		states: Object.fromEntries(ch.map((c) => [c.id, 'lock' as SyncState])),
		offsets: Object.fromEntries(ch.map((c, k) => [c.id, off[k]]))
	};
}

/** One channel's next state, stepped with hysteresis so noise cannot make it chatter. */
export function nextState(prev: SyncState, a: number, lim: number): SyncState {
	const warn = lim / 2;
	const hyst = Math.max(1, lim * 0.06);
	if (prev === 'out') return a > lim - hyst ? 'out' : a > warn ? 'drift' : 'lock';
	if (prev === 'drift') return a > lim ? 'out' : a < warn - hyst ? 'lock' : 'drift';
	return a > lim ? 'out' : a > warn ? 'drift' : 'lock';
}

export const aggregate = (st: SyncState[]): SyncState =>
	st.includes('out') ? 'out' : st.includes('drift') ? 'drift' : 'lock';

/** The readings for one frame: sync ratio, worst channel, fastest drift, states. */
export function buildReading(
	ch: ResolvedSyncChannel[],
	off: number[],
	hist: Float32Array[],
	st: SyncState[],
	agg: SyncState
): SyncReading {
	const N = hist[0]?.length ?? 0;
	let worst = 0;
	let sumCos = 0;
	for (let k = 0; k < ch.length; k++) {
		sumCos += Math.max(0, Math.cos((off[k] * Math.PI) / 180));
		if (Math.abs(off[k]) > Math.abs(off[worst])) worst = k;
	}
	const back = Math.min(N - 1, Math.round(1 / SYNC_STEP));
	let fast = 0;
	let rate = 0;
	for (let k = 0; k < ch.length; k++) {
		const r = wrapDeg(hist[k][N - 1] - hist[k][N - 1 - back]) / (back * SYNC_STEP);
		if (Math.abs(r) > Math.abs(rate)) {
			rate = r;
			fast = k;
		}
	}
	const wc = ch[worst];
	const ms = wc ? (off[worst] / 360 / wc.frequency) * 1000 : 0;
	return {
		ratio: ch.length ? (sumCos / ch.length) * 100 : 100,
		worst: { id: wc?.id ?? '', label: wc?.label ?? '', offset: off[worst] ?? 0, ms },
		drift: rate,
		fastest: { id: ch[fast]?.id ?? '', label: ch[fast]?.label ?? '' },
		out: ch.filter((_, k) => st[k] === 'out').map((c) => c.id),
		state: agg,
		states: Object.fromEntries(ch.map((c, k) => [c.id, st[k]])),
		offsets: Object.fromEntries(ch.map((c, k) => [c.id, off[k]]))
	};
}
