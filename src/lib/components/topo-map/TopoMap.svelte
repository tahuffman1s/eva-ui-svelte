<script lang="ts">
	import { Dialog } from 'bits-ui';
	import '../../styles/evangelion-topo-map.css';
	import { getEva } from '../../core/theme.js';
	import { TopoModel } from './model.svelte.js';
	import TopoPanel from './TopoPanel.svelte';
	import type { EvaTopoMapProps } from './types.js';

	let { view = $bindable(), selectedMarkerId = $bindable(), ...props }: EvaTopoMapProps = $props();

	const eva = getEva();
	// `props` is a live proxy, so the model sees later changes.
	// svelte-ignore state_referenced_locally
	const model = new TopoModel(
		props,
		{
			get view() {
				return view;
			},
			set view(next) {
				view = next;
			},
			get selected() {
				return selectedMarkerId;
			},
			set selected(next) {
				selectedMarkerId = next;
			}
		},
		eva
	);

	const height = $derived(props.height ?? 520);
	const placeholderHeight = $derived(
		typeof height === 'number' ? `${height + (props.header ? 56 : 0)}px` : height
	);
	const title = $derived(
		props.header && typeof props.header.title === 'string' ? props.header.title : model.ariaLabel
	);

	// The button that opened the dialog was replaced while it was open, so focus its successor.
	let expand = $state<HTMLButtonElement>();
	const restoreFocus = (event: Event) => {
		event.preventDefault();
		expand?.focus();
	};
</script>

{#if model.isFullscreen}
	<div class="eu-tm-placeholder" style:height={placeholderHeight} aria-hidden="true"></div>
{:else}
	<TopoPanel {model} bind:expand />
{/if}

{#if model.fullscreen}
	<Dialog.Root bind:open={model.isFullscreen}>
		<Dialog.Portal to={eva.shell}>
			<Dialog.Overlay class="eu-dialog-backdrop" />
			<Dialog.Content class="eu-tm-fs-dialog" data-bloom-cover="" onCloseAutoFocus={restoreFocus}>
				<Dialog.Title>
					{#snippet child({ props: titleProps })}
						<h2 {...titleProps} class="title">{title}</h2>
					{/snippet}
				</Dialog.Title>
				{#if model.isFullscreen}<TopoPanel {model} />{/if}
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>
{/if}

<style>
	.title {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
