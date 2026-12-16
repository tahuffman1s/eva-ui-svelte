import { expect, test } from 'vitest';
import { autoplayFrame, inWallOrder } from './autoplay.js';
import { BARS, CONNECTORS_ORDER, CONNECTORS_SWEEP_MS, CONNECTORS_TOTAL } from './geometry.js';
import { connectorsPreset } from './presets.js';
import { WIRING } from './wiring.js';

test('the wall matches upstream in size', () => {
	expect(CONNECTORS_TOTAL).toBe(95);
	expect(new Set(CONNECTORS_ORDER).size).toBe(95);
	expect(Math.max(...BARS.map((bar) => bar.delay))).toBeLessThan(CONNECTORS_SWEEP_MS);
});

test('presets sever more connectors as the level rises', () => {
	const sizes = (['standby', 'contact', 'critical', 'berserk'] as const).map(
		(level) => connectorsPreset(level).length
	);
	expect(sizes[0]).toBe(95);
	expect(sizes[2]).toBe(62);
	expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
});

test('every trace has finite coordinates', () => {
	for (const { d } of WIRING.traces) expect(d).not.toMatch(/NaN|undefined/);
});

test('wall order runs column by column, top to bottom', () => {
	expect(inWallOrder(['k1', 'a2', 'b0', 'a0'])).toEqual(['a0', 'a2', 'b0', 'k1']);
});

test('autoplay rests, severs from the left, rests, seats from the left, and loops', () => {
	const frames = Array.from({ length: 10 }, (_, tick) =>
		autoplayFrame(['a', 'b', 'c'], tick, 2, 1).join('')
	);
	expect(frames).toEqual(['abc', 'abc', 'bc', 'c', '', '', 'a', 'ab', 'abc', 'abc']);
});
