import type { TopoViewPreset } from './types.js';

export const PLANE_SIZE = 10;
export const HALF = PLANE_SIZE / 2;
export const RELIEF_UNIT = 1.65;
export const MAX_ZONES = 8;
export const ZONE_SDF_SIZE = 192;
export const MAX_SPIKES = 6;
export const MAX_GEO_TILES_PER_AXIS = 8;
export const DEG = Math.PI / 180;
export const MIN_DIST = 2.6;
export const MIN_PITCH = 16 * DEG;
export const MAX_PITCH = 88.5 * DEG;
export const CAM_FOV_DEG = 38;
export const TAN_HALF_V = Math.tan(CAM_FOV_DEG * 0.5 * DEG);
export const EARTH_CIRCUMFERENCE_M = 40075016.686;

export const VIEW_ANGLES: Record<TopoViewPreset, { pitch: number; dist: number; targetY: number }> =
	{
		'3d': { pitch: 38, dist: 6.4, targetY: 0.25 },
		top: { pitch: 88.5, dist: 6.2, targetY: 0.0 },
		low: { pitch: 22, dist: 5.6, targetY: 0.35 },
		stack: { pitch: 24, dist: 11.4, targetY: 1.75 }
	};
