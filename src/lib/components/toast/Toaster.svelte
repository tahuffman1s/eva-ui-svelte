<script lang="ts">
	import { Portal } from 'bits-ui';
	import { getEva } from '../../core/theme.js';
	import ToastTimer from './ToastTimer.svelte';
	import { toast, toasts } from './store.svelte.js';

	let { class: className }: { class?: string } = $props();
	const eva = getEva();
</script>

<Portal to={eva.shell}>
	<div
		class={['eu-toast-stack', className]}
		aria-live="polite"
		style="position: fixed; inset-block-end: 16px; inset-inline-end: 16px; z-index: 90; width: min(380px, calc(100vw - 32px));"
	>
		{#each toasts.items as item (item.id)}
			<ToastTimer {item} ondismiss={() => toast.dismiss(item.id)} />
		{/each}
	</div>
</Portal>
