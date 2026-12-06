<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { AttachmentVariant } from "./types.js";
	import { setAttachmentsContext } from "./use-attachments.svelte.js";

	let {
		ref = $bindable(null),
		variant = "grid",
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement> & {
		variant?: AttachmentVariant;
		children?: Snippet;
	}, HTMLDivElement> = $props();

	setAttachmentsContext({
		get variant() {
			return variant;
		},
	});
</script>

<div
	bind:this={ref}
	data-slot="ai-attachments"
	data-variant={variant}
	class={cn(
		"flex items-start",
		variant === "list" ? "w-full flex-col gap-2" : "flex-wrap gap-2",
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
