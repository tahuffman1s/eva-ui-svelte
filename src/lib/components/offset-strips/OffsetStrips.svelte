<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { signed } from '../sync-block/model.js';
	import { createPartModel } from '../sync-block/sync-model.svelte.js';
	import type { SyncState } from '../sync-block/types.js';
	import {
		COMPACT,
		COMPACT_BELOW,
		historyPath,
		ROW,
		SH,
		STRIP0,
		timeTickList,
		WIDE
	} from './layout.js';
	import type { EvaOffsetStripsProps, OffsetStripTags } from './types.js';

	const SHORT_TAG: Record<SyncState, string> = { lock: 'LOCK', drift: 'DRIFT', out: 'OUT' };
	const DEFAULT_TAGS: Record<SyncState, { label: string; jp?: string }> = {
		lock: { label: 'LOCK', jp: '同期' },
		drift: { label: 'DRIFT', jp: '偏差' },
		out: { label: 'OUT OF PHASE', jp: '位相逸脱' }
	};

	let props: EvaOffsetStripsProps = $props();
	const model = createPartModel(() => props);
	const uid = $props.id();
	const caption = $derived(props.caption === undefined ? 'OFFSET HISTORY' : props.caption);
	const captionJp = $derived(props.captionJp === undefined ? '位相偏差履歴' : props.captionJp);
	const showLabels = $derived(props.showLabels ?? true);
	const showValues = $derived(props.showValues ?? true);
	const showTags = $derived(props.showTags ?? true);
	const showTimeAxis = $derived(props.showTimeAxis ?? true);
	const tags: OffsetStripTags | undefined = $derived(props.tags);

	const ch = $derived(model.channels);
	const range = $derived(model.range);
	const threshold = $derived(model.threshold);
	const history = $derived(model.history);

	// Phones: measure the drawing and, when narrow, lay it out 1:1 in pixels
	// with shorter tags, so the labels stay at their real type size.
	let boxW = $state<number | null>(null);
	const measure: Attachment<SVGSVGElement> = (svg) => {
		const ro = new ResizeObserver(([e]) => (boxW = Math.round(e.contentRect.width)));
		ro.observe(svg);
		return () => ro.disconnect();
	};
	// A hidden or unlaid-out box measures 0: keep the wide layout then.
	const compact = $derived(boxW !== null && boxW > 0 && boxW < COMPACT_BELOW);
	const dim = $derived(compact ? COMPACT(boxW ?? 0) : WIDE);
	const W = $derived(dim.W);
	const tagX = $derived(showTags ? W - dim.TAG_W : W);
	const valX = $derived(showTags ? tagX - dim.TAG_GAP : W);
	const TX0 = $derived(showLabels ? dim.LABEL_W : 0);
	const TX1 = $derived(showValues ? valX - dim.VAL_W : tagX - (showTags ? dim.TAG_GAP : 0));
	const n = $derived(ch.length);
	const height = $derived(STRIP0 + n * ROW + (showTimeAxis ? 26 : 0));
	const strip = (k: number) => STRIP0 + k * ROW;
	const half = $derived((Math.min(threshold, range) / range) * (SH / 2));
	const bandTop = (k: number) => strip(k) + SH / 2 - half;
	const bandBot = (k: number) => strip(k) + SH / 2 + half;
	const words = $derived({ ...DEFAULT_TAGS, ...tags });
	const timeTicks = $derived(timeTickList(history, compact));
	const unitText = $derived(
		props.unit === undefined ? `±${range}° · LAST ${history} s` : props.unit
	);

	const draw: Attachment<SVGSVGElement> = (svg) => {
		const r = range;
		const x0 = TX0;
		const x1 = TX1;
		void ch;
		const ins = Array.from(svg.querySelectorAll<SVGPathElement>('[data-sync-hist-in]'));
		const outs = Array.from(svg.querySelectorAll<SVGPathElement>('[data-sync-hist-out]'));
		const unobserve = model.observe(svg);
		const unsubscribe = model.subscribe((f) => {
			for (let k = 0; k < f.history.length; k++) {
				const d = historyPath(f.history[k], k, x0, x1, r);
				ins[k]?.setAttribute('d', d);
				outs[k]?.setAttribute('d', d);
			}
		});
		return () => {
			unsubscribe();
			unobserve();
		};
	};
</script>

