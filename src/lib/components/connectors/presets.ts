import { BARS } from './geometry.js';

const ALL_IDS = BARS.map((bar) => bar.id);

export type ConnectorsLevel = 'standby' | 'contact' | 'critical' | 'berserk';

const where = (test: (col: string, i: number) => boolean) =>
	ALL_IDS.filter((id) => test(id[0], Number(id.slice(1))));

/** Which connectors are seated at each alert level. The right-hand bank is the hostile one. */
export function connectorsPreset(level: ConnectorsLevel): string[] {
	if (level === 'standby') return [...ALL_IDS];
	if (level === 'contact')
		return where(
			(c, i) =>
				!(c === 'j' && i >= 8) &&
				!(c === 'k' && i >= 9) &&
				!(c === 'i' && i === 7) &&
				!(c === 'c' && i >= 9)
		);
	if (level === 'critical')
		return where(
			(c, i) =>
				c !== 'j' &&
				c !== 'k' &&
				!(c === 'i' && i >= 4) &&
				!(c === 'c' && i > 6) &&
				!(c === 'g' && i === 1)
		);
	return where((c, i) => c === 'a' || c === 'b' || (c === 'c' && i < 6) || (c === 'd' && i < 3));
}
