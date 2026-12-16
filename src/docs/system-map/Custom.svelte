<script lang="ts">
	import { EvaSystemMap, type EvaSystemMapData } from 'eva-ui-svelte/system-map';

	const system: EvaSystemMapData = {
		center: 'gw',
		nodes: [
			{ id: 'gw', label: 'GATEWAY' },
			{ id: 'db', label: 'DB', code: '1', group: 'data', hub: true, value: 'PRIMARY' },
			{ id: 'db2', label: 'DB', code: '2', group: 'data', value: 'REPLICA' },
			{ id: 'api', label: 'API', code: '1', group: 'app', status: 'warn', value: 'P99 480MS' },
			{ id: 'api2', label: 'API', code: '2', group: 'app', status: 'fail' }
		],
		links: [
			{ from: 'gw', to: 'db', weight: 3 },
			{ from: 'gw', to: 'api', weight: 3 },
			{ from: 'db', to: 'db2', label: 'REPL' },
			{ from: 'api', to: 'api2' }
		],
		groups: [
			{ id: 'data', label: 'DATA' },
			{ id: 'app', label: 'APP' }
		],
		plate: { code: 'SYS-01', lines: ['ENV : PROD'], title: '系統図' }
	};
</script>

<EvaSystemMap {...system} />
