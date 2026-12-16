import { expect, test } from 'vitest';
import { barGeometry, type BarGeoInput } from './barGeometry.js';
import { BAR_SHIFT } from './samples.js';
import { LIVE, REST, jitter, reach, riseEnd, staggerOf } from './spike.js';

const input: BarGeoInput = {
	rows: BAR_SHIFT,
	series: [
		{ key: 'core', label: 'CORE' },
		{ key: 'aux', label: 'AUX' }
	],
	width: 560,
	height: 240,
	axes: false,
	highlight: new Set([3]),
	spikeScale: 2.8,
	clock: REST
};

test('levels follow warn and alert', () => {
	const g = barGeometry({ ...input, warn: 100, alert: 140 });
	expect(g.level(0)).toBeUndefined();
	expect(g.level(7)).toBe('warn');
	const a = barGeometry({ ...input, warn: 100, alert: 130 });
	expect(a.level(13)).toBe('alert');
});

test('highlighted columns leave the plate and get capsules', () => {
	const g = barGeometry(input);
	expect(g.plate.some((p) => p.i === 3)).toBe(false);
	expect(g.caps).toHaveLength(1);
	expect(g.caps[0].pills.length).toBeGreaterThan(0);
});

test('stacked bars sit on one another inside the plot', () => {
	const g = barGeometry(input);
	const [a, b] = g.bars[0];
	expect(b.y + b.h).toBeCloseTo(a.y);
	expect(a.y + a.h).toBeCloseTo(g.base);
});

test('spike lands every column near the ceiling', () => {
	const rest = barGeometry({ ...input, spike: false });
	const live = barGeometry({ ...input, spike: true, clock: LIVE });
	const top = (g: typeof rest, i: number) => g.base - g.bars[i].reduce((a, b) => a + b.h, 0);
	expect(top(live, 0)).toBeLessThan(top(rest, 0));
	expect(rest.impacts).toHaveLength(0);
});

test('spike helpers', () => {
	expect(jitter(3, 0)).toBe(0.5);
	expect(jitter(3, 5)).toBe(jitter(3, 5));
	expect(reach(0)).toBeCloseTo(0.94);
	expect(staggerOf(14)).toBeCloseTo(150 / 13);
	expect(staggerOf(1)).toBe(26);
	expect(riseEnd(14)).toBeGreaterThan(190);
});
