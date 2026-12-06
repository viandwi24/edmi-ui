<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { setEnvironmentVariablesContext } from "./use-environment-variables.svelte.js";

	let {
		ref = $bindable(null),
		showValues = $bindable(false),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement> & { showValues?: boolean; children?: Snippet }, HTMLDivElement> = $props();

	setEnvironmentVariablesContext({
		get showValues() {
			return showValues;
		},
		setShowValues(show: boolean) {
			showValues = show;
		},
	});
</script>

<div
	bind:this={ref}
	data-slot="ai-environment-variables"
	class={cn(
		"overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
