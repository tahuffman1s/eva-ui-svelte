import { describe, expect, test } from 'vitest';
import { spreadThresholds } from './draw.js';
import { breachEnergy, operationEnergy, rippleEnergy } from './energy.js';
import { advance, frontReach, reachAt } from './spread.js';

describe('spread', () => {
	test.each(['linear', 'exponential', 'logistic', 'ease-out'] as const)(
		'%s runs from 0 to 1 and never falls back',
		(curve) => {
			expect(reachAt(curve, 0)).toBeCloseTo(0);
			expect(reachAt(curve, 1)).toBeCloseTo(1);
			for (let t = 0; t < 1; t += 0.05) {
				expect(reachAt(curve, t + 0.05)).toBeGreaterThanOrEqual(reachAt(curve, t));
			}
		}
	);

	test('a custom curve is clamped', () => {
		expect(reachAt(() => 3, 0.5)).toBe(1);
		expect(reachAt(() => NaN, 0.5)).toBe(0);
	});

	test('a share of the field covers that share of its cells', () => {
		const thresholds = spreadThresholds(480, 270);
		const covered = (share: number) => {
			const reach = frontReach(thresholds, share);
			return thresholds.filter((v) => v < reach).length / thresholds.length;
		};
		expect(covered(0)).toBeLessThan(0.02);
		expect(covered(0.4)).toBeCloseTo(0.4, 1);
		expect(covered(1)).toBe(1);
	});

	test('the clock stops when covered, or holds and restarts when looping', () => {
		expect(advance({ t: 0.5, hold: 0 }, 1, 4, false).t).toBe(0.75);
		expect(advance({ t: 1, hold: 0 }, 5, 4, false)).toEqual({ t: 1, hold: 0 });
		expect(advance({ t: 1, hold: 0 }, 1, 4, true)).toEqual({ t: 1, hold: 1 });
		expect(advance({ t: 1, hold: 1 }, 1, 4, true)).toEqual({ t: 0, hold: 0 });
	});
});

describe('energy', () => {
	test('operation is hot at the centre, cold at the edge, and grows with strength', () => {
		expect(operationEnergy(0.5, 0.43, 0, 1)).toBeCloseTo(1);
		expect(operationEnergy(0, 0, 0, 1)).toBe(0);
		expect(operationEnergy(0.55, 0.43, 0, 1)).toBeGreaterThan(operationEnergy(0.55, 0.43, 0, 0.2));
	});

	test('breach has a main body and a satellite', () => {
		expect(breachEnergy(0.43, 0.48, 0, 0.8)).toBeGreaterThan(0.8);
		expect(breachEnergy(0.77, 0.73, 0, 0.8)).toBeGreaterThan(0.8);
		expect(breachEnergy(0.98, 0.05, 0, 0.8)).toBe(0);
	});

	test('a ripple widens and fades', () => {
		const ripple = { x: 0.5, y: 0.5, t: 0 };
		expect(rippleEnergy(0.5, 0.5, ripple, 0)).toBeCloseTo(0.92);
		expect(rippleEnergy(0.71, 0.5, ripple, 550)).toBeCloseTo(0.46);
		expect(rippleEnergy(0.92, 0.5, ripple, 1100)).toBeCloseTo(0);
	});
});
