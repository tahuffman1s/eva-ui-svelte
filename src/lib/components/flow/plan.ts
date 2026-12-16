import { evaFlowLinkTravel, splitRef } from './graph.js';
import { evaFlowRng } from './listing.js';
import type { EvaFlowGraph } from './types.js';

export interface EvaFlowIntrusionOptions {
	/** Seed for the spread. Same seed + graph = same sequence. Default 4. */
	seed?: number;
	/** Where it starts: a node id (the whole stack floods first) or a cell id. */
	origin?: string;
	/** Node ids the spread never enters (the main stack holds in the clip). */
	protect?: string[];
	/** Milliseconds between flips inside an infected node (a cascade outward
	 *  from each entry point). Default 66, two frames at 30 fps. */
	interval?: number;
	/** Fraction of reachable cells that fall before it stops. Default 0.9. */
	extent?: number;
}

/** The plan: an ordered list of flips (several cells may flip on one tick),
 *  the wait before each, and each tick's time from the start. A node falls
 *  in a cascade outward from wherever it was hit; a fallen cell launches a
 *  packet down each of its links, and the cell at the other end falls when
 *  the packet lands. */
export function planEvaFlowIntrusion(graph: EvaFlowGraph, opts: EvaFlowIntrusionOptions = {}) {
	const rng = evaFlowRng(opts.seed ?? 4);
	const interval = opts.interval ?? 66;
	const protect = new Set(opts.protect ?? []);
	const owner = new Map<string, string>();
	const order = new Map<string, string[]>(); // node -> its cells, top to bottom
	for (const n of graph.nodes) {
		if (protect.has(n.id)) continue;
		const ids =
			n.type === 'stack'
				? n.cells.map((c) => c.id)
				: [...(n.ports ?? [])].sort((p, q) => p.at - q.at).map((p) => p.id);
		ids.forEach((c) => owner.set(c, n.id));
		order.set(n.id, ids);
	}
	const links = new Map<string, { to: string; travel: number }[]>();
	for (const l of graph.links) {
		const a = splitRef(l.from)[1];
		const b = splitRef(l.to)[1];
		const travel = evaFlowLinkTravel(a, b);
		links.set(a, [...(links.get(a) ?? []), { to: b, travel }]);
		links.set(b, [...(links.get(b) ?? []), { to: a, travel }]);
	}
	const all = [...owner.keys()];
	const originNode = opts.origin && !owner.has(opts.origin) ? opts.origin : undefined;
	const start =
		opts.origin && owner.has(opts.origin)
			? opts.origin
			: (() => {
					const cells = all.filter((c) => owner.get(c) === (originNode ?? owner.get(all[0])));
					return cells[Math.floor(rng() * cells.length)] ?? all[0];
				})();
	const target = Math.max(1, Math.round(all.length * (opts.extent ?? 0.9)));

	// a small event queue: [time, cell]
	const due = new Map<string, number>();
	const hitAt = new Map<string, number>();
	const cascading = new Set<string>();
	const queue: [number, string][] = [];
	const push = (t: number, c: string) => {
		if (!owner.has(c) || hitAt.has(c)) return;
		if ((due.get(c) ?? Infinity) <= t) return;
		due.set(c, t);
		queue.push([t, c]);
	};
	const lead = Math.round(interval * 0.5);
	push(lead, start);
	while (queue.length && hitAt.size < target) {
		queue.sort((p, q) => p[0] - q[0] || (p[1] < q[1] ? -1 : 1));
		const [t, c] = queue.shift()!;
		if (hitAt.has(c) || due.get(c) !== t) continue;
		hitAt.set(c, t);
		for (const l of links.get(c) ?? []) push(t + l.travel, l.to);
		// the cascade: each tick the node's fallen run grows by two or three cells at each end
		const node = owner.get(c)!;
		if (!cascading.has(node)) {
			cascading.add(node);
			const ids = order.get(node)!;
			let tick = t;
			let lo = ids.indexOf(c);
			let hi = lo;
			while (lo > 0 || hi < ids.length - 1) {
				tick += Math.round(interval * (0.85 + rng() * 0.4));
				const nlo = Math.max(0, lo - 2 - (rng() < 0.5 ? 1 : 0));
				const nhi = Math.min(ids.length - 1, hi + 2 + (rng() < 0.5 ? 1 : 0));
				for (let j = nlo; j < lo; j++) push(tick, ids[j]);
				for (let j = hi + 1; j <= nhi; j++) push(tick, ids[j]);
				lo = nlo;
				hi = nhi;
			}
		}
	}
	// group flips that land within the same 16 ms into one tick
	const flips = [...hitAt].sort((p, q) => p[1] - q[1]);
	const steps: string[][] = [];
	const times: number[] = [];
	for (const [c, t] of flips) {
		if (times.length && t - times[times.length - 1] < 16) steps[steps.length - 1].push(c);
		else {
			steps.push([c]);
			times.push(t);
		}
	}
	const delays = times.map((t, i) => t - (i ? times[i - 1] : 0));
	return { steps, delays, times };
}
