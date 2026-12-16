import type { HTMLAttributes } from 'svelte/elements';

export type SystemMapStatus = 'ok' | 'warn' | 'fail' | 'offline' | 'idle';
export type SystemMapVerdict = 'approve' | 'reject' | 'pending';
export type SystemMapLayout = 'auto' | 'triad' | 'clusters' | 'ring';
export type SystemMapAlert = 'standby' | 'contact' | 'critical' | 'berserk';

export interface SystemMapNode {
	id: string;
	label: string;
	/** printed after the label: CORTEX·2, API·7F9C */
	code?: string;
	/** free text: "chamber", "node", "pod", "vehicle" … Read out on select, exposed as data-kind. */
	kind?: string;
	status?: SystemMapStatus;
	verdict?: SystemMapVerdict;
	group?: string;
	/** the group's hub in the clusters layout (default: the group's first node) */
	hub?: boolean;
	/** short live value printed in the slab: "62%", "CPU 41%" */
	value?: string;
	/** extra lines for the file block when the node is selected */
	meta?: string[];
}

export interface SystemMapLink {
	from: string;
	to: string;
	/** "fail" severs the bar; a failed endpoint severs it too. "offline" draws no bar, only a dashed trace. */
	status?: SystemMapStatus;
	label?: string;
	weight?: 1 | 2 | 3;
}

export interface SystemMapGroup {
	id: string;
	label: string;
	code?: string;
}

export interface SystemMapPlate {
	/** CODE : 204 */
	code?: string;
	/** the file block under the code line */
	lines?: string[];
	/** the large kanji title in the opposite corner, e.g. 決議 */
	title?: string;
	/** the boxed result beside the title */
	result?: { label: string; tone?: SystemMapStatus };
}

export interface EvaSystemMapData {
	nodes: SystemMapNode[];
	links?: SystemMapLink[];
	groups?: SystemMapGroup[];
	/** id of the node drawn as the centre plate */
	center?: string;
	plate?: SystemMapPlate;
	layout?: SystemMapLayout;
}

export interface EvaSystemMapProps
	extends
		EvaSystemMapData,
		Omit<HTMLAttributes<HTMLDivElement>, keyof EvaSystemMapData | 'children'> {
	/** Selected node id. Bindable; leave it out and the map keeps its own selection. */
	selected?: string | null;
	defaultSelected?: string | null;
	onSelect?: (node: SystemMapNode | null) => void;
	/** Shorter frame and file block, for a dashboard card. */
	compact?: boolean;
	/** Packets on the live bars and the status flicker. */
	animate?: boolean;
	/** Below this many CSS px per drawing unit the map scrolls sideways instead of shrinking. */
	minScale?: number;
}
