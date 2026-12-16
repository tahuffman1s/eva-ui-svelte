<script lang="ts">
	let { text, class: className }: { text: string; class?: string } = $props();
</script>

<span class={['site-jp', className]} lang="ja" aria-hidden="true">{text}</span>
