import { expect, test } from 'vitest';
import { areaGeometry } from './areaGeometry.js';
import { bandPath, linePath, labelEvery, monotonePath, nearestIndex, niceMax } from './chart.js';
import { AREA_MONTHS, areaDays } from './samples.js';

test('niceMax rounds up to 1, 2, 2.5, 5, 10', () => {
	expect(niceMax(0)).toBe(1);
	expect(niceMax(0.9)).toBe(1);
	expect(niceMax(1.5)).toBe(2);
	expect(niceMax(2.2)).toBe(2.5);
	expect(niceMax(321)).toBe(500);
	expect(niceMax(7000)).toBe(10000);
});

test('linePath draws each curve kind', () => {
	const p: [number, number][] = [
		[0, 10],
		[10, 0],
		[20, 5]
	];
	expect(linePath(p, 'linear')).toBe('M0.0,10.0L10.0,0.0L20.0,5.0');
	expect(linePath(p, 'step')).toBe('M0.0,10.0H5.0V0.0H15.0V5.0H20.0');
	expect(linePath(p, 'natural').startsWith('M0.0,10.0C')).toBe(true);
	expect(linePath([], 'linear')).toBe('');
});

test('monotone paths keep the curve inside the data range', () => {
	const pts: [number, number][] = [
		[0, 0],
		[10, 0],
		[20, 100]
	];
	const nums = (monotonePath(pts).match(/-?\d+\.\d/g) ?? []).map(Number);
	const ys = nums.filter((_, i) => i % 2 === 1);
	expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
	expect(monotonePath([[1, 1]])).toBe('');
	expect(
		monotonePath([
			[0, 1],
			[2, 3]
		])
	).toBe('M0,1L2,3');
});

test('bandPath closes the shape', () => {
	const d = bandPath(
		[
			[0, 0],
			[10, 0]
		],
		[
			[0, 5],
			[10, 5]
		],
		'linear'
	);
	expect(d).toBe('M0.0,0.0L10.0,0.0L10.0,5.0L0.0,5.0Z');
});

test('nearestIndex and labelEvery', () => {
	expect(nearestIndex([0, 10, 20], 14)).toBe(1);
	expect(labelEvery(90, 500, 72)).toBe(15);
	expect(labelEvery(3, 500, 72)).toBe(1);
});

test('areaGeometry stacks and expands', () => {
	const base = {
		rows: AREA_MONTHS,
		series: [
			{ key: 'sync', label: 'S' },
			{ key: 'field', label: 'F' }
		],
		width: 500,
		height: 220,
		axes: true,
		stacked: false,
		expanded: false,
		curve: 'linear' as const
	};
	const flat = areaGeometry(base);
	const stack = areaGeometry({ ...base, stacked: true });
	expect(flat.padL).toBe(40);
	expect(stack.bands[1].top[0][1]).toBeLessThan(flat.bands[1].top[0][1]);
	const ex = areaGeometry({ ...base, expanded: true });
	expect(ex.ticks[4]).toBe(1);
	expect(ex.bands[1].top.every(([, y]) => Math.abs(y - ex.y(1)) < 1e-9)).toBe(true);
});

test('areaDays is deterministic', () => {
	expect(areaDays(5)).toEqual(areaDays(5));
	expect(areaDays(90)).toHaveLength(90);
});
