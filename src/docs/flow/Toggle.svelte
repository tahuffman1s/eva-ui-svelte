<script lang="ts">
	import { EvaFlow, type EvaFlowGraph } from 'eva-ui-svelte/flow';

	const graph: EvaFlowGraph = {
		nodes: [
			{
				id: 'a',
				type: 'stack',
				name: 'IOQsys',
				position: { x: 0, y: 0 },
				tags: [{ at: 0, label: 'A-1' }],
				cells: [{ id: 'a0', label: 'ldwrd' }, { id: 'a1' }, { id: 'a2', label: 'close' }]
			},
			{
				id: 'b',
				type: 'stack',
				name: 'RXsys',
				position: { x: 260, y: 40 },
				cells: [
					{ id: 'b0', label: 'popq' },
					{ id: 'b1', label: 'rts' }
				]
			}
		],
		links: [{ id: 'a-b', from: 'a.a2', to: 'b.b0', weight: 2 }]
	};

	let breached = $state(['a2']);
</script>

<EvaFlow
	{graph}
	{breached}
	onBreachedChange={(ids) => (breached = ids)}
	edgeBreach="either"
	height={260}
/>
