<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let { ref = $bindable(null), class: className, children, ...restProps }: WithElementRef<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement> = $props();
</script>

<span data-slot="ai-inline-citation" bind:this={ref} class={cn("group/citation inline items-center gap-1", className)} {...restProps}>
	{@render children?.()}
</span>
