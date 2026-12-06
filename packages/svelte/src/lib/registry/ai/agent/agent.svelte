<script lang="ts">
	import { Card } from "$lib/registry/ui/card/index.js";
	import { cn } from "$lib/utils.js";
	import type { ComponentProps } from "svelte";

	// An agent's configuration at a glance. Built on the ui card; `elevation` ✦ is forwarded to the card (Card props).
	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof Card> = $props();
</script>

<Card data-slot="ai-agent" bind:ref class={cn("not-prose w-full gap-0 py-0", className)} {...restProps}>
	{@render children?.()}
</Card>
