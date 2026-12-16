<script lang="ts">
	import type { EvaChamberCardProps, EvaVote } from './types.js';

	let {
		code,
		name,
		verdict,
		vote = $bindable('approved'),
		onVoteChange,
		class: className,
		onclick,
		onkeydown,
		...rest
	}: EvaChamberCardProps = $props();

	const order: EvaVote[] = ['approved', 'rejected', 'deliberating'];
	const cycle = () => {
		vote = order[(order.indexOf(vote) + 1) % order.length];
		onVoteChange?.(vote);
	};
</script>

<article
	{...rest}
	class={['eu-chamber-card', className]}
	data-vote={vote}
	role="button"
	tabindex="0"
	onclick={(event) => {
		onclick?.(event);
		cycle();
	}}
	onkeydown={(event) => {
		onkeydown?.(event);
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			cycle();
		}
	}}
>
	<div class="eu-chamber-code">{code}</div>
	<div class="eu-chamber-name">{name}</div>
	<div class="eu-chamber-verdict">{verdict ?? vote.toUpperCase()}</div>
</article>
