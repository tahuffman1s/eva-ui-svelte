<script lang="ts" generics="T extends string">
	interface Props {
		/** Accessible name of the set. */
		label: string;
		options: { id: T; label: string }[];
		value: T;
		onchange?: (value: T) => void;
	}

	let { label, options, value = $bindable(), onchange }: Props = $props();
	const name = $props.id();

	function choose(next: T) {
		value = next;
		onchange?.(next);
	}
</script>

<fieldset class="site-choice">
	<legend class="site-sr">{label}</legend>
	{#each options as option (option.id)}
		<label>
			<input
				type="radio"
				{name}
				value={option.id}
				checked={option.id === value}
				onchange={() => choose(option.id)}
			/>
			<span>{option.label}</span>
		</label>
	{/each}
</fieldset>
