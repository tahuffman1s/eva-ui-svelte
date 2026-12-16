import type { SVGAttributes } from 'svelte/elements';

export interface EvaEmergencyHexProps extends Omit<
	SVGAttributes<SVGSVGElement>,
	'children' | 'width' | 'height'
> {
	/** The word across the middle; also the tile's accessible name. */
	word?: string;
	/** Rendered width in px; the height follows (sqrt(3)/2 of the width). */
	size?: number;
	/** Red (the default), amber or a muted grey. */
	tone?: 'red' | 'amber' | 'grey';
	/** Modern and Mono fill a lit tile solid instead of drawing it in outline. */
	lit?: boolean;
	/** Play the strike once on mount: the tile flashes hot and settles. */
	ignite?: boolean;
	/** Film grain over the plate and ink: true, false, or an amount from 0 to 1. */
	grain?: boolean | number;
	/** Decorative tiles (a wall of them) are hidden from assistive technology. */
	decorative?: boolean;
}
