<script lang="ts">
	import { Slider } from "@edmi-svelte/ui/slider";
</script>

<div class="flex w-72 flex-col gap-6">
	<Slider aria-label="Allocation" type="multiple" value={[33]} max={100} step={1} />
	<Slider aria-label="Price range" type="multiple" value={[25, 75]} />
	<Slider aria-label="Weights" type="multiple" value={[20, 50, 80]} />
</div>
