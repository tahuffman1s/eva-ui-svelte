import { expect, test } from 'vitest';
import {
	aggregate,
	buildReading,
	clamp,
	initialReading,
	LEVEL,
	levels,
	nextState,
	offsetAt,
	resolve,
	signed,
	slipAt,
	SYNC_STEP,
	syncPreset,
	tickLabel,
	vnoise,
	wrapDeg,
	type Sim
} from './model.js';

test('wrapDeg folds into -180..180 and keeps +180', () => {
	expect(wrapDeg(190)).toBe(-170);
	expect(wrapDeg(-190)).toBe(170);
	expect(wrapDeg(540)).toBe(180);
	expect(wrapDeg(-180)).toBe(180);
	expect(wrapDeg(0)).toBe(0);
});

test('clamp and vnoise stay in range', () => {
	expect(clamp(5, 0, 3)).toBe(3);
	expect(clamp(-1, 0, 3)).toBe(0);
	for (let i = 0; i < 200; i++) {
		const v = vnoise(i * 0.37, 3);
		expect(v).toBeGreaterThanOrEqual(-1);
		expect(v).toBeLessThanOrEqual(1);
	}
	expect(vnoise(2.5, 1)).toBe(vnoise(2.5, 1));
});

test('signed and tickLabel use a true minus', () => {
	expect(signed(1.234)).toBe('+1.2');
	expect(signed(-3.44)).toBe('−3.4');
	expect(signed(-0.01)).toBe('0.0');
	expect(tickLabel(0)).toBe('±0');
	expect(tickLabel(30)).toBe('+30');
	expect(tickLabel(-30)).toBe('−30');
});

test('presets: six links per level, berserk is lost and faster', () => {
	for (const a of ['standby', 'contact', 'critical', 'berserk'] as const) {
		expect(syncPreset(a).channels).toHaveLength(6);
	}
	expect(syncPreset('standby').scenario).toBe('locked');
	expect(syncPreset('critical').scenario).toBe('drifting');
	expect(syncPreset('berserk').scenario).toBe('lost');
	expect(syncPreset('berserk').duration).toBe(3000);
	expect(syncPreset('contact').threshold).toBe(30);
});

test('resolve fills defaults', () => {
	const [c] = resolve([{ id: 'a', label: 'A' }], 2);
	expect(c).toEqual({
		id: 'a',
		label: 'A',
		frequency: 2,
		amplitude: 1,
		phase: 0,
		noise: 1.2,
		target: 0,
		drift: 0
	});
});

test('initial reading: in phase is 100%, controlled offsets find the worst channel', () => {
	const ch = resolve(
		[
			{ id: 'a', label: 'A' },
			{ id: 'b', label: 'B' }
		],
		1
	);
	expect(initialReading(ch).ratio).toBe(100);
	const r = initialReading(ch, { a: 0, b: 90 });
	expect(r.ratio).toBeCloseTo(50);
	expect(r.worst.id).toBe('b');
	expect(r.worst.ms).toBeCloseTo(250);
	const lim = initialReading(resolve([{ id: 'a', label: 'A' }], 1), { a: 30 });
	expect(lim.ratio).toBeCloseTo(86.6, 1);
});

test('states step with hysteresis', () => {
	expect(nextState('lock', 10, 30)).toBe('lock');
	expect(nextState('lock', 16, 30)).toBe('drift');
	expect(nextState('lock', 31, 30)).toBe('out');
	// leaving drift needs a margin under half the limit
	expect(nextState('drift', 14.5, 30)).toBe('drift');
	expect(nextState('drift', 12, 30)).toBe('lock');
	// leaving out needs a margin under the limit
	expect(nextState('out', 29, 30)).toBe('out');
	expect(nextState('out', 27, 30)).toBe('drift');
	expect(nextState('out', 5, 30)).toBe('lock');
	expect(aggregate(['lock', 'drift'])).toBe('drift');
	expect(aggregate(['drift', 'out'])).toBe('out');
	expect(aggregate([])).toBe('lock');
});

function sim(scenario: keyof typeof LEVEL, target = 40, drift = 0): Sim {
	const ch = resolve([{ id: 'a', label: 'A', target, drift, noise: 0 }], 1);
	const lv = LEVEL[scenario];
	return {
		ch,
		seg: { t0: 0, T: 0, s0: lv.s, s1: lv.s, l0: lv.l, l1: lv.l, w0: [0] },
		scenario,
		hist: [new Float32Array(20)],
		lastT: 0,
		st: ['lock'],
		agg: 'lock',
		lastText: -1
	};
}

test('offsetAt: locked sits at the phase, drifting at the target, controlled is exact', () => {
	expect(offsetAt(sim('locked'), 0, 5, undefined)).toBeCloseTo(0);
	expect(offsetAt(sim('drifting'), 0, 5, undefined)).toBeCloseTo(40);
	expect(offsetAt(sim('drifting'), 0, 5, undefined, 2)).toBeCloseTo(80);
	expect(offsetAt(sim('locked'), 0, 5, { a: 200 })).toBe(-160);
});

test('a scenario transition eases between the levels', () => {
	const seg = { t0: 0, T: 2, s0: 0, s1: 1, l0: 0, l1: 0, w0: [0] };
	expect(levels(seg, -1).s).toBe(0);
	expect(levels(seg, 1).s).toBeCloseTo(0.5);
	expect(levels(seg, 5).s).toBe(1);
	expect(levels({ ...seg, T: 0 }, 0).s).toBe(1);
});

test('lost slips at the channel drift rate once the transition is done', () => {
	const s = sim('lost', 0, 10);
	const e = levels(s.seg, 3).e;
	expect(slipAt(s.seg, s.ch[0], 0, 3, e)).toBeCloseTo(30);
	expect(slipAt(s.seg, s.ch[0], 0, 6, levels(s.seg, 6).e)).toBeCloseTo(60);
});

test('buildReading reports ratio, worst, drift and out ids', () => {
	const ch = resolve(
		[
			{ id: 'a', label: 'A' },
			{ id: 'b', label: 'B' }
		],
		1
	);
	const N = 40;
	const hist = ch.map((_, k) => {
		const h = new Float32Array(N);
		// channel b ramps 20 degrees over the last second
		for (let j = 0; j < N; j++) h[j] = k === 1 ? 20 * (j / (1 / SYNC_STEP)) : 0;
		return h;
	});
	const off = [0, 40];
	const r = buildReading(ch, off, hist, ['lock', 'out'], 'out');
	expect(r.worst.id).toBe('b');
	expect(r.out).toEqual(['b']);
	expect(r.state).toBe('out');
	expect(r.fastest.id).toBe('b');
	expect(r.drift).toBeCloseTo(20);
	expect(r.ratio).toBeCloseTo((100 + Math.cos((40 * Math.PI) / 180) * 100) / 2);
	expect(r.offsets).toEqual({ a: 0, b: 40 });
});
