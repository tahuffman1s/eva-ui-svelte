<script lang="ts">
	import type { Component } from 'svelte';
	import Choice from './Choice.svelte';
	import Code from './Code.svelte';
	import CopyButton from './CopyButton.svelte';

	interface Props {
		title: string;
		Demo?: Component;
		html: string;
	}

	let { title, Demo, html }: Props = $props();
	let view = $state<'preview' | 'code'>('preview');
	let source = $state<HTMLElement>();
</script>

<div class="site-stage site-marks">
	<div class="site-bar">
		<Choice
			label="{title}: show"
			options={[
				{ id: 'preview', label: 'Preview' },
				{ id: 'code', label: 'Code' }
			]}
			bind:value={view}
		/>
		<CopyButton text={() => source?.textContent ?? ''} label="Copy {title} code" />
	</div>
	<div class="site-live site-stage-live" hidden={view !== 'preview'}>
		{#if Demo}<Demo />{/if}
	</div>
	<div bind:this={source} hidden={view !== 'code'}>
		<Code bare {html} name="{title} source" />
	</div>
</div>
