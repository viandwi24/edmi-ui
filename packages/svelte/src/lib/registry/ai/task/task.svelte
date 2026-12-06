<script lang="ts">
	import { cn } from "$lib/utils.js";
	import { Collapsible } from "$lib/registry/ui/collapsible/index.js";
	import type { ComponentProps } from "svelte";

	let {
		ref = $bindable(null),
		class: className,
		open = $bindable(true),
		children,
		...restProps
	}: ComponentProps<typeof Collapsible> = $props();
</script>

<Collapsible bind:open data-slot="ai-task" bind:ref class={cn("not-prose", className)} {...restProps}>
	{@render children?.()}
</Collapsible>
