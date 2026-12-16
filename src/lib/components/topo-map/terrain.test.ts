import { expect, test } from 'vitest';
import { surfaceKey } from './async-surface.js';
import { geoMetrics, geoProjection, latLngToTileXY } from './mercator.js';
import { combineElevationTiles } from './stitch.js';
import { buildGridSurface, resolveSyncSurface } from './surface.js';
import { generateCustomElevation } from './terrain.js';
import { normalizeTileLayout } from './tile-source.js';

test('generated terrain is repeatable and fills its range', () => {
	const spec = { type: 'custom', seed: 3, range: [100, 900] } as const;
	const a = generateCustomElevation({ ...spec, range: [100, 900] }, 24);
	const b = generateCustomElevation({ ...spec, range: [100, 900] }, 24);
	expect(a).toEqual(b);
	const values = a.data.flat();
	expect(Math.min(...values)).toBeCloseTo(100);
	expect(Math.max(...values)).toBeCloseTo(900);
});

test('grid surfaces interpolate and normalize', () => {
	const s = buildGridSurface([
		[0, 100],
		[100, 200]
	]);
	expect(s.range).toEqual([0, 200]);
	expect(s.valueAt(-1, -1)).toBe(0);
	expect(s.valueAt(0, 0)).toBe(100);
	expect(s.normAt(1, 1)).toBe(1);
	expect(s.valueAt(9, 9)).toBe(200);
});

test('function and flat surfaces', () => {
	const s = resolveSyncSurface((x) => 50 + x * 50);
	expect(s.range).toEqual([0, 100]);
	expect(s.normAt(0, 0)).toBeCloseTo(0.5);
	expect(resolveSyncSurface('flat', [0, 40])).toMatchObject({ isFlat: true, range: [0, 40] });
});

test('tiles share their borders and keep their aspect', () => {
	const low = [
		[0, 0],
		[0, 0]
	];
	const high = [
		[100, 100],
		[100, 100]
	];
	const { data, range, aspect } = combineElevationTiles([[low, high]]);
	expect(aspect).toBe(2);
	expect(range).toEqual([0, 100]);
	const seam = (data[0].length - 1) / 2;
	expect(data[0][seam]).toBe(50);
	expect(data[0][seam - 1]).toBe(0);
	expect(data[0][seam + 1]).toBe(100);
});

test('flat slippy tile lists are arranged by coordinate', () => {
	const tile = (x: number, y: number) => ({ z: 11, x, y });
	const tiles = [tile(6, 9), tile(5, 8), tile(5, 9)];
	expect(normalizeTileLayout({ type: 'tiles', tiles })).toEqual([
		[tile(5, 8), null],
		[tile(5, 9), tile(6, 9)]
	]);
});

test('mercator projection puts the centre at the origin', () => {
	expect(latLngToTileXY(0, 0, 1)).toEqual([1, expect.closeTo(1)]);
	const geo = { type: 'geo', lat: 27.9881, lng: 86.925, radiusKm: 14 } as const;
	const p = geoProjection(geo);
	expect(p.toPlaneXZ(geo.lat, geo.lng)).toEqual([0, 0]);
	expect(p.toPlaneXZ(28.1, 87)[0]).toBeGreaterThan(0);
	expect(p.toPlaneXZ(28.1, 87)[1]).toBeLessThan(0);
	expect(p.kmToPlaneRadius(7)).toBe(0.5);
	// A huge radius at a high zoom would fetch thousands of tiles
	expect(geoMetrics({ ...geo, radiusKm: 4000, zoom: 14 }).halfTiles).toBeLessThanOrEqual(3.5);
});

test('only fetched surfaces have a key', () => {
	expect(surfaceKey('flat')).toBeNull();
	expect(surfaceKey({ type: 'custom' })).toBeNull();
	expect(surfaceKey({ type: 'tiles', tiles: [[0, 1] as unknown as number[][]] })).toBeNull();
	expect(surfaceKey({ type: 'heightmap', src: 'a.png' })).toBe('hm:a.png:grayscale:');
	expect(surfaceKey({ type: 'tiles', tiles: [{ z: 1, x: 0, y: 0 }] })).toMatch(/^tiles:/);
});
