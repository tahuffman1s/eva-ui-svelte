import type {
	EvaSystemMapData,
	SystemMapAlert,
	SystemMapLink,
	SystemMapNode,
	SystemMapStatus
} from './types.js';

/**
 * Fail nodes: each turns "fail" (a verdict turns "reject"), and when it is a
 * group's hub the rest of that group goes "offline". Links that touch a
 * failed node sever on their own.
 */
export function systemMapFail(data: EvaSystemMapData, ids: readonly string[]): EvaSystemMapData {
	if (!ids.length) return data;
	const failed = new Set(ids);
	const hubOf = new Map<string, string>();
	for (const n of data.nodes) {
		if (!n.group) continue;
		const members = data.nodes.filter((m) => m.group === n.group);
		const hub = members.find((m) => m.hub) ?? members[0];
		hubOf.set(n.id, hub.id);
	}
	const darkGroups = new Set(
		data.nodes
			.filter((n) => failed.has(n.id) && n.group && hubOf.get(n.id) === n.id)
			.map((n) => n.group)
	);
	return {
		...data,
		nodes: data.nodes.map((n) => {
			if (failed.has(n.id))
				return {
					...n,
					status: 'fail' as const,
					verdict: n.verdict ? ('reject' as const) : undefined
				};
			if (n.group && darkGroups.has(n.group)) return { ...n, status: 'offline' as const };
			return n;
		})
	};
}

const TRIAD_LOAD: Record<SystemMapAlert, [number, number, number]> = {
	standby: [22, 18, 26],
	contact: [48, 41, 57],
	critical: [71, 88, 79],
	berserk: [94, 97, 0]
};

/**
 * The three-chamber decision screen for an alert level. Berserk: the third
 * chamber fails and rejects. `failed` fails more chambers by id
 * ("thalamus", "cortex", "medulla"); the result plate counts the votes.
 */
export function systemMapTriad(
	alert: SystemMapAlert = 'standby',
	failed: readonly string[] = []
): EvaSystemMapData {
	const load = TRIAD_LOAD[alert];
	const rejectThird = alert === 'berserk';
	const base: SystemMapNode[] = [
		{
			id: 'thalamus',
			label: 'THALAMUS',
			code: '1',
			kind: 'chamber',
			status: 'ok',
			verdict: 'approve',
			value: `LOAD ${load[0]}%`,
			meta: ['ROLE : SENSORY RELAY', 'CYCLE : 4.1 MS']
		},
		{
			id: 'cortex',
			label: 'CORTEX',
			code: '2',
			kind: 'chamber',
			status: alert === 'critical' ? 'warn' : 'ok',
			verdict: 'approve',
			value: `LOAD ${load[1]}%`,
			meta: ['ROLE : REASONING', 'CYCLE : 3.8 MS']
		},
		{
			id: 'medulla',
			label: 'MEDULLA',
			code: '3',
			kind: 'chamber',
			status: rejectThird ? 'fail' : 'ok',
			verdict: rejectThird ? 'reject' : 'approve',
			value: rejectThird ? 'NO CARRIER' : `LOAD ${load[2]}%`,
			meta: ['ROLE : AUTONOMIC', 'CYCLE : 4.4 MS']
		}
	];
	const chambers = systemMapFail({ nodes: base }, failed).nodes.map((c) =>
		failed.includes(c.id) ? { ...c, value: 'NO CARRIER' } : c
	);
	const approvals = chambers.filter((c) => c.verdict === 'approve').length;
	return {
		layout: 'triad',
		center: 'triad',
		nodes: [
			...chambers,
			{ id: 'triad', label: 'TRIAD', kind: 'core', meta: ['ARBITER : 2 OF 3', 'UNIT : KESTREL-04'] }
		],
		links: chambers.map((c) => ({ from: c.id, to: 'triad', weight: 3 as const })),
		plate: {
			code: '204',
			lines: [
				'FILE : TRIAD_SYS',
				'EXTENSION : 4004',
				`EX_MODE : ${alert === 'berserk' ? 'ON' : 'OFF'}`,
				'PRIORITY : AAA'
			],
			title: '決議',
			result:
				approvals === 3
					? { label: '可決 3/3', tone: 'ok' }
					: { label: `否決 ${3 - approvals}/3`, tone: 'fail' }
		}
	};
}

