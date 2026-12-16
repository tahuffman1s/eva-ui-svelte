import { expect, test } from 'vitest';
import { ALERT_FLASH_MAX_RATE, clampRate, DEFAULTS, flashVars } from './flash.js';

test('the blink rate never exceeds 3 per second', () => {
	expect(ALERT_FLASH_MAX_RATE).toBe(3);
	expect(clampRate(10, 2)).toBe(3);
	expect(clampRate(3, 2)).toBe(3);
	expect(clampRate(Infinity, 2)).toBe(3);
	for (const v of Object.values(DEFAULTS))
		expect(clampRate(undefined, v.rate)).toBeLessThanOrEqual(3);
});

test('the blink rate has a floor and falls back to the variant default', () => {
	expect(clampRate(0, 2)).toBe(0.2);
	expect(clampRate(undefined, 2)).toBe(2);
});

test('the blink period is the inverse of the rate, never under a third of a second', () => {
	expect(flashVars(clampRate(99, 2), 0.5).blink).toBe('0.333s');
	expect(flashVars(2, 0.5)).toEqual({ blink: '0.500s', scroll: '2.000s' });
	expect(flashVars(2, 0).scroll).toBe('0s');
});
