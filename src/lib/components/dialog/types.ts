import type { Snippet } from 'svelte';
import type { Dialog } from 'bits-ui';

export interface EvaDialogProps extends Omit<Dialog.ContentProps, 'title' | 'children' | 'child'> {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	title: string;
	/** Japanese label above the title. Decorative. */
	jp?: string;
	description?: string;
	variant?: 'default' | 'emergency';
	/** The element that opens the dialog. Spread `props` onto it. Omit when you control `open`. */
	trigger?: Snippet<[{ props: Record<string, unknown> }]>;
	children?: Snippet;
	/** Buttons along the bottom. Call `close` to dismiss. */
	actions?: Snippet<[{ close: () => void }]>;
}
