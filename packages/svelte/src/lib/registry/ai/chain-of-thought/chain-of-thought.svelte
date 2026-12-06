<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import { setChainOfThoughtContext } from "./use-chain-of-thought.svelte.js";

	let {
		ref = $bindable(null),
		class: className,
		open = $bindable(),
		defaultOpen = false,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement> & { open?: boolean; defaultOpen?: boolean }, HTMLDivElement> = $props();

	// svelte-ignore state_referenced_locally
	if (open === undefined) open = defaultOpen;

	setChainOfThoughtContext({
		get isOpen() {
			return !!open;
		},
		setIsOpen: (value: boolean) => {
			open = value;
		},
	});
</script>

<div data-slot="ai-chain-of-thought" bind:this={ref} class={cn("not-prose w-full space-y-3", className)} {...restProps}>
	{@render children?.()}
</div>
