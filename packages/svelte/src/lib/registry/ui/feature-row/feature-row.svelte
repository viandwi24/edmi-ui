<script lang="ts">
	import { cn } from "$lib/utils.js";
	import { Card } from "$lib/registry/ui/card/index.js";
	import type { Elevation } from "$lib/registry/ui/elevation/index.js";
	import * as Collapsible from "$lib/registry/ui/collapsible/index.js";
	import IconPlaceholder from "$lib/components/icon-placeholder/icon-placeholder.svelte";
	import type { ComponentProps, Snippet } from "svelte";

	let {
		ref = $bindable(null),
		class: className,
		index,
		title,
		icon,
		children,
		elevation = "auto",
		...restProps
	}: Omit<ComponentProps<typeof Card>, "title" | "children"> & {
		/** Mono number, e.g. "1.1". */
		index: string | number | Snippet;
		title: string | Snippet;
		/** Trailing icon; defaults to a plus. */
		icon?: Snippet;
		/** When set the row expands to show this content. */
		children?: Snippet;
		/** ✦ depth of the card: sunken -1, flat 0, raised +1, floating +2. */
		elevation?: Elevation;
	} = $props();
</script>

{#snippet plus()}
	<IconPlaceholder
		lucide="PlusIcon"
		tabler="IconPlus"
		hugeicons="Add01Icon"
		phosphor="PlusIcon"
		remixicon="RiAddLine"
		class="size-4"
	/>
{/snippet}

{#if !children}
	<Card bind:ref {elevation} data-slot="feature-row" class={cn("h-14 flex-row items-center gap-4 px-5 py-0", className)} {...restProps}>
		<span class="font-mono text-xs text-muted-foreground">{#if typeof index === "function"}{@render index()}{:else}{index}{/if}</span>
		<span class="flex-1 text-start text-base font-medium">{#if typeof title === "function"}{@render title()}{:else}{title}{/if}</span>
		<span class="text-muted-foreground">{@render (icon ?? plus)()}</span>
	</Card>
{:else}
	<Card bind:ref {elevation} data-slot="feature-row" class={cn("gap-0 py-0", className)} {...restProps}>
		<Collapsible.Root class="group/feature-row">
			<Collapsible.Trigger
				class="flex h-14 w-full cursor-pointer items-center gap-4 px-5 outline-none focus-visible:bg-accent"
			>
				<span class="font-mono text-xs text-muted-foreground">{#if typeof index === "function"}{@render index()}{:else}{index}{/if}</span>
				<span class="flex-1 text-start text-base font-medium">{#if typeof title === "function"}{@render title()}{:else}{title}{/if}</span>
				<span class="text-muted-foreground transition-transform group-data-[state=open]/feature-row:rotate-45 motion-reduce:transition-none">
					{@render (icon ?? plus)()}
				</span>
			</Collapsible.Trigger>
			<Collapsible.Content class="px-5 pb-4 ps-[52px] text-sm text-muted-foreground">
				{@render children()}
			</Collapsible.Content>
		</Collapsible.Root>
	</Card>
{/if}
