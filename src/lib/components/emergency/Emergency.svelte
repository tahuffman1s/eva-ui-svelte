<script lang="ts">
	import { AlertDialog } from 'bits-ui';
	import '../../styles/evangelion-emergency.css';
	import { getEva } from '../../core/theme.js';
	import { playSfx } from '../../core/sfx.js';
	import EmergencyWall from './EmergencyWall.svelte';
	import type { EvaEmergencyProps } from './types.js';
	import { IGNITE_MS, SETTLE_MS } from './wall.js';

	let {
		open = $bindable(false),
		onOpenChange,
		label = 'EMERGENCY',
		message,
		code,
		dismissible = true,
		onAcknowledge,
		sound = true,
		seed = 1995,
		from = 'scatter',
		pulse = 'strobe',
		igniteMs = IGNITE_MS
	}: EvaEmergencyProps = $props();

	const eva = getEva();
	const ignite = $derived(Math.max(0, igniteMs));

	$effect(() => {
		if (open && sound) playSfx('alert');
	});

	function change(next: boolean) {
		if (!next && !dismissible) return;
		open = next;
		onOpenChange?.(next);
	}
</script>

<AlertDialog.Root {open} onOpenChange={change}>
	<AlertDialog.Portal to={eva.shell}>
		<AlertDialog.Content
			class="eu-emg"
			data-bloom-cover=""
			onEscapeKeydown={(event) => {
				if (!dismissible) event.preventDefault();
			}}
			onOpenAutoFocus={dismissible
				? undefined
				: (e) => {
						e.preventDefault();
						(e.currentTarget as HTMLElement | null)?.focus();
					}}
			style="--emg-full:{ignite + SETTLE_MS}ms"
		>
			<EmergencyWall {label} {seed} {from} {pulse} {ignite} />
			<div class="eu-emg-crt" aria-hidden="true"></div>
			<div class="eu-emg-dock">
				<div class="eu-emg-head">
					<span class="eu-emg-jp" data-bloom="text" lang="ja" aria-hidden="true">非常事態</span>
					<AlertDialog.Title class="eu-emg-title" data-bloom="text">{label}</AlertDialog.Title>
					{#if code}<span class="eu-emg-code">{code}</span>{/if}
				</div>
				{#if message}
					<AlertDialog.Description class="eu-emg-msg">
						{#if typeof message === 'string'}{message}{:else}{@render message()}{/if}
					</AlertDialog.Description>
				{/if}
				{#if dismissible}
					<AlertDialog.Cancel
						class="eu-btn eu-emg-ack"
						data-variant="emergency"
						onclick={() => {
							playSfx('confirm');
							onAcknowledge?.();
						}}
					>
						ACKNOWLEDGE
					</AlertDialog.Cancel>
				{/if}
			</div>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>
