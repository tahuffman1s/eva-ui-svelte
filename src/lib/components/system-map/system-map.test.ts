import { describe, expect, test } from 'vitest';
import { buildBars, packetAt, severedStubs } from './bars.js';
import { cascadeArrivals, cascadeFrame } from './cascade.js';
import { systemMapFleet } from './fleet.js';
import { boxOf, overlaps } from './geometry.js';
import { layoutMap, resolveLayout } from './layout.js';
import { systemMapFail, systemMapKubernetes, systemMapTriad } from './presets.js';
import { describeNode, fileLines, fit } from './text.js';
import type { EvaSystemMapData } from './types.js';

const status = (data: EvaSystemMapData, id: string) => data.nodes.find((n) => n.id === id)?.status;

describe('layout', () => {
	test('auto picks by node count and groups', () => {
		const nodes = ['a', 'b', 'c'].map((id) => ({ id, label: id }));
		expect(resolveLayout({ nodes })).toBe('triad');
		expect(resolveLayout({ nodes: nodes.slice(1) })).toBe('ring');
		expect(resolveLayout({ nodes: [...nodes, { id: 'd', label: 'd', group: 'g' }] })).toBe(
			'clusters'
		);
		expect(resolveLayout({ nodes, layout: 'ring' })).toBe('ring');
	});

	test.each([
		['kubernetes', systemMapKubernetes()],
		['fleet', systemMapFleet()],
		['generated fleet', systemMapFleet([], { regions: 8, units: 60 })],
		['ring', { ...systemMapKubernetes(), layout: 'ring' as const }]
	])('%s: slabs never overlap and stay in the frame', (_, data) => {
		const { placed, vb } = layoutMap(data, false);
		expect(placed).toHaveLength(data.nodes.length);
		const boxes = placed.map((p) => boxOf(p));
		boxes.forEach((a, i) => {
			expect(boxes.slice(i + 1).some((b) => overlaps(a, b))).toBe(false);
			expect(a.l >= vb.x && a.t >= vb.y && a.r <= vb.x + vb.w && a.b <= vb.y + vb.h).toBe(true);
		});
	});
});

describe('bars', () => {
	test('a failed end severs, an offline end leaves a trace, unknown ends are dropped', () => {
		const data = systemMapKubernetes(['node-c']);
		const bars = buildBars(
			[...(data.links ?? []), { from: 'cp', to: 'nowhere' }],
			layoutMap(data, false)
		);
		const state = (from: string, to: string) =>
			bars.find((b) => b.link.from === from && b.link.to === to)?.state;
		expect(bars).toHaveLength(data.links?.length ?? 0);
		expect(state('cp', 'node-a')).toBe('ok');
		expect(state('cp', 'node-c')).toBe('severed');
		expect(state('node-c/pg-0', 'node-d/pg-1')).toBe('offline');
	});

	test('packets run on live bars only, with a pause between them', () => {
		const data = systemMapTriad('berserk');
		const map = layoutMap(data, false);
		const bars = buildBars(data.links ?? [], map);
		const shown = (i: number) =>
			Array.from({ length: 26 }, (_, t) => packetAt(bars[i], t)).filter(Boolean).length;
		expect(shown(0)).toBe(18);
		expect(shown(2)).toBe(0);
		expect(severedStubs(bars[2], map.kind).join(' ')).not.toContain('NaN');
	});
});

describe('presets', () => {
	test('a failed hub takes its group offline; a failed member does not', () => {
		const hub = systemMapKubernetes(['node-a']);
		expect(status(hub, 'node-a')).toBe('fail');
		expect(status(hub, 'node-a/api-7F9C')).toBe('offline');
		expect(status(hub, 'node-b')).not.toBe('offline');
		const pod = systemMapFail(systemMapKubernetes([]), ['node-a/api-7F9C']);
		expect(status(pod, 'node-a')).toBeUndefined();
	});

	test('the triad counts votes', () => {
		expect(systemMapTriad().plate?.result?.label).toBe('可決 3/3');
		expect(systemMapTriad('berserk', ['cortex']).plate?.result).toEqual({
			label: '否決 2/3',
			tone: 'fail'
		});
	});
});

test('the cascade starts at its origin and ends with every node red', () => {
	const data = systemMapFleet();
	const at = cascadeArrivals(data.links ?? [], 'relay-north', 2500, 300);
	expect(at.size).toBe(data.nodes.length);
	expect(at.get('relay-north')).toBe(0);
	expect(Math.max(...at.values())).toBeCloseTo(2200);
	expect(status(cascadeFrame(data, at, 0, 300), 'relay-north')).toBe('warn');
	expect(cascadeFrame(data, at, 2500, 300).nodes.every((n) => n.status === 'fail')).toBe(true);
});

test('text: clipping, spoken name and file block', () => {
	expect(fit('CONTROL PLANE', 40, 10)).toBe('CONTROL…');
	const node = { id: 'a', label: 'API', code: '1', value: '40%', meta: ['ZONE : A'] };
	expect(describeNode(node)).toBe('API·1, 40%, nominal');
	expect(fileLines(node, { code: '9' }).map((l) => l.text)).toEqual([
		'NODE : API·1',
		'STATUS : NOMINAL',
		'VALUE : 40%',
		'ZONE : A'
	]);
	expect(fileLines(undefined, { code: '9' })[0].text).toBe('CODE : 9');
});
