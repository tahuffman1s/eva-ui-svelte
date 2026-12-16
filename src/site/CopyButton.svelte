<script lang="ts">
	import { playSfx } from 'eva-ui-svelte';

	let { text, label = 'Copy code' }: { text: () => string; label?: string } = $props();
	let state = $state<'idle' | 'done' | 'failed'>('idle');
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		try {
			await navigator.clipboard.writeText(text());
			state = 'done';
			playSfx('confirm');
		} catch {
			state = 'failed';
			playSfx('alert');
		}
		clearTimeout(timer);
		timer = setTimeout(() => (state = 'idle'), 1600);
	}
</script>

<button type="button" class="site-copy" data-state={state} aria-label={label} onclick={copy}>
	{{ idle: 'COPY', done: 'COPIED', failed: 'FAILED' }[state]}
</button>
<span class="site-sr" role="status">{state === 'done' ? 'Copied' : ''}</span>
