<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import { chartColor, useChart } from "./chart-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		hideIcon = false,
		verticalAlign = "bottom",
		keys,
		swatch = "square",
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		hideIcon?: boolean;
		verticalAlign?: "top" | "bottom";
		/** Series keys to list (defaults to every key of the chart config, in order). */
		keys?: string[];
		/** ✦ `line` draws the 14x2 swatch used by line charts. */
		swatch?: "square" | "line";
	} = $props();

	const chart = useChart();
	const items = $derived(
		(keys ?? Object.keys(chart.config)).map((key) => ({
			key,
			item: chart.config[key],
			color: chartColor(chart.config, key),
		}))
	);
</script>

{#if items.length}
	<div
		bind:this={ref}
		data-slot="chart-legend"
		class={cn(
			"flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12.5px] text-foreground-2",
			verticalAlign === "top" ? "pb-2.5" : "pt-2.5",
			className
		)}
		{...restProps}
	>
		{#each items as { key, item, color } (key)}
			<div class="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground">
				{#if item?.icon && !hideIcon}
					<item.icon aria-hidden="true" />
				{:else}
					<div
						class={cn(
							"shrink-0",
							swatch === "line" ? "h-0.5 w-3.5 rounded-[1px]" : "size-2 rounded-[2px]"
						)}
						style:background-color={color}
					></div>
				{/if}
				{item?.label ?? key}
			</div>
		{/each}
	</div>
{/if}
