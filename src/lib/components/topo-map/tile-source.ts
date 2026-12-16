import { MAX_GEO_TILES_PER_AXIS } from './constants.js';
import { DEFAULT_TERRARIUM_TILE_URL, sampleGeoElevation, sampleHeightmapImage } from './dem.js';
import { combineElevationTiles } from './stitch.js';
import { generateCustomElevation } from './terrain.js';
import type {
	TopoCustomSurface,
	TopoGeoSurface,
	TopoGridSurface,
	TopoHeightmapSurface,
	TopoSlippyTile,
	TopoSurface,
	TopoTileSource,
	TopoTilesSurface
} from './surface-types.js';

export function isGeoSurface(s: TopoSurface | TopoTileSource): s is TopoGeoSurface {
	return (
		typeof s === 'object' && s !== null && !Array.isArray(s) && 'type' in s && s.type === 'geo'
	);
}
export function isTilesSurface(s: TopoSurface | TopoTileSource): s is TopoTilesSurface {
	return (
		typeof s === 'object' && s !== null && !Array.isArray(s) && 'type' in s && s.type === 'tiles'
	);
}
export function isCustomSurface(s: TopoSurface | TopoTileSource): s is TopoCustomSurface {
	return (
		typeof s === 'object' && s !== null && !Array.isArray(s) && 'type' in s && s.type === 'custom'
	);
}
export function isHeightmapSurface(s: TopoSurface | TopoTileSource): s is TopoHeightmapSurface {
	return (
		typeof s === 'object' &&
		s !== null &&
		!Array.isArray(s) &&
		'type' in s &&
		s.type === 'heightmap'
	);
}
export function isGridSurface(s: TopoSurface | TopoTileSource): s is TopoGridSurface {
	return (
		typeof s === 'object' && s !== null && !Array.isArray(s) && 'type' in s && s.type === 'grid'
	);
}

export function isSlippyTile(t: TopoTileSource): t is TopoSlippyTile {
	return (
		typeof t === 'object' &&
		t !== null &&
		!Array.isArray(t) &&
		!('type' in t) &&
		typeof (t as TopoSlippyTile).z === 'number' &&
		typeof (t as TopoSlippyTile).x === 'number' &&
		typeof (t as TopoSlippyTile).y === 'number'
	);
}

export function normalizeTileLayout(spec: TopoTilesSurface): (TopoTileSource | null)[][] {
	if (!Array.isArray(spec.tiles) || spec.tiles.length === 0) return [];
	if (Array.isArray(spec.tiles[0]) && typeof (spec.tiles[0] as unknown[])[0] !== 'number') {
		return spec.tiles as TopoTileSource[][];
	}
	const flat = spec.tiles as TopoTileSource[];
	// Auto-arrange pure Slippy { z, x, y } flat arrays by their actual Web Mercator (x, y) coordinates!
	if (spec.cols === undefined && flat.every((t) => isSlippyTile(t))) {
		const slippy = flat as TopoSlippyTile[];
		let minX = Infinity;
		let maxX = -Infinity;
		let minY = Infinity;
		let maxY = -Infinity;
		for (const s of slippy) {
			if (s.x < minX) minX = s.x;
			if (s.x > maxX) maxX = s.x;
			if (s.y < minY) minY = s.y;
			if (s.y > maxY) maxY = s.y;
		}
		const cols = Math.min(MAX_GEO_TILES_PER_AXIS, maxX - minX + 1);
		const rows = Math.min(MAX_GEO_TILES_PER_AXIS, maxY - minY + 1);
		const grid: (TopoTileSource | null)[][] = Array.from({ length: rows }, () =>
			Array.from({ length: cols }, () => null)
		);
		for (const s of slippy) {
			const r = s.y - minY;
			const c = s.x - minX;
			if (r >= 0 && r < rows && c >= 0 && c < cols) grid[r][c] = s;
		}
		return grid;
	}
	const cols = Math.max(1, Math.round(spec.cols ?? Math.ceil(Math.sqrt(flat.length))));
	const rows = Math.ceil(flat.length / cols);
	const grid: (TopoTileSource | null)[][] = [];
	for (let r = 0; r < rows; r++) {
		const row: (TopoTileSource | null)[] = [];
		for (let c = 0; c < cols; c++) {
			row.push(flat[r * cols + c] ?? null);
		}
		grid.push(row);
	}
	return grid;
}

export function tileSourceIsAsync(t: TopoTileSource | null): boolean {
	if (!t) return false;
	return isSlippyTile(t) || isGeoSurface(t) || isHeightmapSurface(t);
}

/** Fetch, decode, and seamlessly stitch N tiles (`TopoTilesSurface`) into one continuous undistorted elevation grid. */
export async function sampleTilesElevation(spec: TopoTilesSurface): Promise<{
	data: number[][];
	range: [number, number];
	cols: number;
	rows: number;
	aspect: number;
}> {
	const layout = normalizeTileLayout(spec);
	const rows = layout.length;
	const cols = rows > 0 ? Math.max(...layout.map((r) => r.length), 0) : 0;
	const maxDim = Math.max(1, rows, cols);
	const perTileRes = Math.max(
		24,
		Math.min(128, Math.round(spec.tileResolution ?? Math.floor(320 / maxDim)))
	);

	const resolvedGrids: (number[][] | null)[][] = await Promise.all(
		layout.map((row) =>
			Promise.all(
				row.map(async (tile): Promise<number[][] | null> => {
					if (!tile) return null;
					if (isSlippyTile(tile)) {
						const template = tile.tileUrl ?? DEFAULT_TERRARIUM_TILE_URL;
						const url = template
							.replace('{z}', String(tile.z))
							.replace('{x}', String(tile.x))
							.replace('{y}', String(tile.y));
						const res = await sampleHeightmapImage(
							{ type: 'heightmap', src: url, encoding: tile.encoding ?? 'terrarium' },
							perTileRes
						);
						return res.data;
					}
					if (isGeoSurface(tile)) {
						const res = await sampleGeoElevation(tile, perTileRes);
						return res.data;
					}
					if (isHeightmapSurface(tile)) {
						const res = await sampleHeightmapImage(tile, perTileRes);
						return res.data;
					}
					if (isCustomSurface(tile)) {
						return generateCustomElevation(tile, perTileRes).data;
					}
					if (Array.isArray(tile)) return tile;
					if (isGridSurface(tile)) return tile.data;
					if (typeof tile === 'function') {
						return generateCustomElevation({ type: 'custom', sample: tile }, perTileRes).data;
					}
					return null;
				})
			)
		)
	);

	return combineElevationTiles(resolvedGrids, {
		range: spec.range,
		tileResolution: spec.tileResolution,
		seamBlend: spec.seamBlend
	});
}
