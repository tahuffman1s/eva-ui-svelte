import { MAX_ZONES } from './constants.js';
import type { GeoProjection } from './mercator.js';
import type { EvaTopoZone } from './types.js';
import type { ResolvedZone } from './zones.js';

/** Resolves up to 8 polygon, circle and radial zones into plane space. `patchRadiusKm` scales `radiusKm` on custom terrain. */
export function resolveZones(
	zones: EvaTopoZone[],
	geoProj: GeoProjection | null,
	customRadiusKm: number | null
): ResolvedZone[] {
	return zones.slice(0, MAX_ZONES).map((z, idx) => {
		const key = z.id ?? `zone-${idx}`;
		const isPoly = Array.isArray(z.points) && z.points.length >= 3;
		if (isPoly && z.points) {
			const polyPts: [number, number][] = z.points.map((pt) => {
				if (Array.isArray(pt)) return pt;
				if (geoProj && pt.lat !== undefined && pt.lng !== undefined) {
					return geoProj.toPlaneXZ(pt.lat, pt.lng);
				}
				return [pt.x ?? 0, pt.z ?? 0];
			});
			let cx = 0;
			let cz = 0;
			for (const [px, pz] of polyPts) {
				cx += px;
				cz += pz;
			}
			cx /= polyPts.length;
			cz /= polyPts.length;
			return {
				key,
				label: z.label,
				kind: 'polygon',
				px: cx,
				pz: cz,
				rad: 0,
				polyPts,
				cornerRadius: Math.max(0, z.cornerRadius ?? 0.02),
				sectors: z.sectors ?? 12,
				contourAware: z.contourAware !== false,
				opacity: z.opacity ?? 0.34,
				tone: z.tone,
				color: z.color,
				seed: idx + 1
			};
		}

		let px = z.x ?? 0;
		let pz = z.z ?? 0;
		let rad = z.radius ?? 0.34;
		if (geoProj && z.lat !== undefined && z.lng !== undefined) {
			[px, pz] = geoProj.toPlaneXZ(z.lat, z.lng);
		}
		if (geoProj && z.radiusKm !== undefined) {
			rad = geoProj.kmToPlaneRadius(z.radiusKm);
		} else if (customRadiusKm !== null && z.radiusKm !== undefined) {
			rad = z.radiusKm / customRadiusKm;
		}
		return {
			key,
			label: z.label,
			kind: z.shape === 'radial' ? 'radial' : 'circle',
			px,
			pz,
			rad,
			polyPts: null,
			cornerRadius: 0,
			sectors: z.sectors ?? 12,
			contourAware: z.contourAware !== false,
			opacity: z.opacity ?? 0.34,
			tone: z.tone,
			color: z.color,
			seed: idx + 1
		};
	});
}
