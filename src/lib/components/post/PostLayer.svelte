<script lang="ts">
	import { untrack } from 'svelte';
	import { getEva } from '../../core/theme.js';
	import { isToggleKey, startsOff } from './controls.js';
	import { mountPost } from './mount.js';
	import type { EvaPostLayerProps } from './types.js';

	let { theme }: EvaPostLayerProps = $props();

	const eva = getEva();
	let failed = $state(false);
	const mode = $derived.by(() => {
		const current = theme ?? eva.theme;
		return current === 'original' || !eva.post || failed ? null : current;
	});

	$effect.pre(() => {
		if (startsOff(window.location.search)) untrack(() => (eva.post = false));
	});

	function post(layer: HTMLElement) {
		const run = untrack(() => mountPost(layer, mode ?? 'modern', () => (failed = true)));
		$effect(() => {
			if (mode) run.setMode(mode);
		});
		return run.stop;
	}
</script>

<svelte:window
	onkeydown={(event) => {
		if (isToggleKey(event)) eva.post = !eva.post;
	}}
/>

{#if mode}<div class="eu-post" aria-hidden="true" {@attach post}></div>{/if}
