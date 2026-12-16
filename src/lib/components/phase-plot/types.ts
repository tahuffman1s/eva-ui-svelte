import type { SyncSourceProps } from '../sync-block/types.js';

export interface EvaPhasePlotProps extends SyncSourceProps {
	/** Caption at the top left; null or "" hides it. */
	caption?: string | null;
	/** Secondary caption after it. */
	captionJp?: string | null;
	/** Unit at the top right. */
	unit?: string | null;
	/** Channel labels at the left of each lead. */
	showLabels?: boolean;
	/** Tick marks and numbers under the axis. */
	showScale?: boolean;
	/** The limit band and its two edges. */
	showLimit?: boolean;
	/** Accessible name; defaults to a sentence from the caption and limit. */
	ariaLabel?: string;
	class?: string;
}
