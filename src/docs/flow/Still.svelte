<script lang="ts">
	import { EvaFlow, type EvaFlowGraph } from 'eva-ui-svelte/flow';

	const graph: EvaFlowGraph = {
		nodes: [
			{
				id: 'a',
				type: 'stack',
				name: 'IOQsys',
				position: { x: 0, y: 0 },
				tags: [
					{ at: 0, label: 'A-1' },
					{ at: 6, label: 'B-1' }
				],
				cells: [
					{ id: 'a0', label: 'ldwrd' },
					{ id: 'a1' },
					{ id: 'a2', label: 'rdblk' },
					{ id: 'a3', label: 'close' },
					{ id: 'a4' },
					{ id: 'a5' },
					{ id: 'a6', label: 'stbyte' },
					{ id: 'a7', label: 'header' },
					{ id: 'a8' },
					{ id: 'a9', label: 'xchg' }
				]
			},
			{
				id: 'b',
				type: 'stack',
				name: 'RXsys',
				position: { x: 250, y: 30 },
				tags: [{ at: 0, label: 'A-2' }],
				cells: [
					{ id: 'b0', label: 'popq' },
					{ id: 'b1', label: 'popl' },
					{ id: 'b2' },
					{ id: 'b3', label: 'flags' },
					{ id: 'b4', label: 'rts' },
					{ id: 'b5' },
					{ id: 'b6', label: 'close' }
				]
			}
		],
		links: [
			{ id: 'a-b', from: 'a.a3', to: 'b.b0', weight: 2 },
			{ id: 'a-b2', from: 'a.a7', to: 'b.b4', double: true }
		]
	};
</script>

<EvaFlow {graph} defaultBreached={['a3', 'b0', 'b1']} interactive={false} height={300} />
