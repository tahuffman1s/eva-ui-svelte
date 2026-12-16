import type { HTMLAttributes } from 'svelte/elements';

export interface EvaConnectorsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	/** Ids of the seated connectors. Every other connector is severed. */
	value?: string[];
	/** Seated ids to start from when `value` is not set. */
	defaultValue?: string[];
	onValueChange?: (ids: string[]) => void;
	/** Change it to replay the sweep. */
	sweepKey?: string | number;
	/** Also play the sweep once on mount. */
	sweepOnMount?: boolean;
	/** Let a click seat or sever a single connector. */
	interactive?: boolean;
	/** "slab" is one bar that changes colour. "coupling" is a plug and a socket that latch. */
	variant?: 'slab' | 'coupling';
	/** The amber wiring behind the wall. */
	traces?: boolean;
	/** The BORDER-LINE plate. */
	borderLine?: boolean;
	/** The red ABSOLUTE-LINE leads and their captions. */
	absoluteLines?: boolean;
	/** Which text to print: everything, only row numbers and codes, or none. */
	labels?: 'all' | 'codes' | 'none';
}

export interface ConnectorsAutoplayOptions {
	/** Set false to stop the loop and show every target id seated. */
	running?: boolean;
	/** Time between two connectors, in milliseconds. */
	stepMs?: number;
	/** How long the wall rests seated, in milliseconds. */
	holdMs?: number;
	/** How long the wall rests severed, in milliseconds. */
	severedHoldMs?: number;
}
