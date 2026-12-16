<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import '../../styles/evangelion-sync.css';
	import { EvaOffsetStrips } from '../offset-strips/index.js';
	import { EvaPhasePlot } from '../phase-plot/index.js';
	import { EvaScope } from '../scope/index.js';
	import { EvaStatTile, type EvaStatTone } from '../stat-tile/index.js';
	import { EvaStatusPlate, type EvaStatusTone } from '../status-plate/index.js';
	import { signed } from './model.js';
	import { createSyncModel } from './sync-model.svelte.js';
	import type { EvaSyncBlockProps, SyncState } from './types.js';

	const PLATE: Record<SyncState, { tone: EvaStatusTone; label: string; jp: string }> = {
		lock: { tone: 'ok', label: 'IN PHASE', jp: '同期' },
		drift: { tone: 'warn', label: 'PHASE DRIFT', jp: '位相偏差' },
		out: { tone: 'alert', label: 'OUT OF PHASE', jp: '位相逸脱' }
	};
	const worstTone = (s: SyncState): EvaStatTone =>
		s === 'out' ? 'alert' : s === 'drift' ? 'warn' : 'default';

	let {
		channels,
		scenario = 'locked',
		duration = 6000,
		offsets,
		threshold = 30,
		range = 90,
		frequency = 1,
		history = 12,
		paused = false,
		spread = 1,
		onStateChange,
		title = 'SYNCHRONIZATION',
		titleJp = '同期',
		source = 'KESTREL-04 · PHASE MONITOR',
		meta,
		showHeader = true,
		showStatus = true,
		scopeAlarm = 'OUT OF PHASE',
		scopeAlarmJp = '位相逸脱',
		showReadouts = true,
		showPlot = true,
		showScope = true,
		showStrips = true,
		class: className,
		...rest
	}: EvaSyncBlockProps = $props();

	const model = createSyncModel(
		() => channels,
		() => ({
			scenario,
			duration,
			offsets,
			threshold,
			range,
			frequency,
			history,
			paused,
			spread,
			onStateChange
		})
	);
	const r = $derived(model.reading);
	const n = $derived(model.channels.length);
	const plate = $derived(PLATE[r.state]);
	const metaLine = $derived(
		meta === undefined ? `${n} CH · REF ${frequency.toFixed(2)} Hz · LIMIT ±${threshold}°` : meta
	);
	const plots = $derived(showPlot || showScope || showStrips);
	const watch: Attachment<HTMLDivElement> = (el) => model.observe(el);
</script>

<div
	{...rest}
	{@attach watch}
	class={['eu-sync', className]}
	data-state={r.state}
	data-scenario={offsets ? 'controlled' : scenario}
>
	{#if showHeader}
		<div class="eu-sync-head">
			{#if title || titleJp}
				<div class="eu-sync-title">
					{#if title}<span class="eu-sync-title-en">{title}</span>{/if}
					{#if titleJp}<span class="eu-sync-title-jp" lang="ja">{titleJp}</span>{/if}
				</div>
			{/if}
			{#if source || metaLine}
				<div class="eu-sync-source">
					{#if source}<span>{source}</span>{/if}
					{#if metaLine}<span class="eu-sync-meta">{metaLine}</span>{/if}
				</div>
			{/if}
			{#if showStatus}
				<EvaStatusPlate tone={plate.tone} label={plate.label} labelJp={plate.jp} />
			{/if}
		</div>
	{/if}

	{#if showReadouts}
		<div class="eu-sync-readouts">
			<EvaStatTile
				label="SYNC RATIO"
				labelJp="同期率"
				value={r.ratio.toFixed(1)}
				unit="%"
				caption="MEAN COS Δφ"
			/>
			<EvaStatTile
				label="WORST OFFSET"
				labelJp="最大偏差"
				value={signed(r.worst.offset)}
				unit="°"
				caption={r.worst.label ? `${signed(r.worst.ms)} ms · ${r.worst.label}` : ''}
				tone={worstTone(r.state)}
			/>
			<EvaStatTile
				label="DRIFT RATE"
				labelJp="偏差速度"
				value={signed(r.drift)}
				unit="°/s"
				caption={r.fastest.label}
			/>
			<EvaStatTile
				label="OUT OF PHASE"
				labelJp="逸脱"
				value={`${r.out.length}/${n}`}
				caption={`LIMIT ±${threshold}°`}
				tone={r.state === 'out' ? 'alert' : 'default'}
			/>
		</div>
	{/if}

	{#if plots}
		<div class="eu-sync-scroll">
			<div
				class="eu-sync-plots"
				data-plot={showPlot ? '' : undefined}
				data-scope={showScope ? '' : undefined}
			>
				{#if showPlot}<EvaPhasePlot {model} />{/if}
				{#if showScope}<EvaScope {model} alarm={scopeAlarm} alarmJp={scopeAlarmJp} />{/if}
				{#if showStrips}<EvaOffsetStrips {model} class="eu-sync-plots-wide" />{/if}
			</div>
		</div>
	{/if}
</div>
