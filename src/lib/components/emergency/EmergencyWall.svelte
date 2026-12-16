<script lang="ts">
	import { EvaEmergencyHex } from '../emergency-hex/index.js';
	import type { EmergencyFrom, EmergencyPulse } from './types.js';
	import { layoutWall, SETTLE_MS } from './wall.js';

	let {
		label,
		seed,
		from,
		pulse,
		ignite
	}: {
		label: string;
		seed: number;
		from: EmergencyFrom;
		pulse: EmergencyPulse;
		ignite: number;
	} = $props();

	let view = $state<{ w: number; h: number } | null>(null);
	let settled = $state(false);

	$effect(() => {
		const read = () => (view = { w: window.innerWidth, h: window.innerHeight });
		read();
		let raf = 0;
		const onResize = () => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(read);
		};
		window.addEventListener('resize', onResize);
		const t = window.setTimeout(() => (settled = true), ignite + SETTLE_MS + 400);
		return () => {
			window.removeEventListener('resize', onResize);
			cancelAnimationFrame(raf);
			window.clearTimeout(t);
		};
	});

	const wall = $derived(view ? layoutWall(view.w, view.h, seed, from, ignite) : null);
</script>

<div
	class="eu-emg-wall"
	data-settled={settled ? '' : undefined}
	data-pulse={pulse}
	aria-hidden="true"
>
	{#if wall}
		{#each wall.tiles as t (t.key)}
			<div
				class="eu-emg-tile"
				style="left:{t.x}px;top:{t.y}px;--emg-d:{t.delay}ms;--emg-hi:{t.hi.toFixed(2)}"
			>
				<EvaEmergencyHex word={label} size={wall.size} lit={t.lit} ignite decorative />
			</div>
		{/each}
	{/if}
</div>
