import { barPoints, exitPoint, hash, lerp } from './geometry.js';
import type { Layout, Pt, Seg } from './geometry.js';
import type { SystemMapLink } from './types.js';

const PACKET_STEPS = 9;
const PACKET_CYCLE = PACKET_STEPS + 4;

export type Bar = {
	key: string;
	link: SystemMapLink;
	state: 'ok' | 'warn' | 'severed' | 'offline';
	/** half the bar's width */
	hw: number;
	/** centre to centre */
	full: Seg;
	/** the part between the two slabs */
	vis: Seg;
	/** where this bar's packet starts in its cycle */
	phase: number;
};

/** Links as drawable bars. Links to unknown nodes are dropped. */
export function buildBars(links: SystemMapLink[], layout: Layout): Bar[] {
	const byId = new Map(layout.placed.map((p) => [p.node.id, p]));
	return links.flatMap((link, i): Bar[] => {
		const a = byId.get(link.from);
		const b = byId.get(link.to);
		if (!a || !b) return [];
		const states = [link.status, a.status, b.status];
		const state = states.includes('fail')
			? 'severed'
			: states.includes('offline')
				? 'offline'
				: link.status === 'warn'
					? 'warn'
					: 'ok';
		return [
			{
				key: `${link.from}>${link.to}#${i}`,
				link,
				state,
				hw: layout.bar * (link.weight ?? (a.core || b.core ? 3 : 2)),
				full: { a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y } },
				vis: { a: exitPoint(a, b), b: exitPoint(b, a) },
				phase: hash(`${link.from}>${link.to}`) % PACKET_CYCLE
			}
		];
	});
}

/** The two stubs of a severed bar. The far one drops off its line a little, so it reads as snapped. */
export function severedStubs(bar: Bar, kind: Layout['kind']): [string, string] {
	const { a, b } = bar.vis;
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy);
	const unit = Math.max(len, 1);
	const gap =
		Math.min(Math.max(18, len * (kind === 'triad' ? 0.46 : 0.3)), Math.max(6, len - 10)) / unit;
	const off = Math.min(3, bar.hw * 0.5) / unit;
	const drop = (p: Pt): Pt => ({ x: p.x - dy * off, y: p.y + dx * off });
	const slant = bar.hw * 1.4;
	return [
		barPoints(bar.full.a, lerp(bar.vis, 0.5 - gap / 2), bar.hw, 0, slant),
		barPoints(drop(lerp(bar.vis, 0.5 + gap / 2)), drop(bar.full.b), bar.hw, slant, 0)
	];
}

/** Where a live bar's packet is on this clock step, or null between packets. */
export function packetAt(bar: Bar, clock: number): Pt | null {
	if (bar.state !== 'ok' && bar.state !== 'warn') return null;
	const step = Math.floor(clock / 2) + bar.phase;
	const pos = step % PACKET_CYCLE;
	if (pos >= PACKET_STEPS) return null;
	// a degraded link drops every other packet
	if (bar.state === 'warn' && Math.floor(step / PACKET_CYCLE) % 2 === 1) return null;
	return lerp(bar.vis, (pos + 1) / (PACKET_STEPS + 1));
}
