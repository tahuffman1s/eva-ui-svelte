<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import { getEva } from '../../core/theme.js';
	import type { EvaTooltipProps } from './types.js';

	let {
		open = $bindable(false),
		onOpenChange,
		delay = 300,
		trigger,
		children,
		sideOffset = 8,
		class: className,
		...rest
	}: EvaTooltipProps = $props();

	const eva = getEva();
</script>

<Tooltip.Provider>
	<Tooltip.Root bind:open {onOpenChange} delayDuration={delay}>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{@render trigger({ props })}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Portal to={eva.shell}>
			<Tooltip.Content {...rest} {sideOffset} class={['eu-tooltip', className]}>
				{@render children()}
			</Tooltip.Content>
		</Tooltip.Portal>
	</Tooltip.Root>
</Tooltip.Provider>
