import { seeded } from '../area-chart/samples.js';
import type { AreaDatum } from '../area-chart/types.js';

/**
 * Sample: a link trace that climbs, holds high and unsteady, then falls away
 * in steps (Original's monitor reading), sampled on a 0 to 12 scale.
 */
export function lineTrace(n = 64, seed = 4): AreaDatum[] {
	const rnd = seeded(seed);
	const out: AreaDatum[] = [];
	for (let i = 0; i < n; i++) {
		const u = i / (n - 1);
		let v: number;
		if (u < 0.28) v = 0.3 + 10.5 * Math.pow(u / 0.28, 2.2);
		else if (u < 0.5) v = 9.2 + rnd() * 2.6;
		else if (u < 0.62) v = 10.6;
		else if (u < 0.72) v = 6.4;
		else if (u < 0.78) v = 6.1;
		else v = 0.6 + rnd() * 1.8 * (u < 0.92 ? 1 : 0.4);
		const ref = 4 + Math.sin(u * 9) * 1.4 + u * 1.5;
		out.push({ t: `T+${String(i).padStart(2, '0')}`, link: +v.toFixed(2), ref: +ref.toFixed(2) });
	}
	return out;
}

export const LINE_MONTHS: AreaDatum[] = [
	{ month: 'JAN', sync: 41, field: 28 },
	{ month: 'FEB', sync: 52, field: 34 },
	{ month: 'MAR', sync: 47, field: 39 },
	{ month: 'APR', sync: 63, field: 36 },
	{ month: 'MAY', sync: 58, field: 44 },
	{ month: 'JUN', sync: 71, field: 49 }
];
