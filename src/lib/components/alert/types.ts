import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type EvaAlertVariant = 'nominal' | 'warning' | 'emergency';

export interface EvaAlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
	variant?: EvaAlertVariant;
	/** Defaults to `status` for nominal and `alert` otherwise. */
	role?: 'status' | 'alert';
	/** Japanese label before the title. Decorative. */
	jp?: string;
	title: string;
	/** The description under the title. */
	children?: Snippet;
	ref?: HTMLDivElement | null;
}
