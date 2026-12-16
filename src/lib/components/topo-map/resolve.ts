import { DEG, HALF, MAX_SPIKES, RELIEF_UNIT } from './constants.js';
import type { GeoProjection } from './mercator.js';
import { evalSpikesAt, type NormalizedSpike } from './spikes.js';
import type { ResolvedSurface } from './surface.js';
import type { EvaTopoLayer, EvaTopoMarker, EvaTopoSpike } from './types.js';

/** A marker placed in normalized plane space. */
export type ResolvedMarker = EvaTopoMarker & { px: number; pz: number };

type Located = { x?: number; z?: number; lat?: number; lng?: number };

const locate = (p: Located, geo: GeoProjection | null): [number, number] =>
	geo && p.lat !== undefined && p.lng !== undefined
		? geo.toPlaneXZ(p.lat, p.lng)
		: [p.x ?? 0, p.z ?? 0];

export function resolveMarkers(
	markers: EvaTopoMarker[],
	geo: GeoProjection | null
): ResolvedMarker[] {
	return markers.map((m) => {
		const [px, pz] = locate(m, geo);
		return { ...m, px, pz };
	});
}

export function resolveSpikes(
	spikes: EvaTopoSpike[],
	geo: GeoProjection | null,
	halfW: number,
	halfD: number
): NormalizedSpike[] {
	return spikes.slice(0, MAX_SPIKES).map((sp) => {
		const [px, pz] = locate(sp, geo);
		return {
			wx: px * halfW,
			wz: pz * halfD,
			amplitude: sp.amplitude ?? 1.35,
			radiusWorld: (sp.radius ?? 0.24) * Math.min(halfW, halfD),
			sharpness: sp.sharpness ?? 0.78,
			harmonics: sp.harmonics !== false ? 1 : 0,
			gauge: sp.gauge !== false,
			label: sp.label,
			tone: sp.tone ?? 'red'
		};
	});
}

/** Contour bands across the range: from a physical `step` when given, 4 to 64. */
export function contourBands(levels: number, step: number | undefined, span: number): number {
	return Math.max(4, Math.min(64, step !== undefined && step > 0 ? span / step : levels));
}

/** Water cutoff as a share of the range, or -1 for none. */
export function waterCutoff(level: number | undefined, isFlat: boolean, min: number, span: number) {
	if (level === undefined || isFlat) return -1;
	return Math.max(0.002, Math.min(0.95, (level - min) / span));
}

/** World height of the highest terrain, and of the highest terrain or spike. */
export function measurePeaks(surface: ResolvedSurface, relief: number, spikes: NormalizedSpike[]) {
	let maxNorm = 0;
	if (!surface.isFlat) {
		const steps = 28;
		for (let r = 0; r <= steps; r++) {
			for (let c = 0; c <= steps; c++) {
				maxNorm = Math.max(maxNorm, surface.normAt((c / steps) * 2 - 1, (r / steps) * 2 - 1));
			}
		}
	}
	const terrain = maxNorm * RELIEF_UNIT * relief;
	let overall = terrain;
	for (const sp of spikes) {
		const ground = surface.normAt(sp.wx / HALF, sp.wz / HALF) * RELIEF_UNIT * relief;
		overall = Math.max(
			overall,
			ground + evalSpikesAt(sp.wx, sp.wz, [sp], 1) + (sp.gauge ? 0.14 : 0)
		);
	}
	return { terrain, overall };
}

/** Spaces layers so each clears the peaks, the layer below and its own tilt. */
export function stackLayers(
	layers: EvaTopoLayer[],
	peaks: { terrain: number; overall: number },
	layerGap: number,
	isFlat: boolean
): { offsets: number[]; ceiling: number } {
	const baseGap = Math.max(0.9, 0.78 + peaks.terrain * 0.42);
	const interGap = Math.max(layerGap, 1.15 + peaks.terrain * 0.36);
	const offsets: number[] = [];
	let prevTop = peaks.overall;
	let ceiling = peaks.overall;

	layers.forEach((layer, idx) => {
		const scale = layer.scale ?? (layer.kind === 'grid' ? 0.9 : 1);
		const tiltHalfSpan = HALF * scale * Math.sin(Math.abs(layer.tilt ?? 0) * DEG);
		const relief = layer.relief ?? 0;
		const reliefH = relief > 0 && !isFlat ? Math.max(0.35, peaks.terrain) * relief : 0;
		const lowest = prevTop + (idx === 0 ? baseGap : interGap) + tiltHalfSpan;
		const y = Math.max(layer.offsetY ?? lowest, lowest);
		offsets.push(y);
		prevTop = y + Math.max(tiltHalfSpan * 0.65, reliefH);
		ceiling = Math.max(ceiling, prevTop);
	});
	return { offsets, ceiling };
}
