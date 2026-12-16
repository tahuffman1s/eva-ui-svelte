import { HEX_H, HEX_W } from '../emergency-hex/geometry.js';
import type { EmergencyFrom } from './types.js';

/* Layout: a flat-top honeycomb of hex tiles, level and straight on. Columns sit
   one hexagon apart at 30 degrees, so odd columns drop by half a row. */

/** Gutter between tiles, as a share of the tile width. */
export const GAP = 0.05;
/** Default ignition time, ms. */
export const IGNITE_MS = 2800;
/** The dock arrives and the wall starts to pulse this long after it is full, ms. */
export const SETTLE_MS = 240;
/** Ignition lands on a 40 ms grid, the frame rate of the film it copies. */
export const FRAME_MS = 40;

export interface Tile {
	key: string;
	x: number;
	y: number;
	delay: number;
	hi: number;
	lit: boolean;
}

export function mulberry32(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Tile width for a viewport: about ten columns and six rows on 1600x900. */
export function tileSize(vw: number) {
	return Math.max(96, Math.min(vw / 8.2, 210));
}

export function layoutWall(
	vw: number,
	vh: number,
	seed: number,
	from: EmergencyFrom,
	ignite: number
): { size: number; tiles: Tile[] } {
	const S = tileSize(vw);
	const H = (S * HEX_H) / HEX_W;
	const pitchY = H + S * GAP;
	const pitchX = (pitchY * Math.sqrt(3)) / 2;
	const cols = Math.ceil(vw / pitchX / 2) + 1;
	const rows = Math.ceil(vh / pitchY / 2) + 1;
	const rand = mulberry32(seed);
	const tiles: Tile[] = [];

	for (let c = -cols; c <= cols; c++) {
		const drop = ((c % 2) + 2) % 2 ? pitchY / 2 : 0;
		for (let r = -rows; r <= rows; r++) {
			const cx = vw / 2 + c * pitchX;
			const cy = vh / 2 + r * pitchY + drop;
			const x = cx - S / 2;
			const y = cy - H / 2;
			if (x + S < 0 || y + H < 0 || x > vw || y > vh) continue;
			tiles.push({
				key: `${c}:${r}`,
				x,
				y,
				delay: 0,
				hi: 0.95 + rand() * 0.05,
				lit: rand() < 0.3
			});
		}
	}

	// Ignition order, with a little seeded jitter. Delays bunch toward the end:
	// a few plates alone on black, then the wall floods. A sweep lights the
	// tiles nearest its origin first. Scatter: a handful of cluster seeds; a
	// tile's turn comes from its distance to the nearest seed.
	const seeds = Array.from({ length: 7 }, () => [rand(), rand()] as const);
	const score = tiles.map((t) => {
		const nx = (t.x + S / 2) / vw;
		const ny = (t.y + H / 2) / vh;
		if (from === 'scatter') {
			const d = Math.min(...seeds.map(([sx, sy]) => Math.hypot(nx - sx, (ny - sy) * (vh / vw))));
			return d * 2.4 + rand() * 0.35;
		}
		const along =
			from === 'left'
				? nx
				: from === 'center'
					? Math.hypot(nx - 0.5, (ny - 0.5) * 0.7) * 1.6
					: 1 - nx;
		return along + ny * 0.12 + rand() * 0.22;
	});
	const order = tiles.map((_, i) => i).sort((a, b) => score[a] - score[b]);
	const n = order.length;
	order.forEach((ti, rank) => {
		const t = n > 1 ? rank / (n - 1) : 0;
		tiles[ti].delay = Math.round((ignite * Math.pow(t, 0.62)) / FRAME_MS) * FRAME_MS;
	});

	return { size: S, tiles };
}
