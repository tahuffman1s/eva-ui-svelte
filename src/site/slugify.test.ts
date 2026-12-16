import { expect, test } from 'vitest';
import { slugify } from './slugify.js';

test('makes an anchor from a heading', () => {
	expect(slugify('The three themes')).toBe('the-three-themes');
	expect(slugify('(Optional) peers & extras!')).toBe('optional-peers-extras');
});
