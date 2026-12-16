import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EvaGaugeTone } from '../progress/types.js';

export interface EvaLevelBarsColumn {
	key: string;
	/** Text under the column. Also its accessible name when it is a string. */
	label?: string | Snippet;
	value: number;
	/** Top of this column's scale. Defaults to the component's `max`. */
	max?: number;
	/** Fixed colour. Omit for the default, which turns red below `threshold`. */
	tone?: EvaGaugeTone;
}

export interface EvaLevelBarsProps extends HTMLAttributes<HTMLDivElement> {
	columns: EvaLevelBarsColumn[];
	/** Cells per column. */
	segments?: number;
	/** Default top of scale for columns without their own `max`. */
	max?: number;
	/** A level in `max` units. Columns below it turn red, and a line marks it. */
	threshold?: number;
	/** Draw the threshold line. `false` keeps the red columns but hides the line. */
	thresholdLine?: boolean;
	/** Text at the right of the heading, e.g. "MIN 55%". */
	thresholdLabel?: string | Snippet;
	/** Heading at the top left. Omit and nothing is reserved for it. */
	label?: string | Snippet;
	/** Show the column labels row. */
	labels?: boolean;
	/** Draw the framed box. */
	box?: boolean;
}
