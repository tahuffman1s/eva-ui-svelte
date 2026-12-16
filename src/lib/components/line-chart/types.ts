import type { AreaCurve, BarStatus, EvaChartBaseProps } from '../area-chart/types.js';

export interface EvaLineChartProps extends EvaChartBaseProps {
	curve?: AreaCurve;
	/** A value line; reaching it raises the alarm boxes. */
	limit?: number;
	/** Alarm box words, shown while any value is at or past the limit. */
	alarm?: string[];
	/** Status lines in the header. */
	status?: BarStatus[];
	/** Y ticks (the ruler's labelled marks). */
	ticks?: number;
	/** Fixed y maximum; defaults to a round number over the data. */
	max?: number;
	/** Dots on every point. */
	dots?: boolean;
}
