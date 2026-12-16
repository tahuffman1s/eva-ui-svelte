import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';

export interface EvaInputProps extends Omit<HTMLInputAttributes, 'value'> {
	/** Bindable. */
	value?: string;
	onValueChange?: (value: string) => void;
	/** Show a button that empties the field. */
	clearable?: boolean;
	clearLabel?: string;
	ref?: HTMLInputElement | null;
}

export interface EvaTextareaProps extends Omit<HTMLTextareaAttributes, 'value'> {
	/** Bindable. */
	value?: string;
	onValueChange?: (value: string) => void;
	ref?: HTMLTextAreaElement | null;
}
