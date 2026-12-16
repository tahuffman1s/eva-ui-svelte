import { expect, test } from 'vitest';
import { FRAME_MS, layoutWall, mulberry32, tileSize } from './wall.js';

test('the seeded generator repeats and stays in 0..1', () => {
	const a = mulberry32(1995);
	const b = mulberry32(1995);
	for (let i = 0; i < 50; i++) {
		const v = a();
		expect(v).toBe(b());
		expect(v).toBeGreaterThanOrEqual(0);
		expect(v).toBeLessThan(1);
	}
});

test('tile size is clamped', () => {
	expect(tileSize(200)).toBe(96);
	expect(tileSize(1600)).toBeCloseTo(1600 / 8.2);
	expect(tileSize(4000)).toBe(210);
});

test('the same seed gives the same wall, every tile on a frame boundary within the ignite time', () => {
	const a = layoutWall(1600, 900, 1995, 'scatter', 2800);
	const b = layoutWall(1600, 900, 1995, 'scatter', 2800);
	expect(a).toEqual(b);
	expect(a.tiles.length).toBeGreaterThan(30);
	for (const t of a.tiles) {
		expect(t.delay % FRAME_MS).toBe(0);
		expect(t.delay).toBeLessThanOrEqual(2800);
	}
	expect(layoutWall(1600, 900, 7, 'scatter', 2800)).not.toEqual(a);
});

test('a sweep from the left lights the left edge before the right', () => {
	const { tiles } = layoutWall(1600, 900, 1, 'left', 2000);
	const left = tiles.filter((t) => t.x < 200);
	const right = tiles.filter((t) => t.x > 1300);
	const mean = (l: typeof tiles) => l.reduce((s, t) => s + t.delay, 0) / l.length;
	expect(mean(left)).toBeLessThan(mean(right));
});

test('zero ignite time lights everything at once', () => {
	const { tiles } = layoutWall(800, 600, 1, 'center', 0);
	expect(tiles.every((t) => t.delay === 0)).toBe(true);
});
