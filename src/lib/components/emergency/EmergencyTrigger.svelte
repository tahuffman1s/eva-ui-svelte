<script lang="ts">
	import { EvaButton } from '../button/index.js';
	import Emergency from './Emergency.svelte';
	import type { EvaEmergencyTriggerProps } from './types.js';

	let { emergency, children, ...rest }: EvaEmergencyTriggerProps = $props();
	let open = $state(false);
</script>

<EvaButton type="button" {...rest} onclick={() => (open = true)}>
	{#if children}{@render children()}{:else}RAISE EMERGENCY{/if}
</EvaButton>
<Emergency {...emergency} bind:open />
