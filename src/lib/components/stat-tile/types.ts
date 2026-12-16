import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type EvaStatTone = 'default' | 'ok' | 'warn' | 'alert';

export interface EvaStatTileProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	/** Key line, e.g. "SYNC RATIO". */
	label?: string | Snippet;
	/** Secondary key text after the label, smaller and muted. */
	labelJp?: string | Snippet;
	/** The value, already formatted. */
	value?: string | Snippet;
	/** Unit after the value. */
	unit?: string | Snippet;
	/** Small line under the value. Pass "" to keep its height with no text. */
	caption?: string | Snippet;
	/** Colours the value. */
	tone?: EvaStatTone;
}
