import { createCssVariablesTheme, createHighlighter } from 'shiki';

const theme = createCssVariablesTheme({ name: 'eva', variablePrefix: '' });
const highlighter = await createHighlighter({
	themes: [theme],
	langs: ['svelte', 'ts', 'js', 'css', 'bash', 'html']
});

export type Lang = 'svelte' | 'ts' | 'js' | 'css' | 'bash' | 'html';

const escape = (text: string) =>
	text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** Turns code into spans with a class per token kind. site.css colours them from theme tokens. */
export function highlight(code: string, lang: Lang): string {
	return highlighter
		.codeToTokensBase(code.trim().replaceAll('\t', '  '), { lang, theme })
		.map((line) =>
			line
				.map(({ content, color }) => {
					const kind = color?.match(/token-([a-z-]+)/)?.[1];
					return kind && content.trim()
						? `<span class="site-t-${kind}">${escape(content)}</span>`
						: escape(content);
				})
				.join('')
		)
		.join('\n');
}
