<script lang="ts">
	import { HoverCardTrigger } from "$lib/registry/ui/hover-card/index.js";
	import type { ComponentProps } from "svelte";

	// Wrap an `Attachment` through the `child` snippet: `{#snippet child({ props })}<Attachment {...props} ... />{/snippet}`.
	// Bits adds role="button" to the trigger; an attachment can hold its own remove button, so the role is dropped
	// (nested interactive controls are invalid) and the hover card stays a pointer/focus enhancement.
	let {
		ref = $bindable(null),
		child,
		...restProps
	}: ComponentProps<typeof HoverCardTrigger> = $props();
</script>

{#snippet wrapped(args: { props: Record<string, unknown> })}
	{@render child?.({ ...args, props: { ...args.props, role: undefined, "aria-haspopup": undefined, "aria-expanded": undefined } })}
{/snippet}

<HoverCardTrigger bind:ref {...restProps} child={child ? wrapped : undefined} />
