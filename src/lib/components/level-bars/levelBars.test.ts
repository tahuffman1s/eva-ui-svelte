import { expect, test } from 'vitest';
import { columnState } from './levelBars.js';

test('columns below the threshold turn bad', () => {
	const s = columnState({ key: 'a', value: 34 }, 100, 8, 0.55);
	expect(s.below).toBe(true);
	expect(s.bad).toBe(true);
	expect(s.lit).toBe(3);
});

test('explicit tones override the default', () => {
	expect(columnState({ key: 'a', value: 10, tone: 'amber' }, 100, 8, 0.55).bad).toBe(false);
	expect(columnState({ key: 'a', value: 90, tone: 'red' }, 100, 8, 0.55).bad).toBe(true);
	expect(columnState({ key: 'a', value: 10, tone: 'grey' }, 100, 8, 0.55).custom).toBe('grey');
});

test('zero is unlit, a tiny value keeps one cell, and a column max is respected', () => {
	expect(columnState({ key: 'a', value: 0 }, 100, 8, undefined).lit).toBe(0);
	expect(columnState({ key: 'a', value: 1 }, 100, 8, undefined).lit).toBe(1);
	const s = columnState({ key: 'a', value: 5, max: 10 }, 100, 8, undefined);
	expect(s.frac).toBe(0.5);
	expect(s.percentText).toBe('50%');
});
