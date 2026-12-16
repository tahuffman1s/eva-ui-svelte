<script lang="ts">
	import '../../styles/evangelion-emergency.css';
	import { GRAIN_URL, grainAmount, HEX, HEX_H, HEX_W, DOWN, r1, UP } from './geometry.js';
	import type { EvaEmergencyHexProps } from './types.js';

	let {
		word = 'EMERGENCY',
		size = 200,
		tone = 'red',
		lit = false,
		ignite = false,
		grain = true,
		decorative = false,
		class: className,
		style,
		...rest
	}: EvaEmergencyHexProps = $props();

	const uid = $props.id();
	const id = `${uid}-grain`;
	const amount = $derived(grainAmount(grain));
</script>

<svg
	{...rest}
	class={['eu-hex', className]}
	data-tone={tone}
	data-lit={lit ? '' : undefined}
	data-ignite={ignite ? '' : undefined}
	data-bloom="text"
	width={size}
	height={r1((size * HEX_H) / HEX_W)}
	viewBox="0 0 {HEX_W} {r1(HEX_H)}"
	{style}
	aria-hidden={decorative ? 'true' : undefined}
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : word}
>
	{#if amount > 0}
		<defs>
			<pattern {id} patternUnits="userSpaceOnUse" width={90} height={90}>
				<image href={GRAIN_URL} width={90} height={90} preserveAspectRatio="none" />
			</pattern>
		</defs>
	{/if}
	<polygon class="eu-hex-plate" points={HEX} />
	<polygon class="eu-hex-mark" points={UP} />
	<polygon class="eu-hex-mark" points={DOWN} />
	<text
		class="eu-hex-word"
		x={100}
		y={HEX_H / 2}
		text-anchor="middle"
		dominant-baseline="central"
		textLength={164}
		lengthAdjust="spacingAndGlyphs"
	>
		{word}
	</text>
	{#if amount > 0}
		<polygon class="eu-hex-grain" points={HEX} fill="url(#{id})" style="--hex-grain:{amount}" />
	{/if}
</svg>
