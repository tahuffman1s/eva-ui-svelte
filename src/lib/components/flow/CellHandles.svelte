<script lang="ts">
	import { Handle, Position } from '@xyflow/svelte';

	let { id, side }: { id: string; side: 'l' | 'r' } = $props();

	const position = $derived(side === 'l' ? Position.Left : Position.Right);
</script>

{#each ['source', 'target'] as const as type (type)}
	<Handle
		{type}
		id="{id}:{side}"
		{position}
		isConnectable={false}
		aria-hidden="true"
		class="eu-flow-handle react-flow__handle react-flow__handle-{position}"
	/>
{/each}
