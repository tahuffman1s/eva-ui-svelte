import { autoplayFrame, inWallOrder } from './autoplay.js';
import type { ConnectorsAutoplayOptions } from './types.js';

/**
 * Plays the wall by itself. From the target ids it severs the connectors one by
 * one in wall order, rests, seats them again in the same order, and loops. Pass
 * `current` to `EvaConnectors` as `value`. Call it while a component initialises.
 *
 * The loop waits while the tab is hidden and does not run under
 * prefers-reduced-motion.
 */
export function useConnectorsAutoplay(
	target: () => readonly string[],
	options: () => ConnectorsAutoplayOptions = () => ({})
): { readonly current: string[] } {
	let tick = $state(0);
	const running = $derived(options().running ?? true);
	const stepMs = $derived(options().stepMs ?? 60);
	const ids = $derived(inWallOrder(target()));
	const steps = (ms: number) => Math.max(1, Math.round(ms / stepMs));
	const current = $derived.by(() => {
		if (!running) return ids;
		const { holdMs = 2600, severedHoldMs = 900 } = options();
		return autoplayFrame(ids, tick, steps(holdMs), steps(severedHoldMs));
	});

	$effect(() => {
		if (!running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const timer = setInterval(() => {
			if (!document.hidden) tick++;
		}, stepMs);
		return () => clearInterval(timer);
	});

	return {
		get current() {
			return current;
		}
	};
}