/**
 * A Kubernetes cluster: the control plane in the centre, four worker nodes as
 * the group hubs, their pods round them. `failed` defaults to one worker
 * down: its bars sever and its pods go offline.
 */
export function systemMapKubernetes(failed: readonly string[] = ['node-c']): EvaSystemMapData {
	const pods: Record<string, [string, string, SystemMapStatus?, string?][]> = {
		'node-a': [
			['api', '7F9C', 'ok', 'CPU 41%'],
			['api', '2B1D', 'ok', 'CPU 38%'],
			['web', 'C4E0', 'ok', 'CPU 12%'],
			['auth', '91AA', 'ok', 'CPU 9%'],
			['dns', '0D3E', 'ok', 'CPU 3%']
		],
		'node-b': [
			['api', '5E72', 'ok', 'CPU 44%'],
			['worker', 'A13F', 'warn', 'RESTART 6'],
			['worker', 'D920', 'ok', 'CPU 61%'],
			['queue', '88B1', 'ok', 'LAG 40MS']
		],
		'node-c': [
			['pg', '0', 'ok', 'PRIMARY'],
			['cache', '4C2A', 'ok', 'HIT 97%'],
			['web', '1F7B', 'ok', 'CPU 15%'],
			['ingest', 'E05C', 'ok', '120/S']
		],
		'node-d': [
			['pg', '1', 'ok', 'REPLICA'],
			['cache', 'B7D3', 'ok', 'HIT 95%'],
			['metrics', '3A90', 'ok', 'CPU 22%'],
			['batch', '6612', 'idle', 'PENDING']
		]
	};
	const workers = Object.keys(pods);
	const nodes: SystemMapNode[] = [
		{
			id: 'cp',
			label: 'CONTROL PLANE',
			kind: 'control-plane',
			meta: ['API : 1.31', 'ETCD : 3 MEMBERS', 'REGION : K4-WEST']
		}
	];
	const links: SystemMapLink[] = [];
	workers.forEach((w, wi) => {
		nodes.push({
			id: w,
			label: w.toUpperCase(),
			kind: 'node',
			group: w,
			hub: true,
			value: `${pods[w].length} PODS`,
			meta: [
				`ZONE : K4-${String.fromCharCode(97 + wi).toUpperCase()}`,
				'KUBELET : 1.31',
				'CPU : 8 CORES'
			]
		});
		links.push({ from: 'cp', to: w, weight: 3 });
		pods[w].forEach(([app, code, status, value]) => {
			const id = `${w}/${app}-${code}`;
			nodes.push({
				id,
				label: app.toUpperCase(),
				code,
				kind: 'pod',
				group: w,
				status: status ?? 'ok',
				value,
				meta: [`NAMESPACE : ${app === 'dns' ? 'KUBE-SYSTEM' : 'PROD'}`, `NODE : ${w.toUpperCase()}`]
			});
			links.push({ from: w, to: id, weight: 1 });
		});
	});
	links.push({ from: 'node-c/pg-0', to: 'node-d/pg-1', weight: 1, label: 'REPL' });
	return systemMapFail(
		{
			layout: 'clusters',
			center: 'cp',
			nodes,
			links,
			groups: workers.map((w, i) => ({
				id: w,
				label: w.toUpperCase(),
				code: `ZONE ${String.fromCharCode(65 + i)}`
			})),
			plate: {
				code: 'K8S-31',
				lines: ['CLUSTER : KESTREL-PROD', 'NODES : 4 · PODS : 17', 'SCHED : SPREAD'],
				title: '系統図'
			}
		},
		failed
	);
}
