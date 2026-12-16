<script lang="ts">
	import { EvaChamberCard, EvaEpisodeCard, EvaMonolithCard } from 'eva-ui-svelte/card';

	let vote = $state<'approved' | 'rejected' | 'deliberating'>('approved');
</script>

<EvaEpisodeCard kicker="EPISODE: 01" jp={['使', '徒、襲来']} sub="ANGEL ATTACK // MATISSE EB 800" />
<EvaMonolithCard top="COUNCIL // 01" num="01" label="SOUND ONLY" />
<EvaChamberCard
	bind:vote
	code="NODE-02 · CLICK TO CYCLE"
	name="CORTEX·2"
	verdict="{vote.toUpperCase()} // 可決"
/>
