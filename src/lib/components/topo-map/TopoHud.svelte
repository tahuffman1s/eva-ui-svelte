<script lang="ts">
	import { formatLatLng, rulerTicks } from './format.js';
	import type { HudRefs } from './hud.js';
	import type { TopoModel } from './model.svelte.js';

	interface Props {
		model: TopoModel;
		hud: HudRefs;
		/** There is no scene, so nothing can be placed over it. */
		failed: boolean;
	}
	let { model, hud, failed }: Props = $props();

	const options = $derived(model.props);
	const shown = $derived(model.displayedMarker);
	const isPinned = $derived(shown !== null && shown.id === model.pinnedMarkerId);
	const legend = $derived(
		model.showLabels ? model.activeLayers.filter((l) => l.label).reverse() : []
	);
	const ticks = $derived(rulerTicks(model.elevMax, model.elevSpan, model.unit));

	const register = (map: Map<string, HTMLElement>, key: string) => (el: HTMLElement) => {
		map.set(key, el);
		return () => {
			if (map.get(key) === el) map.delete(key);
		};
	};

	function trackCallout(el: HTMLElement) {
		hud.callout = el;
		const observer = new ResizeObserver(() => {
			hud.calloutSize = { width: el.offsetWidth || 200, height: el.offsetHeight || 52 };
			model.wake();
		});
		observer.observe(el);
		return () => observer.disconnect();
	}

	const hover = (id: string) => {
		if (model.tooltip === 'hover') model.hoveredId = id;
	};
	const unhover = (id: string) => {
		if (model.hoveredId === id) model.hoveredId = null;
	};
</script>

<div class="eu-tm-hud" data-has-top-right={model.hasFloatingControls ? '' : undefined}>
	{#if !failed}
		<svg class="eu-tm-leader-svg" aria-hidden="true">
			<path
				class="eu-tm-leader-path"
				data-tone={shown?.tone ?? 'red'}
				style="opacity: 0"
				{@attach (el: SVGPathElement) => {
					hud.leader = el;
				}}
			/>
		</svg>

		{#if model.showLabels}
			{#each model.zones as zone (zone.key)}
				{#if zone.label}
					<span
						class="eu-tm-route-tag"
						data-tone={zone.tone ?? 'red'}
						style="opacity: 0"
						style:color={zone.color}
						{@attach register(hud.zones, zone.key)}
					>
						{zone.label}
					</span>
				{/if}
			{/each}
		{/if}
	{/if}

	{#if legend.length > 0}
		<div class="eu-tm-layer-legend" role="group" aria-label="Active layers">
			{#each legend as layer (layer.id)}
				<div
					class="eu-tm-layer-item"
					data-tone={layer.tone ?? (layer.kind === 'heatmap' ? 'amber' : 'mint')}
				>
					<span class="eu-tm-layer-swatch" style:background={layer.color} aria-hidden="true"></span>
					<span>{layer.label}</span>
				</div>
			{/each}
		</div>
	{/if}

	{#if !failed}
		{#if model.showMarkers}
			{#each model.markers as marker (marker.id)}
				{@const pinned = marker.id === model.pinnedMarkerId}
				{@const active = marker.id === shown?.id}
				<button
					type="button"
					class="eu-tm-hotspot"
					data-locked={pinned ? '' : undefined}
					data-hover={active && !pinned ? '' : undefined}
					data-tone={marker.tone ?? 'amber'}
					aria-pressed={pinned}
					aria-label="{marker.label}, coordinates {marker.px.toFixed(2)}, {marker.pz.toFixed(2)}"
					onpointerenter={() => hover(marker.id)}
					onpointerleave={() => unhover(marker.id)}
					onfocus={() => hover(marker.id)}
					onblur={() => unhover(marker.id)}
					onclick={() => {
						if (model.tooltip !== false) model.selectMarker(pinned ? null : marker.id);
					}}
					{@attach register(hud.markers, marker.id)}
				>
					{#if active}<span class="eu-tm-brackets" aria-hidden="true"></span>{/if}
				</button>
			{/each}
		{/if}

		<div
			class="eu-tm-callout"
			data-tone={shown?.tone ?? 'red'}
			data-pinned={isPinned ? '' : undefined}
			role="status"
			aria-live="polite"
			style="opacity: 0"
			{@attach trackCallout}
		>
			{#if shown}
				<div class="eu-tm-callout-head">
					<span class="eu-tm-callout-name">{shown.label}</span>
					{#if isPinned}<span class="eu-tm-callout-tag">PINNED</span>{/if}
				</div>
				<div class="eu-tm-callout-meta">{model.displayedMeta}</div>
				{#if shown.detail}<div class="eu-tm-callout-detail">{shown.detail}</div>{/if}
			{/if}
		</div>
	{/if}

	{#if options.elevationRuler}
		<div class="eu-tm-ruler" aria-hidden="true">
			{#each ticks as tick, i (i)}
				<div class="eu-tm-ruler-tick">
					<span class="eu-tm-ruler-bar"></span>
					<span class="eu-tm-ruler-val">{tick}</span>
				</div>
			{/each}
		</div>
	{/if}

	{#if options.readouts?.length}
		<div class="eu-tm-readouts">
			{#each options.readouts as readout (readout.label)}
				<div class="eu-tm-readout-row" data-tone={readout.tone}>
					<span class="eu-tm-readout-k">{readout.label}</span>
					<span class="eu-tm-readout-v">{readout.value}</span>
					{#if readout.progress !== undefined}
						<span class="eu-tm-readout-bar" aria-hidden="true">
							<i style:width="{Math.max(0, Math.min(100, readout.progress * 100))}%"></i>
						</span>
					{/if}
				</div>
			{/each}
		</div>
	{/if}

	{#if options.telemetry}
		<div class="eu-tm-telemetry">
			<span
				{@attach (el) => {
					hud.telemetry = el;
				}}
			></span>
			{#if model.geo}<span>· {formatLatLng(model.geo.lat, model.geo.lng)}</span>{/if}
			{#if model.status === 'loading'}
				<span>· LOADING…</span>
			{:else if model.status === 'error'}
				<span>· ELEVATION UNAVAILABLE</span>
			{:else if model.hasLayers}
				<span>· {model.activeLayers.length + 1} LAYERS</span>
			{/if}
		</div>
	{:else if model.status !== 'idle'}
		<div class="eu-tm-telemetry">
			{model.status === 'loading' ? 'LOADING ELEVATION…' : 'ELEVATION UNAVAILABLE'}
		</div>
	{/if}
</div>
