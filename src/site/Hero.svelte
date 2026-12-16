<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import { resolve } from '$app/paths';
	import { EvaButton } from 'eva-ui-svelte/button';
	import Choice from './Choice.svelte';
	import HexGrid from './HexGrid.svelte';
	import Install from './Install.svelte';
	import Jp from './Jp.svelte';

	let { count }: { count: number } = $props();

	type Mode = 'operation' | 'breach' | 'spread';

	// The centrepiece loads after the page. To change it, swap the slug, export and props.
	const modules = import.meta.glob<Record<string, Component<Record<string, unknown>>>>(
		'../lib/components/hex-field/index.ts'
	);
	const scenes: Record<Mode, Record<string, unknown>> = {
		operation: {
			intensity: 92,
			nameplate: '防壁',
			eyebrow: 'KESTREL-04',
			title: 'SHIELD HOLDING',
			subtitle: 'LOAD AT 92% OF LIMIT'
		},
		breach: {
			intensity: 96,
			nameplate: '侵入',
			eyebrow: 'KESTREL-04',
			title: 'SHIELD BREACHED',
			subtitle: 'ISOLATE THE ZONE'
		},
		spread: {
			nameplate: '拡大',
			title: null,
			tags: [{ code: 'ZONE A-17', label: 'EDGE CACHE' }],
			alarm: { line: 'AFFECTED AREA', word: 'ALERT' },
			spreadCurve: 'exponential',
			spreadLoop: true
		}
	};

	let mode = $state<Mode>('breach');
	let Field = $state<Component<Record<string, unknown>>>();

	onMount(async () => {
		const load = Object.values(modules)[0];
		Field = (await load?.())?.EvaHexField;
	});
</script>

<section class="site-hero">
	<div class="site-hero-card">
		<p class="site-hero-index">INDEX:{count}</p>
		<div class="site-hero-kanji" lang="ja" aria-hidden="true">
			<span>部品、</span><span>起動</span>
		</div>
		<h1>Evangelion UI <span>for Svelte 5</span></h1>
		<p class="site-hero-lead">
			A 1995 command console as {count} accessible components, in three themes.
		</p>
		<Install />
		<div class="site-hero-actions">
			<EvaButton variant="primary" href={resolve('components/')}>All components</EvaButton>
			<EvaButton href={resolve('docs/installation/')}>Installation</EvaButton>
		</div>
	</div>
	<div class="site-hero-field" data-mode={mode}>
		{#if Field}
			<Field {mode} {...scenes[mode]} />
			<div class="site-hero-switch">
				<Jp text="状態" />
				<Choice
					label="Field mode"
					options={[
						{ id: 'operation', label: 'Operation' },
						{ id: 'breach', label: 'Breach' },
						{ id: 'spread', label: 'Spread' }
					]}
					bind:value={mode}
				/>
			</div>
		{:else}
			<HexGrid />
		{/if}
	</div>
</section>
