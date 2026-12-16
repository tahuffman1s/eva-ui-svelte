<script lang="ts">
	import type { EvaMonolithCardProps } from './types.js';

	let { top, num, label, class: className, ...rest }: EvaMonolithCardProps = $props();
</script>

<article {...rest} class={['eu-monolith-card', className]}>
	<div class="eu-mono-top">{top}</div>
	<div class="eu-mono-num" aria-hidden="true">{num}</div>
	<div class="eu-mono-label">{label}</div>
</article>
