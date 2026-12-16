import { expect, test } from 'vitest';
import { planeHalfDims } from './camera.js';
import { CameraRig, type CameraBounds } from './camera-rig.js';
import { MAX_PITCH, MIN_DIST, MIN_PITCH } from './constants.js';

const bounds: CameraBounds = { aspect: 1.5, layered: false, ceiling: 1, halfW: 5, halfD: 5 };

test('planeHalfDims keeps the long side at 5', () => {
	expect(planeHalfDims(2)).toEqual([5, 2.5]);
	expect(planeHalfDims(0.5)).toEqual([2.5, 5]);
	expect(planeHalfDims(NaN)).toEqual([5, 5]);
});

test('orbit clamps the pitch', () => {
	const rig = new CameraRig('3d', 22);
	rig.orbit(0, 9999, bounds);
	expect(rig.goal.pitch).toBe(MAX_PITCH);
	rig.orbit(0, -9999, bounds);
	expect(rig.goal.pitch).toBe(MIN_PITCH);
});

test('zoom stays in range, and layers allow more of it', () => {
	const rig = new CameraRig('3d', 22);
	rig.zoomTo(0, bounds);
	expect(rig.goal.dist).toBe(MIN_DIST);
	rig.zoomTo(999, bounds);
	const single = rig.goal.dist;
	rig.zoomTo(999, { ...bounds, layered: true });
	expect(rig.goal.dist).toBeGreaterThan(single);
});

test('pan cannot leave the terrain', () => {
	const rig = new CameraRig('3d', 0);
	rig.pan(-99999, 99999, 500, bounds);
	expect(Math.abs(rig.goal.x)).toBeLessThan(5);
	expect(Math.abs(rig.goal.z)).toBeLessThan(5);
});

test('advance eases to the goal, or jumps with reduced motion', () => {
	const rig = new CameraRig('3d', 0);
	rig.frame({ view: 'top', yaw: 22, hasLayers: false }, bounds);
	expect(rig.advance(0.016, false, bounds)).toBe(true);
	expect(rig.now.pitch).toBeLessThan(rig.goal.pitch);
	rig.advance(0, true, bounds);
	expect(rig.now.pitch).toBeCloseTo(MAX_PITCH);
	expect(rig.advance(0.016, false, bounds)).toBe(false);
});

test('readout wraps the azimuth', () => {
	const rig = new CameraRig('3d', -10);
	expect(rig.readout()).toBe('AZM 350° · ELV 38°');
});
