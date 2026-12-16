# eva-ui-svelte

Svelte 5 port of [Evangelion UI](https://www.ff.bio/ui/evangelion) (React, MIT). Published as an importable package; `src/routes` is the docs site on GitHub Pages.

## Commands

```
pnpm upstream     # fetch upstream sources into vendor/eva (gitignored)
pnpm dev          pnpm check        pnpm test <path>
pnpm e2e          # builds the site; every page in every theme, with axe
pnpm package      # builds dist and lints it
node scripts/shot.ts <outDir> <original|modern|mono> <slug>...   # screenshots from a running dev server
```

## Layout

```
src/lib/core/                 EvaShell, theme context, fonts, reset, sfx
src/lib/styles/               upstream CSS, copied by script; never edit
src/lib/components/<slug>/    Name.svelte, types.ts, index.ts, plus .ts logic and .test.ts
src/docs/<slug>/              doc.ts, Preview.svelte, more examples; found automatically
vendor/eva/src, vendor/eva/docs   upstream source, and each docs page as HTML
```

Reference components: `button` (simple), `dialog` (bits-ui overlay), `progress` (port of a `.tsx`).

## Porting rules

- Export every component with the `Eva` prefix. Keep upstream prop names, class names, `data-*` attributes and geometry.
- Upstream CSS is the contract. It selects on `data-selected`, `data-checked`, `data-pressed`, `data-highlighted`, `data-disabled`, `data-starting-style` and `data-ending-style`. bits-ui sets the last four; set the others from component state.
- Where upstream docs use `@ui-sdk/react`, use `bits-ui`. Put one component in front of the parts: simple props for common use, snippets for custom content. Type pass-through props from the bits-ui prop types.
- Overlays portal to `getEva().shell`, or they lose the theme tokens.
- Idiomatic runes: `$props`, `$derived`, `$bindable` for values, `{@attach}` for canvas and DOM work, `$effect` only to sync with something outside Svelte. `getEva()` is reactive: read `eva.theme` inside `$derived` or an attachment, do not destructure it.
- Use `$props.id()` for ids. Everything must server-render: touch `window` and `document` only in attachments and event handlers.
- Canvas loops stop when offscreen, when the tab is hidden and on unmount, and honour `prefers-reduced-motion`.
- Keep pure maths in `.ts` files with tests. Split files over about 250 lines. No `any`.
- Inside `src/lib`, use relative imports with `.js` extensions. In `src/docs`, import from `eva-ui-svelte/<slug>`.
- Wrap decorative Japanese in `lang="ja" aria-hidden="true"`.
- `three`, `@xyflow/svelte` and `vgpu` are optional peers. Components that need them are never exported from `src/lib/index.ts`.

## Docs rules

- Take the Japanese label, examples and props from `vendor/eva/docs/<slug>.html`. Write descriptions in plain, short sentences: what it is for, then what it does. No meta commentary.
- Each example file is shown as copyable code, so keep it minimal. The stage lays children out in a grid.

## Done

Server-renders, works by keyboard, matches upstream in all three themes by screenshot, and passes `pnpm check`.

Conventional Commits; the type drives the release version.
