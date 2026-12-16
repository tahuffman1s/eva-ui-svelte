import type { Button } from 'bits-ui';

export type EvaButtonVariant = 'primary' | 'secondary' | 'nominal' | 'emergency' | 'monolith';

/** Renders an anchor when `href` is set, otherwise a button. Other attributes pass through. */
export type EvaButtonProps = Button.RootProps & {
	variant?: EvaButtonVariant;
};
