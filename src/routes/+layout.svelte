<script lang="ts">
	import { onMount } from 'svelte';
	import { EVA_THEMES, EvaShell, type EvaTheme } from 'eva-ui-svelte';

	let { children } = $props();
	let theme = $state<EvaTheme>('original');

	onMount(() => {
		const wanted = new URL(location.href).searchParams.get('theme');
		theme = EVA_THEMES.find(({ id }) => id === wanted)?.id ?? 'original';
	});
</script>

<EvaShell {theme}>{@render children()}</EvaShell>
