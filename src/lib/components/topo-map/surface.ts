import { combineElevationTiles } from './stitch.js';
import { generateCustomElevation } from './terrain.js';
import {
	isCustomSurface,
	isGridSurface,
	isTilesSurface,
	normalizeTileLayout,
	tileSourceIsAsync
} from './tile-source.js';
import type { TopoSurface } from './surface-types.js';

export interface ResolvedSurface {
	normAt: (nx: number, nz: number) => number;
	valueAt: (nx: number, nz: number) => number;
	range: [number, number];
	isFlat: boolean;
	/** Physical width / depth aspect ratio (cols / rows, 1.0 for square surfaces) */
	aspect?: number;
}

export function buildGridSurface(
	grid: number[][],
	explicitRange?: [number, number],
	minFlatSpan = 1,
	aspect?: number
): ResolvedSurface {
	const rows = grid.length;
	const cols = rows > 0 ? grid[0].length : 0;
	if (rows < 2 || cols < 2) {
		return {
			normAt: () => 0,
			valueAt: () => 0,
			range: explicitRange ?? [0, 500],
			isFlat: true,
			aspect: 1
		};
	}

	let dataMin = Infinity;
	let dataMax = -Infinity;
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const val = grid[r][c];
			if (Number.isFinite(val)) {
				if (val < dataMin) dataMin = val;
				if (val > dataMax) dataMax = val;
			}
		}
	}
	if (!Number.isFinite(dataMin)) {
		dataMin = 0;
		dataMax = 0;
	}

	const rawSpan = dataMax - dataMin;
	const range: [number, number] = explicitRange ?? [Math.round(dataMin), Math.round(dataMax)];
	const normMin = explicitRange ? Math.min(explicitRange[0], dataMin) : dataMin;
	const normMax = explicitRange ? Math.max(explicitRange[1], dataMax) : dataMax;
	const normSpan = Math.max(minFlatSpan, normMax - normMin);
	const isFlat = rawSpan < Math.min(minFlatSpan, 0.001);

	const sampleRaw = (nx: number, nz: number) => {
		const u = Math.max(0, Math.min(1, (nx + 1) * 0.5)) * (cols - 1);
		const v = Math.max(0, Math.min(1, (nz + 1) * 0.5)) * (rows - 1);
		const c0 = Math.floor(u);
		const r0 = Math.floor(v);
		const c1 = Math.min(cols - 1, c0 + 1);
		const r1 = Math.min(rows - 1, r0 + 1);
		const tx = u - c0;
		const tz = v - r0;
		const a = grid[r0][c0];
		const b = grid[r0][c1];
		const c = grid[r1][c0];
		const d = grid[r1][c1];
		return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
	};

	return {
		valueAt: sampleRaw,
		normAt: (nx, nz) => Math.max(0, (sampleRaw(nx, nz) - normMin) / normSpan),
		range,
		isFlat,
		aspect: aspect ?? cols / rows
	};
}

export function buildFnSurface(
	fn: (x: number, z: number) => number,
	explicitRange?: [number, number]
): ResolvedSurface {
	let minV = Infinity;
	let maxV = -Infinity;
	for (let r = 0; r <= 16; r++) {
		const nz = (r / 16) * 2 - 1;
		for (let c = 0; c <= 16; c++) {
			const nx = (c / 16) * 2 - 1;
			const v = fn(nx, nz);
			if (Number.isFinite(v)) {
				if (v < minV) minV = v;
				if (v > maxV) maxV = v;
			}
		}
	}
	if (!Number.isFinite(minV)) {
		minV = 0;
		maxV = 0;
	}
	const span = maxV - minV;
	const isFlat = span < 1e-4;
	const looksNormalized = maxV <= 1.25 && minV >= -0.25 && explicitRange !== undefined;
	const range: [number, number] =
		explicitRange ?? (looksNormalized ? [0, 1000] : [Math.round(minV), Math.round(maxV || 500)]);

	return {
		isFlat,
		range,
		normAt: (nx, nz) => {
			const v = fn(nx, nz);
			if (!Number.isFinite(v) || isFlat) return 0;
			if (looksNormalized) return Math.max(0, v);
			return (v - minV) / Math.max(1e-4, span);
		},
		valueAt: (nx, nz) => {
			const v = fn(nx, nz);
			if (!Number.isFinite(v)) return range[0];
			if (looksNormalized) return range[0] + v * (range[1] - range[0]);
			return v;
		}
	};
}

export function resolveSyncSurface(
	s: TopoSurface,
	explicitRange?: [number, number]
): ResolvedSurface {
	if (s === 'flat') {
		return {
			normAt: () => 0,
			valueAt: () => 0,
			range: explicitRange ?? [0, 500],
			isFlat: true,
			aspect: 1
		};
	}
	if (isTilesSurface(s)) {
		const layout = normalizeTileLayout(s);
		const hasAsync = layout.some((row) => row.some((t) => tileSourceIsAsync(t)));
		if (!hasAsync && layout.length > 0) {
			const maxDim = Math.max(1, layout.length, layout[0]?.length ?? 1);
			const perTileRes = Math.max(
				24,
				Math.min(128, Math.round(s.tileResolution ?? Math.floor(320 / maxDim)))
			);
			const grids = layout.map((row) =>
				row.map((tile): number[][] | null => {
					if (!tile) return null;
					if (isCustomSurface(tile)) return generateCustomElevation(tile, perTileRes).data;
					if (Array.isArray(tile)) return tile;
					if (isGridSurface(tile)) return tile.data;
					if (typeof tile === 'function')
						return generateCustomElevation({ type: 'custom', sample: tile }, perTileRes).data;
					return null;
				})
			);
			const stitched = combineElevationTiles(grids, {
				range: explicitRange ?? s.range,
				tileResolution: s.tileResolution,
				seamBlend: s.seamBlend
			});
			return buildGridSurface(
				stitched.data,
				explicitRange ?? stitched.range,
				1e-4,
				stitched.aspect
			);
		}
		return {
			normAt: () => 0,
			valueAt: () => 0,
			range: explicitRange ?? s.range ?? [0, 1000],
			isFlat: true,
			aspect: 1
		};
	}
	if (isCustomSurface(s)) {
		const gen = generateCustomElevation(s, 128);
		return buildGridSurface(gen.data, explicitRange ?? gen.range, 15, 1);
	}
	if (typeof s === 'function') return buildFnSurface(s, explicitRange);
	if (Array.isArray(s)) return buildGridSurface(s, explicitRange, 1e-4);
	if (isGridSurface(s)) return buildGridSurface(s.data, explicitRange ?? s.range, 1e-4);
	return {
		normAt: () => 0,
		valueAt: () => 0,
		range: explicitRange ?? [0, 1000],
		isFlat: true,
		aspect: 1
	};
}
