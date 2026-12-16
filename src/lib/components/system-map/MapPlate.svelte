<script lang="ts">
	import { f1, type Layout } from './geometry.js';
	import { fileLines, fit } from './text.js';
	import type { SystemMapNode, SystemMapPlate } from './types.js';

	interface Props {
		map: Layout;
		plate?: SystemMapPlate;
		selected?: SystemMapNode;
		compact: boolean;
	}

	let { map, plate, selected, compact }: Props = $props();

	const file = $derived(map.file);
	const lines = $derived(fileLines(selected, plate).slice(0, file.max + 1));
	const result = $derived.by(() => {
		if (!plate?.result) return;
		const { label, tone = 'ok' } = plate.result;
		const fs = compact ? 12 : 13;
		const w = Math.max(56, label.length * fs * 0.78 + 16);
		return { label, tone, fs, w, h: fs * 1.9, y: map.title.y + (compact ? 12 : 16) };
	});
</script>

<g class="eu-sm-file" data-selected={selected ? '' : undefined}>
	{#each lines as line, i (i)}
		{@const fs = i === 0 ? file.fs * 1.45 : file.fs}
		<text
			x={f1(file.x)}
			y={f1(file.y + (i === 0 ? 0 : file.fs * 0.5 + i * file.fs * 1.22))}
			data-strong={line.strong ? '' : undefined}
			style:--fs={fs}
		>
			{fit(line.text, file.width, fs, 0.55)}
		</text>
	{/each}
</g>

{#if plate?.title}
	<g class="eu-sm-title" lang="ja">
		<text
			class="eu-sm-title-jp"
			x={f1(map.title.x)}
			y={f1(map.title.y)}
			text-anchor="end"
			style:--fs={map.title.fs}
		>
			{plate.title}
		</text>
		{#if result}
			<g class="eu-sm-result" data-tone={result.tone}>
				<rect
					x={f1(map.title.x - result.w)}
					y={f1(result.y)}
					width={f1(result.w)}
					height={f1(result.h)}
				/>
				<text
					x={f1(map.title.x - result.w / 2)}
					y={f1(result.y + result.h * 0.68)}
					text-anchor="middle"
					style:--fs={result.fs}
				>
					{result.label}
				</text>
			</g>
		{/if}
	</g>
{/if}
