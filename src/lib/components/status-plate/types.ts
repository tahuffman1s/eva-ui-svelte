import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type EvaStatusTone = 'neutral' | 'ok' | 'warn' | 'alert';

export interface EvaStatusPlateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	tone?: EvaStatusTone;
	/** Main text; defaults to a word for the tone. null hides it. */
	label?: string | Snippet | null;
	/** Secondary text after the label, in the accent face. */
	labelJp?: string | Snippet;
	/** role="status" with aria-live="polite"; false for a static badge. */
	live?: boolean;
}
