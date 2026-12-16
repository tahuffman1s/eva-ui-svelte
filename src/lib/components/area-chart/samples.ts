import type { AreaDatum } from './types.js';

/** Sample data: unit telemetry, deterministic so stills match run to run. */
export const AREA_MONTHS: AreaDatum[] = [
	{ month: 'JAN', sync: 186, field: 80, load: 42 },
	{ month: 'FEB', sync: 305, field: 200, load: 66 },
	{ month: 'MAR', sync: 237, field: 120, load: 51 },
	{ month: 'APR', sync: 73, field: 190, load: 88 },
	{ month: 'MAY', sync: 209, field: 130, load: 57 },
	{ month: 'JUN', sync: 214, field: 140, load: 73 }
];

/** A seeded 0..1 generator (mulberry32). */
export function seeded(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function areaDays(n = 90, seed = 7): AreaDatum[] {
	const rnd = seeded(seed);
	const out: AreaDatum[] = [];
	let i1 = 220;
	let e1 = 160;
	for (let d = 0; d < n; d++) {
		i1 = Math.max(60, i1 + (rnd() - 0.48) * 90 + Math.sin(d / 6) * 25);
		e1 = Math.max(40, e1 + (rnd() - 0.5) * 70 + Math.cos(d / 9) * 18);
		out.push({
			day: `D-${String(n - d).padStart(2, '0')}`,
			internal: Math.round(i1),
			external: Math.round(e1)
		});
	}
	return out;
}
