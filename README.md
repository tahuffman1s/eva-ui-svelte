<div align="center">

# EVA-UI for Svelte

**A 1995 command console as 42 accessible Svelte 5 components, in three themes.**

[**Live docs**](https://tahuffman1s.github.io/eva-ui-svelte/) · [Components](https://tahuffman1s.github.io/eva-ui-svelte/components/) · [Releases](https://github.com/tahuffman1s/eva-ui-svelte/releases)

[![Release](https://img.shields.io/github/v/release/tahuffman1s/eva-ui-svelte?color=f08724&labelColor=060405&label=release)](https://github.com/tahuffman1s/eva-ui-svelte/releases/latest)
[![Build](https://img.shields.io/github/actions/workflow/status/tahuffman1s/eva-ui-svelte/release.yml?branch=main&labelColor=060405&color=5ee39b)](https://github.com/tahuffman1s/eva-ui-svelte/actions/workflows/release.yml)
[![Svelte 5](https://img.shields.io/badge/svelte-5-f08724?labelColor=060405)](https://svelte.dev)
[![MIT](https://img.shields.io/badge/license-MIT-f4e8dc?labelColor=060405)](LICENSE)

<a href="https://tahuffman1s.github.io/eva-ui-svelte/"><img src=".github/images/hero.jpg" alt="The docs home page: a Japanese title card beside a live hexagonal field with a red breach spreading across it" width="100%"></a>

</div>

A Svelte port of [Evangelion UI](https://www.ff.bio/ui/evangelion) by [@spaces_sc](https://x.com/spaces_sc): every component, the Sync Block, and the WebGPU post-processing layer.

<table>
<tr>
<td width="50%"><a href="https://tahuffman1s.github.io/eva-ui-svelte/components/topo-map/"><img src=".github/images/topo-map.jpg" alt="3D contour map of the terrain around Mount Everest"></a></td>
<td width="50%"><a href="https://tahuffman1s.github.io/eva-ui-svelte/components/flow/"><img src=".github/images/flow.jpg" alt="Logic flow: stacks of code listings joined by links"></a></td>
</tr>
<tr>
<td><a href="https://tahuffman1s.github.io/eva-ui-svelte/components/system-map/"><img src=".github/images/system-map.jpg" alt="System map: three voting nodes around a central hub"></a></td>
<td><a href="https://tahuffman1s.github.io/eva-ui-svelte/components/emergency/"><img src=".github/images/emergency.jpg" alt="Emergency: red warning hexagons filling the screen"></a></td>
</tr>
<tr>
<td><a href="https://tahuffman1s.github.io/eva-ui-svelte/components/waveform/"><img src=".github/images/waveform.jpg" alt="Waveform: interleaved harmonic strands"></a></td>
<td><a href="https://tahuffman1s.github.io/eva-ui-svelte/components/bar-chart/"><img src=".github/images/bar-chart.jpg" alt="Bar chart of energy output with two highlighted columns"></a></td>
</tr>
</table>

## Install

```sh
pnpm add https://github.com/tahuffman1s/eva-ui-svelte/releases/latest/download/eva-ui-svelte.tgz
```

`npm install` and `bun add` take the same URL. To pin a version, use `releases/download/v0.1.0/eva-ui-svelte.tgz`.

It works in SvelteKit and in plain Vite with Svelte 5. Components render on the server and ship their own types.

## Use

Wrap your app, or any part of it, in `EvaShell`. It loads the fonts, styles and theme.

```svelte
<script>
	import { EvaButton, EvaProgress, EvaShell } from 'eva-ui-svelte';

	let progress = $state(62);
</script>

<EvaShell theme="original">
	<EvaProgress label="UPLOAD KESTREL-04" value={progress} showValue box />
	<EvaButton variant="primary" onclick={() => (progress = 100)}>EXECUTE</EvaButton>
</EvaShell>
```

Use `<EvaShell inline>` for a panel inside an existing page. Each component also has its own entry point, such as `eva-ui-svelte/progress`.

Three components need an extra package, and are imported only from their own entry point:

| Component       | Import                   | Also install     |
| --------------- | ------------------------ | ---------------- |
| Topographic Map | `eva-ui-svelte/topo-map` | `three`          |
| Logic Flow      | `eva-ui-svelte/flow`     | `@xyflow/svelte` |
| Post Layer      | `eva-ui-svelte/post`     | `vgpu@0.6.0`     |

## Themes

Set `theme` to `original`, `modern` or `mono`. It can change at any time.

| Original                                                                     | Modern                                                              | Mono                                                  |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- |
| ![Sync Block in amber and green on black](.github/images/theme-original.jpg) | ![Sync Block in gold on dark zinc](.github/images/theme-modern.jpg) | ![Sync Block in greys](.github/images/theme-mono.jpg) |

Colours and type are CSS variables on `.eu-shell`. Override them to make your own:

```css
.eu-shell {
	--eu-accent: #4c96ff;
	--eu-border: rgba(76, 150, 255, 0.5);
}
```

The library's reset sits in `@layer base`, so Tailwind 4 utilities work on your own elements inside the shell.

## Components

| Group           |                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Controls**    | Accordion, Button, Checkbox, Collapsible, Input and Textarea, Radio, Segmented Control, Select, Slider, Switch, Tabs, Toggle Group |
| **Overlays**    | Alert Dialog, Dialog, Popover, Tooltip                                                                                             |
| **Display**     | Badge, Card, Stat Tile, Status Plate, Table                                                                                        |
| **Gauges**      | Level Bars, Meter, Progress                                                                                                        |
| **Charts**      | Area Chart, Bar Chart, Line Chart                                                                                                  |
| **Alarms**      | Alert, Alert Flash, Emergency, Emergency Hex, Toast                                                                                |
| **Instruments** | Connectors, Countdown, Hex Field, Offset Strips, Phase Plot, Scope, Waveform                                                       |
| **Maps**        | Logic Flow, System Map, Topographic Map                                                                                            |
| **Blocks**      | Sync Block                                                                                                                         |
| **Effects**     | Post Layer                                                                                                                         |

## Motion, sound and accessibility

- Blinks share one 500 ms beat, and nothing flashes more than three times a second.
- Every animation respects `prefers-reduced-motion`. Canvases stop drawing offscreen.
- Controls work by keyboard and expose their state to screen readers. Every docs page is checked with axe in all three themes.
- The palette is upstream's, and some pairs, such as dark text on vermilion, fall below WCAG AA contrast.
- Sound is off until you call `setSfxEnabled(true)`. Cues are synthesised, with no audio files.

## Differences from the React version

- Components that React assembles from parts, such as Select and Tabs, take `items` and snippets instead.
- Values support `bind:`. Hooks return getters, so do not destructure them.
- Slider holds a single value.

## Develop

```sh
pnpm install
pnpm dev        # docs site
pnpm check      # types and formatting
pnpm test       # unit tests
pnpm e2e        # every page, every theme, in Chromium
pnpm package    # build dist
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org). A push to `main` runs the checks, then tags, releases and deploys.

## Credits and licence

Design, styles and original React components: [Evangelion UI](https://www.ff.bio/ui/evangelion) by [@spaces_sc](https://x.com/spaces_sc), MIT. Svelte port: MIT. See [LICENSE](LICENSE).

This is an unofficial fan project. It is not affiliated with or endorsed by the Evangelion rights holders, and includes no artwork from the series.
