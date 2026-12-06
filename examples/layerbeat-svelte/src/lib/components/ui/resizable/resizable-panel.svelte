<script lang="ts">
	import * as ResizablePrimitive from "paneforge";

	let {
		ref = $bindable(null),
		this: pane = $bindable(),
		...restProps
	}: ResizablePrimitive.PaneProps & {
		this?: ResizablePrimitive.Pane;
	} = $props();
</script>

<ResizablePrimitive.Pane bind:ref bind:this={pane} data-slot="resizable-panel" {...restProps} />
