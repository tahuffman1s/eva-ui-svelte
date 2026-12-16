<script lang="ts">
	import { Command } from 'bits-ui';
	import { EvaDialog } from 'eva-ui-svelte/dialog';
	import Jp from './Jp.svelte';
	import { componentHref, grouped, guides, type NavItem } from './nav.js';

	let { open = $bindable(false), nav }: { open?: boolean; nav: NavItem[] } = $props();

	const sets = $derived([
		{ id: 'Guide', jp: '手引', items: guides() },
		...grouped(nav).map(({ id, jp, items }) => ({
			id,
			jp,
			items: items.map(({ slug, title, jp }) => ({ href: componentHref(slug), title, jp }))
		}))
	]);
	const close = () => (open = false);
</script>

<EvaDialog bind:open title="Search" jp="検索" class="site-search">
	<Command.Root label="Search components and guides" loop>
		<Command.Input class="site-search-input" placeholder="Name or group" autofocus />
		<Command.List class="site-search-list" aria-label="Results">
			<Command.Viewport>
				<Command.Empty class="site-search-empty">
					<Jp text="該当なし" /> No match
				</Command.Empty>
				{#each sets as { id, jp, items } (id)}
					<Command.Group value={id}>
						<Command.GroupHeading class="site-search-group">
							<Jp text={jp} />
							{id}
						</Command.GroupHeading>
						<Command.GroupItems>
							{#each items as item (item.href)}
								<Command.LinkItem
									class="site-search-item"
									href={item.href}
									value={item.title}
									keywords={[id, item.jp]}
									onSelect={close}
								>
									<span>{item.title}</span><Jp text={item.jp} />
								</Command.LinkItem>
							{/each}
						</Command.GroupItems>
					</Command.Group>
				{/each}
			</Command.Viewport>
		</Command.List>
	</Command.Root>
</EvaDialog>
