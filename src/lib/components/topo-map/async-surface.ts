import { sampleGeoElevation, sampleHeightmapImage } from './dem.js';
import {
	isGeoSurface,
	isHeightmapSurface,
	isTilesSurface,
	normalizeTileLayout,
	sampleTilesElevation,
	tileSourceIsAsync
} from './tile-source.js';
import type { TopoSurface } from './surface-types.js';

export interface LoadedTerrain {
	key: string;
	data: number[][];
	range: [number, number];
	aspect: number;
}

/** Identifies a surface that has to be fetched, or null when it can be built at once. */
export function surfaceKey(s: TopoSurface): string | null {
	if (isGeoSurface(s)) {
		return `geo:${s.lat}:${s.lng}:${s.radiusKm ?? 12}:${s.tiles ?? 'auto'}:${s.zoom ?? 'auto'}:${s.tileUrl ?? ''}:${s.encoding ?? 'terrarium'}`;
	}
	if (isHeightmapSurface(s)) {
		return `hm:${s.src}:${s.encoding ?? 'grayscale'}:${s.range?.join(',') ?? ''}`;
	}
	if (isTilesSurface(s) && normalizeTileLayout(s).some((row) => row.some(tileSourceIsAsync))) {
		return `tiles:${JSON.stringify(s)}`;
	}
	return null;
}

/** Fetches and decodes a surface that has a `surfaceKey`. */
export async function loadSurface(s: TopoSurface, key: string): Promise<LoadedTerrain> {
	if (isGeoSurface(s)) {
		const { data, range } = await sampleGeoElevation(s);
		return { key, data, range, aspect: 1 };
	}
	if (isHeightmapSurface(s)) return { key, ...(await sampleHeightmapImage(s, 128)), aspect: 1 };
	if (isTilesSurface(s)) {
		const { data, range, aspect } = await sampleTilesElevation(s);
		return { key, data, range, aspect };
	}
	throw new Error('Surface does not need loading');
}
