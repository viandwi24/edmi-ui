<script lang="ts">
	import SparkleIcon from "phosphor-svelte/lib/Sparkle";
	import CheckCircleIcon from "phosphor-svelte/lib/CheckCircle";
	import * as Marker from "@edmi-svelte/ui/marker";
</script>

<div class="flex w-full max-w-md flex-col gap-4">
	<Marker.Root variant="separator">
		<Marker.Content>Today</Marker.Content>
	</Marker.Root>
	<Marker.Root>
		<Marker.Icon><SparkleIcon aria-hidden="true" /></Marker.Icon>
		<Marker.Content>Keeper rebalanced MAG4 · 3 trades</Marker.Content>
	</Marker.Root>
	<Marker.Root variant="border">
		<Marker.Icon><CheckCircleIcon aria-hidden="true" /></Marker.Icon>
		<Marker.Content>Transaction confirmed · slot 318,204,551</Marker.Content>
	</Marker.Root>
</div>
