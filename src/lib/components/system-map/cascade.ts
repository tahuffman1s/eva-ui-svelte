import type { EvaSystemMapData, SystemMapLink } from './types.js';

export interface SystemMapCascadeOptions {
	/** The node it starts at. Default: the first node with kind "relay", else the first node. */
	origin?: string;
	/** Milliseconds from start until the last node is red. Default 2500. */
	duration?: number;
	/** Milliseconds each node spends amber before it goes red. Default 300. */
	stage?: number;
}

/**
 * When the wave reaches each node, in ms. A backbone hop is slower than a hop out to a leaf and
 * siblings are staggered; the whole schedule is then scaled to finish on time.
 */
export function cascadeArrivals(
	links: SystemMapLink[],
	origin: string | undefined,
	duration: number,
	stage: number
): Map<string, number> {
	const at = new Map<string, number>();
	if (!origin) return at;

	const neighbours = new Map<string, { to: string; hop: number }[]>();
	const add = (from: string, to: string, hop: number) =>
		neighbours.set(from, [...(neighbours.get(from) ?? []), { to, hop }]);
	for (const { from, to, weight = 2 } of links) {
		const hop = weight >= 3 ? 4 : 1.2;
		add(from, to, hop);
		add(to, from, hop);
	}

	at.set(origin, 0);
	const time = (id: string) => at.get(id) ?? Infinity;
	const queue = [origin];
	for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
		const t = time(id);
		(neighbours.get(id) ?? []).forEach(({ to, hop }, j) => {
			const next = t + hop + j * 0.55;
			if (next < time(to)) {
				at.set(to, next);
				queue.push(to);
			}
		});
		queue.sort((a, b) => time(a) - time(b));
	}

	const scale = Math.max(0, duration - stage) / Math.max(1, ...at.values());
	return new Map([...at].map(([id, t]) => [id, t * scale]));
}

/** The map `elapsed` ms into the cascade. */
export function cascadeFrame(
	data: EvaSystemMapData,
	arrivals: Map<string, number>,
	elapsed: number,
	stage: number
): EvaSystemMapData {
	return {
		...data,
		nodes: data.nodes.map((n) => {
			const at = arrivals.get(n.id);
			if (at === undefined || elapsed < at) return n;
			if (elapsed < at + stage) return { ...n, status: 'warn' };
			return { ...n, status: 'fail', verdict: n.verdict && 'reject' };
		})
	};
}
