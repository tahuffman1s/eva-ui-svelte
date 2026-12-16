import type { SyncSourceProps } from '../sync-block/types.js';

export interface EvaScopeProps extends SyncSourceProps {
	/** Caption at the top left; null or "" hides it. */
	caption?: string | null;
	captionJp?: string | null;
	/** Unit at the top right. */
	unit?: string | null;
	/** The reference trace. */
	showReference?: boolean;
	/** The division grid. */
	showGrid?: boolean;
	/** Phase numbers under the screen. */
	showScale?: boolean;
	/** Plate shown while any channel is past the limit; null or "" hides it. */
	alarm?: string | null;
	alarmJp?: string | null;
	ariaLabel?: string;
	class?: string;
}
