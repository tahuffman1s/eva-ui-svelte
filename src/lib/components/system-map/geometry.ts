import type { SystemMapLayout, SystemMapNode, SystemMapStatus } from './types.js';

export type Corner = 'tl' | 'tr' | 'br' | 'bl';
export type Pt = { x: number; y: number };

export type Placed = {
	node: SystemMapNode;
	status: SystemMapStatus;
	x: number;
	y: number;
	w: number;
	h: number;
	cuts: Corner[];
	cut: number;
	core: boolean;
	fs: number;
	/** triad: which side the vertical verdict plate goes */
	verdictSide?: 'left' | 'right';
};

/** `right`: the label sits at the frame's right end, away from the bar that comes in from the centre */
export type Frame = {
	id: string;
	label: string;
	x: number;
	y: number;
	w: number;
	h: number;
	right: boolean;
};

export type Layout = {
	kind: Exclude<SystemMapLayout, 'auto'>;
	vb: { x: number; y: number; w: number; h: number };
	placed: Placed[];
	frames: Frame[];
	/** bar half-width per weight unit */
	bar: number;
	file: { x: number; y: number; fs: number; max: number; width: number };
	title: { x: number; y: number; fs: number };
};

export const f1 = (n: number) => Math.round(n * 10) / 10;

export function slabPoints(p: Pick<Placed, 'x' | 'y' | 'w' | 'h' | 'cuts' | 'cut'>): string {
	const { x, y, w, h, cuts, cut: c } = p;
	const l = x - w / 2;
	const r = x + w / 2;
	const t = y - h / 2;
	const b = y + h / 2;
	const pts: [number, number][] = [];
	if (cuts.includes('tl')) pts.push([l, t + c], [l + c, t]);
	else pts.push([l, t]);
	if (cuts.includes('tr')) pts.push([r - c, t], [r, t + c]);
	else pts.push([r, t]);
	if (cuts.includes('br')) pts.push([r, b - c], [r - c, b]);
	else pts.push([r, b]);
	if (cuts.includes('bl')) pts.push([l + c, b], [l, b - c]);
	else pts.push([l, b]);
	return pts.map(([a, d]) => `${f1(a)},${f1(d)}`).join(' ');
}

/** the corners a slab cuts so it faces (dx, dy) */
export function facing(dx: number, dy: number): Corner[] {
	const ax = Math.abs(dx);
	const ay = Math.abs(dy);
	if (ax < 1e-6 && ay < 1e-6) return ['br'];
	if (ay > ax * 2.2) return dy > 0 ? ['bl', 'br'] : ['tl', 'tr'];
	if (ax > ay * 2.2) return dx > 0 ? ['tr', 'br'] : ['tl', 'bl'];
	if (dx > 0) return dy > 0 ? ['br'] : ['tr'];
	return dy > 0 ? ['bl'] : ['tl'];
}

/** where the ray from the centre of a box towards `to` leaves the box */
export function exitPoint(p: Placed, to: Pt): Pt {
	const dx = to.x - p.x;
	const dy = to.y - p.y;
	const tx = Math.abs(dx) > 1e-6 ? p.w / 2 / Math.abs(dx) : Infinity;
	const ty = Math.abs(dy) > 1e-6 ? p.h / 2 / Math.abs(dy) : Infinity;
	const t = Math.min(tx, ty, 1);
	return { x: p.x + dx * t, y: p.y + dy * t };
}

export type Box = { l: number; t: number; r: number; b: number };
export const boxOf = (p: { x: number; y: number; w: number; h: number }, pad = 0): Box => ({
	l: p.x - p.w / 2 - pad,
	t: p.y - p.h / 2 - pad,
	r: p.x + p.w / 2 + pad,
	b: p.y + p.h / 2 + pad
});
export const overlaps = (a: Box, b: Box) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
export const unionBox = (bs: Box[]): Box =>
	bs.reduce(
		(u, b) => ({
			l: Math.min(u.l, b.l),
			t: Math.min(u.t, b.t),
			r: Math.max(u.r, b.r),
			b: Math.max(u.b, b.b)
		}),
		{ l: Infinity, t: Infinity, r: -Infinity, b: -Infinity }
	);

export type Seg = { a: Pt; b: Pt };

/** a bar as a polygon; `slantA` / `slantB` cut that end at an angle */
export function barPoints(a: Pt, b: Pt, hw: number, slantA = 0, slantB = 0): string {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy) || 1;
	const ux = dx / len;
	const uy = dy / len;
	const nx = -uy * hw;
	const ny = ux * hw;
	const pts: [number, number][] = [
		[a.x + nx + ux * slantA, a.y + ny + uy * slantA],
		[b.x + nx - ux * slantB, b.y + ny - uy * slantB],
		[b.x - nx, b.y - ny],
		[a.x - nx, a.y - ny]
	];
	return pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
}

export const lerp = (s: Seg, t: number): Pt => ({
	x: s.a.x + (s.b.x - s.a.x) * t,
	y: s.a.y + (s.b.y - s.a.y) * t
});

export function hash(s: string) {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return h >>> 0;
}

/** Outline of a group frame: two opposite corners cut. */
export function framePoints({ x, y, w, h }: Pick<Frame, 'x' | 'y' | 'w' | 'h'>): string {
	const c = 10;
	return [
		[x, y],
		[x + w - c, y],
		[x + w, y + c],
		[x + w, y + h],
		[x + c, y + h],
		[x, y + h - c]
	]
		.map(([a, b]) => `${f1(a)},${f1(b)}`)
		.join(' ');
}

/** The red blocks on a failed triad slab, in bands above and below the label. Fixed per node id. */
export function breachBlocks(p: Placed) {
	return Array.from({ length: 9 }, (_, i) => {
		const h = hash(`${p.node.id}/${i}`);
		const w = 9 + (h % 4) * 6;
		const along = ((h >>> 3) % 1000) / 1000;
		const down = ((h >>> 13) % 1000) / 1000;
		return {
			x: p.x - p.w / 2 + along * (p.w - w),
			y: i % 2 === 0 ? p.y - p.h / 2 + 6 + down * p.h * 0.22 : p.y + p.h * 0.24 + down * p.h * 0.2,
			w,
			h: 7
		};
	});
}
