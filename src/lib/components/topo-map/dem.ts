import { geoMetrics } from './mercator.js';
import type { TopoDemEncoding, TopoGeoSurface, TopoHeightmapSurface } from './surface-types.js';

export const DEFAULT_TERRARIUM_TILE_URL =
	'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png';

interface TilePixels {
	data: Uint8ClampedArray;
	width: number;
	height: number;
}

const tilePixelCache = new Map<string, Promise<TilePixels>>();

function loadImagePixels(url: string): Promise<TilePixels> {
	const cached = tilePixelCache.get(url);
	if (cached) return cached;

	const promise = new Promise<TilePixels>((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = 'anonymous';
		img.decoding = 'async';
		img.onload = () => {
			try {
				const w = img.naturalWidth || img.width;
				const h = img.naturalHeight || img.height;
				const c = document.createElement('canvas');
				c.width = w;
				c.height = h;
				const ctx = c.getContext('2d', { willReadFrequently: true });
				if (!ctx) throw new Error('2D canvas context unavailable for DEM decode');
				ctx.drawImage(img, 0, 0);
				const id = ctx.getImageData(0, 0, w, h);
				resolve({ data: id.data, width: w, height: h });
			} catch (err) {
				tilePixelCache.delete(url);
				reject(err instanceof Error ? err : new Error(String(err)));
			}
		};
		img.onerror = () => {
			tilePixelCache.delete(url);
			reject(new Error(`Failed to load elevation image: ${url}`));
		};
		img.src = url;
	});

	tilePixelCache.set(url, promise);
	return promise;
}

export function decodeDemPixel(
	r: number,
	g: number,
	b: number,
	encoding: 'grayscale' | TopoDemEncoding,
	grayRange: [number, number]
): number {
	if (encoding === 'terrarium') return r * 256 + g + b / 256 - 32768;
	if (encoding === 'mapbox') return -10000 + (r * 65536 + g * 256 + b) * 0.1;
	const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
	return grayRange[0] + lum * (grayRange[1] - grayRange[0]);
}

