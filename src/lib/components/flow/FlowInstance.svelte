<script lang="ts">
	import { useSvelteFlow } from '@xyflow/svelte';
	import { onMount } from 'svelte';
	import type { EvaFlowEdge, EvaFlowInstance, EvaFlowNode } from './types.js';

	let { oninit }: { oninit: (instance: EvaFlowInstance) => void } = $props();

	const instance = useSvelteFlow<EvaFlowNode, EvaFlowEdge>();
	onMount(() => oninit(instance));
</script>
