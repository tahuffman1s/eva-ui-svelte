import { DEG, EARTH_CIRCUMFERENCE_M, MAX_GEO_TILES_PER_AXIS } from './constants.js';
import type { TopoGeoSurface } from './surface-types.js';

export function latLngToTileXY(lat: number, lng: number, z: number): [number, number] {
	const n = 2 ** z;
	const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
	const fx = ((lng + 180) / 360) * n;
	const latRad = clampedLat * DEG;
	const fy = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
	return [fx, fy];
}

export function pickGeoZoom(lat: number, radiusKm: number, tilesPerAxis = 1.15): number {
	const cosLat = Math.max(0.15, Math.cos(Math.max(-85, Math.min(85, lat)) * DEG));
	const circ = EARTH_CIRCUMFERENCE_M * cosLat;
	const desiredTiles = Math.max(0.85, Math.min(6, tilesPerAxis));
	const targetTileMeters = (Math.max(0.25, radiusKm) * 2000) / desiredTiles;
	const z = Math.round(Math.log2(Math.max(1, circ / targetTileMeters)));
	return Math.max(2, Math.min(14, z));
}

export function geoMetrics(geo: TopoGeoSurface) {
	const radiusKm = Math.max(0.25, geo.radiusKm ?? 12);
	let zoom =
		geo.zoom !== undefined
			? Math.max(2, Math.min(14, Math.round(geo.zoom)))
			: pickGeoZoom(geo.lat, radiusKm, geo.tiles ?? 1.2);
	const cosLat = Math.max(0.15, Math.cos(Math.max(-85, Math.min(85, geo.lat)) * DEG));
	// Guard runaway zoom/radius combos so stitched tile count stays within MAX_GEO_TILES_PER_AXIS^2
	while (zoom > 2) {
		const nCheck = 2 ** zoom;
		const tileMetersCheck = (EARTH_CIRCUMFERENCE_M * cosLat) / nCheck;
		const spanTiles = (radiusKm * 2000) / tileMetersCheck;
		if (spanTiles <= MAX_GEO_TILES_PER_AXIS - 1) break;
		zoom--;
	}
	const n = 2 ** zoom;
	const tileMeters = (EARTH_CIRCUMFERENCE_M * cosLat) / n;
	const halfTiles = (radiusKm * 1000) / tileMeters;
	const [cx, cy] = latLngToTileXY(geo.lat, geo.lng, zoom);
	return { radiusKm, zoom, n, halfTiles, cx, cy };
}

export interface GeoProjection {
	toPlaneXZ: (lat: number, lng: number) => [number, number];
	kmToPlaneRadius: (km: number) => number;
}

/** Maps latitude, longitude and kilometres onto the [-1..1] plane of a geo surface. */
export function geoProjection(geo: TopoGeoSurface): GeoProjection {
	const m = geoMetrics(geo);
	return {
		toPlaneXZ: (lat, lng) => {
			const [fx, fy] = latLngToTileXY(lat, lng, m.zoom);
			return [(fx - m.cx) / m.halfTiles, (fy - m.cy) / m.halfTiles];
		},
		kmToPlaneRadius: (km) => km / m.radiusKm
	};
}
