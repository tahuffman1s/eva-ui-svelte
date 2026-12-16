import type { ChartRange, EvaChartBaseProps } from '../area-chart/types.js';

export type { BarStatus } from '../area-chart/types.js';
import type { BarStatus } from '../area-chart/types.js';

export interface EvaBarChartProps extends EvaChartBaseProps {
	/** Column indices drawn as amber capsule stacks (Original) or accent bars (Modern, Mono). */
	highlight?: number[];
	/** A column total at or past this turns amber. */
	warn?: number;
	/** A column total at or past this turns red. */
	alert?: number;
	/**
	 * Slam the columns up left to right in about 300 ms, then keep them jittering like live data.
	 * Pass `false` rather than leaving it out to draw the calm scale the spike needs.
	 */
	spike?: boolean;
	/** Headroom for the spike: the tallest resting column sits at 1/spikeScale of the plot. */
	spikeScale?: number;
	/** Status lines in the header. */
	status?: BarStatus[];
	/** Outlined tags under the plot. */
	tags?: string[];
	/** Y axis with ticks. */
	axes?: boolean;
	/** A range toggle in the header; each keeps the last `points` rows. */
	ranges?: ChartRange[];
}
