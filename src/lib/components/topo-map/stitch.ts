export function resampleGrid(grid: number[][], outRows: number, outCols: number): number[][] {
	const srcR = grid.length;
	const srcC = srcR > 0 ? grid[0].length : 0;
	if (srcR < 2 || srcC < 2) {
		return Array.from({ length: outRows }, () => Array.from({ length: outCols }, () => 0));
	}
	if (srcR === outRows && srcC === outCols) return grid;
	const out: number[][] = new Array(outRows);
	for (let r = 0; r < outRows; r++) {
		const v = (r / (outRows - 1)) * (srcR - 1);
		const r0 = Math.floor(v);
		const r1 = Math.min(srcR - 1, r0 + 1);
		const tz = v - r0;
		const row = new Array<number>(outCols);
		for (let c = 0; c < outCols; c++) {
			const u = (c / (outCols - 1)) * (srcC - 1);
			const c0 = Math.floor(u);
			const c1 = Math.min(srcC - 1, c0 + 1);
			const tx = u - c0;
			const a = grid[r0][c0];
			const b = grid[r0][c1];
			const cc = grid[r1][c0];
			const d = grid[r1][c1];
			row[c] = a + (b - a) * tx + (cc - a) * tz + (a - b - cc + d) * tx * tz;
		}
		out[r] = row;
	}
	return out;
}

/**
 * Seamlessly combine an arbitrary `rows × cols` matrix of N elevation tiles into one continuous
 * undistorted 2D elevation grid with shared-border averaging and optional cosine seam feathering.
 */
export function combineElevationTiles(
	tileGrids: (number[][] | null | undefined)[][],
	options?: {
		range?: [number, number];
		tileResolution?: number;
		seamBlend?: number;
	}
): { data: number[][]; range: [number, number]; cols: number; rows: number; aspect: number } {
	const rows = tileGrids.length;
	const cols = rows > 0 ? Math.max(...tileGrids.map((r) => r.length), 0) : 0;
	if (rows === 0 || cols === 0) {
		return {
			data: [
				[0, 0],
				[0, 0]
			],
			range: options?.range ?? [0, 500],
			cols: 1,
			rows: 1,
			aspect: 1
		};
	}

	let baseH = 0;
	let baseW = 0;
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < tileGrids[r].length; c++) {
			const g = tileGrids[r][c];
			if (g && g.length >= 2 && g[0].length >= 2) {
				baseH = g.length;
				baseW = g[0].length;
				break;
			}
		}
		if (baseH > 0) break;
	}
	const maxDim = Math.max(rows, cols);
	const autoRes = Math.max(24, Math.min(128, Math.floor(384 / maxDim)));
	const tileH = options?.tileResolution
		? Math.max(8, Math.min(128, Math.round(options.tileResolution)))
		: Math.max(8, Math.min(autoRes, baseH || autoRes));
	const tileW = options?.tileResolution
		? Math.max(8, Math.min(128, Math.round(options.tileResolution)))
		: Math.max(8, Math.min(autoRes, baseW || autoRes));

	const strideR = tileH - 1;
	const strideC = tileW - 1;
	const outH = rows * strideR + 1;
	const outW = cols * strideC + 1;
	const sumBuf = new Float64Array(outH * outW);
	const cntBuf = new Uint8Array(outH * outW);

	const normalized: (number[][] | null)[][] = [];
	for (let tr = 0; tr < rows; tr++) {
		const rowNorm: (number[][] | null)[] = [];
		for (let tc = 0; tc < cols; tc++) {
			const raw = tileGrids[tr]?.[tc];
			const g = raw && raw.length >= 2 ? resampleGrid(raw, tileH, tileW) : null;
			rowNorm.push(g);
			if (!g) continue;
			const rOff = tr * strideR;
			const cOff = tc * strideC;
			for (let r = 0; r < tileH; r++) {
				const dstRow = (rOff + r) * outW;
				const srcRow = g[r];
				for (let c = 0; c < tileW; c++) {
					const idx = dstRow + cOff + c;
					const v = srcRow[c];
					if (Number.isFinite(v)) {
						sumBuf[idx] += v;
						cntBuf[idx] += 1;
					}
				}
			}
		}
		normalized.push(rowNorm);
	}

	const data: number[][] = new Array(outH);
	for (let r = 0; r < outH; r++) {
		const row = new Array<number>(outW);
		const base = r * outW;
		for (let c = 0; c < outW; c++) {
			const cnt = cntBuf[base + c];
			row[c] = cnt > 0 ? sumBuf[base + c] / cnt : 0;
		}
		data[r] = row;
	}

	// Optional cosine feathering across internal tile seams when combining independent tiles
	const blendW = Math.max(
		0,
		Math.min(Math.floor(Math.min(strideR, strideC) / 2), Math.round(options?.seamBlend ?? 0))
	);
	if (blendW > 0) {
		for (let tc = 1; tc < cols; tc++) {
			const seamC = tc * strideC;
			for (let r = 0; r < outH; r++) {
				const leftTile = normalized[Math.min(rows - 1, Math.floor(r / strideR))]?.[tc - 1];
				const rightTile = normalized[Math.min(rows - 1, Math.floor(r / strideR))]?.[tc];
				if (!leftTile || !rightTile) continue;
				const lr = r - Math.min(rows - 1, Math.floor(r / strideR)) * strideR;
				const leftEdge = leftTile[lr][tileW - 1];
				const rightEdge = rightTile[lr][0];
				const halfDelta = (rightEdge - leftEdge) * 0.5;
				for (let k = 1; k <= blendW; k++) {
					const w = 0.5 * (1 + Math.cos((Math.PI * k) / (blendW + 1)));
					data[r][seamC - k] += halfDelta * w;
					data[r][seamC + k] -= halfDelta * w;
				}
			}
		}
		for (let tr = 1; tr < rows; tr++) {
			const seamR = tr * strideR;
			for (let c = 0; c < outW; c++) {
				const tc = Math.min(cols - 1, Math.floor(c / strideC));
				const topTile = normalized[tr - 1]?.[tc];
				const botTile = normalized[tr]?.[tc];
				if (!topTile || !botTile) continue;
				const lc = c - tc * strideC;
				const topEdge = topTile[tileH - 1][lc];
				const botEdge = botTile[0][lc];
				const halfDelta = (botEdge - topEdge) * 0.5;
				for (let k = 1; k <= blendW; k++) {
					const w = 0.5 * (1 + Math.cos((Math.PI * k) / (blendW + 1)));
					data[seamR - k][c] += halfDelta * w;
					data[seamR + k][c] -= halfDelta * w;
				}
			}
		}
	}

	let minV = Infinity;
	let maxV = -Infinity;
	for (let r = 0; r < outH; r++) {
		const row = data[r];
		for (let c = 0; c < outW; c++) {
			const v = row[c];
			if (v < minV) minV = v;
			if (v > maxV) maxV = v;
		}
	}
	const range: [number, number] = options?.range ?? [
		Math.round(Number.isFinite(minV) ? minV : 0),
		Math.round(Number.isFinite(maxV) ? maxV : 500)
	];

	return { data, range, cols, rows, aspect: cols / rows };
}
