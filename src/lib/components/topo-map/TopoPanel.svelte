<script lang="ts">
	import type { Snippet } from 'svelte';
	import TopoStage from './TopoStage.svelte';
	import type { TopoModel } from './model.svelte.js';
	import type { TopoViewPreset } from './types.js';

	interface Props {
		model: TopoModel;
		/** The button that opens fullscreen. */
		expand?: HTMLButtonElement;
	}
	let { model, expand = $bindable() }: Props = $props();

	const options = $derived(model.props);
	const header = $derived(options.header || null);
	const views = $derived<TopoViewPreset[]>(
		model.hasLayers ? ['3d', 'top', 'low', 'stack'] : ['3d', 'top', 'low']
	);
</script>

{#snippet text(content: string | Snippet)}
	{#if typeof content === 'string'}{content}{:else}{@render content()}{/if}
{/snippet}

{#snippet viewButtons()}
	{#each views as id (id)}
		<button
			type="button"
			class="eu-tm-view-btn"
			aria-pressed={model.view === id}
			onclick={() => model.pickView(id)}
		>
			{id.toUpperCase()}
		</button>
	{/each}
{/snippet}

{#snippet zoomButton(name: string, sign: string, factor: number)}
	<button
		type="button"
		class="eu-tm-view-btn"
		aria-label={name}
		title="{name} (Ctrl+scroll)"
		style="padding: 6px 8px"
		onclick={() => model.zoomBy(factor)}
	>
		{sign}
	</button>
{/snippet}

{#snippet zoomButtons()}
	{@render zoomButton('Zoom out', '−', 1.22)}
	{@render zoomButton('Zoom in', '+', 0.82)}
{/snippet}

{#snippet fullscreenButton()}
	<button
		type="button"
		class="eu-tm-fs-btn"
		aria-label={model.isFullscreen ? 'Exit fullscreen' : 'Open fullscreen'}
		title={model.isFullscreen ? 'Exit fullscreen (Esc)' : 'Open fullscreen'}
		bind:this={expand}
		onclick={() => model.toggleFullscreen()}
	>
		<svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
			<path
				d={model.isFullscreen
					? 'M5.5 2V5.5H2M12 5.5H8.5V2M8.5 12V8.5H12M2 8.5H5.5V12'
					: 'M2 5.5V2H5.5M8.5 2H12V5.5M12 8.5V12H8.5M5.5 12H2V8.5'}
				stroke="currentColor"
				stroke-width="1.4"
				stroke-linecap="square"
			/>
		</svg>
	</button>
{/snippet}

<div
	class={['eu-tm', model.isFullscreen && 'eu-tm--fs', options.class]}
	data-interactive={model.interactive ? '' : undefined}
	role="region"
	aria-label={model.ariaLabel}
>
	{#if header}
		<div class="eu-tm-head">
			<div class="eu-tm-title-wrap">
				{#if header.jp}
					<span class="eu-tm-jp" lang="ja" aria-hidden="true">{@render text(header.jp)}</span>
				{/if}
				<div class="eu-tm-title-stack">
					{#if header.title}<span class="eu-tm-title">{@render text(header.title)}</span>{/if}
					{#if header.subtitle}<span class="eu-tm-sub">{@render text(header.subtitle)}</span>{/if}
				</div>
			</div>
			<div class="eu-tm-head-right">
				{#if model.controls}
					<div class="eu-tm-views" role="group" aria-label="Camera angle">
						{@render viewButtons()}
					</div>
					{#if model.interactive}
						<div class="eu-tm-views" role="group" aria-label="Zoom">{@render zoomButtons()}</div>
					{/if}
				{/if}
				{#if header.badge}
					<span class="eu-tm-badge" data-tone={header.badgeTone ?? 'red'} data-bloom="box text">
						{@render text(header.badge)}
					</span>
				{/if}
				{#if model.fullscreen}{@render fullscreenButton()}{/if}
			</div>
		</div>
	{/if}

	<TopoStage {model}>
		{#if model.hasFloatingControls}
			<div class="eu-tm-floating-views" role="group" aria-label="Viewport controls">
				{#if model.controls}
					{@render viewButtons()}
					{#if model.interactive}{@render zoomButtons()}{/if}
				{/if}
				{#if model.fullscreen}{@render fullscreenButton()}{/if}
			</div>
		{/if}
	</TopoStage>

	{#if options.footer}<div class="eu-tm-foot">{@render text(options.footer)}</div>{/if}
	{#if model.isFullscreen && options.fullscreenFooter}
		<div class="eu-tm-fs-footer">{@render text(options.fullscreenFooter)}</div>
	{/if}
</div>
