import { createContext } from 'svelte';
import type { EvaFlowEdgeBreach } from './types.js';

/**
 * Breach state, kept out of the node data so a flip redraws cells and links without touching the
 * positions the user has dragged.
 */
export interface FlowState {
	readonly breached: ReadonlySet<string>;
	readonly edgeBreach: EvaFlowEdgeBreach;
	/** Set when cells can be clicked. */
	readonly toggle?: (cellId: string) => void;
}

const [get, set] = createContext<FlowState>();

export const setFlowState = set;

/** Outside an EvaFlow, in a bare `<SvelteFlow>`, nothing is breached. */
export function getFlowState(): FlowState {
	try {
		return get();
	} catch {
		return { breached: new Set(), edgeBreach: 'both' };
	}
}
