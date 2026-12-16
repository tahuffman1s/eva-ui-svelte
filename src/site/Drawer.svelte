<script lang="ts">
	import Controls from './Controls.svelte';
	import SideNav from './SideNav.svelte';
	import type { NavItem } from './nav.js';

	let { open = $bindable(false), nav }: { open?: boolean; nav: NavItem[] } = $props();

	function sync(dialog: HTMLDialogElement) {
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}
</script>

<!-- A click on the dialog element itself is a click on its backdrop. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	class="site-drawer"
	aria-label="Index"
	{@attach sync}
	onclose={() => (open = false)}
	onclick={(event) => event.target === event.currentTarget && (open = false)}
>
	<div class="site-drawer-panel" data-scroll>
		<div class="site-drawer-head">
			<button type="button" class="site-key" onclick={() => (open = false)}>Close</button>
			<Controls />
		</div>
		{#if open}<nav aria-label="Index"><SideNav {nav} /></nav>{/if}
	</div>
</dialog>
