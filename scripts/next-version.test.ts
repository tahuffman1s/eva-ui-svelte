import { expect, test } from 'vitest';
import { next, notes, parse } from './next-version.ts';

const commits = (...messages: string[]) => messages.map(parse).filter((c) => c !== null);

test('bumps by commit type', () => {
	expect(next('1.2.3', commits('fix: a'))).toBe('1.2.4');
	expect(next('1.2.3', commits('fix: a', 'feat(map): b'))).toBe('1.3.0');
	expect(next('1.2.3', commits('feat!: b'))).toBe('2.0.0');
	expect(next('1.2.3', commits('fix: a\n\nBREAKING CHANGE: b'))).toBe('2.0.0');
});

test('stays below 1.0 for breaking changes until 1.0 is tagged by hand', () => {
	expect(next('0.4.1', commits('feat!: b'))).toBe('0.5.0');
});

test('releases nothing for docs and chores, and starts at 0.1.0', () => {
	expect(next('1.2.3', commits('docs: a', 'chore: b', 'not conventional'))).toBeNull();
	expect(next(null, commits('feat: a'))).toBe('0.1.0');
});

test('groups the notes', () => {
	expect(notes(commits('feat(map): pan', 'fix: blur', 'docs: x'))).toBe(
		'## Features\n\n- **map:** pan\n\n## Fixes\n\n- blur\n'
	);
});
