import { expect, test } from 'vitest';
import { gaugeText, percentOf } from './gauge.js';

test('percentOf clamps to the range and survives an empty range', () => {
	expect(percentOf(50, 0, 200)).toBe(25);
	expect(percentOf(-5, 0, 10)).toBe(0);
	expect(percentOf(99, 0, 10)).toBe(100);
	expect(percentOf(5, 5, 5)).toBe(0);
});

test('gaugeText uses the custom format when given', () => {
	expect(gaugeText(1, 0, 3)).toBe('33%');
	expect(gaugeText(3, 0, 4, (v, d) => `${v}/${d.max} ${d.percent}`)).toBe('3/4 75');
});
