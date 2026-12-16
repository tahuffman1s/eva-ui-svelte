import { expect, test } from 'vitest';
import {
	evaFlowLinkTravel,
	linePath,
	linkBreached,
	phoneFitOptions,
	splitRef,
	toSvelteFlow
} from './graph.js';
import { makeListing } from './listing.js';
import { planEvaFlowIntrusion } from './plan.js';
import { EVA_FLOW_SAMPLE, EVA_FLOW_SAMPLE_FIT } from './sample.js';

test('links resolve to nodes and handles that exist', () => {
	const { nodes, edges } = toSvelteFlow(EVA_FLOW_SAMPLE);
	const cells = new Map(
		EVA_FLOW_SAMPLE.nodes.map((n) => [
			n.id,
			(n.type === 'stack' ? n.cells : (n.ports ?? [])).map((c) => c.id)
		])
	);
	expect(nodes.map((n) => n.type)).toContain('evaListing');
	for (const edge of edges) {
		expect(cells.get(edge.source)).toContain(edge.sourceHandle?.replace(/:r$/, ''));
		expect(cells.get(edge.target)).toContain(edge.targetHandle?.replace(/:l$/, ''));
	}
	expect(splitRef('kr.k1')).toEqual(['kr', 'k1']);
});

test('link sides can be swapped', () => {
	const [edge] = toSvelteFlow({
		nodes: [],
		links: [{ id: 'x', from: 'a.a0', to: 'b.b0', fromSide: 'left', toSide: 'right' }]
	}).edges;
	expect([edge.sourceHandle, edge.targetHandle]).toEqual(['a0:l', 'b0:r']);
});

test('linkBreached follows the mode', () => {
	const modes = ['both', 'either', 'source'] as const;
	const results = (ids: string[]) => modes.map((m) => linkBreached(['a', 'b'], new Set(ids), m));
	expect(results(['a'])).toEqual([false, true, true]);
	expect(results(['b'])).toEqual([false, true, false]);
	expect(results(['a', 'b'])).toEqual([true, true, true]);
});

test('linePath offsets at right angles and survives zero length', () => {
	const line = { sourceX: 0, sourceY: 0, targetX: 10, targetY: 0 };
	expect(linePath(line, 3)).toBe('M 0 3 L 10 3');
	expect(linePath({ ...line, targetX: 0 }, 3)).not.toContain('NaN');
});

test('the phone view frames the leftmost stack of the fitted nodes', () => {
	expect(phoneFitOptions(EVA_FLOW_SAMPLE, EVA_FLOW_SAMPLE_FIT).nodes).toEqual([{ id: 'sync' }]);
	const two = { nodes: [{ id: 'dma' }, { id: 'kr' }] };
	expect(phoneFitOptions(EVA_FLOW_SAMPLE, two)).toBe(two);
});

test('listings repeat for a seed', () => {
	expect(makeListing(23, 40)).toEqual(makeListing(23, 40));
	expect(makeListing(23, 40)).not.toEqual(makeListing(24, 40));
});

test('an intrusion is deterministic, honours protect and extent, and never goes back in time', () => {
	const options = { origin: 'kr', protect: ['main'], seed: 4 };
	const plan = planEvaFlowIntrusion(EVA_FLOW_SAMPLE, options);
	expect(planEvaFlowIntrusion(EVA_FLOW_SAMPLE, options)).toEqual(plan);

	const fallen = plan.steps.flat();
	expect(fallen[0]).toMatch(/^k/);
	expect(fallen.some((id) => id.startsWith('m'))).toBe(false);
	expect(new Set(fallen).size).toBe(fallen.length);
	expect(fallen.length).toBe(Math.round((16 + 27 + 24 + 3) * 0.9));
	expect(plan.delays.every((d) => d > 0)).toBe(true);
	expect(plan.times.at(-1)).toBeLessThan(1500);
});

test('a cell falls as the packet lands on it', () => {
	const cells = (id: string) => [{ id }];
	const plan = planEvaFlowIntrusion(
		{
			nodes: [
				{ id: 'a', type: 'stack', position: { x: 0, y: 0 }, cells: cells('a0') },
				{ id: 'b', type: 'stack', position: { x: 9, y: 0 }, cells: cells('b0') }
			],
			links: [{ id: 'ab', from: 'a.a0', to: 'b.b0' }]
		},
		{ origin: 'a0', extent: 1 }
	);
	expect(plan.steps).toEqual([['a0'], ['b0']]);
	expect(plan.times[1] - plan.times[0]).toBe(evaFlowLinkTravel('a0', 'b0'));
});
