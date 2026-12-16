import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { SystemMapStatus } from './types.js';

/** One step of the map's motion, in ms. */
export const SYSTEM_MAP_STEP_MS = 70;
const FLICKER_STEPS = 6;

export interface SteppedClock {
	/** Steps since page load; 0 until the first tick. */
	readonly now: number;
	readonly attach: Attachment;
}

/** Ticks while `run()` is true, the element is on screen and the tab is visible; otherwise frozen. */
export function createSteppedClock(run: () => boolean): SteppedClock {
	let now = $state(0);

	const attach: Attachment = (element) => {
		if (!run()) return;
		let raf = 0;
		let onScreen = false;
		const tick = () => {
			now = Math.floor(performance.now() / SYSTEM_MAP_STEP_MS);
			raf = requestAnimationFrame(tick);
		};
		const sync = () => {
			cancelAnimationFrame(raf);
			if (onScreen && !document.hidden) raf = requestAnimationFrame(tick);
		};
		const observer = new IntersectionObserver((entries) => {
			onScreen = entries[entries.length - 1].isIntersecting;
			sync();
		});
		observer.observe(element);
		document.addEventListener('visibilitychange', sync);
		return () => {
			cancelAnimationFrame(raf);
			observer.disconnect();
			document.removeEventListener('visibilitychange', sync);
		};
	};

	return {
		get now() {
			return now;
		},
		attach
	};
}

/** The status to draw: after a change it alternates with the old one for a few steps. */
export function createFlicker(
	status: () => SystemMapStatus,
	clock: SteppedClock,
	live: () => boolean
) {
	let change = $state.raw<{ from: SystemMapStatus; at: number }>();
	let previous = untrack(status);

	$effect.pre(() => {
		const next = status();
		if (next === previous) return;
		change = { from: previous, at: untrack(() => clock.now) };
		previous = next;
	});

	const shown = $derived.by(() => {
		if (!change || !live()) return status();
		const age = clock.now - change.at;
		return age < FLICKER_STEPS && age % 2 === 0 ? change.from : status();
	});

	return {
		get status() {
			return shown;
		}
	};
}
