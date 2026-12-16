import type { FitViewOptions } from '@xyflow/svelte';
import type { EvaFlowEdge, EvaFlowEdgeBreach, EvaFlowGraph, EvaFlowNode } from './types.js';

/** Stack metrics in px. */
export const GEOMETRY = {
	md: { pitch: 16, gap: 3, gutter: 34, cell: 70 },
	lg: { pitch: 19, gap: 3.5, gutter: 36, cell: 82 }
} as const;

export const LISTING_LINE = 10;
/** Extra lines a listing scrolls in as it falls. Matches the steps(12) roll in evangelion-flow.css. */
export const LISTING_ROLL = 12;

/** "node.cell" as its two parts. */
export function splitRef(ref: string): [string, string] {
	const dot = ref.indexOf('.');
	return dot < 0 ? [ref, ref] : [ref.slice(0, dot), ref.slice(dot + 1)];
}

/** The graph as Svelte Flow nodes and edges. The react-flow classes are what the stylesheet selects. */
export function toSvelteFlow(graph: EvaFlowGraph): { nodes: EvaFlowNode[]; edges: EvaFlowEdge[] } {
	const nodes = graph.nodes.map((spec): EvaFlowNode => {
		const { id, position } = spec;
		const shared = { id, position, class: 'react-flow__node' };
		return spec.type === 'stack'
			? {
					...shared,
					type: 'evaStack',
					ariaLabel: spec.name ?? spec.banner?.text ?? id,
					data: { spec }
				}
			: { ...shared, type: 'evaListing', ariaLabel: spec.title ?? id, data: { spec } };
	});
	const edges = graph.links.map((link): EvaFlowEdge => {
		const [source, from] = splitRef(link.from);
		const [target, to] = splitRef(link.to);
		return {
			id: link.id,
			type: 'evaLink',
			class: 'react-flow__edge',
			source,
			target,
			sourceHandle: `${from}:${link.fromSide === 'left' ? 'l' : 'r'}`,
			targetHandle: `${to}:${link.toSide === 'right' ? 'r' : 'l'}`,
			data: { cells: [from, to], double: !!link.double, weight: link.weight ?? 1 }
		};
	});
	return { nodes, edges };
}

/** How long a packet takes to cross a link, 150 to 250 ms, fixed per link. */
export function evaFlowLinkTravel(from: string, to: string): number {
	let h = 2166136261;
	for (const ch of `${from}>${to}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
	return 150 + ((h >>> 0) % 101);
}

export function linkBreached(
	[from, to]: [string, string],
	breached: ReadonlySet<string>,
	mode: EvaFlowEdgeBreach
): boolean {
	if (mode === 'source') return breached.has(from);
	if (mode === 'either') return breached.has(from) || breached.has(to);
	return breached.has(from) && breached.has(to);
}

type Line = { sourceX: number; sourceY: number; targetX: number; targetY: number };

/** A straight path, moved `offset` px to one side. */
export function linePath({ sourceX, sourceY, targetX, targetY }: Line, offset = 0): string {
	const dx = targetX - sourceX;
	const dy = targetY - sourceY;
	const length = Math.hypot(dx, dy) || 1;
	const nx = (-dy / length) * offset;
	const ny = (dx / length) * offset;
	return `M ${sourceX + nx} ${sourceY + ny} L ${targetX + nx} ${targetY + ny}`;
}

/**
 * The first view on a phone. Fitting a whole wall into 340 px shrinks its type to about 3 px, so
 * this frames the leftmost stack and leaves the rest a pan away.
 */
export function phoneFitOptions(
	graph: EvaFlowGraph,
	base: FitViewOptions<EvaFlowNode>
): FitViewOptions<EvaFlowNode> {
	const pool = base.nodes?.length ? new Set(base.nodes.map((n) => n.id)) : null;
	const candidates = graph.nodes
		.filter((n) => !pool || pool.has(n.id))
		.sort((a, b) => a.position.x - b.position.x);
	if (candidates.length < 3) return base;
	const first = candidates.find((n) => n.type === 'stack') ?? candidates[0];
	return { ...base, padding: '5%', nodes: [{ id: first.id }] };
}