/** Fetch and seamlessly stitch N real-world Earth DEM tiles around `(lat, lng)` with cross-tile bilinear interpolation. */
export async function sampleGeoElevation(
	surface: TopoGeoSurface,
	sampleSize?: number
): Promise<{ data: number[][]; range: [number, number]; zoom: number; tileCount: number }> {
	const { zoom, n, halfTiles, cx, cy } = geoMetrics(surface);
	const template = surface.tileUrl ?? DEFAULT_TERRARIUM_TILE_URL;
	const encoding = surface.encoding ?? 'terrarium';

	const txMin = Math.floor(cx - halfTiles);
	const txMax = Math.floor(cx + halfTiles);
	const tyMin = Math.max(0, Math.floor(cy - halfTiles));
	const tyMax = Math.min(n - 1, Math.floor(cy + halfTiles));

	const tileMap = new Map<string, TilePixels>();
	const jobs: Promise<void>[] = [];
	for (let ty = tyMin; ty <= tyMax; ty++) {
		for (let tx = txMin; tx <= txMax; tx++) {
			const wx = ((tx % n) + n) % n;
			const url = template
				.replace('{z}', String(zoom))
				.replace('{x}', String(wx))
				.replace('{y}', String(ty));
			const key = `${tx},${ty}`;
			jobs.push(
				loadImagePixels(url).then((px) => {
					tileMap.set(key, px);
				})
			);
		}
	}
	await Promise.all(jobs);

	const firstTile = tileMap.values().next().value as TilePixels | undefined;
	const tileW = firstTile?.width ?? 256;
	const tileH = firstTile?.height ?? 256;
	const tileCount = tileMap.size;
	const outSize =
		sampleSize ??
		Math.min(256, Math.max(128, Math.round(Math.max(txMax - txMin + 1, tyMax - tyMin + 1) * 96)));

	const sampleGlobalPixel = (ix: number, iy: number): number => {
		const rawTx = Math.floor(ix / tileW);
		const rawTy = Math.floor(iy / tileH);
		const tx = Math.max(txMin, Math.min(txMax, rawTx));
		const ty = Math.max(tyMin, Math.min(tyMax, rawTy));
		const tile = tileMap.get(`${tx},${ty}`);
		if (!tile) return 0;
		const lx = rawTx < txMin ? 0 : rawTx > txMax ? tileW - 1 : ((ix % tileW) + tileW) % tileW;
		const ly = rawTy < tyMin ? 0 : rawTy > tyMax ? tileH - 1 : ((iy % tileH) + tileH) % tileH;
		const idx = (ly * tile.width + lx) * 4;
		return decodeDemPixel(
			tile.data[idx],
			tile.data[idx + 1],
			tile.data[idx + 2],
			encoding,
			[0, 1000]
		);
	};

	// True cross-tile bilinear sampling across tile edges (zero 1px seams between combined tiles)
	const sampleTileBilinear = (fx: number, fy: number): number => {
		const gx = fx * tileW - 0.5;
		const gy = fy * tileH - 0.5;
		const ix0 = Math.floor(gx);
		const iy0 = Math.floor(gy);
		const dx = gx - ix0;
		const dy = gy - iy0;
		const a = sampleGlobalPixel(ix0, iy0);
		const b = sampleGlobalPixel(ix0 + 1, iy0);
		const c = sampleGlobalPixel(ix0, iy0 + 1);
		const d = sampleGlobalPixel(ix0 + 1, iy0 + 1);
		return a + (b - a) * dx + (c - a) * dy + (a - b - c + d) * dx * dy;
	};

	const rows: number[][] = new Array(outSize);
	let minM = Infinity;
	let maxM = -Infinity;
	const xStart = cx - halfTiles;
	const yStart = cy - halfTiles;
	const span = halfTiles * 2;

	for (let r = 0; r < outSize; r++) {
		const row = new Array<number>(outSize);
		const fy = yStart + (r / (outSize - 1)) * span;
		for (let c = 0; c < outSize; c++) {
			const fx = xStart + (c / (outSize - 1)) * span;
			const val = sampleTileBilinear(fx, fy);
			row[c] = val;
			if (val < minM) minM = val;
			if (val > maxM) maxM = val;
		}
		rows[r] = row;
	}

	return { data: rows, range: [Math.round(minM), Math.round(maxM)], zoom, tileCount };
}

/** Decode any heightmap image URL (grayscale PNG/WebP/JPG or Terrarium/Mapbox RGB) into a 2D elevation grid. */
export async function sampleHeightmapImage(
	surface: TopoHeightmapSurface,
	sampleSize = 128
): Promise<{ data: number[][]; range: [number, number] }> {
	const px = await loadImagePixels(surface.src);
	const encoding = surface.encoding ?? 'grayscale';
	const grayRange: [number, number] = surface.range ?? [0, 1000];

	const rows: number[][] = new Array(sampleSize);
	let minV = Infinity;
	let maxV = -Infinity;

	for (let r = 0; r < sampleSize; r++) {
		const row = new Array<number>(sampleSize);
		const v = (r / (sampleSize - 1)) * (px.height - 1);
		const y0 = Math.floor(v);
		const y1 = Math.min(px.height - 1, y0 + 1);
		const dy = v - y0;
		for (let c = 0; c < sampleSize; c++) {
			const u = (c / (sampleSize - 1)) * (px.width - 1);
			const x0 = Math.floor(u);
			const x1 = Math.min(px.width - 1, x0 + 1);
			const dx = u - x0;
			const at = (ix: number, iy: number) => {
				const idx = (iy * px.width + ix) * 4;
				return decodeDemPixel(
					px.data[idx],
					px.data[idx + 1],
					px.data[idx + 2],
					encoding,
					grayRange
				);
			};
			const a = at(x0, y0);
			const b = at(x1, y0);
			const cc = at(x0, y1);
			const d = at(x1, y1);
			const val = a + (b - a) * dx + (cc - a) * dy + (a - b - cc + d) * dx * dy;
			row[c] = val;
			if (val < minV) minV = val;
			if (val > maxV) maxV = val;
		}
		rows[r] = row;
	}

	return {
		data: rows,
		range: encoding === 'grayscale' ? grayRange : [Math.round(minV), Math.round(maxV)]
	};
}
