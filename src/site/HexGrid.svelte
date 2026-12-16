<script lang="ts">
	// Server-drawn stand-in for the live field: same lattice, no script needed.
	const R = 26;
	const W = R * Math.sqrt(3);
	const cells = Array.from({ length: 22 * 26 }, (_, i) => {
		const row = Math.floor(i / 22);
		const x = (i % 22) * W + (row % 2 ? W / 2 : 0);
		const y = row * R * 1.5;
		const reach = Math.hypot(x - 480, y - 470) + 70 * Math.sin(i * 2.4);
		return { x, y, heat: reach < 130 ? 3 : reach < 220 ? 2 : reach < 300 ? 1 : 0 };
	});
	const hex = (x: number, y: number) =>
		`M${x.toFixed(1)} ${(y - R).toFixed(1)}l${(W / 2).toFixed(1)} ${R / 2}v${R}l${(-W / 2).toFixed(1)} ${R / 2}l${(-W / 2).toFixed(1)} ${-R / 2}v${-R}z`;
	const layer = (heat: number) =>
		cells.flatMap((cell) => (cell.heat === heat ? hex(cell.x, cell.y) : [])).join('');
</script>

<svg
	class="site-hexgrid"
	viewBox="0 0 960 940"
	preserveAspectRatio="xMidYMid slice"
	aria-hidden="true"
>
	{#each [0, 1, 2, 3] as heat (heat)}<path data-heat={heat} d={layer(heat)} />{/each}
</svg>
