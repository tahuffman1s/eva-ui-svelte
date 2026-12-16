export type TopoDemEncoding = 'terrarium' | 'mapbox';
export type TopoTerrainFeatureKind = 'peak' | 'ridge' | 'caldera' | 'basin' | 'plateau';

export interface TopoGeoSurface {
	/** Real-world Earth elevation fetched from Terrarium / Mapbox DEM tiles */
	type: 'geo';
	lat: number;
	lng: number;
	/** Half-width of the square terrain patch in kilometers (default 12) */
	radiusKm?: number;
	/** Target tile grid density per side to stitch across `radiusKm` (e.g. 2 = ~2×2 tiles, 3 = ~3×3 tiles; max 6) */
	tiles?: number;
	/** Optional Web Mercator zoom override (2..14); auto-selected from radiusKm & tiles when omitted */
	zoom?: number;
	/** Custom RGB DEM tile URL template containing {z}, {x}, {y} (defaults to AWS Open Data Terrarium) */
	tileUrl?: string;
	/** Pixel decoding formula (default "terrarium") */
	encoding?: TopoDemEncoding;
}

export interface TopoSlippyTile {
	/** Explicit Web Mercator DEM slippy tile coordinates */
	z: number;
	x: number;
	y: number;
	tileUrl?: string;
	encoding?: TopoDemEncoding;
}

export type TopoTileSource =
	| TopoSlippyTile
	| TopoGeoSurface
	| TopoCustomSurface
	| TopoHeightmapSurface
	| TopoGridSurface
	| number[][]
	| ((x: number, z: number) => number);

export interface TopoTilesSurface {
	/** Seamlessly combine N tiles (2D `tiles[row][col]` grid or flat array of N tiles) into one continuous undistorted surface */
	type: 'tiles';
	/** Row-major 2D grid `[row][col]` (north-to-south, west-to-east) or flat array of N tiles */
	tiles: TopoTileSource[][] | TopoTileSource[];
	/** Number of columns when `tiles` is a flat array (auto-inferred from Slippy x/y coords or ceil(sqrt(N)) when omitted) */
	cols?: number;
	/** Optional physical [min, max] elevation range override; auto-computed across all N tiles when omitted */
	range?: [number, number];
	/** Per-tile sample resolution before stitching (auto-scaled from tile count when omitted, clamped 24..128) */
	tileResolution?: number;
	/** Optional cosine feather width in samples across internal seams when combining independent tiles (default 0) */
	seamBlend?: number;
}

export interface TopoTerrainFeature {
	/** Landform primitive composed into a procedural terrain surface */
	kind: TopoTerrainFeatureKind;
	/** Normalized X in [-1..1] (+X = East) */
	x: number;
	/** Normalized Z in [-1..1] (-Z = North) */
	z: number;
	/** Feature height (or depth for "basin") in `unit` (or 0..1 normalized if <= 1.5) */
	height: number;
	/** Footprint radius in normalized [-1..1] plane space (default 0.35) */
	radius?: number;
	/** Orientation angle in degrees (used by "ridge", default 0) */
	angle?: number;
	/** Elongation ratio (used by "ridge", default 2.8) */
	aspect?: number;
	/** Rim width factor 0.1..0.8 (used by "caldera", default 0.32) */
	rim?: number;
}

export interface TopoCustomSurface {
	/** Procedural terrain or custom elevation data (alternative to `{ type: "geo", lat, lng }`) */
	type: 'custom';
	/** Deterministic seed for ridged multifractal terrain synthesis (default 1) */
	seed?: number;
	/** Half-width of the terrain patch in km (matches `geo.radiusKm` for km-based zone radii, default 12) */
	radiusKm?: number;
	/** Physical [min, max] elevation range in `unit` (default [0, 1600]) */
	range?: [number, number];
	/** Procedural ridged erosion roughness 0..1 (default 0.48) */
	roughness?: number;
	/** Fractal detail octaves 1..6 (default 5) */
	octaves?: number;
	/** Declarative landforms (calderas, mountain ridges, peaks, basins, plateaus) */
	features?: TopoTerrainFeature[];
	/** Optional explicit 2D elevation matrix (row-major north-to-south, west-to-east) */
	data?: number[][];
	/** Optional custom `(x, z) => number` elevation function in normalized [-1..1] space */
	sample?: (x: number, z: number) => number;
}

export interface TopoHeightmapSurface {
	/** Load elevation from any PNG/WebP/JPG heightmap URL */
	type: 'heightmap';
	src: string;
	/** Physical [min, max] elevation for grayscale heightmaps (default [0, 1000]) */
	range?: [number, number];
	/** Pixel decoding mode (default "grayscale") */
	encoding?: 'grayscale' | TopoDemEncoding;
}

export interface TopoGridSurface {
	/** 2D numeric grid (row-major north-to-south, west-to-east): DEM array, latency grid, LiDAR scan */
	type: 'grid';
	data: number[][];
	/** Physical [min, max] clamp; derived from data min/max if omitted */
	range?: [number, number];
}

export type TopoSurface =
	| TopoGeoSurface
	| TopoTilesSurface
	| TopoCustomSurface
	| TopoHeightmapSurface
	| TopoGridSurface
	| 'flat'
	| number[][]
	| ((x: number, z: number) => number);
