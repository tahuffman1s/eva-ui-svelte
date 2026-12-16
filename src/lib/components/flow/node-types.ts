import LinkEdge from './LinkEdge.svelte';
import ListingNode from './ListingNode.svelte';
import StackNode from './StackNode.svelte';

/** Node and edge types, for use with a bare `<SvelteFlow>`. */
export const evaFlowNodeTypes = { evaStack: StackNode, evaListing: ListingNode };
export const evaFlowEdgeTypes = { evaLink: LinkEdge };
