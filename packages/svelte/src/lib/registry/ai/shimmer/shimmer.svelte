<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		children,
		as = "p",
		class: className,
		duration = 2,
		spread = 2,
		live = true,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLElement>> & {
		children: Snippet;
		as?: keyof HTMLElementTagNameMap;
		/** Seconds per sweep. */
		duration?: number;
		/** Highlight width per character, in px. */
		spread?: number;
		/** Announce the text as a polite status (default). Pass `false` inside a control or an existing live region. */
		live?: boolean;
	} = $props();

	// A snippet cannot be measured, so the highlight width follows the rendered text length.
	let length = $state(0);
	$effect(() => {
		if (!ref) return;
		const sync = () => (length = ref?.textContent?.length ?? 0);
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(ref, { characterData: true, childList: true, subtree: true });
		return () => observer.disconnect();
	});
</script>

<!-- The sweep is a --foreground highlight over --muted-foreground text; the 0-alpha stops only shape the
	gradient inside the text clip (no surface is transparent, DESIGN §4.16). -->
<svelte:element
	this={as}
	bind:this={ref}
	data-slot="ai-shimmer"
	role={live ? "status" : undefined}
	class={cn(
		"ai-shimmer relative inline-block bg-[length:250%_100%,auto] bg-clip-text text-transparent",
		"[--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--foreground),#0000_calc(50%+var(--spread)))] [background-repeat:no-repeat,padding-box]",
		className
	)}
	style="--spread: {length * spread}px; --shimmer-duration: {duration}s; background-image: var(--bg), linear-gradient(var(--muted-foreground), var(--muted-foreground)); background-position: 100% center;"
	{...restProps}
>
	{@render children()}
</svelte:element>

<style>
	@keyframes ai-shimmer-sweep {
		from {
			background-position: 100% center;
		}
		to {
			background-position: 0% center;
		}
	}

	.ai-shimmer {
		animation: ai-shimmer-sweep var(--shimmer-duration, 2s) linear infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.ai-shimmer {
			animation: none;
		}
	}
</style>
