/**
 * Prints the next version from the Conventional Commits since the last tag, or
 * nothing when no commit is releasable. `--notes` prints release notes instead.
 */
import { execFileSync } from 'node:child_process';

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();

export interface Commit {
	type: string;
	scope?: string;
	breaking: boolean;
	subject: string;
}

export function parse(message: string): Commit | null {
	const [header, ...body] = message.split('\n');
	const match = /^(\w+)(?:\(([^)]+)\))?(!)?: (.+)$/.exec(header);
	if (!match) return null;
	const [, type, scope, bang, subject] = match;
	return { type, scope, subject, breaking: !!bang || /^BREAKING CHANGE: /m.test(body.join('\n')) };
}

export function next(last: string | null, commits: Commit[]): string | null {
	const minor = commits.some((c) => c.type === 'feat');
	const patch = commits.some((c) => ['fix', 'perf', 'refactor'].includes(c.type));
	const major = commits.some((c) => c.breaking);
	if (!major && !minor && !patch) return null;
	if (!last) return '0.1.0';
	const [x, y, z] = last.split('.').map(Number);
	if (major && x > 0) return `${x + 1}.0.0`;
	return major || minor ? `${x}.${y + 1}.0` : `${x}.${y}.${z + 1}`;
}

export function notes(commits: Commit[]): string {
	const section = (title: string, pick: (c: Commit) => boolean) => {
		const lines = commits
			.filter(pick)
			.map((c) => `- ${c.scope ? `**${c.scope}:** ` : ''}${c.subject}`);
		return lines.length ? `## ${title}\n\n${lines.join('\n')}\n` : '';
	};
	return [
		section('Breaking changes', (c) => c.breaking),
		section('Features', (c) => c.type === 'feat' && !c.breaking),
		section('Fixes', (c) => ['fix', 'perf', 'refactor'].includes(c.type) && !c.breaking)
	]
		.filter(Boolean)
		.join('\n');
}

if (import.meta.main) {
	const tag = git('tag', '--list', 'v*', '--sort=-v:refname').split('\n')[0] || null;
	const log = git('log', '--format=%B%x00', tag ? `${tag}..HEAD` : 'HEAD');
	const commits = log
		.split('\0')
		.map((message) => parse(message.trim()))
		.filter((commit) => commit !== null);
	console.log(
		process.argv.includes('--notes') ? notes(commits) : (next(tag?.slice(1) ?? null, commits) ?? '')
	);
}
