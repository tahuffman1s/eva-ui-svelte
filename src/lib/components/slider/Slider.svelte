<script lang="ts">
	import { Slider } from 'bits-ui';
	import type { EvaSliderProps } from './types.js';

	let {
		value = $bindable(0),
		onValueChange,
		ref = $bindable(null),
		class: className,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		'aria-valuetext': ariaValuetext,
		...rest
	}: EvaSliderProps = $props();
</script>

<Slider.Root
	{...rest}
	type="single"
	bind:ref
	bind:value
	{onValueChange}
	class={['eu-slider', className]}
>
	<div class="eu-slider-ctrl">
		<div class="eu-slider-track">
			<Slider.Range class="eu-slider-fill" />
			<Slider.Thumb
				index={0}
				class="eu-slider-thumb"
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledby}
				aria-valuetext={ariaValuetext}
			/>
		</div>
	</div>
</Slider.Root>
