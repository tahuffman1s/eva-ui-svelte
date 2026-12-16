import type { SyncSourceProps, SyncState } from '../sync-block/types.js';

export type OffsetStripTags = Partial<Record<SyncState, { label: string; jp?: string }>>;

export interface EvaOffsetStripsProps extends SyncSourceProps {
	/** Caption at the top left; null or "" hides it. */
	caption?: string | null;
	captionJp?: string | null;
	/** Text at the top right of the strips; defaults to "±{range}° · LAST {history} s"; null hides it. */
	unit?: string | null;
	/** Channel labels at the left of each strip. */
	showLabels?: boolean;
	/** The current value at the right of each strip. */
	showValues?: boolean;
	/** The stepped state tag at the far right. */
	showTags?: boolean;
	/** The seconds axis under the last strip. */
	showTimeAxis?: boolean;
	/** Tag wording per state. */
	tags?: OffsetStripTags;
	ariaLabel?: string;
	class?: string;
}
