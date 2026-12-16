import { prefersReducedMotion } from 'svelte/motion';
import { planEvaFlowIntrusion, type EvaFlowIntrusionOptions } from './plan.js';
import type { EvaFlowGraph } from './types.js';

type MaybeGetter<T> = T | (() => T);
const read = <T extends object>(value: MaybeGetter<T>): T =>
	typeof value === 'function' ? (value as () => T)() : value;

/**
 * Drives an intrusion over a graph. `start()` runs it against the clock, or jumps to the end under
 * reduced motion; `purge()` clears it. Call it during component setup; pass getters if the
 * arguments change. Read the result as `intrusion.breached`: destructuring it loses reactivity.
 */
export function useEvaFlowIntrusion(
	graph: MaybeGetter<EvaFlowGraph>,
	options: MaybeGetter<EvaFlowIntrusionOptions> = {}
) {
	const plan = $derived(planEvaFlowIntrusion(read(graph), read(options)));
	const total = $derived(plan.steps.length);

	let step = $state(0);
	let started = $state(false);
	let t0 = 0;
	const running = $derived(started && step < total);
	const breached = $derived(plan.steps.slice(0, step).flat());

	// Scheduled against the start time, so timer lateness never adds up and the flips stay in step
	// with the packets drawn on the links.
	$effect(() => {
		if (!running) return;
		const { times } = plan;
		const current = step;
		const timer = setTimeout(
			() => {
				const now = performance.now() - t0;
				let next = current + 1;
				while (next < times.length && times[next] <= now) next++;
				step = next;
			},
			Math.max(0, t0 + times[current] - performance.now())
		);
		return () => clearTimeout(timer);
	});

	function finish() {
		started = false;
		step = total;
	}

	return {
		get breached() {
			return breached;
		},
		get running() {
			return running;
		},
		get step() {
			return step;
		},
		get total() {
			return total;
		},
		get done() {
			return step >= total;
		},
		start() {
			if (prefersReducedMotion.current) return finish();
			t0 = performance.now();
			step = 0;
			started = true;
		},
		stop() {
			started = false;
		},
		purge() {
			started = false;
			step = 0;
		},
		complete: finish
	};
}
