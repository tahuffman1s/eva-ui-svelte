import { expect, test } from 'vitest';
import { lineGeometry } from './lineGeometry.js';
import { LINE_MONTHS, lineTrace } from './samples.js';

const base = {
	data: LINE_MONTHS,
	series: [{ key: 'sync', label: 'SYNC' }],
	width: 500,
	height: 260,
	ticks: 6,
	curve: 'linear' as const
};

test('the alarm trips only at or past the limit', () => {
	expect(lineGeometry({ ...base, limit: 80 }).tripped).toBe(false);
	expect(lineGeometry({ ...base, limit: 71 }).tripped).toBe(true);
	expect(lineGeometry(base).tripped).toBe(false);
});

test('max fixes the scale and values clamp to it', () => {
	const g = lineGeometry({ ...base, max: 50 });
	expect(g.yTicks.at(-1)).toBe(50);
	expect(g.lines[0].at(-1)?.[1]).toBeCloseTo(g.padT);
	expect(g.minor).toHaveLength(25);
});

test('lineTrace is deterministic and bounded', () => {
	const t = lineTrace(64);
	expect(t).toEqual(lineTrace(64));
	expect(t).toHaveLength(64);
	expect(Math.max(...t.map((r) => Number(r.link)))).toBeLessThan(12);
});
