/**
 * The connector wall in wall units: the viewport is 1000 x 520 units and
 * 1 unit is 0.1cqw of it.
 */
export const VIEW_H = 520;
export const WALL_W = 1060;
export const L = 78; // bar length
export const T = 26; // bar thickness
export const R = 25; // how far a bar climbs over its length
export const P = 44; // row pitch
export const SKEW = (Math.atan(R / L) * 180) / Math.PI;

/** per column in the sweep, and per row inside a column (ms) */
const COL_STEP = 230;
const ROW_STEP = 16;

type Slope = '/' | '\\' | '-';

export type Column = {
	id: string;
	x: number;
	y0: number;
	n: number;
	slope: Slope;
	/** order in the sweep (left to right) */
	step: number;
	pitch?: number;
	code: (i: number) => string;
	/** row slot taken by the BORDER-LINE plate */
	plateAt?: number;
};

export const pad = (n: number, w: number) => String(n).padStart(w, '0');

const COLUMNS: Column[] = [
	{ id: 'a', x: -6, y0: -34, n: 13, slope: '\\', step: 0, code: (i) => `R-${pad(301 + i, 4)}` },
	{ id: 'b', x: 124, y0: 4, n: 10, slope: '/', step: 1, code: (i) => `E${13 + i}` },
	{ id: 'c', x: 240, y0: -18, n: 12, slope: '/', step: 2, code: (i) => `F${21 + i}`, plateAt: 6 },
	{ id: 'd', x: 356, y0: -4, n: 8, slope: '\\', step: 3, code: (i) => `C${40 + i}` },
	{ id: 'e', x: 446, y0: -4, n: 8, slope: '/', step: 4, code: (i) => `C${48 + i}` },
	{
		id: 'f',
		x: 362,
		y0: 394,
		n: 2,
		slope: '-',
		step: 5,
		pitch: 36,
		code: (i) => `MTA-${pad(31 + i, 3)}`
	},
	{
		id: 'g',
		x: 452,
		y0: 394,
		n: 2,
		slope: '-',
		step: 5,
		pitch: 36,
		code: (i) => `MTA-${pad(41 + i, 3)}`
	},
	{ id: 'h', x: 640, y0: 6, n: 10, slope: '/', step: 6, code: (i) => `KS-${pad(2351 + i, 5)}` },
	{ id: 'i', x: 782, y0: 6, n: 8, slope: '\\', step: 7, code: (i) => `KS-${pad(2451 + i, 5)}` },
	{ id: 'j', x: 892, y0: -26, n: 12, slope: '\\', step: 8, code: (i) => `G${22 + i}` },
	{ id: 'k', x: 980, y0: -26, n: 12, slope: '/', step: 9, code: (i) => `G${40 + i}` }
];

export type Bar = {
	id: string;
	col: Column;
	index: number;
	code: string;
	/** top-left of the element before the skew */
	x: number;
	y: number;
	/** top of the row band: the bar's highest point */
	band: number;
	skew: number;
	delay: number;
};

function barsOf(col: Column): Bar[] {
	const out: Bar[] = [];
	const pitch = col.pitch ?? P;
	for (let i = 0; i < col.n; i++) {
		// the plate takes its slot and leaves the next one open for its caption
		if (col.plateAt !== undefined && (i === col.plateAt || i === col.plateAt + 1)) continue;
		const band = col.y0 + i * pitch;
		// skewY keeps the left edge where it is, so a rising bar starts low
		const y = col.slope === '/' ? band + R : band;
		out.push({
			id: `${col.id}${i}`,
			col,
			index: i,
			code: col.code(i),
			x: col.x,
			y,
			band,
			skew: col.slope === '/' ? -SKEW : col.slope === '\\' ? SKEW : 0,
			delay: col.step * COL_STEP + i * ROW_STEP
		});
	}
	return out;
}

export const BARS: Bar[] = COLUMNS.flatMap(barsOf);
const ALL_IDS = BARS.map((b) => b.id);
const LAST_STEP = Math.max(...COLUMNS.map((c) => c.step));
/** the whole sweep (ms) */
export const CONNECTORS_SWEEP_MS = (LAST_STEP + 1) * COL_STEP + 12 * ROW_STEP + 160;

export const CONNECTORS_TOTAL = BARS.length;

/** Every connector id in wall order: column by column from the left, top to bottom inside a column. */
export const CONNECTORS_ORDER: readonly string[] = [...BARS]
	.sort((p, q) => p.col.step - q.col.step || p.col.x - q.col.x || p.index - q.index)
	.map((b) => b.id);
const ORDER_INDEX = new Map(CONNECTORS_ORDER.map((id, n) => [id, n]));

export const colOf = (id: string) => COLUMNS.find((c) => c.id === id)!;
export const band = (c: Column, i: number) => c.y0 + i * (c.pitch ?? P);
