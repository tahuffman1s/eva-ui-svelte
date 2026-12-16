import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Logic Flow',
	jp: '論理回路',
	group: 'Maps',
	description:
		'A graph of register stacks and code listings joined by straight lines. Cells turn red one by one as an intrusion spreads along the links.',
	peers: ['@xyflow/svelte'],
	examples: [
		{
			file: 'Preview',
			title: 'Preview',
			text: 'Drag to pan. Hold Ctrl or Cmd with the wheel, or pinch, to zoom. A plain wheel scrolls the page.'
		},
		{
			file: 'Still',
			title: 'Two stacks, one line taken',
			text: 'A line turns red once both its cells are breached. interactive={false} keeps the graph still.'
		},
		{
			file: 'Toggle',
			title: 'Cells as switches',
			text: 'With onBreachedChange set, a click, Enter or Space flips a cell.'
		}
	],
	api: [
		{
			component: 'EvaFlow',
			props: [
				{
					name: 'graph',
					type: 'EvaFlowGraph',
					text: 'Nodes and links, as { nodes, links }. A new graph object resets node positions.'
				},
				{
					name: 'breached',
					type: 'string[]',
					text: 'Breached cell and port ids. Bindable. A listing with a breached port turns red.'
				},
				{
					name: 'defaultBreached',
					type: 'string[]',
					default: '[]',
					text: 'Initial breached ids when breached is not set.'
				},
				{
					name: 'onBreachedChange',
					type: '(ids: string[]) => void',
					text: 'Makes cells switches, and receives the new list when one flips. Needs interactive.'
				},
				{
					name: 'interactive',
					type: 'boolean',
					default: 'true',
					text: 'Pan, zoom, drag nodes and select. false renders a still picture.'
				},
				{
					name: 'edgeBreach',
					type: "'both' | 'either' | 'source'",
					default: "'both'",
					text: 'When a line turns red: once both ends fall, as soon as either does, or when its source does.'
				},
				{
					name: 'controls',
					type: 'boolean',
					default: 'interactive',
					text: 'Shows the zoom and fit buttons.'
				},
				{ name: 'height', type: 'number | string', default: '560', text: 'Frame height.' },
				{
					name: 'phoneFit',
					type: 'boolean',
					default: 'true',
					text: 'At 600 px wide or less, frames the leftmost stack first so its labels stay readable.'
				},
				{
					name: 'fitView',
					type: 'boolean',
					default: 'true',
					text: 'Fits the graph to the frame on mount.'
				},
				{
					name: 'fitViewOptions',
					type: 'FitViewOptions',
					default: "{ padding: '3%' }",
					text: 'Pass { nodes: [...] } to frame some nodes and crop the rest. Padding takes a percentage, or a number of pixels.'
				},
				{
					name: 'oninit',
					type: '(instance: EvaFlowInstance) => void',
					text: 'Runs on mount with the Svelte Flow instance, for fitView, zoomIn and setViewport.'
				},
				{
					name: 'children',
					type: 'Snippet',
					text: 'Extra Svelte Flow parts, such as Background or MiniMap.'
				},
				{
					name: '...rest',
					type: 'SvelteFlowProps',
					text: 'Goes to <SvelteFlow>: onnodeclick, minZoom, panOnScroll and the others.'
				}
			]
		},
		{
			component: 'EvaFlowGraph',
			props: [
				{
					name: 'stack node',
					type: "{ id, type: 'stack', position, name?, namePosition?, size?: 'md' | 'lg', tags?, cells: { id, label?, state? }[], banner? }",
					text: 'A column of cells with boxed tags in the gutter. Cell ids are unique in the whole graph.'
				},
				{
					name: 'listing node',
					type: "{ id, type: 'listing', position, title?, lines?, seed?, width?, sideWidth?, sections?, ports?: { id, at }[], state? }",
					text: 'A box of generated code. Links land on its ports.'
				},
				{
					name: 'link',
					type: "{ id, from: 'node.cell', to: 'node.cell', fromSide?, toSide?, double?, weight?: 1 | 2 | 3 }",
					text: 'A straight line between two cells. double draws a pair.'
				}
			]
		},
		{
			component: 'useEvaFlowIntrusion',
			props: [
				{
					name: 'graph, options',
					type: '(EvaFlowGraph, { seed = 4, origin?, protect?, interval = 66, extent = 0.9 })',
					text: 'The same seed gives the same spread. origin is a node or cell id, and protect lists nodes that never fall. Pass getters if the arguments change.'
				},
				{
					name: 'returns',
					type: '{ breached, start, stop, purge, complete, running, done, step, total }',
					text: 'Pass breached to EvaFlow. Reduced motion jumps to the end.'
				}
			]
		}
	]
};
