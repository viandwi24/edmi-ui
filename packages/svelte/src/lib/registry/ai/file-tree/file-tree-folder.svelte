<script lang="ts">
	import IconPlaceholder from "$lib/components/icon-placeholder/icon-placeholder.svelte";
	import {
		Collapsible,
		CollapsibleContent,
		CollapsibleTrigger,
	} from "$lib/registry/ui/collapsible/index.js";
	import { cn } from "$lib/utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import FileTreeIcon from "./file-tree-icon.svelte";
	import FileTreeName from "./file-tree-name.svelte";
	import { FILE_TREE_ROW, useFileTreeContext } from "./use-file-tree.svelte.js";

	let {
		path,
		name,
		class: className,
		children,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & { path: string; name: string; children?: Snippet } =
		$props();

	const tree = useFileTreeContext();
	const isExpanded = $derived(tree.expandedPaths.has(path));
	const isSelected = $derived(tree.selectedPath === path);
</script>

<Collapsible role="none" open={isExpanded} onOpenChange={() => tree.togglePath(path)}>
	<div role="treeitem" aria-selected={isSelected} aria-expanded={isExpanded} tabindex="-1" class={className} {...restProps}>
		<div class={FILE_TREE_ROW} data-selected={isSelected ? "" : undefined}>
			<CollapsibleTrigger
				aria-label={isExpanded ? `Collapse ${name}` : `Expand ${name}`}
				class="flex shrink-0 cursor-pointer items-center border-none bg-transparent p-0 text-muted-foreground"
			>
				<IconPlaceholder
					lucide="ChevronRightIcon"
					tabler="IconChevronRight"
					hugeicons="ArrowRight01Icon"
					phosphor="CaretRightIcon"
					remixicon="RiArrowRightSLine"
					class={cn("size-3.5 transition-transform motion-reduce:transition-none", isExpanded ? "rotate-90" : "rtl:rotate-180")}
				/>
			</CollapsibleTrigger>
			<button
				class="flex min-w-0 flex-1 cursor-pointer items-center gap-[7px] border-none bg-transparent p-0 text-start"
				type="button"
				onclick={() => {
					tree.select(path);
					tree.togglePath(path);
				}}
			>
				<FileTreeIcon class="text-chart-3">
					{#if isExpanded}
						<IconPlaceholder
							lucide="FolderOpenIcon"
							tabler="IconFolderOpen"
							hugeicons="FolderOpenIcon"
							phosphor="FolderOpenIcon"
							remixicon="RiFolderOpenLine"
							class="size-4"
						/>
					{:else}
						<IconPlaceholder
							lucide="FolderIcon"
							tabler="IconFolder"
							hugeicons="Folder01Icon"
							phosphor="FolderIcon"
							remixicon="RiFolderLine"
							class="size-4"
						/>
					{/if}
				</FileTreeIcon>
				<FileTreeName>{name}</FileTreeName>
			</button>
		</div>
		<CollapsibleContent role="group">
			<div class="ps-4" role="none">
				{@render children?.()}
			</div>
		</CollapsibleContent>
	</div>
</Collapsible>
