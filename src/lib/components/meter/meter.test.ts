import { expect, test } from 'vitest';
import { litCells, meterLevel, tickCount } from './meter.js';

test('low is good when optimum is below low', () => {
	const r = { low: 60, high: 85, optimum: 20 };
	expect(meterLevel(50, r)).toBe('optimum');
	expect(meterLevel(70, r)).toBe('suboptimal');
	expect(meterLevel(91, r)).toBe('critical');
});

test('high is good when optimum is above high', () => {
	const r = { low: 30, high: 60, optimum: 100 };
	expect(meterLevel(80, r)).toBe('optimum');
	expect(meterLevel(40, r)).toBe('suboptimal');
	expect(meterLevel(10, r)).toBe('critical');
});

test('middle is good when optimum sits between', () => {
	const r = { low: 30, high: 60 };
	expect(meterLevel(45, r)).toBe('optimum');
	expect(meterLevel(90, r)).toBe('suboptimal');
});

test('tickCount and litCells', () => {
	expect(tickCount(true)).toBe(10);
	expect(tickCount(false)).toBe(0);
	expect(tickCount(4.4)).toBe(4);
	expect(litCells(50, 0, 100, 10)).toBe(5);
	expect(litCells(500, 0, 100, 10)).toBe(10);
	expect(litCells(5, 0, 100, 0)).toBe(0);
});
