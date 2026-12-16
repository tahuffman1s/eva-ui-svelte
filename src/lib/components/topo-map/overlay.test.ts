import { expect, test } from 'vitest';
import { placeCallout } from './callout.js';
import { markerMeta, rulerTicks } from './format.js';
import { contourBands, resolveSpikes, stackLayers, waterCutoff } from './resolve.js';
import { resolveZones } from './resolve-zones.js';
import { evalSpikesAt, SpikeAnimator } from './spikes.js';
import { resolveSyncSurface } from './surface.js';
import { sdPolygon2D } from './zones.js';

const [spike] = resolveSpikes([{ x: 0, z: 0 }], null, 5, 5);

test('spikes peak at their centre and scale with the blend', () => {
	const peak = evalSpikesAt(0, 0, [spike]);
	expect(peak).toBeGreaterThan(spike.amplitude);
	expect(evalSpikesAt(1, 1, [spike])).toBeLessThan(peak / 2);
	expect(evalSpikesAt(0, 0, [spike], 0.5)).toBeCloseTo(peak / 2);
});

test('spikes erupt, hold with a blinking gauge, then retract', () => {
	const anim = new SpikeAnimator([]);
	anim.set([spike]);
	expect(anim.phase).toBe('erupting');
	expect(anim.advance(0.1, false)).toBe(true);
	expect(anim.blend).toBeGreaterThan(0.5);
	anim.advance(0.1, false);
	expect(anim.phase).toBe('active');
	expect(anim.gaugeVisible(false)).toBe(false);
	anim.advance(0.2, false);
	expect(anim.gaugeVisible(false)).toBe(true);
	anim.set([]);
	anim.advance(0.2, false);
	expect(anim.phase).toBe('idle');
	expect(anim.visible).toEqual([]);
});

test('reduced motion skips the eruption and the blink', () => {
	const anim = new SpikeAnimator([]);
	anim.set([spike]);
	anim.advance(0.01, true);
	expect(anim.blend).toBe(1);
	expect(anim.gaugeVisible(true)).toBe(true);
});

test('layers clear the peaks and each other', () => {
	const layers = [
		{ id: 'a', kind: 'heatmap' },
		{ id: 'b', kind: 'grid', tilt: 18 }
	] as const;
	const { offsets, ceiling } = stackLayers([...layers], { terrain: 1, overall: 2 }, 1.45, false);
	expect(offsets[0]).toBeGreaterThan(2);
	expect(offsets[1]).toBeGreaterThan(offsets[0] + 1.45);
	expect(ceiling).toBeGreaterThan(offsets[1]);
});

test('contour bands and water level', () => {
	expect(contourBands(22, undefined, 400)).toBe(22);
	expect(contourBands(22, 20, 420)).toBe(21);
	expect(contourBands(22, 1, 420)).toBe(64);
	expect(waterCutoff(undefined, false, 0, 100)).toBe(-1);
	expect(waterCutoff(50, false, 0, 100)).toBe(0.5);
});

test('zones resolve their centre and real-world radius', () => {
	const square: [number, number][] = [
		[0, 0],
		[1, 0],
		[1, 1],
		[0, 1]
	];
	const [polygon, circle] = resolveZones([{ points: square }, { radiusKm: 6 }], null, 12);
	expect(polygon).toMatchObject({ kind: 'polygon', px: 0.5, pz: 0.5 });
	expect(circle).toMatchObject({ kind: 'circle', rad: 0.5 });
	expect(sdPolygon2D(0.5, 0.5, square)).toBeCloseTo(-0.5);
	expect(sdPolygon2D(2, 0.5, square)).toBeCloseTo(1);
});

test('the tooltip stays on the stage', () => {
	const stage = { stageW: 600, stageH: 400, width: 200, height: 50, hasRuler: false };
	const left = placeCallout({ ...stage, x: 100, y: 200, hasTopRight: true });
	expect(left.x).toBe(152);
	const right = placeCallout({ ...stage, x: 590, y: 5, hasTopRight: true });
	expect(right.x + 200).toBeLessThan(590);
	expect(right.y).toBeGreaterThanOrEqual(14);
	expect(left.path).toMatch(/^M 100.0 200.0 L /);
});

test('marker and ruler text', () => {
	const flat = resolveSyncSurface('flat', [0, 40]);
	const marker = { id: 'a', label: 'A', px: 0.44, pz: -0.34, altitude: 12 };
	expect(markerMeta(marker, flat, false, 'M')).toBe('GRID +0.44, -0.34 · ALT +12M');
	expect(rulerTicks(2000, 2000, 'M')).toEqual(['+2,000M', '+1,500M', '+1,000M', '+500M', '0M']);
});
