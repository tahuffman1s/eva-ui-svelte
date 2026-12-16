import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type EvaToastVariant = 'amber' | 'mint' | 'emergency';

export interface EvaToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	variant?: EvaToastVariant;
	/** Defaults to `status`. Use `alert` for urgent messages. */
	role?: 'status' | 'alert';
	/** Japanese label before the message. Decorative. */
	jp?: string;
	/** Shows a dismiss button that calls this. */
	onDismiss?: () => void;
	children?: Snippet;
}

export interface ToastOptions {
	variant?: EvaToastVariant;
	jp?: string;
	/** Milliseconds before it dismisses itself. 0 keeps it until dismissed. Default 5000. */
	duration?: number;
	role?: 'status' | 'alert';
}

export interface ToastItem extends Required<Pick<ToastOptions, 'variant' | 'duration'>> {
	id: number;
	message: string;
	jp?: string;
	role: 'status' | 'alert';
}
