import { expect, test } from 'vitest';
import { clockParts, countdownItems, drain, segmentsOn } from './sevenSeg.js';

test('segmentsOn lights the right segments', () => {
	expect(segmentsOn('8').every(Boolean)).toBe(true);
	expect(segmentsOn(' ').some(Boolean)).toBe(false);
	expect(segmentsOn('1').filter(Boolean)).toHaveLength(2);
	expect(segmentsOn('?').some(Boolean)).toBe(false);
});

test('countdownItems pads missing digits with zero', () => {
	const items = countdownItems('', '5', '');
	expect(items.map((i) => i.ch)).toEqual(['0', ':', '5', '0', ':', '0', '0']);
});

test('clockParts splits milliseconds', () => {
	expect(clockParts(294070)).toEqual({ mins: '4', secs: '54', centis: '07' });
	expect(clockParts(-5)).toEqual({ mins: '0', secs: '00', centis: '00' });
});

test('drain follows the tempo and stops at zero', () => {
	expect(drain(1000, 100, 'stop')).toBe(1000);
	expect(drain(1000, 100, 'normal')).toBe(900);
	expect(drain(1000, 100, 'racing')).toBe(600);
	expect(drain(100, 1000, 'danger')).toBe(0);
});
