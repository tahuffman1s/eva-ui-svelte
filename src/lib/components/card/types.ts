import type { HTMLAttributes } from 'svelte/elements';

type Article = Omit<HTMLAttributes<HTMLElement>, 'children'>;

export interface EvaEpisodeCardProps extends Article {
	kicker: string;
	/** Large Japanese title, one string per line. Decorative. */
	jp: string[];
	sub: string;
}

export interface EvaMonolithCardProps extends Article {
	top: string;
	num: string;
	label: string;
}

export type EvaVote = 'approved' | 'rejected' | 'deliberating';

export interface EvaChamberCardProps extends Article {
	code: string;
	name: string;
	/** Verdict text. Defaults to the vote in capitals. */
	verdict?: string;
	/** Fill state. Bindable. Click, Enter or Space cycles it. */
	vote?: EvaVote;
	onVoteChange?: (vote: EvaVote) => void;
}
