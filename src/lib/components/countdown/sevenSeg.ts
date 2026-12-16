export const DIGIT_MAP: Record<string, number> = {
	'0': 0b0111111,
	'1': 0b0000110,
	'2': 0b1011011,
	'3': 0b1001111,
	'4': 0b1100110,
	'5': 0b1101101,
	'6': 0b1111101,
	'7': 0b0000111,
	'8': 0b1111111,
	'9': 0b1101111,
	'-': 0b1000000,
	' ': 0b0000000
};

export const SEG_POLYS: string[] = [
	'8,2 48,2 40,14 16,14',
	'51,5 54,10 54,46 47,49 41,42 42,16',
	'47,51 54,54 54,90 51,95 42,84 41,58',
	'16,86 40,86 48,98 8,98',
	'9,51 15,58 14,84 5,95 2,90 2,54',
	'5,5 14,16 15,42 9,49 2,46 2,10',
	'11,50 18,43 38,43 45,50 38,57 18,57'
];

export interface SegItem {
	ch: string;
	x: number;
	scale: number;
	yOff: number;
}

/** The seven glyph slots of an `M:SS:CC` readout. */
export function countdownItems(mins: string, secs: string, centis: string): SegItem[] {
	return [
		{ ch: mins[0] ?? '0', x: 6, scale: 1, yOff: 0 },
		{ ch: ':', x: 66, scale: 1, yOff: 0 },
		{ ch: secs[0] ?? '0', x: 86, scale: 1, yOff: 0 },
		{ ch: secs[1] ?? '0', x: 150, scale: 1, yOff: 0 },
		{ ch: ':', x: 212, scale: 0.78, yOff: 22 },
		{ ch: centis[0] ?? '0', x: 230, scale: 0.78, yOff: 22 },
		{ ch: centis[1] ?? '0', x: 280, scale: 0.78, yOff: 22 }
	];
}

/** Which of the seven segments a character lights, as an array of booleans. */
export const segmentsOn = (ch: string): boolean[] => {
	const mask = DIGIT_MAP[ch] ?? 0;
	return SEG_POLYS.map((_, i) => (mask & (1 << i)) !== 0);
};

export interface ClockParts {
	mins: string;
	secs: string;
	centis: string;
}

/** Split remaining milliseconds into the digit strings the display takes. */
export function clockParts(ms: number): ClockParts {
	const total = Math.max(0, Math.floor(ms / 10));
	const centis = total % 100;
	const secs = Math.floor(total / 100) % 60;
	const mins = Math.min(9, Math.floor(total / 6000));
	return {
		mins: String(mins),
		secs: String(secs).padStart(2, '0'),
		centis: String(centis).padStart(2, '0')
	};
}

export type EvaCountdownTempo = 'stop' | 'slow' | 'normal' | 'racing' | 'danger';

/** How fast the clock drains, in clock seconds per real second. */
export const TEMPO_RATE: Record<EvaCountdownTempo, number> = {
	stop: 0,
	slow: 0.25,
	normal: 1,
	racing: 4,
	danger: 12
};

export const TEMPOS: EvaCountdownTempo[] = ['stop', 'slow', 'normal', 'racing', 'danger'];

/** Advance the remaining time by `dtMs` of real time at a tempo. Never below zero. */
export const drain = (remainingMs: number, dtMs: number, tempo: EvaCountdownTempo) =>
	Math.max(0, remainingMs - dtMs * TEMPO_RATE[tempo]);
