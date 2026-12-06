<script lang="ts">
	import TextBIcon from "phosphor-svelte/lib/TextB";
	import TextItalicIcon from "phosphor-svelte/lib/TextItalic";
	import StarIcon from "phosphor-svelte/lib/Star";
	import { Toggle } from "@edmi-svelte/ui/toggle";

	let watching = $state(false);
</script>

<div class="flex flex-wrap items-center gap-3">
	<Toggle aria-label="Bold"><TextBIcon aria-hidden="true" /></Toggle>
	<Toggle aria-label="Bold" pressed><TextBIcon aria-hidden="true" /></Toggle>
	<Toggle variant="outline" aria-label="Italic"><TextItalicIcon aria-hidden="true" /></Toggle>
	<Toggle variant="outline" bind:pressed={watching}>
		<StarIcon aria-hidden="true" />
		Watch
	</Toggle>
	<Toggle size="sm" aria-label="Bold"><TextBIcon aria-hidden="true" /></Toggle>
	<Toggle size="lg" aria-label="Bold"><TextBIcon aria-hidden="true" /></Toggle>
	<Toggle disabled aria-label="Bold"><TextBIcon aria-hidden="true" /></Toggle>
</div>
