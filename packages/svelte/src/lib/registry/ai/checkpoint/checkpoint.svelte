<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import { Separator } from "$lib/registry/ui/separator/index.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		time,
		children,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
		/** ✦ Mono timestamp (or any label) after the line. */
		time?: string | Snippet;
		children?: Snippet;
	}, HTMLDivElement> = $props();
</script>

<div
	bind:this={ref}
	data-slot="ai-checkpoint"
	class={cn("flex items-center gap-2.5 overflow-hidden text-muted-foreground", className)}
	{...restProps}
>
	{@render children?.()}
	<Separator class="flex-1" />
	{#if time}
		<span class="shrink-0 font-mono text-[11.5px] text-muted-foreground">
			{#if typeof time === "string"}{time}{:else}{@render time()}{/if}
		</span>
	{/if}
</div>
