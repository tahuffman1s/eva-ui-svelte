import type { Edge, FitViewOptions, Node, SvelteFlowProps, useSvelteFlow } from '@xyflow/svelte';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type EvaFlowCellState = 'ok' | 'breach';

export interface EvaFlowCell {
	/** Unique across the whole graph: it names the cell's handles and its breach state. */
	id: string;
	/** Mnemonic printed beside the cell. Edges leaving the right side start at the label's end. */
	label?: string;
	/** Fixed state. A cell is also breached when its id is in `breached`. */
	state?: EvaFlowCellState;
}

export interface EvaFlowTag {
	/** Cell index the boxed tag sits against. */
	at: number;
	label: string;
}

export interface EvaFlowStackNode {
	id: string;
	type: 'stack';
	position: { x: number; y: number };
	/** Slab name under the stack ("SYNCsys"). */
	name?: string;
	namePosition?: 'top' | 'bottom';
	/** "lg" is the big main stack: taller cells and a wider column. */
	size?: 'md' | 'lg';
	/** Boxed address tags in the gutter (A-4, B-4 …). */
	tags?: EvaFlowTag[];
	cells: EvaFlowCell[];
	/** A huge vertical word under the stack (MAIN) with a few lines of tiny text. */
	banner?: { text: string; sub?: string[] };
	gutterWidth?: number;
	cellWidth?: number;
}

export interface EvaFlowListingSection {
	/** Line index the section label sits on. */
	at: number;
	label: string;
	/** Short mnemonic rows under the label, one per line. */
	rows?: string[];
}

export interface EvaFlowListingNode {
	id: string;
	type: 'listing';
	position: { x: number; y: number };
	title?: string;
	/** Number of listing lines. Default 64. */
	lines?: number;
	/** Seed for the generated listing. */
	seed?: number;
	/** Width of the box. Default 220. */
	width?: number;
	/** Underlined section labels and their rows, to the left of the box. */
	sections?: EvaFlowListingSection[];
	/** Width of the column to the left of the box. 0 hides it. Default 96. */
	sideWidth?: number;
	/** Connection points on the box's left edge, at a line index. Ids share the cell namespace. */
	ports?: { id: string; at: number }[];
	/** "breach" pins the whole listing red, like the second panel on the show's screen. */
	state?: EvaFlowCellState;
}

export type EvaFlowNodeSpec = EvaFlowStackNode | EvaFlowListingNode;

export interface EvaFlowLink {
	id: string;
	/** "nodeId.cellId" */
	from: string;
	/** "nodeId.cellId" (or "nodeId.portId" for a listing) */
	to: string;
	/** Which side of the source cell the line leaves from. Default "right". */
	fromSide?: 'left' | 'right';
	/** Which side of the target cell it lands on. Default "left". */
	toSide?: 'left' | 'right';
	/** Two parallel lines. */
	double?: boolean;
	/** 1 hairline, 2 trace, 3 trunk. Default 1. */
	weight?: 1 | 2 | 3;
}

export interface EvaFlowGraph {
	nodes: EvaFlowNodeSpec[];
	links: EvaFlowLink[];
}

export type EvaFlowNode =
	Node<{ spec: EvaFlowStackNode }, 'evaStack'> | Node<{ spec: EvaFlowListingNode }, 'evaListing'>;
export type EvaFlowEdge = Edge<
	{ cells: [string, string]; double: boolean; weight: 1 | 2 | 3 },
	'evaLink'
>;
/** What `useSvelteFlow()` returns: fitView, zoomIn, setViewport and the rest. */
export type EvaFlowInstance = ReturnType<typeof useSvelteFlow<EvaFlowNode, EvaFlowEdge>>;

/** When a link turns red: once both ends have fallen, as soon as one has, or with its source. */
export type EvaFlowEdgeBreach = 'both' | 'either' | 'source';

type FlowProps = SvelteFlowProps<EvaFlowNode, EvaFlowEdge>;

/** Every other `<SvelteFlow>` prop and div attribute passes through. */
export interface EvaFlowProps
	extends
		Omit<
			FlowProps,
			'nodes' | 'edges' | 'nodeTypes' | 'edgeTypes' | 'height' | 'oninit' | 'fitViewOptions'
		>,
		Omit<HTMLAttributes<HTMLDivElement>, keyof FlowProps | 'children'> {
	/** Nodes and links. A new graph object resets node positions. */
	graph: EvaFlowGraph;
	/** Breached cell and port ids. Bindable. Cells with `state: "breach"` are breached regardless. */
	breached?: string[];
	/** Initial breached ids when `breached` is not set. */
	defaultBreached?: string[];
	/** Makes cells clickable when set. Receives the new breached list. */
	onBreachedChange?: (ids: string[]) => void;
	/** Pan, zoom, drag and select. False renders a still picture. */
	interactive?: boolean;
	/** Show the zoom and fit buttons. Default: same as `interactive`. */
	controls?: boolean;
	edgeBreach?: EvaFlowEdgeBreach;
	/** Frame height. */
	height?: number | string;
	fitViewOptions?: FitViewOptions<EvaFlowNode>;
	/** On screens 600 px wide or less, frame only the leftmost stack so its labels stay readable. */
	phoneFit?: boolean;
	/** Runs once the graph is mounted, with the instance for fitView and the other viewport calls. */
	oninit?: (instance: EvaFlowInstance) => void;
	/** Extra Svelte Flow parts: a background, a minimap, panels. */
	children?: Snippet;
}
