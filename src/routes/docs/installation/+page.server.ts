import { highlight } from '../../../site/highlight.server.js';

export const load = () => ({
	layout: highlight(
		`<script lang="ts">
	import { EvaShell } from 'eva-ui-svelte';

	let { children } = $props();
</script>

<EvaShell theme="original">
	{@render children()}
</EvaShell>`,
		'svelte'
	),
	app: highlight(
		`<script lang="ts">
	import { EvaShell } from 'eva-ui-svelte';
	import Dashboard from './Dashboard.svelte';
</script>

<EvaShell theme="original">
	<Dashboard />
</EvaShell>`,
		'svelte'
	),
	inline: highlight(
		`<EvaShell inline theme="mono">
	<EvaProgress label="UPLOAD KESTREL-04" value={62} showValue box />
</EvaShell>`,
		'svelte'
	),
	use: highlight(
		`<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaProgress } from 'eva-ui-svelte/progress';

	let value = $state(62);
</script>

<EvaProgress label="UPLOAD KESTREL-04" {value} showValue tone="amber" box />
<EvaButton variant="primary" onclick={() => (value = 100)}>COMPLETE</EvaButton>`,
		'svelte'
	)
});
