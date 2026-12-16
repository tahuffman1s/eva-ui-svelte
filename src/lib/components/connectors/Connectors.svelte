<script lang="ts">
	import '../../styles/evangelion-connectors.css';
	import { untrack } from 'svelte';
	import { playSfx } from '../../core/sfx.js';
	import { dragScroll } from './drag-scroll.js';
	import {
		band,
		BARS,
		colOf,
		CONNECTORS_SWEEP_MS,
		CONNECTORS_TOTAL,
		R,
		SKEW,
		VIEW_H,
		WALL_W
	} from './geometry.js';
	import { connectorsPreset } from './presets.js';
	import type { EvaConnectorsProps } from './types.js';
	import { WIRING } from './wiring.js';

	let {
		value = $bindable(),
		defaultValue,
		onValueChange,
		sweepKey = 0,
		sweepOnMount = false,
		interactive = true,
		variant = 'slab',
		traces = true,
		borderLine = true,
		absoluteLines = true,
		labels = 'all',
		class: className,
		...rest
	}: EvaConnectorsProps = $props();

	const SLOPES = { '-': 'flat', '/': 'rise', '\\': 'fall' };
	const units = (v: number) => `${(v / 10).toFixed(2)}cqw`;
	const plateColumn = colOf('c');
	const plateTop =
		band(plateColumn, plateColumn.plateAt!) + R + 2 + 18 * Math.tan((SKEW * Math.PI) / 180);

	const initial = untrack(() => defaultValue) ?? connectorsPreset('critical');
	const seated = $derived(value ?? initial);
	const seatedSet = $derived(new Set(seated));
	const shownTraces = $derived(
		WIRING.traces.filter((trace) => (trace.tone === 'red' ? absoluteLines : traces))
	);
	const shownLabels = $derived(
		WIRING.labels.filter((label) => {
			if (labels === 'none') return false;
			if (label.absolute) return absoluteLines && labels === 'all';
			return labels === 'all' || label.kind === 'code' || label.kind === 'num';
		})
	);

	let phase = $state<'sweep' | 'done'>(untrack(() => sweepOnMount) ? 'sweep' : 'done');
	// Connectors changed since the last sweep. They flicker as they flip.
	let touched = $state.raw<ReadonlySet<string>>(new Set());
	let lastKey = untrack(() => sweepKey);
	let lastSeated = untrack(() => seatedSet);

	$effect.pre(() => {
		const key = sweepKey;
		const next = seatedSet;
		untrack(() => {
			if (key !== lastKey) {
				phase = 'sweep';
				touched = new Set();
			} else if (next !== lastSeated) {
				touched = touched.union(next.symmetricDifference(lastSeated));
			}
			lastKey = key;
			lastSeated = next;
		});
	});

	$effect(() => {
		void sweepKey;
		if (phase !== 'sweep') return;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const timer = setTimeout(() => (phase = 'done'), reduced ? 0 : CONNECTORS_SWEEP_MS);
		return () => clearTimeout(timer);
	});

	function toggle(id: string) {
		const on = seatedSet.has(id);
		playSfx(on ? 'cut' : 'click');
		value = on ? seated.filter((other) => other !== id) : [...seated, id];
		onValueChange?.(value);
	}
</script>

<!-- The wall scrolls sideways, so the keyboard must be able to reach it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	role="group"
	aria-label="Connector wall"
	tabindex="0"
	{...rest}
	class={['eu-cb-wrap', className]}
	{@attach dragScroll}
>
	<div class="eu-cb-track">
		<div
			class="eu-cb"
			data-phase={phase}
			data-variant={variant}
			data-seated="{seated.length}/{CONNECTORS_TOTAL}"
			style:--cb-sweep="{CONNECTORS_SWEEP_MS}ms"
		>
			{#key sweepKey}
				<div class="eu-cb-wall">
					<svg class="eu-cb-wiring" viewBox="0 0 {WALL_W} {VIEW_H}" aria-hidden="true" data-bloom>
						{#each shownTraces as trace (trace)}
							<path d={trace.d} class="eu-cb-trace" data-tone={trace.tone} />
						{/each}
						{#if traces}
							{#each WIRING.nodes as [x, y], i (i)}
								<rect x={x - 2.5} y={y - 2.5} width="5" height="5" class="eu-cb-node" />
							{/each}
						{/if}
					</svg>

					{#each shownLabels as label (label)}
						<span
							class="eu-cb-tx"
							data-kind={label.kind}
							data-align={label.align}
							style:left={units(label.x)}
							style:top={units(label.y)}
							aria-hidden="true"
						>
							{label.text}
						</span>
					{/each}

					{#each BARS as bar (bar.id)}
						{@const on = seatedSet.has(bar.id)}
						<button
							type="button"
							class="eu-cb-bar"
							data-slope={SLOPES[bar.col.slope]}
							data-engaged={on}
							data-flip={touched.has(bar.id) ? '' : undefined}
							data-bloom={variant === 'slab' ? '::before' : undefined}
							aria-pressed={on}
							aria-label="{bar.code} {on ? 'seated' : 'severed'}"
							disabled={!interactive}
							onclick={() => toggle(bar.id)}
							style:left={units(bar.x)}
							style:top={units(bar.y)}
							style:transform="skewY({bar.skew.toFixed(2)}deg)"
							style:--cb-delay="{bar.delay}ms"
						>
							{#if variant === 'coupling'}
								<i class="eu-cb-half" data-side="plug" data-bloom><i class="eu-cb-tab"></i></i>
								<i class="eu-cb-half" data-side="socket" data-bloom></i>
								<i class="eu-cb-latch"></i>
							{:else}
								<i class="eu-cb-tab"></i>
							{/if}
						</button>
					{/each}

					{#if borderLine}
						<div
							class="eu-cb-plate"
							style:left={units(plateColumn.x - 18)}
							style:top={units(plateTop)}
							style:transform="skewY({(-SKEW).toFixed(2)}deg)"
							aria-hidden="true"
						>
							<i class="eu-cb-hz"></i>
							<span>BORDER-LINE</span>
							<i class="eu-cb-hz"></i>
						</div>
					{/if}
				</div>
			{/key}
		</div>
	</div>
</div>
