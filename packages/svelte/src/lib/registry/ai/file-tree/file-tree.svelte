<script lang="ts">
	import { cn, type WithElementRef } from "$lib/utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { setFileTreeContext } from "./use-file-tree.svelte.js";

	let {
		ref = $bindable(null),
		expanded = $bindable(new Set<string>()),
		selectedPath,
		onSelect,
		class: className,
		children,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, "onselect"> & {
		expanded?: Set<string>;
		selectedPath?: string;
		onSelect?: (path: string) => void;
		children?: Snippet;
	}, HTMLDivElement> = $props();

	setFileTreeContext({
		get expandedPaths() {
			return expanded;
		},
		get selectedPath() {
			return selectedPath;
		},
		togglePath(path: string) {
			const next = new Set(expanded);
			if (next.has(path)) next.delete(path);
			else next.add(path);
			expanded = next;
		},
		select(path: string) {
			onSelect?.(path);
		},
	});
</script>

<div
	bind:this={ref}
	data-slot="ai-file-tree"
	role="tree"
	class={cn("rounded-xl border border-border bg-card p-2 text-[13px] text-card-foreground", className)}
	{...restProps}
>
	{@render children?.()}
</div>
