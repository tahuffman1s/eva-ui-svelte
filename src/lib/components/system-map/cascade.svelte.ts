import { prefersReducedMotion } from 'svelte/motion';
import { cascadeArrivals, cascadeFrame, type SystemMapCascadeOptions } from './cascade.js';
import { SYSTEM_MAP_STEP_MS } from './clock.svelte.js';
import type { EvaSystemMapData } from './types.js';

type MaybeGetter<T> = T | (() => T);
const read = <T extends object>(value: MaybeGetter<T>): T =>
	typeof value === 'function' ? (value as () => T)() : value;

/**
 * A failure that spreads link by link from one node until the whole map is down. Each node goes
 * amber as the wave reaches it, then red, and every link to a red node severs. Reduced motion jumps
 * to the end. Call it during component setup; pass getters if the arguments change. Read the result
 * as `cascade.data`: destructuring it loses reactivity.
 */
export function useSystemMapCascade(
	source: MaybeGetter<EvaSystemMapData>,
	options: MaybeGetter<SystemMapCascadeOptions> = {}
) {
	const data = $derived(read(source));
	const { origin, duration = 2500, stage = 300 } = $derived(read(options));
	const start = $derived(
		origin ?? (data.nodes.find((n) => n.kind === 'relay') ?? data.nodes[0])?.id
	);
	const arrivals = $derived(cascadeArrivals(data.links ?? [], start, duration, stage));

	let elapsed = $state<number | null>(null);
	let run = $state(0);
	const frame = $derived(elapsed === null ? data : cascadeFrame(data, arrivals, elapsed, stage));

	$effect(() => {
		if (!run) return;
		const t0 = performance.now();
		const end = duration;
		let raf = requestAnimationFrame(function tick() {
			// stepped, like the rest of the map
			const t = Math.floor((performance.now() - t0) / SYSTEM_MAP_STEP_MS) * SYSTEM_MAP_STEP_MS;
			elapsed = Math.min(end, t);
			if (t < end) raf = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(raf);
	});

	return {
		get data() {
			return frame;
		},
		get running() {
			return run > 0 && elapsed !== null && elapsed < duration;
		},
		get done() {
			return elapsed !== null && elapsed >= duration;
		},
		start() {
			if (prefersReducedMotion.current) {
				run = 0;
				elapsed = duration;
			} else {
				elapsed = 0;
				run += 1;
			}
		},
		reset() {
			run = 0;
			elapsed = null;
		}
	};
}
