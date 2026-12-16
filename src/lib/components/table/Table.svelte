<script lang="ts">
	import type { EvaTableProps } from './types.js';

	let { ref = $bindable(null), class: className, children, ...rest }: EvaTableProps = $props();
</script>

<div class="eu-table-wrap">
	<table {...rest} bind:this={ref} class={['eu-table', className]}>
		{@render children?.()}
	</table>
</div>
