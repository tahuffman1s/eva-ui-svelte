import { expect, test } from 'vitest';
import { HARMONICS_SKIN } from '../../core/theme.js';
import { colorStyle, toneColor } from './colors.js';
import { axisTicks, plotArea, signed } from './wave.js';

test('signed marks positive numbers only', () => {
	expect([signed(-5), signed(0), signed(5)]).toEqual(['-5', '0', '+5']);
});

test('plotArea makes room for rails and axis, and caps the amplitude', () => {
	expect(plotArea(200, true, true, 0.5)).toEqual({
		top: 24,
		bottom: 170,
		middle: 97,
		amplitude: 73
	});
	expect(plotArea(200, false, false, 9).amplitude).toBe(88);
});

test('axisTicks covers the range without float drift', () => {
	const ticks = axisTicks(0, 1, 0.1);
	expect(ticks.map((tick) => tick.value)).toEqual([
		0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1
	]);
	expect(ticks[0].at).toBeCloseTo(0.06);
	expect(ticks[10].at).toBeCloseTo(0.94);
});

test('axisTicks survives a bad range and limits the count', () => {
	expect(axisTicks(0, 10, 0)).toEqual([]);
	expect(axisTicks(5, 5, 1)).toEqual([]);
	expect(axisTicks(0, 1e6, 1)).toHaveLength(201);
});

test('colorStyle writes only the colours given', () => {
	expect(colorStyle()).toBe('');
	expect(colorStyle({ signal: 'red' })).toBe(
		'--wf-main-1: red; --wf-main-2: red; --wf-main-3: red;'
	);
	expect(colorStyle({ offset: ['a', 'b'], rail: 'c' })).toBe(
		'--wf-rail: c; --wf-offset: a; --wf-offset-alert: b;'
	);
});

test('toneColor turns the offset swatch to its alert colour', () => {
	const skin = HARMONICS_SKIN.original;
	expect(toneColor('offset', skin, false)).toContain(skin.trim[0]);
	expect(toneColor('offset', skin, true)).toContain('--wf-offset-alert');
});
