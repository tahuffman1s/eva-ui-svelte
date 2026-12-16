<script lang="ts">
	import Toast from './Toast.svelte';
	import type { ToastItem } from './types.js';

	let { item, ondismiss }: { item: ToastItem; ondismiss: () => void } = $props();

	/** Auto-dismiss that pauses while hovered or focused. */
	function timer(node: HTMLElement) {
		let remaining = item.duration;
		let started = 0;
		let handle: ReturnType<typeof setTimeout> | undefined;
		let hover = false;
		let focus = false;
		const run = () => {
			if (item.duration <= 0 || handle !== undefined) return;
			started = Date.now();
			handle = setTimeout(ondismiss, remaining);
		};
		const pause = () => {
			if (handle === undefined) return;
			clearTimeout(handle);
			handle = undefined;
			remaining -= Date.now() - started;
		};
		const sync = () => (hover || focus ? pause() : run());
		const on = (type: string, fn: () => void) => {
			node.addEventListener(type, fn);
			return () => node.removeEventListener(type, fn);
		};
		const off = [
			on('pointerenter', () => ((hover = true), sync())),
			on('pointerleave', () => ((hover = false), sync())),
			on('focusin', () => ((focus = true), sync())),
			on('focusout', () => ((focus = false), sync()))
		];
		run();
		return () => {
			clearTimeout(handle);
			off.forEach((fn) => fn());
		};
	}
</script>

<div {@attach timer} style="display: contents">
	<Toast variant={item.variant} role={item.role} jp={item.jp} onDismiss={ondismiss}>
		{item.message}
	</Toast>
</div>
