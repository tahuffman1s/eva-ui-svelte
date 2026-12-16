import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'System Map',
	jp: '系統図',
	group: 'Maps',
	description:
		'Shows how the parts of a system connect and which have failed. Draws nodes as slabs and links as bars, from three nodes to a whole cluster or fleet.',
	examples: [
		{
			file: 'Preview',
			title: 'Preview',
			text: 'Select a slab to read it out in the file block. The button fails or restores it.'
		},
		{
			file: 'Custom',
			title: 'Your own system',
			text: 'Nodes with the same group form a cluster round its hub. The groups sit round the centre plate.'
		},
		{
			file: 'Berserk',
			title: 'Triad, berserk: the third chamber rejects',
			text: 'At berserk the triad preset fails its third node, and the verdict plate flips to reject.'
		},
		{
			file: 'Kubernetes',
			title: 'Kubernetes: a worker node down',
			text: "A failed worker severs that worker's bars and takes its pods offline."
		},
		{
			file: 'Fleet',
			title: 'Fleet: vehicles by region, a relay lost',
			text: 'Vehicles cluster under regional relays. Failing one relay drops its radio links.'
		},
		{
			file: 'Cascade',
			title: 'Cascade',
			text: 'A failure spreads link by link from one node until the whole map is down.'
		}
	],
	api: [
		{
			component: 'EvaSystemMap',
			props: [
				{
					name: 'nodes',
					type: 'SystemMapNode[]',
					text: '{ id, label, code?, kind?, status?, verdict?, group?, hub?, value?, meta? }. A slab reads label·code, with value under it when there is room. The file block shows kind, value and meta when the node is selected.'
				},
				{
					name: 'links',
					type: 'SystemMapLink[]',
					default: '[]',
					text: '{ from, to, status?, label?, weight?: 1 | 2 | 3 }. A failed link, or one that touches a failed node, snaps in two. An offline one leaves a dashed trace. warn turns the bar amber.'
				},
				{
					name: 'groups',
					type: 'SystemMapGroup[]',
					text: '{ id, label, code? }. Labels the frame round each group. Undeclared group ids still cluster.'
				},
				{ name: 'center', type: 'string', text: 'Id of the node drawn as the centre plate.' },
				{
					name: 'layout',
					type: "'auto' | 'triad' | 'clusters' | 'ring'",
					default: "'auto'",
					text: 'auto picks triad for three ungrouped nodes, clusters when any node has a group, and ring otherwise.'
				},
				{
					name: 'plate',
					type: '{ code?, lines?, title?, result?: { label, tone? } }',
					text: 'The file block in one corner, and the title with its boxed result in the other.'
				},
				{
					name: 'selected',
					type: 'string | null',
					text: 'Selected node id. Bindable. Leave it out and the map keeps its own selection.'
				},
				{
					name: 'defaultSelected',
					type: 'string | null',
					default: 'null',
					text: 'Initial selection when selected is not set.'
				},
				{
					name: 'onSelect',
					type: '(node: SystemMapNode | null) => void',
					text: 'Runs on click, Enter or Space on a slab. Selecting a selected node clears it and passes null.'
				},
				{
					name: 'compact',
					type: 'boolean',
					default: 'false',
					text: 'Shorter frame and file block, for a dashboard card.'
				},
				{
					name: 'animate',
					type: 'boolean',
					default: 'true',
					text: 'Steps packets along live bars and flickers status changes. Pauses offscreen and stops under reduced motion.'
				},
				{
					name: 'minScale',
					type: 'number',
					default: '0.62',
					text: 'Below this many CSS pixels per drawing unit the map scrolls sideways instead of shrinking.'
				}
			]
		},
		{
			component: 'SystemMapNode',
			props: [
				{
					name: 'status',
					type: "'ok' | 'warn' | 'fail' | 'offline' | 'idle'",
					default: "'ok'",
					text: 'Sets the fill. Links take the same values.'
				},
				{
					name: 'verdict',
					type: "'approve' | 'reject' | 'pending'",
					text: 'A vertical plate beside the slab in the triad, and a small mark above it elsewhere.'
				},
				{
					name: 'hub',
					type: 'boolean',
					default: 'false',
					text: "Puts the node at the middle of its group. Without one, the group's first node is the hub."
				}
			]
		},
		{
			component: 'Helpers',
			props: [
				{
					name: 'systemMapFail',
					type: '(data, ids: string[]) => EvaSystemMapData',
					text: 'Fails nodes. A verdict turns to reject, and a failed hub takes the rest of its group offline.'
				},
				{
					name: 'systemMapTriad',
					type: "(alert?: 'standby' | 'contact' | 'critical' | 'berserk', failed?: string[]) => EvaSystemMapData",
					text: 'Three chambers round a centre plate. The result plate counts their votes.'
				},
				{
					name: 'systemMapKubernetes',
					type: '(failed?: string[]) => EvaSystemMapData',
					text: 'A control plane, four worker nodes and 17 pods. node-c fails by default.'
				},
				{
					name: 'systemMapFleet',
					type: '(failed?: string[], size?: { regions?, units? }) => EvaSystemMapData',
					text: 'A ground hub, four relays and 20 vehicles. With size, a generated healthy fleet of 2 to 8 regions.'
				},
				{
					name: 'useSystemMapCascade',
					type: '(data, { origin?, duration = 2500, stage = 300 }) => { data, start, reset, running, done }',
					text: 'Spreads a failure from origin, which defaults to the first relay. Each node goes amber, then red after stage ms. Pass getters if the arguments change. Reduced motion jumps to the end.'
				}
			]
		}
	]
};
