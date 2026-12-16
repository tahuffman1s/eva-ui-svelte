import { DataUtils } from 'three';
import { MAX_ZONES, ZONE_SDF_SIZE } from './constants.js';
import type { TopoTone, TopoZoneShape } from './types.js';

export interface ResolvedZone {
	key: string;
	label?: string;
	kind: TopoZoneShape;
	px: number;
	pz: number;
	rad: number;
	polyPts: [number, number][] | null;
	cornerRadius: number;
	sectors: number;
	contourAware: boolean;
	opacity: number;
	tone?: TopoTone;
	color?: string;
	seed: number;
}

/** Exact signed distance to any simple 2D polygon (concave or convex) in normalized [-1..1] plane space. */
export function sdPolygon2D(px: number, pz: number, pts: [number, number][]): number {
	const n = pts.length;
	let minDistSq = Infinity;
	let inside = false;
	for (let i = 0, j = n - 1; i < n; j = i++) {
		const ax = pts[i][0];
		const az = pts[i][1];
		const bx = pts[j][0];
		const bz = pts[j][1];
		if (az > pz !== bz > pz && px < ((bx - ax) * (pz - az)) / (bz - az) + ax) {
			inside = !inside;
		}
		const ex = bx - ax;
		const ez = bz - az;
		const wx = px - ax;
		const wz = pz - az;
		const denom = ex * ex + ez * ez;
		const t = denom > 1e-10 ? Math.max(0, Math.min(1, (wx * ex + wz * ez) / denom)) : 0;
		const dx = wx - ex * t;
		const dz = wz - ez * t;
		const dSq = dx * dx + dz * dz;
		if (dSq < minDistSq) minDistSq = dSq;
	}
	const d = Math.sqrt(minDistSq);
	return inside ? -d : d;
}

/** Signed distance for a stepped serrated radial sector footprint in normalized [-1..1] plane space. */
export function sdRadial2D(
	px: number,
	pz: number,
	cx: number,
	cz: number,
	rad: number,
	sectors: number,
	seed: number
): number {
	const dx = px - cx;
	const dz = pz - cz;
	const dist = Math.hypot(dx, dz);
	const theta = Math.atan2(dz, dx);
	const normA = (((theta / (Math.PI * 2)) % 1) + 1) % 1;
	const secIdx = Math.floor(normA * sectors);
	const hRaw = Math.sin(secIdx * 12.9898 + seed * 78.233) * 43758.5453;
	const hStep = hRaw - Math.floor(hRaw);
	const effRad = rad * (0.76 + 0.3 * hStep);
	return dist - effRad;
}

/** Bakes up to 8 arbitrary custom polygon / circle / radial zone SDFs into two RGBA16F DataTextures. */
export function bakeZoneSdfBuffers(
	zones: ResolvedZone[],
	bufA: Uint16Array,
	bufB: Uint16Array,
	size = ZONE_SDF_SIZE
) {
	const farHalf = DataUtils.toHalfFloat(2.0);
	bufA.fill(farHalf);
	bufB.fill(farHalf);

	const count = Math.min(MAX_ZONES, zones.length);
	if (count === 0) return;

	for (let zi = 0; zi < count; zi++) {
		const z = zones[zi];
		const target = zi < 4 ? bufA : bufB;
		const ch = zi < 4 ? zi : zi - 4;
		const cr = z.cornerRadius;

		for (let row = 0; row < size; row++) {
			const pz = ((row + 0.5) / size) * 2 - 1;
			const rowOff = row * size * 4;
			for (let col = 0; col < size; col++) {
				const px = ((col + 0.5) / size) * 2 - 1;
				let sd: number;
				if (z.kind === 'polygon' && z.polyPts && z.polyPts.length >= 3) {
					sd = sdPolygon2D(px, pz, z.polyPts) - cr;
				} else if (z.kind === 'radial') {
					sd = sdRadial2D(px, pz, z.px, z.pz, z.rad, z.sectors, z.seed);
				} else {
					sd = Math.hypot(px - z.px, pz - z.pz) - z.rad;
				}
				target[rowOff + col * 4 + ch] = DataUtils.toHalfFloat(sd);
			}
		}
	}
}
