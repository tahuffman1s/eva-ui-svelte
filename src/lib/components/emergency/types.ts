import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { EvaButtonVariant } from '../button/types.js';

export type EmergencyFrom = 'scatter' | 'right' | 'left' | 'center';
export type EmergencyPulse = 'strobe' | 'steady' | 'breathe' | 'blink';

export interface EvaEmergencyProps {
	/** Whether the takeover is showing. Bindable. */
	open?: boolean;
	/** Called when the takeover asks to open or close (Escape, ACKNOWLEDGE). */
	onOpenChange?: (open: boolean) => void;
	/** Word printed on every tile, and the dialog's accessible title. */
	label?: string;
	/** Short operator message in the dock; the dialog description. */
	message?: string | Snippet;
	/** Incident code in the dock, e.g. "K4-ALM-0712". */
	code?: string;
	/** Allow Escape and show ACKNOWLEDGE. When false, only the parent closes it. */
	dismissible?: boolean;
	/** Called when ACKNOWLEDGE is pressed, before the takeover closes. */
	onAcknowledge?: () => void;
	/** Play the alarm cue on open (only when page sound is on). */
	sound?: boolean;
	/** Seed for the tile ignition jitter. */
	seed?: number;
	/** How the wall fills: scatter starts nearly blank and flashes tiles on in clusters; the others sweep from a side or the centre. */
	from?: EmergencyFrom;
	/** How long the wall takes to fill, ms. */
	igniteMs?: number;
	/** What the full wall does: strobe (twice a second, no white), hold still, breathe, or blink (1.25 per second). */
	pulse?: EmergencyPulse;
}

export type EmergencyOptions = Omit<EvaEmergencyProps, 'open' | 'onOpenChange'>;

export interface EvaEmergencyTriggerProps extends Omit<
	HTMLButtonAttributes,
	'onclick' | 'children'
> {
	variant?: EvaButtonVariant;
	/** Everything EvaEmergency takes except open and onOpenChange. */
	emergency?: EmergencyOptions;
	/** Button text; defaults to "RAISE EMERGENCY". */
	children?: Snippet;
}
