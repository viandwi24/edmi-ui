<script lang="ts">
	import { cn } from "$lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import MicSelectorLabel from "./mic-selector-label.svelte";
	import { useMicSelector } from "./use-mic-selector.svelte.js";

	let { class: className, ...restProps }: HTMLAttributes<HTMLSpanElement> = $props();

	const ctx = useMicSelector("MicSelectorValue");
	const current = $derived(ctx.devices.find((d) => d.deviceId === ctx.value));
</script>

{#if current}
	<MicSelectorLabel
		device={current}
		showId={false}
		class={cn("flex-1 truncate text-start", className)}
		{...restProps}
	/>
{:else}
	<span class={cn("flex-1 truncate text-start text-muted-foreground", className)} {...restProps}>
		Select microphone...
	</span>
{/if}
