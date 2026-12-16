import { DEG, HALF, MIN_DIST, MIN_PITCH, TAN_HALF_V } from './constants.js';

/** Compute undistorted world-space half-dimensions for a surface aspect ratio (cols / rows). */
export function planeHalfDims(aspect = 1): [number, number] {
	const safe = Math.max(0.25, Math.min(4, Number.isFinite(aspect) && aspect > 0 ? aspect : 1));
	return safe >= 1 ? [HALF, HALF / safe] : [HALF * safe, HALF];
}

/**
 * Constrained tactical zoom-out bounds:
 * - Single-surface map: keeps the real undistorted terrain slab tightly framed (full-bleed in TOP view,
 *   constrained in 3D/LOW so you never shrink it into distant empty void).
 * - Stacked layers active (in 3D / LOW / STACK): expands smoothly with `topLayerCeiling` so every floating
 *   layer can be viewed without clipping.
 */
export function computeMaxDist(
	pitchRad: number,
	aspect: number,
	allowLayerZoomOut: boolean,
	topLayerCeiling: number,
	halfW = HALF,
	halfD = HALF
): number {
	const safeAspect = Math.max(0.65, Math.min(3.0, aspect));
	const widthCap = halfW / (TAN_HALF_V * safeAspect);
	const heightCap = halfD / TAN_HALF_V;
	const fullBleedCap = Math.min(widthCap, heightCap);
	const isOverhead = pitchRad > 78 * DEG;
	const pitchT = Math.max(0, Math.min(1, (pitchRad - MIN_PITCH) / (54 * DEG)));
	const tacticalMax = isOverhead
		? Math.max(4.6, fullBleedCap * 0.96)
		: Math.max(5.6, Math.min(7.8 + 1.4 * pitchT, fullBleedCap * 1.12));
	if (allowLayerZoomOut) {
		return Math.max(tacticalMax, 13.5 + topLayerCeiling * 1.45);
	}
	return tacticalMax;
}

/** Zoom-scaled tactical pan clamp inside the real terrain bounds. */
export function computePanLimit(
	dist: number,
	maxDist: number,
	aspect: number,
	halfW = HALF,
	halfD = HALF
): [number, number] {
	const safeAspect = Math.max(0.65, Math.min(3.0, aspect));
	const zoomFrac = Math.max(0, Math.min(1, (maxDist - dist) / Math.max(0.5, maxDist - MIN_DIST)));
	const halfVisY = dist * TAN_HALF_V;
	const halfVisX = halfVisY * safeAspect;
	const limX = Math.max(
		0,
		Math.min(halfW * 0.72, (0.35 + 0.65 * zoomFrac) * halfW, Math.max(0.3, halfW - halfVisX * 0.55))
	);
	const limZ = Math.max(
		0,
		Math.min(halfD * 0.72, (0.35 + 0.65 * zoomFrac) * halfD, Math.max(0.3, halfD - halfVisY * 0.55))
	);
	return [limX, limZ];
}
