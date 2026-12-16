<script lang="ts">
	import '../../styles/evangelion-area-chart.css';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { AreaTone, BarStatus, ChartRange } from './types.js';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		title?: string;
		titleJp?: string;
		description?: string;
		status?: BarStatus[];
		ranges?: ChartRange[];
		/** The kept row count of the active range. Bindable. */
		range?: number;
		tags?: string[];
		legend?: { label: string; tone: AreaTone }[];
		footer?: string | Snippet;
		footerNote?: string | Snippet;
		/** Plot width in px, measured from the plot box. */
		width?: number;
		/** The svg and anything laid over it. */
		plot: Snippet<[number]>;
	}

	let {
		title,
		titleJp,
		description,
		status,
		ranges,
		range = $bindable(0),
		tags,
		legend,
		footer,
		footerNote,
		width = $bindable(560),
		plot,
		class: className,
		...rest
	}: Props = $props();

	function measure(el: HTMLElement) {
		const ro = new ResizeObserver(
			([e]) => (width = Math.max(240, Math.round(e.contentRect.width)))
		);
		ro.observe(el);
		return () => ro.disconnect();
	}
</script>

{#snippet content(node: string | Snippet)}
	{#if typeof node === 'string'}{node}{:else}{@render node()}{/if}
{/snippet}

<div {...rest} class={['eu-ac', className]}>
	{#if title || ranges || (status && status.length)}
		<div class="eu-ac-head">
			<div class="eu-ac-titles">
				{#if title}
					<div class="eu-ac-title">
						{title}
						{#if titleJp}<span class="eu-ac-jp" lang="ja" aria-hidden="true">{titleJp}</span>{/if}
					</div>
				{/if}
				{#if description}<div class="eu-ac-desc">{description}</div>{/if}
			</div>
			{#if status && status.length > 0}
				<ul class="eu-chart-status" aria-label="Status">
					{#each status as s, i (s.label)}
						<li data-tone={s.tone ?? 'amber'} style:--i={i}>
							<span>{s.label}</span>
							<b>{s.value}</b>
						</li>
					{/each}
				</ul>
			{/if}
			{#if ranges}
				<div class="eu-ac-ranges" role="group" aria-label="Range">
					{#each ranges as r (r.label)}
						<button
							type="button"
							class="eu-ac-range"
							aria-pressed={range === r.points}
							onclick={() => (range = r.points)}
						>
							{r.label}
						</button>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
	<div class="eu-ac-plot" {@attach measure}>
		{@render plot(width)}
	</div>
	{#if tags && tags.length > 0}
		<ul class="eu-chart-tags">
			{#each tags as t (t)}<li>{t}</li>{/each}
		</ul>
	{/if}
	{#if legend}
		<div class="eu-ac-legend">
			{#each legend as l (l.label)}
				<span data-tone={l.tone}><i></i>{l.label}</span>
			{/each}
		</div>
	{/if}
	{#if footer || footerNote}
		<div class="eu-ac-foot">
			{#if footer}<div class="eu-ac-foot-main">{@render content(footer)}</div>{/if}
			{#if footerNote}<div class="eu-ac-foot-note">{@render content(footerNote)}</div>{/if}
		</div>
	{/if}
</div>
