<script lang="ts">
	import { onMount } from 'svelte';
	import SevenSeg from './SevenSeg.svelte';
	import { TEMPOS, clockParts, drain } from './sevenSeg.js';
	import type { EvaCountdownProps, EvaCountdownTempo } from './types.js';

	let {
		seconds = 294.07,
		power = $bindable('internal'),
		tempo = $bindable('racing'),
		onfinish,
		class: className,
		...rest
	}: EvaCountdownProps = $props();

	const uid = $props.id();
	let remaining = $state<number | null>(null);
	const ms = $derived(remaining ?? seconds * 1000);
	const parts = $derived(clockParts(ms));

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let raf = 0;
		let last = performance.now();
		let visible = true;
		let hidden = document.hidden;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
		io.observe(root!);
		const onVis = () => {
			hidden = document.hidden;
			last = performance.now();
		};
		document.addEventListener('visibilitychange', onVis);
		const frame = (now: number) => {
			const dt = now - last;
			last = now;
			if (visible && !hidden && tempo !== 'stop') {
				const before = remaining ?? seconds * 1000;
				if (before > 0) {
					const next = drain(before, dt, tempo);
					remaining = next;
					if (next === 0) onfinish?.();
				}
			}
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
			document.removeEventListener('visibilitychange', onVis);
		};
	});

	let root = $state<HTMLDivElement>();

	function onKey(e: KeyboardEvent) {
		const step =
			e.key === 'ArrowRight' || e.key === 'ArrowDown'
				? 1
				: e.key === 'ArrowLeft' || e.key === 'ArrowUp'
					? -1
					: 0;
		if (!step) return;
		e.preventDefault();
		const i = (TEMPOS.indexOf(tempo) + step + TEMPOS.length) % TEMPOS.length;
		tempo = TEMPOS[i];
		document.getElementById(`${uid}-${tempo}`)?.focus();
	}
</script>

<div {...rest} bind:this={root} class={['eu-countdown-chassis', className]} data-power={power}>
	<div class="eu-cd-beam-top" aria-hidden="true"></div>
	<div class="eu-cd-grid">
		<div class="eu-cd-left">
			<div class="eu-cd-head">
				<span class="eu-cd-jp" lang="ja">活動限界まで</span>
				<span class="eu-cd-en">ACTIVE TIME REMAINING</span>
			</div>
			<SevenSeg {...parts} class="eu-cd-svg" />
			<div class="eu-cd-lamps" role="radiogroup" aria-label="Countdown drain tempo" tabindex="-1">
				{#each TEMPOS as t (t)}
					<button
						id="{uid}-{t}"
						type="button"
						role="radio"
						class="eu-cd-lamp"
						aria-checked={tempo === t}
						tabindex={tempo === t ? 0 : -1}
						data-checked={tempo === t ? '' : undefined}
						data-unchecked={tempo === t ? undefined : ''}
						onclick={() => (tempo = t as EvaCountdownTempo)}
						onkeydown={onKey}
					>
						<span>{t.toUpperCase()}</span>
						<i class="eu-cd-lamp-bar" aria-hidden="true"></i>
					</button>
				{/each}
			</div>
		</div>
		<div class="eu-cd-right">
			<button
				type="button"
				class="eu-cd-power-box"
				data-lit={power === 'internal'}
				aria-pressed={power === 'internal'}
				onclick={() => (power = 'internal')}
			>
				<span><strong lang="ja">内部</strong><small>INTERNAL</small></span>
				<i class="eu-cd-stripes" aria-hidden="true"></i>
			</button>
			<div class="eu-cd-mid-plate">
				<strong lang="ja">主電源供給システム</strong>
				<small>MAIN ENERGY SUPPLY SYSTEM</small>
			</div>
			<button
				type="button"
				class="eu-cd-power-box"
				data-lit={power === 'external'}
				aria-pressed={power === 'external'}
				onclick={() => (power = 'external')}
			>
				<span><strong lang="ja">外部</strong><small>EXTERNAL</small></span>
				<i class="eu-cd-stripes" aria-hidden="true"></i>
			</button>
		</div>
	</div>
</div>
