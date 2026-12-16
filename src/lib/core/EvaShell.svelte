<script lang="ts">
	import './reset.css';
	import './fonts.js';
	import '../styles/evangelion.css';
	import '../styles/evangelion-themes.css';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { setEvaContext, type EvaTheme } from './theme.js';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		theme?: EvaTheme;
		/** WebGPU bloom and grain (with EvaPostLayer), and CSS halation. */
		postProcessing?: boolean;
		/** Size to the content instead of filling the viewport. */
		inline?: boolean;
		children: Snippet;
	}

	let {
		theme = 'original',
		postProcessing = $bindable(true),
		inline = false,
		class: className,
		children,
		...rest
	}: Props = $props();

	let shell = $state<HTMLElement>();

	setEvaContext({
		get theme() {
			return theme;
		},
		get shell() {
			return shell;
		},
		get post() {
			return postProcessing;
		},
		set post(next) {
			postProcessing = next;
		}
	});
</script>

<div class="eva-root" data-inline={inline || undefined}>
	<div
		{...rest}
		bind:this={shell}
		class={['eu-shell', className]}
		data-theme={theme === 'original' ? 'amber' : theme}
		data-fui={theme === 'original' ? undefined : ''}
		data-halation={!postProcessing || theme === 'mono' ? 'off' : 'on'}
	>
		{@render children()}
	</div>
</div>
