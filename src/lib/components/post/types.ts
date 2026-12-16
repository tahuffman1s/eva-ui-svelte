import type { EvaTheme } from '../../core/theme.js';

export interface EvaPostLayerProps {
	/** Defaults to the shell's theme. Nothing is drawn for "original". */
	theme?: EvaTheme;
}
