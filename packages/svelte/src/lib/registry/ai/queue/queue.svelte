<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		variant = "card",
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement> & { variant?: "card" | "flat" }, HTMLDivElement> = $props();
</script>

<div
	bind:this={ref}
	data-slot="ai-queue"
	data-variant={variant}
	class={cn("not-prose flex flex-col", variant === "card" && "rounded-xl border border-border bg-card p-2", className)} {...restProps}>
	{@render children?.()}
</div>
