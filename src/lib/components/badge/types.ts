import type { HTMLAttributes } from 'svelte/elements';

export type EvaBadgeVariant = 'amber' | 'blue' | 'mint' | 'emergency' | 'red-plate' | 'monolith';

export interface EvaBadgeProps extends HTMLAttributes<HTMLSpanElement> {
	variant?: EvaBadgeVariant;
	ref?: HTMLSpanElement | null;
}
