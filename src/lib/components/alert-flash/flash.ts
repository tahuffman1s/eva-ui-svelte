import type { AlertFlashVariant } from './types.js';

/** Blinks per second never go above this (photosensitivity guidance). */
export const ALERT_FLASH_MAX_RATE = 3;

export const DEFAULTS: Record<
	AlertFlashVariant,
	{ word: string; jp: string; tag: string; speed: number; rate: number }
> = {
	emergency: { word: 'EMERGENCY', jp: '非常事態', tag: 'EMERGENCY', speed: 0.55, rate: 2 },
	danger: { word: 'DANGER', jp: '危険', tag: 'ALERT', speed: 0.18, rate: 2 },
	alert: { word: 'ALERT', jp: '警報', tag: 'CAUTION', speed: 0.3, rate: 1 }
};

/** The blink rate in Hz, clamped between 0.2 and the 3 Hz limit. */
export const clampRate = (rate: number | undefined, fallback: number) =>
	Math.min(ALERT_FLASH_MAX_RATE, Math.max(0.2, rate ?? fallback));

/** CSS custom properties for a blink rate and a scroll speed. */
export function flashVars(hz: number, speed: number) {
	return {
		blink: `${(1 / hz).toFixed(3)}s`,
		scroll: speed > 0 ? `${(1 / speed).toFixed(3)}s` : '0s'
	};
}
