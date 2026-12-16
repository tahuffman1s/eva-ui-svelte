import { systemMapFail } from './presets.js';
import type { EvaSystemMapData, SystemMapLink, SystemMapNode, SystemMapStatus } from './types.js';

/**
 * A vehicle fleet: a ground hub in the centre, one relay per region, vehicles
 * round their relay. Connectivity reads from the links: degraded links are
 * amber, lost ones drop to a dashed trace. `failed` defaults to none.
 */
export function systemMapFleet(
	failed: readonly string[] = [],
	size?: { regions?: number; units?: number }
): EvaSystemMapData {
	const regions: [string, string, [string, SystemMapStatus, string, SystemMapStatus?][]][] = size
		? fleetRegions(size.regions ?? 6, size.units ?? 40)
		: [
				[
					'north',
					'NORTH',
					[
						['K4-11', 'ok', '92 KM/H'],
						['K4-12', 'ok', '88 KM/H'],
						['K4-13', 'warn', 'LOW FUEL'],
						['K4-14', 'ok', 'PARKED'],
						['K4-15', 'ok', '64 KM/H', 'warn']
					]
				],
				[
					'east',
					'EAST',
					[
						['K4-21', 'ok', '71 KM/H'],
						['K4-22', 'ok', 'PARKED'],
						['K4-23', 'offline', 'NO SIGNAL', 'offline'],
						['K4-24', 'ok', '58 KM/H'],
						['K4-25', 'ok', '80 KM/H'],
						['K4-26', 'ok', '44 KM/H']
					]
				],
				[
					'south',
					'SOUTH',
					[
						['K4-31', 'ok', '77 KM/H'],
						['K4-32', 'ok', '93 KM/H'],
						['K4-33', 'ok', 'PARKED'],
						['K4-34', 'idle', 'DOCKED']
					]
				],
				[
					'west',
					'WEST',
					[
						['K4-41', 'ok', '66 KM/H'],
						['K4-42', 'ok', '70 KM/H', 'warn'],
						['K4-43', 'ok', '52 KM/H'],
						['K4-44', 'ok', 'PARKED'],
						['K4-45', 'ok', '81 KM/H']
					]
				]
			];
	const nodes: SystemMapNode[] = [
		{
			id: 'hub',
			label: 'GROUND HUB',
			kind: 'hub',
			meta: ['SITE : K4 DEPOT', 'UPLINK : 2 × 10 GBIT']
		}
	];
	const links: SystemMapLink[] = [];
	regions.forEach(([rid, name, vehicles], ri) => {
		const relay = `relay-${rid}`;
		nodes.push({
			id: relay,
			label: `RELAY ${name.slice(0, 1)}`,
			code: String(ri + 1),
			kind: 'relay',
			group: rid,
			hub: true,
			value: `${vehicles.length} UNITS`,
			meta: [`REGION : ${name}`, 'BACKHAUL : FIBRE']
		});
		links.push({ from: 'hub', to: relay, weight: 3, label: ri === 1 ? '38 MS' : undefined });
		vehicles.forEach(([vid, status, value, link]) => {
			nodes.push({
				id: vid,
				label: vid,
				kind: 'vehicle',
				group: rid,
				status,
				value,
				meta: [
					`REGION : ${name}`,
					`LINK : ${link === 'warn' ? 'DEGRADED' : link === 'offline' ? 'LOST' : 'LTE'}`
				]
			});
			links.push({ from: relay, to: vid, weight: 1, status: link });
		});
	});
	return systemMapFail(
		{
			layout: 'clusters',
			center: 'hub',
			nodes,
			links,
			groups: regions.map(([rid, name], i) => ({ id: rid, label: name, code: `R${i + 1}` })),
			plate: {
				code: `FLT-${nodes.length - 1 - regions.length}`,
				lines: [
					'FLEET : KESTREL GROUND',
					`UNITS : ${nodes.length - 1 - regions.length} · RELAYS : ${regions.length}`,
					'POLL : 1 S'
				],
				title: '通信網'
			}
		},
		failed
	);
}

const FLEET_REGIONS = ['NORTH', 'EAST', 'SOUTH', 'WEST', 'HARBOR', 'RIDGE', 'MESA', 'TUNDRA'];
const FLEET_VALUES = [
	'92 KM/H',
	'88 KM/H',
	'PARKED',
	'71 KM/H',
	'64 KM/H',
	'58 KM/H',
	'80 KM/H',
	'44 KM/H',
	'77 KM/H'
];

/** a generated fleet: `regions` relays (2 to 8) sharing `units` vehicles, all healthy */
function fleetRegions(
	regions: number,
	units: number
): [string, string, [string, SystemMapStatus, string][]][] {
	const n = Math.max(2, Math.min(FLEET_REGIONS.length, Math.round(regions)));
	const total = Math.max(n, Math.round(units));
	return FLEET_REGIONS.slice(0, n).map((name, ri) => {
		const count = Math.floor(total / n) + (ri < total % n ? 1 : 0);
		return [
			name.toLowerCase(),
			name,
			Array.from({ length: count }, (_, j) => [
				`K4-${ri + 1}${String(j + 1).padStart(2, '0')}`,
				'ok' as const,
				FLEET_VALUES[(ri * 5 + j * 3) % FLEET_VALUES.length]
			])
		];
	});
}
