<script lang="ts">
	import type { PropDoc } from '../docs/types.js';

	let { component, props }: { component: string; props: PropDoc[] } = $props();
</script>

<table class="site-api">
	<caption>{component}</caption>
	<thead>
		<tr>
			<th scope="col">Prop</th>
			<th scope="col">Type</th>
			<th scope="col">Default</th>
			<th scope="col">What it does</th>
		</tr>
	</thead>
	<tbody>
		{#each props as prop (prop.name)}
			<tr>
				<th scope="row">{prop.name}</th>
				<td class="site-api-type">{prop.type}</td>
				<td class="site-api-default" data-none={prop.default === undefined || undefined}>
					{prop.default ?? '—'}
				</td>
				<td class="site-api-text">{prop.text}</td>
			</tr>
		{/each}
	</tbody>
</table>
