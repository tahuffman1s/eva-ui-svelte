import type { HTMLAttributes } from 'svelte/elements';

export type AlertFlashVariant = 'emergency' | 'danger' | 'alert';

export interface EvaAlertFlashProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	variant?: AlertFlashVariant;
	/** Shown or not; a change to true restarts the card. */
	open?: boolean;
	/** The big word; defaults to the variant name in capitals. */
	word?: string;
	/** The kanji on the plates. */
	jp?: string;
	/** Small outlined tag (danger corners, alert caution bar). */
	tag?: string;
	/** Word band scroll speed, in word lengths per second; 0 holds it still. */
	speed?: number;
	/** "marquee" repeats the word across the band; "center" sets it once, centred and still, between the plates. */
	align?: 'marquee' | 'center';
	/** Blinks per second, at most 3. */
	rate?: number;
	/** Closes itself after this many ms; omit to stay until `open` is false. */
	duration?: number;
	onDone?: () => void;
	/** Draw inside the parent box instead of over the whole screen. */
	contained?: boolean;
}