<svg
	{@attach measure}
	{@attach draw}
	data-bloom=""
	class={['eu-sync-svg', 'eu-sync-part', 'eu-sync-strips', props.class]}
	viewBox="0 0 {W} {height}"
	data-state={model.reading.state}
	data-compact={compact ? '' : undefined}
	role="img"
	aria-label={props.ariaLabel ??
		`${caption || 'Offset history'}: ${n} channels over the last ${history} seconds, limit ±${threshold} degrees`}
>
	<defs>
		{#each ch as c, k (c.id)}
			<clipPath id="{uid}-in-{k}">
				<rect x={TX0} y={bandTop(k)} width={TX1 - TX0} height={bandBot(k) - bandTop(k)} />
			</clipPath>
			<clipPath id="{uid}-out-{k}">
				<path
					d="M{TX0} {strip(k) - 2}H{TX1}V{bandTop(k)}H{TX0}Z M{TX0} {bandBot(k)}H{TX1}V{strip(k) +
						SH +
						2}H{TX0}Z"
				/>
			</clipPath>
		{/each}
	</defs>
	{#if caption}
		<text class="eu-sync-cap" x={0} y={STRIP0 - 12}>
			{caption}{#if captionJp && !compact}{' '}<tspan class="eu-sync-cap-jp">
					{captionJp}
				</tspan>{/if}
		</text>
	{/if}
	{#if unitText !== null && unitText !== ''}
		<text class="eu-sync-unit" x={TX1} y={STRIP0 - 12} text-anchor="end">{unitText}</text>
	{/if}
	{#each ch as c, k (c.id)}
		{@const st = model.reading.states[c.id] ?? 'lock'}
		{@const off = model.reading.offsets[c.id]}
		<g class="eu-sync-row" data-state={st}>
			{#if showLabels}
				<text class="eu-sync-lbl" x={0} y={strip(k) + SH / 2 + 4}>{c.label}</text>
			{/if}
			<rect class="eu-sync-strip" x={TX0} y={strip(k)} width={TX1 - TX0} height={SH} />
			<rect
				class="eu-sync-band"
				x={TX0}
				y={bandTop(k)}
				width={TX1 - TX0}
				height={bandBot(k) - bandTop(k)}
			/>
			<line class="eu-sync-zero" x1={TX0} x2={TX1} y1={strip(k) + SH / 2} y2={strip(k) + SH / 2} />
			<line class="eu-sync-edge" x1={TX0} x2={TX1} y1={bandTop(k)} y2={bandTop(k)} />
			<line class="eu-sync-edge" x1={TX0} x2={TX1} y1={bandBot(k)} y2={bandBot(k)} />
			<path class="eu-sync-hist" data-sync-hist-in="" clip-path="url(#{uid}-in-{k})" />
			<path
				class="eu-sync-hist"
				data-out=""
				data-sync-hist-out=""
				clip-path="url(#{uid}-out-{k})"
			/>
			<line class="eu-sync-now" x1={TX1} x2={TX1} y1={strip(k) - 2} y2={strip(k) + SH + 2} />
			{#if showValues}
				<text class="eu-sync-val" x={valX} y={strip(k) + SH / 2 + 5} text-anchor="end">
					{off === undefined ? '' : `${signed(off)}°`}
				</text>
			{/if}
			{#if showTags}
				<g class="eu-sync-tag" data-bloom-skip="">
					<rect x={tagX} y={strip(k) + 1} width={W - tagX - 1} height={SH - 2} />
					<text x={tagX + (compact ? 7 : 10)} y={strip(k) + SH / 2 + 4}>
						{compact && !tags?.[st]
							? SHORT_TAG[st]
							: words[st].label}{#if words[st].jp && !compact}{' '}<tspan class="eu-sync-tag-jp">
								{words[st].jp}
							</tspan>{/if}
					</text>
				</g>
			{/if}
		</g>
	{/each}
	{#if showTimeAxis}
		{#each timeTicks as s (s)}
			{@const x = TX1 - (s / history) * (TX1 - TX0)}
			{@const y = STRIP0 + n * ROW - 6}
			<g>
				<line class="eu-sync-tick" x1={x} x2={x} y1={y} y2={y + 5} />
				<text
					class="eu-sync-num"
					data-zero={s === 0 ? '' : undefined}
					{x}
					y={y + 18}
					text-anchor={s === 0 ? 'end' : x - TX0 < 12 ? 'start' : 'middle'}
				>
					{s === 0 ? 'NOW' : `−${s} s`}
				</text>
			</g>
		{/each}
	{/if}
</svg>
